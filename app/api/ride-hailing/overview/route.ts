import { NextResponse } from "next/server"
import { getDb } from "@/lib/database"

export async function GET() {
  try {
    const db = await getDb()

    // Get total drivers
    const totalDriversResult = db.prepare("SELECT COUNT(*) as count FROM ride_drivers").get() as { count: number }
    const totalDrivers = totalDriversResult.count

    // Get total trips
    const totalTripsResult = db
      .prepare("SELECT COUNT(*) as count FROM ride_trips WHERE status = 'completed'")
      .get() as { count: number }
    const totalTrips = totalTripsResult.count

    // Get total revenue
    const totalRevenueResult = db
      .prepare("SELECT SUM(value_of_rides) as total FROM ride_trips WHERE status = 'completed'")
      .get() as { total: number }
    const totalRevenue = totalRevenueResult.total || 0

    // Get active drivers (drivers with trips in last 7 days)
    const activeDriversResult = db
      .prepare(`
      SELECT COUNT(DISTINCT driver_id) as count 
      FROM ride_trips 
      WHERE date >= date('now', '-7 days') AND status = 'completed'
    `)
      .get() as { count: number }
    const activeDrivers = activeDriversResult.count

    return NextResponse.json({
      totalDrivers,
      totalTrips,
      totalRevenue,
      activeDrivers,
    })
  } catch (error) {
    console.error("Error fetching overview stats:", error)
    return NextResponse.json({ error: "Failed to fetch overview stats" }, { status: 500 })
  }
}
