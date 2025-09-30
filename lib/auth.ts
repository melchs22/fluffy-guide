import { type NextRequest, NextResponse } from "next/server"
import jwt from "jsonwebtoken"
import { db } from "./database"

// JWT Secret - in production, use environment variable
const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key"

export interface AuthUser {
  id: string
  username: string
  email: string
  firstName: string
  lastName: string
  role: "admin" | "manager" | "agent"
}

export async function generateToken(user: AuthUser): Promise<string> {
  // Remove sensitive data before creating token
  const { password, ...userWithoutPassword } = user as any

  // Create token that expires in 24 hours
  return jwt.sign(userWithoutPassword, JWT_SECRET, { expiresIn: "24h" })
}

export async function verifyAuth(req: NextRequest) {
  try {
    const authHeader = req.headers.get("authorization")

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return { authenticated: false, error: "Authorization header missing or invalid" }
    }

    const token = authHeader.split(" ")[1]

    if (!token) {
      return { authenticated: false, error: "Token missing" }
    }

    const decoded = jwt.verify(token, JWT_SECRET) as AuthUser

    // Check if user still exists in database
    const user = await db.get("SELECT * FROM users WHERE id = ?", [decoded.id])

    if (!user) {
      return { authenticated: false, error: "User not found" }
    }

    // Log the access
    await db.run(
      "INSERT INTO audit_logs (user_id, username, action, details, ip_address, resource_type, resource_id) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [
        decoded.id,
        decoded.username,
        "access",
        `API access: ${req.nextUrl.pathname}`,
        req.headers.get("x-forwarded-for") || "unknown",
        "api",
        req.nextUrl.pathname,
      ],
    )

    return { authenticated: true, user: decoded }
  } catch (error) {
    return { authenticated: false, error: "Invalid or expired token" }
  }
}

export async function requireAuth(req: NextRequest, allowedRoles?: string[]) {
  const { authenticated, user, error } = await verifyAuth(req)

  if (!authenticated) {
    return NextResponse.json({ success: false, message: error }, { status: 401 })
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return NextResponse.json(
      { success: false, message: "You don't have permission to access this resource" },
      { status: 403 },
    )
  }

  return null // Authentication passed
}
