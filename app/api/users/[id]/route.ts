import { type NextRequest, NextResponse } from "next/server"
import bcrypt from "bcryptjs"
import { openDb } from "@/lib/database"

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { username, password, role } = await request.json()
    const userId = params.id

    if (!username || !role) {
      return NextResponse.json({ success: false, message: "Username and role are required" }, { status: 400 })
    }

    const db = openDb()

    // Check if username already exists for other users
    const existingUser = db.prepare("SELECT id FROM users WHERE username = ? AND id != ?").get(username, userId)
    if (existingUser) {
      return NextResponse.json({ success: false, message: "Username already exists" }, { status: 400 })
    }

    if (password) {
      const hashedPassword = bcrypt.hashSync(password, 10)
      db.prepare("UPDATE users SET username = ?, password = ?, role = ? WHERE id = ?").run(
        username,
        hashedPassword,
        role,
        userId,
      )
    } else {
      db.prepare("UPDATE users SET username = ?, role = ? WHERE id = ?").run(username, role, userId)
    }

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error updating user:", error)
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const userId = params.id
    const db = openDb()

    db.prepare("DELETE FROM users WHERE id = ?").run(userId)

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error deleting user:", error)
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 })
  }
}
