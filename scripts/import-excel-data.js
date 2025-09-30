const sqlite3 = require("sqlite3").verbose()
const XLSX = require("xlsx")
const fs = require("fs")
const path = require("path")
const bcrypt = require("bcryptjs")

async function importExcelData() {
  console.log("Starting Excel data import...")

  const dbPath = path.join(process.cwd(), "data", "metrics.db")

  // Ensure data directory exists
  const dataDir = path.dirname(dbPath)
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true })
  }

  const db = new sqlite3.Database(dbPath)

  // Helper functions
  function safeGet(value, defaultValue = "") {
    return value !== null && value !== undefined && value !== "" ? String(value) : defaultValue
  }

  function safeFloat(value, defaultValue = 0.0) {
    const num = Number.parseFloat(value)
    return !isNaN(num) ? num : defaultValue
  }

  function safeInt(value, defaultValue = 0) {
    const num = Number.parseInt(value)
    return !isNaN(num) ? num : defaultValue
  }

  function safeDate(value, defaultValue = "") {
    if (!value) return defaultValue
    try {
      const date = new Date(value)
      return isNaN(date.getTime()) ? defaultValue : date.toISOString().split("T")[0]
    } catch (e) {
      return defaultValue
    }
  }

  return new Promise((resolve, reject) => {
    db.serialize(() => {
      db.run("BEGIN TRANSACTION")

      try {
        // Create ride hailing tables
        console.log("Creating ride hailing tables...")

        db.run(`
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
            assigned_by TEXT DEFAULT 'admin',
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
          )
        `)

        db.run(`
          CREATE TABLE IF NOT EXISTS ride_workstations (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT UNIQUE NOT NULL,
            created_by TEXT,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
          )
        `)

        db.run(`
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
            trip_type TEXT,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
          )
        `)

        db.run(`
          CREATE TABLE IF NOT EXISTS ride_passengers (
            user_id TEXT PRIMARY KEY,
            name TEXT,
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
          )
        `)

        // Create indexes for better performance
        db.run(`CREATE INDEX IF NOT EXISTS idx_ride_trips_date ON ride_trips (date)`)
        db.run(`CREATE INDEX IF NOT EXISTS idx_ride_trips_driver ON ride_trips (driver_id)`)
        db.run(`CREATE INDEX IF NOT EXISTS idx_ride_trips_district ON ride_trips (district)`)

        // Insert default workstations
        const workstations = ["Workstation A", "Workstation B", "Workstation C"]
        const workstationStmt = db.prepare(`
          INSERT OR IGNORE INTO ride_workstations (name, created_by) VALUES (?, ?)
        `)

        workstations.forEach((ws) => {
          workstationStmt.run(ws, "admin")
        })
        workstationStmt.finalize()

        // Import Boda Data (Drivers)
        console.log("Importing driver data from Boda Data.xlsx...")
        const bodaPath = path.join(process.cwd(), "Boda Data.xlsx")

        if (fs.existsSync(bodaPath)) {
          const workbook = XLSX.readFile(bodaPath)
          const sheetName = workbook.SheetNames[0]
          const worksheet = workbook.Sheets[sheetName]
          const data = XLSX.utils.sheet_to_json(worksheet)

          const driverStmt = db.prepare(`
            INSERT OR REPLACE INTO ride_drivers (
              driver_id, d_name, d_phone, d_national_id, d_gender, d_device_type, app_ver,
              d_wallet, is_subscribed, is_delete, d_lat, d_lng, d_rating, category_id,
              category_name, district, workstation, assigned_by
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `)

          let driverCount = 0
          data.forEach((row, index) => {
            const driverId = safeGet(row.driver_id)
            if (!driverId) {
              console.warn(`Skipping driver row ${index + 1}: missing driver_id`)
              return
            }

            try {
              driverStmt.run(
                driverId,
                safeGet(row.d_name),
                safeGet(row.d_phone),
                safeGet(row.d_national_id),
                safeGet(row.d_gender),
                safeGet(row.d_device_type),
                safeGet(row.app_ver),
                safeFloat(row.d_wallet),
                safeInt(row.is_subscribed),
                safeInt(row.is_delete),
                safeFloat(row.d_lat),
                safeFloat(row.d_lng),
                safeFloat(row.d_rating),
                safeGet(row.category_id),
                safeGet(row.category_name),
                "Unknown",
                safeGet(row.workstation, "Workstation A"),
                "admin",
              )
              driverCount++
            } catch (error) {
              console.error(`Error inserting driver row ${index + 1}:`, error.message)
            }
          })

          driverStmt.finalize()
          console.log(`Imported ${driverCount} drivers from Boda Data.xlsx`)
        } else {
          console.warn("Boda Data.xlsx not found, creating sample driver data...")

          // Create sample drivers
          const sampleDrivers = [
            {
              driver_id: "DRIVER001",
              d_name: "John Doe",
              d_phone: "+256700000001",
              d_gender: "Male",
              category_name: "Boda",
              workstation: "Workstation A",
            },
            {
              driver_id: "DRIVER002",
              d_name: "Jane Smith",
              d_phone: "+256700000002",
              d_gender: "Female",
              category_name: "Boda",
              workstation: "Workstation B",
            },
            {
              driver_id: "DRIVER003",
              d_name: "Bob Wilson",
              d_phone: "+256700000003",
              d_gender: "Male",
              category_name: "Car",
              workstation: "Workstation A",
            },
          ]

          const sampleDriverStmt = db.prepare(`
            INSERT OR REPLACE INTO ride_drivers (
              driver_id, d_name, d_phone, d_gender, category_name, district, workstation, assigned_by
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
          `)

          sampleDrivers.forEach((driver) => {
            sampleDriverStmt.run(
              driver.driver_id,
              driver.d_name,
              driver.d_phone,
              driver.d_gender,
              driver.category_name,
              "Unknown",
              driver.workstation,
              "admin",
            )
          })

          sampleDriverStmt.finalize()
          console.log("Created sample driver data")
        }

        // Import Trip Data
        console.log("Importing trip data from Trip Data.xlsx...")
        const tripPath = path.join(process.cwd(), "Trip Data.xlsx")

        if (fs.existsSync(tripPath)) {
          const workbook = XLSX.readFile(tripPath)
          const sheetName = workbook.SheetNames[0]
          const worksheet = workbook.Sheets[sheetName]
          const data = XLSX.utils.sheet_to_json(worksheet)

          const tripStmt = db.prepare(`
            INSERT OR REPLACE INTO ride_trips (
              trip_id, driver_id, driver_name, user_id, value_of_rides, trip_distance,
              trip_wait_time, trip_total_time, company_commision, district, date,
              status, cat_name, trip_type
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `)

          let tripCount = 0
          data.forEach((row, index) => {
            const tripId = safeGet(row.trip_id)
            if (!tripId) {
              console.warn(`Skipping trip row ${index + 1}: missing trip_id`)
              return
            }

            try {
              tripStmt.run(
                tripId,
                safeGet(row.driver_id),
                safeGet(row.driver_name),
                safeGet(row.user_id),
                safeFloat(row.value_of_rides),
                safeFloat(row.trip_distance),
                safeFloat(row.trip_wait_time),
                safeFloat(row.trip_total_time),
                safeFloat(row.company_commision),
                "Unknown",
                safeDate(row.date),
                safeGet(row.status, "completed"),
                safeGet(row.cat_name),
                safeGet(row.trip_type),
              )
              tripCount++
            } catch (error) {
              console.error(`Error inserting trip row ${index + 1}:`, error.message)
            }
          })

          tripStmt.finalize()
          console.log(`Imported ${tripCount} trips from Trip Data.xlsx`)
        } else {
          console.warn("Trip Data.xlsx not found, creating sample trip data...")

          // Create sample trips for the last 30 days
          const sampleTripStmt = db.prepare(`
            INSERT OR REPLACE INTO ride_trips (
              trip_id, driver_id, driver_name, user_id, value_of_rides, trip_distance,
              trip_wait_time, trip_total_time, company_commision, district, date,
              status, cat_name, trip_type
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          `)

          const drivers = ["DRIVER001", "DRIVER002", "DRIVER003"]
          const statuses = ["completed", "completed", "completed", "cancelled"]
          const categories = ["Boda", "Car"]
          const tripTypes = ["ride", "delivery"]

          for (let i = 0; i < 100; i++) {
            const date = new Date()
            date.setDate(date.getDate() - Math.floor(Math.random() * 30))

            sampleTripStmt.run(
              `TRIP${String(i + 1).padStart(6, "0")}`,
              drivers[Math.floor(Math.random() * drivers.length)],
              ["John Doe", "Jane Smith", "Bob Wilson"][Math.floor(Math.random() * 3)],
              `USER${String(Math.floor(Math.random() * 50) + 1).padStart(3, "0")}`,
              Math.random() * 50000 + 5000, // 5000-55000
              Math.random() * 20 + 1, // 1-21 km
              Math.random() * 10 + 1, // 1-11 minutes
              Math.random() * 30 + 10, // 10-40 minutes
              Math.random() * 5000 + 500, // 500-5500 commission
              "Unknown",
              date.toISOString().split("T")[0],
              statuses[Math.floor(Math.random() * statuses.length)],
              categories[Math.floor(Math.random() * categories.length)],
              tripTypes[Math.floor(Math.random() * tripTypes.length)],
            )
          }

          sampleTripStmt.finalize()
          console.log("Created sample trip data")
        }

        // Import User Data (Passengers)
        console.log("Importing passenger data from User Data.xlsx...")
        const userPath = path.join(process.cwd(), "User Data.xlsx")

        if (fs.existsSync(userPath)) {
          const workbook = XLSX.readFile(userPath)
          const sheetName = workbook.SheetNames[0]
          const worksheet = workbook.Sheets[sheetName]
          const data = XLSX.utils.sheet_to_json(worksheet)

          const passengerStmt = db.prepare(`
            INSERT OR REPLACE INTO ride_passengers (user_id, name) VALUES (?, ?)
          `)

          let passengerCount = 0
          data.forEach((row, index) => {
            const userId = safeGet(row.user_id)
            if (!userId) {
              console.warn(`Skipping passenger row ${index + 1}: missing user_id`)
              return
            }

            try {
              passengerStmt.run(userId, safeGet(row.name))
              passengerCount++
            } catch (error) {
              console.error(`Error inserting passenger row ${index + 1}:`, error.message)
            }
          })

          passengerStmt.finalize()
          console.log(`Imported ${passengerCount} passengers from User Data.xlsx`)
        } else {
          console.warn("User Data.xlsx not found, creating sample passenger data...")

          const samplePassengerStmt = db.prepare(`
            INSERT OR REPLACE INTO ride_passengers (user_id, name) VALUES (?, ?)
          `)

          for (let i = 1; i <= 50; i++) {
            samplePassengerStmt.run(`USER${String(i).padStart(3, "0")}`, `Passenger ${i}`)
          }

          samplePassengerStmt.finalize()
          console.log("Created sample passenger data")
        }

        // Create/Update Ride Hailing App product
        console.log("Creating Ride Hailing App product entry...")
        db.get("SELECT id FROM products WHERE name = 'Ride Hailing App'", [], (err, row) => {
          if (err) {
            console.error("Error checking for Ride Hailing App product:", err)
            return
          }

          const metrics = [
            { name: "Rides Completed", type: "number" },
            { name: "Revenue", type: "currency" },
            { name: "Driver Rating", type: "percentage" },
            { name: "Trip Distance", type: "number" },
            { name: "Wait Time", type: "number" },
            { name: "Company Commission", type: "currency" },
          ]

          if (!row) {
            db.run(
              `INSERT INTO products (name, description, metrics, created_at)
               VALUES (?, ?, ?, datetime('now'))`,
              [
                "Ride Hailing App",
                "Transportation service platform with drivers and passengers",
                JSON.stringify(metrics),
              ],
              function (err) {
                if (err) {
                  console.error("Error creating product:", err)
                  return
                }

                console.log("Created Ride Hailing App product entry")
                importMetricsData(this.lastID)
              },
            )
          } else {
            console.log("Ride Hailing App product already exists")
            importMetricsData(row.id)
          }
        })

        function importMetricsData(productId) {
          console.log("Importing historical metrics data...")

          // Delete existing metrics data for this product
          db.run("DELETE FROM metrics_data WHERE product_id = ?", [productId], (err) => {
            if (err) {
              console.error("Error deleting existing metrics data:", err)
              return
            }

            // Aggregate trip data by date
            db.all(
              `
              SELECT date, 
                     COUNT(*) as rides_completed,
                     SUM(value_of_rides) as revenue,
                     AVG(trip_distance) as avg_distance,
                     AVG(trip_wait_time) as avg_wait_time,
                     SUM(company_commision) as company_commission
              FROM ride_trips 
              WHERE status = 'completed' AND date != ''
              GROUP BY date
              ORDER BY date
            `,
              [],
              (err, rows) => {
                if (err) {
                  console.error("Error fetching historical metrics:", err)
                  return
                }

                const stmt = db.prepare(`
                INSERT INTO metrics_data (product_id, metric_name, value, date, created_at)
                VALUES (?, ?, ?, ?, datetime('now'))
              `)

                let insertCount = 0
                rows.forEach((row) => {
                  stmt.run(productId, "Rides Completed", row.rides_completed || 0, row.date)
                  stmt.run(productId, "Revenue", row.revenue || 0, row.date)
                  stmt.run(productId, "Trip Distance", row.avg_distance || 0, row.date)
                  stmt.run(productId, "Wait Time", row.avg_wait_time || 0, row.date)
                  stmt.run(productId, "Company Commission", row.company_commission || 0, row.date)
                  insertCount += 5
                })

                stmt.finalize()
                console.log(`Imported ${insertCount} historical metrics data points`)

                // Commit transaction
                db.run("COMMIT", (err) => {
                  if (err) {
                    console.error("Error committing transaction:", err)
                    db.run("ROLLBACK")
                    reject(err)
                  } else {
                    console.log("Excel data import completed successfully!")
                    resolve()
                  }
                  db.close()
                })
              },
            )
          })
        }
      } catch (error) {
        console.error("Error during import:", error)
        db.run("ROLLBACK")
        db.close()
        reject(error)
      }
    })
  })
}

// Run the import
importExcelData().catch(console.error)
