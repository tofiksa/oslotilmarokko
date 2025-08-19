import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { sign, verify } from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "your-super-secret-jwt-key-change-in-production";
const AUTH_PASSWORD = process.env.AUTH_PASSWORD || "default-password-change-in-production";

// In production, use a strong, unique JWT_SECRET
if (process.env.NODE_ENV === "production" && JWT_SECRET === "your-super-secret-jwt-key-change-in-production") {
  console.warn("⚠️  WARNING: Using default JWT_SECRET in production. Please set a strong, unique JWT_SECRET.");
}

export async function POST(req: NextRequest) {
  try {
    const { password } = await req.json();

    if (!password) {
      return NextResponse.json(
        { error: "Password is required" },
        { status: 400 }
      );
    }

    if (password === AUTH_PASSWORD) {
      // Create JWT token with short expiration
      const token = sign(
        { authenticated: true, timestamp: Date.now() },
        JWT_SECRET,
        { expiresIn: "24h" }
      );

      // Set secure HTTP-only cookie
      const response = NextResponse.json({ success: true });
      
      response.cookies.set("auth-token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 24 * 60 * 60, // 24 hours
        path: "/",
      });

      return response;
    }

    return NextResponse.json(
      { error: "Invalid password" },
      { status: 401 }
    );
  } catch (error) {
    console.error("Authentication error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  // Logout - clear the auth cookie
  const response = NextResponse.json({ success: true });
  
  response.cookies.set("auth-token", "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 0,
    path: "/",
  });

  return response;
}

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("auth-token");

    if (!token) {
      return NextResponse.json({ authenticated: false });
    }

    // Verify JWT token
    const decoded = verify(token.value, JWT_SECRET) as any;
    
    if (decoded.authenticated && decoded.timestamp) {
      // Check if token is not too old (additional security)
      const tokenAge = Date.now() - decoded.timestamp;
      const maxAge = 24 * 60 * 60 * 1000; // 24 hours in milliseconds
      
      if (tokenAge > maxAge) {
        return NextResponse.json({ authenticated: false });
      }

      return NextResponse.json({ authenticated: true });
    }

    return NextResponse.json({ authenticated: false });
  } catch (error) {
    console.error("Token verification error:", error);
    return NextResponse.json({ authenticated: false });
  }
}
