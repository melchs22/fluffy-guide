import { type NextRequest, NextResponse } from "next/server"
import { openDb } from "@/lib/database"

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const { name, description, metrics } = await request.json()
    const productId = params.id

    if (!name || !metrics || !Array.isArray(metrics)) {
      return NextResponse.json({ success: false, message: "Name and metrics are required" }, { status: 400 })
    }

    const db = openDb()
    db.prepare("UPDATE products SET name = ?, description = ?, metrics = ? WHERE id = ?").run(
      name,
      description || "",
      JSON.stringify(metrics),
      productId,
    )

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error updating product:", error)
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const productId = params.id
    const db = openDb()

    // Delete associated metrics data first
    db.prepare("DELETE FROM metrics_data WHERE product_id = ?").run(productId)

    // Delete the product
    db.prepare("DELETE FROM products WHERE id = ?").run(productId)

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Error deleting product:", error)
    return NextResponse.json({ success: false, message: "Internal server error" }, { status: 500 })
  }
}
