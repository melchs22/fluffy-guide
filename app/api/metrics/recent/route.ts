import { NextResponse } from "next/server"
import { openDb } from "@/lib/database"

export async function GET() {
  try {
    const db = openDb()
    const metrics = db
      .prepare(`
      SELECT 
        md.id,
        md.metric_name,
        md.value,
        md.date,
        md.created_at,
        p.name as product_name
      FROM metrics_data md
      JOIN products p ON md.product_id = p.id
      ORDER BY md.created_at DESC
      LIMIT 50
    `)
      .all()

    return NextResponse.json({ success: true, metrics })
  } catch (error) {
    console.error("Error fetching recent metrics:", error)
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 })
  }
}
