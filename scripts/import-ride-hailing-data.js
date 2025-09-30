const sqlite3 = require("sqlite3").verbose()
const fs = require("fs")
const path = require("path")
const bcrypt = require("bcryptjs")

async function importRideHailingData() {
  console.log("Starting ride hailing data import...")

  // Check if source database exists
  const sourceDbPath = path.join(process.cwd(), "database.db")
  if (!fs.existsSync(sourceDbPath)) {
    console.error("Source database.db not found. Please place the ride hailing database in the project root.")
    return
  }

  // Connect to both databases
  const sourceDb = new sqlite3.Database(sourceDbPath)
  const targetDb = new sqlite3.Database(path.join(process.cwd(), "data", "metrics.db"))

  console.log("Connected to both databases")

  // Begin transaction
  targetDb.serialize(() => {
    targetDb.run("BEGIN TRANSACTION")

    try {
      // 1. Add ride hailing specific tables to our schema
      console.log("Creating ride hailing tables in target database...")

      // Create drivers table
      targetDb.run(`
        CREATE TABLE IF NOT EXISTS ride_drivers (
          driver_id TEXT PRIMARY KEY,
          d_name TEXT,
          d_phone TEXT,
          d_national_id TEXT,
          d_gender TEXT,
          d_device_type TEXT,
          app_ver TEXT,
          d_wallet REAL DEFAULT 0.0,
          is_subscribed INTEGER DEFAULT 0,
          is_delete INTEGER DEFAULT 0,
          d_lat REAL DEFAULT 0.0,
          d_lng REAL DEFAULT 0.0,
          d_rating REAL DEFAULT 0.0,
          category_id TEXT,
          category_name TEXT,
          district TEXT DEFAULT 'Unknown',
          workstation TEXT,
          assigned_by TEXT DEFAULT 'admin'
        )
      `)

      // Create workstations table
      targetDb.run(`
        CREATE TABLE IF NOT EXISTS ride_workstations (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          name TEXT UNIQUE NOT NULL,
          created_by TEXT,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `)

      // Create ride trips table
      targetDb.run(`
        CREATE TABLE IF NOT EXISTS ride_trips (
          trip_id TEXT PRIMARY KEY,
          driver_id TEXT,
          driver_name TEXT,
          user_id TEXT,
          value_of_rides REAL DEFAULT 0.0,
          trip_distance REAL DEFAULT 0.0,
          trip_wait_time REAL DEFAULT 0.0,
          trip_total_time REAL DEFAULT 0.0,
          company_commision REAL DEFAULT 0.0,
          district TEXT DEFAULT 'Unknown',
          date TEXT,
          status TEXT,
          cat_name TEXT,
          trip_type TEXT
        )
      `)

      // Create passengers table
      targetDb.run(`
        CREATE TABLE IF NOT EXISTS ride_passengers (
          user_id TEXT PRIMARY KEY,
          name TEXT
        )
      `)

      // 2. Import data from source to target
      console.log("Importing drivers data...")
      sourceDb.all("SELECT * FROM drivers", [], (err, rows) => {
        if (err) {
          console.error("Error fetching drivers:", err)
          return
        }

        const stmt = targetDb.prepare(`
          INSERT OR IGNORE INTO ride_drivers (
            driver_id, d_name, d_phone, d_national_id, d_gender, d_device_type, app_ver,
            d_wallet, is_subscribed, is_delete, d_lat, d_lng, d_rating, category_id,
            category_name, district, workstation, assigned_by
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `)

        rows.forEach((row) => {
          stmt.run(
            row.driver_id,
            row.d_name,
            row.d_phone,
            row.d_national_id,
            row.d_gender,
            row.d_device_type,
            row.app_ver,
            row.d_wallet,
            row.is_subscribed,
            row.is_delete,
            row.d_lat,
            row.d_lng,
            row.d_rating,
            row.category_id,
            row.category_name,
            row.district,
            row.workstation,
            row.assigned_by,
          )
        })

        stmt.finalize()
        console.log(`Imported ${rows.length} drivers`)
      })

      console.log("Importing workstations data...")
      sourceDb.all("SELECT * FROM workstations", [], (err, rows) => {
        if (err) {
          console.error("Error fetching workstations:", err)
          return
        }

        const stmt = targetDb.prepare(`
          INSERT OR IGNORE INTO ride_workstations (
            id, name, created_by, created_at
          ) VALUES (?, ?, ?, ?)
        `)

        rows.forEach((row) => {
          stmt.run(row.id, row.name, row.created_by, row.created_at)
        })

        stmt.finalize()
        console.log(`Imported ${rows.length} workstations`)
      })

      console.log("Importing trips data...")
      sourceDb.all("SELECT * FROM trips", [], (err, rows) => {
        if (err) {
          console.error("Error fetching trips:", err)
          return
        }

        const stmt = targetDb.prepare(`
          INSERT OR IGNORE INTO ride_trips (
            trip_id, driver_id, driver_name, user_id, value_of_rides, trip_distance,
            trip_wait_time, trip_total_time, company_commision, district, date,
            status, cat_name, trip_type
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `)

        rows.forEach((row) => {
          stmt.run(
            row.trip_id,
            row.driver_id,
            row.driver_name,
            row.user_id,
            row.value_of_rides,
            row.trip_distance,
            row.trip_wait_time,
            row.trip_total_time,
            row.company_commision,
            row.district,
            row.date,
            row.status,
            row.cat_name,
            row.trip_type,
          )
        })

        stmt.finalize()
        console.log(`Imported ${rows.length} trips`)
      })

      console.log("Importing passengers data...")
      sourceDb.all("SELECT * FROM passengers", [], (err, rows) => {
        if (err) {
          console.error("Error fetching passengers:", err)
          return
        }

        const stmt = targetDb.prepare(`
          INSERT OR IGNORE INTO ride_passengers (
            user_id, name
          ) VALUES (?, ?)
        `)

        rows.forEach((row) => {
          stmt.run(row.user_id, row.name)
        })

        stmt.finalize()
        console.log(`Imported ${rows.length} passengers`)
      })

      // 3. Import users from ride hailing app and merge with our users
      console.log("Importing and merging users...")
      sourceDb.all("SELECT * FROM users", [], async (err, rows) => {
        if (err) {
          console.error("Error fetching users:", err)
          return
        }

        // First check if users exist in our system
        for (const row of rows) {
          const checkStmt = targetDb.prepare("SELECT id FROM users WHERE username = ?")
          checkStmt.get(row.username, async (err, existingUser) => {
            if (err) {
              console.error(`Error checking user ${row.username}:`, err)
              return
            }

            // Convert allowed_tabs to metrics platform format
            let allowedTabs = []
            try {
              if (row.allowed_tabs) {
                const sourceTabs = JSON.parse(row.allowed_tabs)
                // Map ride hailing tabs to our platform tabs
                const tabMapping = {
                  rider_management: "rider_management",
                  trip_analytics: "trip_analytics",
                  driver_metrics: "driver_metrics",
                  passenger_metrics: "passenger_metrics",
                  summary_reports: "summary_reports",
                  staff_management: "staff_management",
                }

                allowedTabs = sourceTabs.map((tab) => tabMapping[tab] || tab)
              }
            } catch (e) {
              console.error(`Error parsing allowed_tabs for ${row.username}:`, e)
              allowedTabs = ["rider_management"]
            }

            if (!existingUser) {
              // User doesn't exist, create new
              const insertStmt = targetDb.prepare(`
                INSERT INTO users (
                  username, password, role, is_active, districts, workstations, allowed_tabs
                ) VALUES (?, ?, ?, ?, ?, ?, ?)
              `)

              insertStmt.run(
                row.username,
                row.password, // Already hashed in source DB
                row.role === "admin" ? "manager" : "user",
                row.is_active,
                row.districts || "*",
                row.workstations || "*",
                JSON.stringify([...allowedTabs, "rider_management"]),
              )

              insertStmt.finalize()
              console.log(`Created new user: ${row.username}`)
            } else {
              // User exists, update with ride hailing permissions
              const currentTabsStmt = targetDb.prepare("SELECT allowed_tabs FROM users WHERE username = ?")
              currentTabsStmt.get(row.username, (err, result) => {
                if (err || !result) {
                  console.error(`Error getting current tabs for ${row.username}:`, err)
                  return
                }

                let currentTabs = []
                try {
                  currentTabs = JSON.parse(result.allowed_tabs || "[]")
                } catch (e) {
                  console.error(`Error parsing current tabs for ${row.username}:`, e)
                }

                // Merge tabs
                const mergedTabs = [...new Set([...currentTabs, ...allowedTabs])]

                const updateStmt = targetDb.prepare(`
                  UPDATE users SET allowed_tabs = ? WHERE username = ?
                `)

                updateStmt.run(JSON.stringify(mergedTabs), row.username)
                updateStmt.finalize()
                console.log(`Updated user permissions: ${row.username}`)
              })

              currentTabsStmt.finalize()
            }
          })

          checkStmt.finalize()
        }
      })

      // 4. Create a product entry for Ride Hailing App if it doesn't exist
      console.log("Creating Ride Hailing App product entry...")
      targetDb.get("SELECT id FROM products WHERE name = 'Ride Hailing App'", [], (err, row) => {
        if (err) {
          console.error("Error checking for Ride Hailing App product:", err)
          return
        }

        if (!row) {
          const metrics = [
            { name: "Rides Completed", type: "number" },
            { name: "Revenue", type: "currency" },
            { name: "Driver Rating", type: "percentage" },
            { name: "Trip Distance", type: "number" },
            { name: "Wait Time", type: "number" },
            { name: "Company Commission", type: "currency" },
          ]

          targetDb.run(
            `
            INSERT INTO products (name, description, metrics, created_at)
            VALUES (?, ?, ?, datetime('now'))
          `,
            [
              "Ride Hailing App",
              "Transportation service platform with drivers and passengers",
              JSON.stringify(metrics),
            ],
          )

          console.log("Created Ride Hailing App product entry")
        } else {
          console.log("Ride Hailing App product already exists")
        }
      })

      // 5. Import historical metrics data
      console.log("Importing historical metrics data...")
      sourceDb.all(
        `
        SELECT date, COUNT(*) as rides_completed, 
               SUM(value_of_rides) as revenue,
               AVG(trip_distance) as avg_distance,
               AVG(trip_wait_time) as avg_wait_time,
               SUM(company_commision) as company_commission
        FROM trips 
        WHERE status = 'completed' 
        GROUP BY date
      `,
        [],
        (err, rows) => {
          if (err) {
            console.error("Error fetching historical metrics:", err)
            return
          }

          // Get the product ID for Ride Hailing App
          targetDb.get("SELECT id FROM products WHERE name = 'Ride Hailing App'", [], (err, product) => {
            if (err || !product) {
              console.error("Error getting Ride Hailing App product ID:", err)
              return
            }

            const productId = product.id

            // Delete existing metrics data for this product
            targetDb.run("DELETE FROM metrics_data WHERE product_id = ?", [productId], (err) => {
              if (err) {
                console.error("Error deleting existing metrics data:", err)
                return
              }

              console.log(`Deleted existing metrics data for product ID ${productId}`)

              // Insert new metrics data
              const stmt = targetDb.prepare(`
              INSERT INTO metrics_data (product_id, metric_name, value, date, created_at)
              VALUES (?, ?, ?, ?, datetime('now'))
            `)

              let insertCount = 0

              rows.forEach((row) => {
                // Insert each metric separately
                stmt.run(productId, "Rides Completed", row.rides_completed, row.date)
                stmt.run(productId, "Revenue", row.revenue, row.date)
                stmt.run(productId, "Trip Distance", row.avg_distance, row.date)
                stmt.run(productId, "Wait Time", row.avg_wait_time, row.date)
                stmt.run(productId, "Company Commission", row.company_commission, row.date)

                insertCount += 5
              })

              stmt.finalize()
              console.log(`Imported ${insertCount} historical metrics data points`)
            })
          })
        },
      )

      // Commit transaction
      targetDb.run("COMMIT", (err) => {
        if (err) {
          console.error("Error committing transaction:", err)
          targetDb.run("ROLLBACK")
        } else {
          console.log("Data import completed successfully!")
        }

        // Close database connections
        sourceDb.close()
        targetDb.close()
      })
    } catch (error) {
      console.error("Error during import:", error)
      targetDb.run("ROLLBACK")
      sourceDb.close()
      targetDb.close()
    }
  })
}

// Run the import
importRideHailingData().catch(console.error)
