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

    const workstations = db
      .prepare(`
      SELECT name, created_by, created_at 
      FROM ride_workstations 
      ORDER BY name
    `)
      .all()

    return NextResponse.json({ workstations })
  } catch (error) {
    console.error("Error in workstations:", error)
    return NextResponse.json(
      {
        success: false,
        message: "Server error",
      },
      { status: 500 },
    )
  }
}

export async function POST(request: NextRequest) {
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

    const { name, created_by } = await request.json()

    if (!name) {
      return NextResponse.json({ error: "Workstation name is required" }, { status: 400 })
    }

    const db = await getDb()

    // Check if workstation already exists
    const existing = db.prepare("SELECT name FROM ride_workstations WHERE name = ?").get(name)
    if (existing) {
      return NextResponse.json({ error: "Workstation already exists" }, { status: 409 })
    }

    // Insert new workstation
    db.prepare(`
      INSERT INTO ride_workstations (name, created_by, created_at)
      VALUES (?, ?, datetime('now'))
    `).run(name, created_by || decoded.username)

    return NextResponse.json({ message: "Workstation created successfully" })
  } catch (error) {
    console.error("Error in workstations POST:", error)
    return NextResponse.json(
      {
        success: false,
        message: "Server error",
      },
      { status: 500 },
    )
  }
}

export async function DELETE(request: NextRequest) {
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
    const user = db.prepare("SELECT role FROM users WHERE id = ?").get(decoded.userId)

    if (user.role !== "manager") {
      return NextResponse.json(
        {
          success: false,
          message: "Only managers can delete workstations",
        },
        { status: 403 },
      )
    }

    const { name } = await request.json()

    if (!name) {
      return NextResponse.json(
        {
          success: false,
          message: "Workstation name is required",
        },
        { status: 400 },
      )
    }

    // Check if workstation exists
    const workstation = db.prepare("SELECT name FROM ride_workstations WHERE name = ?").get(name)

    if (!workstation) {
      return NextResponse.json(
        {
          success: false,
          message: `Workstation "${name}" not found`,
        },
        { status: 404 },
      )
    }

    // Check if workstation is assigned to any drivers
    const driverCount = db.prepare("SELECT COUNT(*) as count FROM ride_drivers WHERE workstation = ?").get(name)

    if (driverCount.count > 0) {
      return NextResponse.json(
        {
          success: false,
          message: `Cannot delete workstation "${name}" because it is assigned to ${driverCount.count} driver(s)`,
        },
        { status: 400 },
      )
    }

    // Delete workstation
    db.prepare("DELETE FROM ride_workstations WHERE name = ?").run(name)

    return NextResponse.json({
      success: true,
      message: `Workstation "${name}" deleted successfully`,
    })
  } catch (error) {
    console.error("Error in workstations DELETE:", error)
    return NextResponse.json(
      {
        success: false,
        message: "Server error",
      },
      { status: 500 },
    )
  }
}
