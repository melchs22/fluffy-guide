import { type NextRequest, NextResponse } from "next/server"
import { openDb } from "@/lib/database"

export async function GET(request: NextRequest, { params }: { params: { productId: string } }) {
  try {
    const productId = params.productId

    const db = await openDb()
    const metrics = await db.all(
      `SELECT metric_name, value, date 
       FROM metrics_data 
       WHERE product_id = ? 
       AND date = (SELECT MAX(date) FROM metrics_data WHERE product_id = ?)
       ORDER BY metric_name`,
      [productId, productId],
    )

    return NextResponse.json({ success: true, metrics })
  } catch (error) {
    console.error("Error fetching latest metrics:", error)
    return NextResponse.json({ success: false, message: "Failed to fetch metrics" }, { status: 500 })
  }
}
