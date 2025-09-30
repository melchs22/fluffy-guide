const Database = require("better-sqlite3")
const bcrypt = require("bcryptjs")
const path = require("path")
const fs = require("fs")

async function setupDatabase() {
  console.log("Setting up Product Metrics database...")

  // Create data directory in project root
  const dataDir = path.join(process.cwd(), "data")
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true })
    console.log("Created data directory")
  }

  const dbPath = path.join(dataDir, "database.sqlite")
  console.log("Database path:", dbPath)

  const db = new Database(dbPath)
  console.log("Database created successfully")

  // Create tables
  console.log("Creating tables...")

  // Users table
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `)

  // Products table
  db.exec(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      metrics TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `)

  // Metrics data table
  db.exec(`
    CREATE TABLE IF NOT EXISTS metrics_data (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL,
      metric_name TEXT NOT NULL,
      value TEXT NOT NULL,
      date TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (product_id) REFERENCES products (id)
    )
  `)

  console.log("Tables created successfully")

  // Insert default users
  console.log("Creating default users...")

  const adminExists = db.prepare("SELECT id FROM users WHERE username = ?").get("admin")
  if (!adminExists) {
    const hashedPassword = await bcrypt.hash("admin123", 10)
    db.prepare(`
      INSERT INTO users (username, email, password, role)
      VALUES (?, ?, ?, ?)
    `).run("admin", "admin@example.com", hashedPassword, "manager")
    console.log("Created admin user (admin/admin123)")
  }

  const userExists = db.prepare("SELECT id FROM users WHERE username = ?").get("user")
  if (!userExists) {
    const hashedPassword = await bcrypt.hash("user123", 10)
    db.prepare(`
      INSERT INTO users (username, email, password, role)
      VALUES (?, ?, ?, ?)
    `).run("user", "user@example.com", hashedPassword, "user")
    console.log("Created regular user (user/user123)")
  }

  // Insert sample products
  console.log("Creating sample products...")

  const productsCount = db.prepare("SELECT COUNT(*) as count FROM products").get()
  if (productsCount.count === 0) {
    const sampleProducts = [
      {
        name: "Smartphones",
        description: "Mobile phone sales and metrics",
        metrics: [
          { name: "Sales", type: "number" },
          { name: "Revenue", type: "currency" },
          { name: "Market Share", type: "percentage" },
        ],
      },
      {
        name: "Laptops",
        description: "Laptop computer sales",
        metrics: [
          { name: "Units Sold", type: "number" },
          { name: "Revenue", type: "currency" },
          { name: "Customer Rating", type: "percentage" },
        ],
      },
      {
        name: "Tablets",
        description: "Tablet device sales",
        metrics: [
          { name: "Sales Volume", type: "number" },
          { name: "Total Revenue", type: "currency" },
          { name: "Return Rate", type: "percentage" },
        ],
      },
    ]

    const insertProduct = db.prepare(`
      INSERT INTO products (name, description, metrics)
      VALUES (?, ?, ?)
    `)

    sampleProducts.forEach((product) => {
      insertProduct.run(product.name, product.description, JSON.stringify(product.metrics))
      console.log(`Created product: ${product.name}`)
    })
  }

  // Insert sample metrics data
  console.log("Creating sample metrics data...")

  const metricsCount = db.prepare("SELECT COUNT(*) as count FROM metrics_data").get()
  if (metricsCount.count === 0) {
    const products = db.prepare("SELECT * FROM products").all()
    const insertMetric = db.prepare(`
      INSERT INTO metrics_data (product_id, metric_name, value, date)
      VALUES (?, ?, ?, ?)
    `)

    // Generate sample data for the last 30 days
    for (let i = 0; i < 30; i++) {
      const date = new Date(Date.now() - i * 24 * 60 * 60 * 1000).toISOString().split("T")[0]

      products.forEach((product) => {
        const metrics = JSON.parse(product.metrics)
        metrics.forEach((metric) => {
          let value
          switch (metric.type) {
            case "currency":
              value = (Math.random() * 10000 + 1000).toFixed(2)
              break
            case "percentage":
              value = (Math.random() * 100).toFixed(1)
              break
            default:
              value = Math.floor(Math.random() * 100 + 10).toString()
          }

          insertMetric.run(product.id, metric.name, value, date)
        })
      })
    }
    console.log("Created sample metrics data for the last 30 days")
  }

  db.close()
  console.log("Setup complete!")
  console.log("\nDefault login credentials:")
  console.log("Manager: admin / admin123")
  console.log("User: user / user123")
  console.log('\nRun "npm run dev" to start the application')
}

setupDatabase().catch(console.error)
