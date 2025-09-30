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
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "your-secret-key") as any

    const db = await getDb()
    const user = db.prepare("SELECT id, username, role, allowed_tabs FROM users WHERE id = ?").get(decoded.userId)

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "User not found",
        },
        { status: 404 },
      )
    }

    // Define available tabs
    const AVAILABLE_TABS = {
      rider_management: "Rider Management",
      trip_analytics: "Trip Analytics",
      driver_metrics: "Driver Metrics",
      passenger_metrics: "Passenger Metrics",
      summary_reports: "Summary Reports",
    }

    // If admin, return all tabs
    if (user.role === "manager") {
      return NextResponse.json({
        available_tabs: AVAILABLE_TABS,
        user_tabs: AVAILABLE_TABS,
      })
    }

    // Otherwise, filter tabs based on user permissions
    const allowedTabs = {}
    try {
      const userTabs = JSON.parse(user.allowed_tabs || "[]")

      // Filter tabs that exist in AVAILABLE_TABS
      Object.keys(AVAILABLE_TABS).forEach((tab) => {
        if (userTabs.includes(tab)) {
          allowedTabs[tab] = AVAILABLE_TABS[tab]
        }
      })
    } catch (e) {
      console.error("Error parsing allowed_tabs:", e)
    }

    return NextResponse.json({
      available_tabs: AVAILABLE_TABS,
      user_tabs: allowedTabs,
    })
  } catch (error) {
    console.error("Error in available-tabs:", error)
    return NextResponse.json(
      {
        success: false,
        message: "Server error",
      },
      { status: 500 },
    )
  }
}
