import { type NextRequest, NextResponse } from "next/server"
import { openDb } from "@/lib/database"

export async function GET() {
  try {
    const db = openDb()
    const products = db.prepare("SELECT * FROM products ORDER BY created_at DESC").all()

    return NextResponse.json({ success: true, products })
  } catch (error) {
    console.error("Error fetching products:", error)
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const { name, description, metrics } = await request.json()

    if (!name || !metrics || !Array.isArray(metrics)) {
      return NextResponse.json({ success: false, message: "Name and metrics are required" }, { status: 400 })
    }

    const db = openDb()
    const result = db
      .prepare("INSERT INTO products (name, description, metrics) VALUES (?, ?, ?)")
      .run(name, description || "", JSON.stringify(metrics))

    return NextResponse.json({
      success: true,
      product: { id: result.lastInsertRowid, name, description, metrics },
    })
  } catch (error) {
    console.error("Error creating product:", error)
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 })
  }
}
