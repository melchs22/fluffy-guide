import Database from "better-sqlite3"
import bcrypt from "bcryptjs"
import path from "path"
import fs from "fs"

const dbPath = path.join(process.cwd(), "data", "metrics.db")

// Ensure data directory exists
const dataDir = path.dirname(dbPath)
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true })
}

let db: Database.Database | null = null

export function openDb() {
  if (!db) {
    db = new Database(dbPath)
    initializeDatabase()
  }
  return db
}

function initializeDatabase() {
  if (!db) return

  // Create tables
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      metrics TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS metrics_data (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL,
      metric_name TEXT NOT NULL,
      value REAL NOT NULL,
      date DATE NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (product_id) REFERENCES products (id)
    );
  `)

  // Check if we need to create default users
  const userCount = db.prepare("SELECT COUNT(*) as count FROM users").get() as { count: number }

  if (userCount.count === 0) {
    // Create default users
    const hashedAdminPassword = bcrypt.hashSync("admin123", 10)
    const hashedUserPassword = bcrypt.hashSync("user123", 10)

    db.prepare("INSERT INTO users (username, password, role) VALUES (?, ?, ?)").run(
      "admin",
      hashedAdminPassword,
      "manager",
    )

    db.prepare("INSERT INTO users (username, password, role) VALUES (?, ?, ?)").run("user", hashedUserPassword, "user")

    console.log("Default users created:")
    console.log("Admin: admin/admin123")
    console.log("User: user/user123")
  }

  // Check if we need to create sample products
  const productCount = db.prepare("SELECT COUNT(*) as count FROM products").get() as { count: number }

  if (productCount.count === 0) {
    // Create sample products
    const sampleProducts = [
      {
        name: "E-commerce Platform",
        description: "Online shopping platform metrics",
        metrics: JSON.stringify(["Daily Sales", "Active Users", "Conversion Rate", "Average Order Value"]),
      },
      {
        name: "Mobile App",
        description: "Mobile application performance metrics",
        metrics: JSON.stringify(["Downloads", "Daily Active Users", "Session Duration", "Retention Rate"]),
      },
      {
        name: "SaaS Product",
        description: "Software as a Service metrics",
        metrics: JSON.stringify([
          "Monthly Recurring Revenue",
          "Churn Rate",
          "Customer Acquisition Cost",
          "Lifetime Value",
        ]),
      },
    ]

    const insertProduct = db.prepare("INSERT INTO products (name, description, metrics) VALUES (?, ?, ?)")

    sampleProducts.forEach((product) => {
      insertProduct.run(product.name, product.description, product.metrics)
    })

    // Add sample metrics data for the last 30 days
    const products = db.prepare("SELECT * FROM products").all()
    const insertMetric = db.prepare(
      "INSERT INTO metrics_data (product_id, metric_name, value, date) VALUES (?, ?, ?, ?)",
    )

    products.forEach((product: any) => {
      const metrics = JSON.parse(product.metrics)

      for (let i = 0; i < 30; i++) {
        const date = new Date()
        date.setDate(date.getDate() - i)
        const dateStr = date.toISOString().split("T")[0]

        metrics.forEach((metricName: string) => {
          let value: number

          // Generate realistic sample data based on metric type
          switch (metricName) {
            case "Daily Sales":
              value = Math.floor(Math.random() * 50000) + 10000
              break
            case "Active Users":
              value = Math.floor(Math.random() * 10000) + 5000
              break
            case "Conversion Rate":
              value = Math.random() * 5 + 2
              break
            case "Average Order Value":
              value = Math.random() * 100 + 50
              break
            case "Downloads":
              value = Math.floor(Math.random() * 1000) + 100
              break
            case "Daily Active Users":
              value = Math.floor(Math.random() * 5000) + 2000
              break
            case "Session Duration":
              value = Math.random() * 10 + 5
              break
            case "Retention Rate":
              value = Math.random() * 30 + 70
              break
            case "Monthly Recurring Revenue":
              value = Math.floor(Math.random() * 100000) + 50000
              break
            case "Churn Rate":
              value = Math.random() * 5 + 1
              break
            case "Customer Acquisition Cost":
              value = Math.random() * 200 + 50
              break
            case "Lifetime Value":
              value = Math.random() * 1000 + 500
              break
            default:
              value = Math.random() * 100
          }

          insertMetric.run(product.id, metricName, value, dateStr)
        })
      }
    })

    console.log("Sample products and metrics data created")
  }
}

export function closeDb() {
  if (db) {
    db.close()
    db = null
  }
}
