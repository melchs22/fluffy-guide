import { type NextRequest, NextResponse } from "next/server"
import { getDb } from "@/lib/database"

export async function POST(request: NextRequest) {
  try {
    const { driver_id, district, workstation } = await request.json()

    if (!driver_id || !district || !workstation) {
      return NextResponse.json({ error: "Driver ID, district, and workstation are required" }, { status: 400 })
    }

    const db = await getDb()

    // Check if driver exists
    const driver = db.prepare("SELECT driver_id FROM ride_drivers WHERE driver_id = ?").get(driver_id)
    if (!driver) {
      return NextResponse.json({ error: "Driver not found" }, { status: 404 })
    }

    // Update driver assignment
    db.prepare(`
      UPDATE ride_drivers 
      SET district = ?, workstation = ?, assigned_by = ?
      WHERE driver_id = ?
    `).run(district, workstation, "admin", driver_id)

    // Update related trips
    db.prepare(`
      UPDATE ride_trips 
      SET district = ?
      WHERE driver_id = ?
    `).run(district, driver_id)

    return NextResponse.json({ message: "Rider assigned successfully" })
  } catch (error) {
    console.error("Error assigning rider:", error)
    return NextResponse.json({ error: "Failed to assign rider" }, { status: 500 })
  }
}
