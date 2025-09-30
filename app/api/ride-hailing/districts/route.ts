import { type NextRequest, NextResponse } from "next/server"
import jwt from "jsonwebtoken"
import { getDb } from "@/lib/database"

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get("authorization")
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json(
        {
          success: false,
          message: "No token provided",
        },
        { status: 401 },
      )
    }

    const token = authHeader.substring(7)
    jwt.verify(token, process.env.JWT_SECRET || "your-secret-key") as any

    const db = await getDb()

    // Get unique districts from trips and drivers
    const districts = db
      .prepare(`
      SELECT DISTINCT district 
      FROM (
        SELECT district FROM ride_trips WHERE district != 'Unknown' AND district != ''
        UNION
        SELECT district FROM ride_drivers WHERE district != 'Unknown' AND district != ''
      )
      ORDER BY district
    `)
      .all() as { district: string }[]

    const districtNames = districts.map((d) => d.district).filter(Boolean)

    // Add some default districts if none exist
    if (districtNames.length === 0) {
      districtNames.push("Central", "North", "South", "East", "West")
    }

    return NextResponse.json({ districts: districtNames })
  } catch (error) {
    console.error("Error in districts:", error)
    return NextResponse.json(
      {
        success: false,
        message: "Server error",
      },
      { status: 500 },
    )
  }
}
