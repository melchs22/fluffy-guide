import { type NextRequest, NextResponse } from "next/server"
import { openDb } from "@/lib/database"

export async function GET(request: NextRequest, { params }: { params: { productId: string } }) {
  try {
    const productId = params.productId
    const { searchParams } = new URL(request.url)
    const metric = searchParams.get("metric")
    const start = searchParams.get("start")
    const end = searchParams.get("end")

    if (!metric) {
      return NextResponse.json({ success: false, message: "Metric parameter is required" }, { status: 400 })
    }

    const db = await openDb()
    const data = await db.all(
      `SELECT date, value 
       FROM metrics_data 
       WHERE product_id = ? AND metric_name = ? AND date BETWEEN ? AND ?
       ORDER BY date`,
      [productId, metric, start, end],
    )

    const chartData = data.map((row) => ({
      date: row.date,
      value: Number.parseFloat(row.value),
    }))

    return NextResponse.json({ success: true, data: chartData })
  } catch (error) {
    console.error("Error fetching chart data:", error)
    return NextResponse.json({ success: false, message: "Failed to fetch chart data" }, { status: 500 })
  }
}
