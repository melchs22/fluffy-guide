import { type NextRequest, NextResponse } from "next/server"
import { openDb } from "@/lib/database"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const productId = searchParams.get("productId")
    const metricName = searchParams.get("metric")
    const startDate = searchParams.get("startDate")
    const endDate = searchParams.get("endDate")

    if (!productId || !metricName) {
      return NextResponse.json({ success: false, message: "Product ID and metric name are required" }, { status: 400 })
    }

    const db = openDb()
    let query = `
      SELECT date, value 
      FROM metrics_data 
      WHERE product_id = ? AND metric_name = ?
    `
    const params: any[] = [productId, metricName]

    if (startDate) {
      query += " AND date >= ?"
      params.push(startDate)
    }

    if (endDate) {
      query += " AND date <= ?"
      params.push(endDate)
    }

    query += " ORDER BY date ASC"

    const data = db.prepare(query).all(...params) as any[]

    const chartData = data.map((item) => ({
      date: item.date,
      value: Number.parseFloat(item.value),
    }))

    return NextResponse.json({ success: true, data: chartData })
  } catch (error) {
    console.error("Error fetching chart data:", error)
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 })
  }
}
