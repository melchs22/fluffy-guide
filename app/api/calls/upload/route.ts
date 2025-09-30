import { type NextRequest, NextResponse } from "next/server"
import { writeFile, mkdir } from "fs/promises"
import { existsSync } from "fs"
import path from "path"
import { authenticateRequest, requireRole } from "@/lib/auth"
import { getDb } from "@/lib/database"

export async function POST(request: NextRequest) {
  try {
    const user = await authenticateRequest(request)
    if (!user || !requireRole(["manager", "admin"])(user)) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 })
    }

    const formData = await request.formData()
    const file = formData.get("audio") as File
    const callId = formData.get("callId") as string
    const agentId = formData.get("agentId") as string
    const customerPhone = formData.get("customerPhone") as string
    const callType = formData.get("callType") as string

    if (!file || !callId || !agentId) {
      return NextResponse.json({ success: false, message: "Missing required fields" }, { status: 400 })
    }

    // Create uploads directory if it doesn't exist
    const uploadsDir = path.join(process.cwd(), "uploads", "calls")
    if (!existsSync(uploadsDir)) {
      await mkdir(uploadsDir, { recursive: true })
    }

    // Generate unique filename
    const fileExtension = path.extname(file.name)
    const fileName = `${callId}_${Date.now()}${fileExtension}`
    const filePath = path.join(uploadsDir, fileName)

    // Save file
    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)
    await writeFile(filePath, buffer)

    // Save to database
    const db = await getDb()
    const result = db
      .prepare(`
      INSERT INTO call_recordings (
        call_id, agent_id, manager_id, file_path, file_name, file_size,
        call_date, customer_phone, call_type, metadata
      ) VALUES (?, ?, ?, ?, ?, ?, date('now'), ?, ?, ?)
    `)
      .run(
        callId,
        agentId,
        user.id,
        filePath,
        fileName,
        file.size,
        customerPhone || null,
        callType || "inbound",
        JSON.stringify({ originalName: file.name, uploadedBy: user.username }),
      )

    // Log the action
    db.prepare(`
      INSERT INTO audit_logs (user_id, action, table_name, record_id, new_values)
      VALUES (?, ?, ?, ?, ?)
    `).run(
      user.id,
      "CREATE",
      "call_recordings",
      result.lastInsertRowid,
      JSON.stringify({ call_id: callId, file_name: fileName }),
    )

    return NextResponse.json({
      success: true,
      message: "File uploaded successfully",
      recordingId: result.lastInsertRowid,
    })
  } catch (error) {
    console.error("Upload error:", error)
    return NextResponse.json({ success: false, message: "Upload failed" }, { status: 500 })
  }
}
