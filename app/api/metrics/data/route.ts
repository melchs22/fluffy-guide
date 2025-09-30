import { type NextRequest, NextResponse } from "next/server"
import { openDb } from "@/lib/database"

export async function POST(request: NextRequest) {
  try {
    const { productId, metrics, date } = await request.json()

    if (!productId || !metrics || !date) {
      return NextResponse.json(
        { success: false, message: "Product ID, metrics, and date are required" },
        { status: 400 },
      )
    }

    const db = openDb()

    // Delete existing metrics for this product and date
    db.prepare("DELETE FROM metrics_data WHERE product_id = ? AND date = ?").run(productId, date)

    // Insert new metrics
    const insertStmt = db.prepare(`
      INSERT INTO metrics_data (product_id, metric_name, value, date)
      VALUES (?, ?, ?, ?)
    `)

    for (const [metricName, value] of Object.entries(metrics)) {
      insertStmt.run(productId, metricName, String(value), date)
    }

    return NextResponse.json({ success: true, message: "Metrics saved successfully" })
  } catch (error) {
    console.error("Error saving metrics:", error)
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const productId = searchParams.get("productId")
    const startDate = searchParams.get("startDate")
    const endDate = searchParams.get("endDate")

    if (!productId) {
      return NextResponse.json({ success: false, message: "Product ID is required" }, { status: 400 })
    }

    const db = openDb()
    let query = "SELECT * FROM metrics_data WHERE product_id = ?"
    const params: any[] = [productId]

    if (startDate) {
      query += " AND date >= ?"
      params.push(startDate)
    }

    if (endDate) {
      query += " AND date <= ?"
      params.push(endDate)
    }

    query += " ORDER BY date DESC, metric_name"

    const metrics = db.prepare(query).all(...params)

    return NextResponse.json({ success: true, metrics })
  } catch (error) {
    console.error("Error fetching metrics:", error)
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 })
  }
}
