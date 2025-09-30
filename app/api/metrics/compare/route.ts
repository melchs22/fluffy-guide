import { type NextRequest, NextResponse } from "next/server"
import { openDb } from "@/lib/database"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const products = searchParams.get("products")
    const metric = searchParams.get("metric")
    const startDate = searchParams.get("startDate")
    const endDate = searchParams.get("endDate")

    if (!products || !metric) {
      return NextResponse.json(
        { success: false, message: "Products and metric parameters are required" },
        { status: 400 },
      )
    }

    const productIds = products.split(",")
    const db = openDb()

    const data = []
    for (const productId of productIds) {
      const product = db.prepare("SELECT name FROM products WHERE id = ?").get(productId) as any

      let query = `
        SELECT AVG(value) as avgValue 
        FROM metrics_data 
        WHERE product_id = ? AND metric_name = ?
      `
      const params: any[] = [productId, metric]

      if (startDate) {
        query += " AND date >= ?"
        params.push(startDate)
      }

      if (endDate) {
        query += " AND date <= ?"
        params.push(endDate)
      }

      const result = db.prepare(query).get(...params) as any

      if (product && result && result.avgValue !== null) {
        data.push({
          name: product.name,
          value: Number.parseFloat(result.avgValue),
        })
      }
    }

    return NextResponse.json({ success: true, data })
  } catch (error) {
    console.error("Error fetching comparison data:", error)
    return NextResponse.json({ success: false, message: "Failed to fetch comparison data" }, { status: 500 })
  }
}
