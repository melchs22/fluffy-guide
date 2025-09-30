import { type NextRequest, NextResponse } from "next/server"
import bcrypt from "bcryptjs"
import { openDb } from "@/lib/database"

export async function GET() {
  try {
    const db = openDb()
    const users = db.prepare("SELECT id, username, role, created_at FROM users ORDER BY created_at DESC").all()

    return NextResponse.json({ success: true, users })
  } catch (error) {
    console.error("Error fetching users:", error)
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const { username, password, role } = await request.json()

    if (!username || !password || !role) {
      return NextResponse.json(
        { success: false, message: "Username, password, and role are required" },
        { status: 400 },
      )
    }

    const db = openDb()

    // Check if username already exists
    const existingUser = db.prepare("SELECT id FROM users WHERE username = ?").get(username)
    if (existingUser) {
      return NextResponse.json({ success: false, message: "Username already exists" }, { status: 400 })
    }

    const hashedPassword = bcrypt.hashSync(password, 10)
    const result = db
      .prepare("INSERT INTO users (username, password, role) VALUES (?, ?, ?)")
      .run(username, hashedPassword, role)

    return NextResponse.json({
      success: true,
      user: { id: result.lastInsertRowid, username, role },
    })
  } catch (error) {
    console.error("Error creating user:", error)
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 })
  }
}
