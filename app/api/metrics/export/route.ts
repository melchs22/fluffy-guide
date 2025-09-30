import { type NextRequest, NextResponse } from "next/server"
import { openDb } from "@/lib/database"
import * as XLSX from "xlsx"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const productId = searchParams.get("productId")
    const startDate = searchParams.get("startDate")
    const endDate = searchParams.get("endDate")
    const format = searchParams.get("format") || "xlsx"

    if (!productId) {
      return NextResponse.json({ success: false, message: "Product ID is required" }, { status: 400 })
    }

    const db = openDb()

    // Get product info
    const product = db.prepare("SELECT * FROM products WHERE id = ?").get(productId) as any
    if (!product) {
      return NextResponse.json({ success: false, message: "Product not found" }, { status: 404 })
    }

    // Build query
    let query = `
      SELECT 
        md.date,
        md.metric_name,
        md.value
      FROM metrics_data md
      WHERE md.product_id = ?
    `
    const params: any[] = [productId]

    if (startDate) {
      query += " AND md.date >= ?"
      params.push(startDate)
    }

    if (endDate) {
      query += " AND md.date <= ?"
      params.push(endDate)
    }

    query += " ORDER BY md.date ASC, md.metric_name"

    const metrics = db.prepare(query).all(...params) as any[]

    if (metrics.length === 0) {
      return NextResponse.json({ success: false, message: "No data found for the specified criteria" }, { status: 404 })
    }

    // ----------------------------
    // Pivot the data (Transpose)
    // ----------------------------
    const dates = [...new Set(metrics.map(m => m.date))]  // unique dates
    const metricsNames = [...new Set(metrics.map(m => m.metric_name))] // unique metrics

    // Build pivoted rows
    const pivotedData = metricsNames.map(metric => {
      const row: any = { Metric: metric }
      dates.forEach(date => {
        const record = metrics.find(m => m.metric_name === metric && m.date === date)
        row[date] = record ? record.value : null
      })
      return row
    })

    // Create workbook
    const wb = XLSX.utils.book_new()
    const ws = XLSX.utils.json_to_sheet(pivotedData, { header: ["Metric", ...dates] })

    // Adjust column widths
    ws["!cols"] = [
      { width: 25 }, // Metric column
      ...dates.map(() => ({ width: 15 })) // one width for each date column
    ]

    XLSX.utils.book_append_sheet(wb, ws, "Metrics Data")

    // Generate buffer
    const buffer = XLSX.write(wb, { type: "buffer", bookType: format as any })

    // Set headers for file download
    const headers = new Headers()
    headers.set(
      "Content-Disposition",
      `attachment; filename="${product.name}_metrics_${new Date().toISOString().split("T")[0]}.${format}"`,
    )
    headers.set("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")

    return new NextResponse(buffer, { headers })
  } catch (error) {
    console.error("Error exporting metrics:", error)
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 })
  }
}
