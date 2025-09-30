import { type NextRequest, NextResponse } from "next/server"
import { getDb } from "@/lib/database"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const district = searchParams.get("district") || ""

    const db = await getDb()

    let query = `
      SELECT driver_id, d_name, d_phone, d_gender, category_name, 
             district, workstation, assigned_by
      FROM ride_drivers 
      WHERE 1=1
    `
    const params: any[] = []

    if (district) {
      query += " AND district = ?"
      params.push(district)
    }

    query += " ORDER BY d_name"

    const drivers = db.prepare(query).all(...params)

    return NextResponse.json({ drivers })
  } catch (error) {
    console.error("Error fetching drivers:", error)
    return NextResponse.json({ drivers: [] }, { status: 500 })
  }
}
