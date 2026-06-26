import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { hashPassword, generateToken } from "@/lib/auth";
import { validateEmail, validateUsername } from "@/lib/utils";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, username, displayName, password } = body;

    if (!email || !username || !displayName || !password) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 });
    }
    if (!validateEmail(email)) {
      return NextResponse.json({ error: "Invalid email address" }, { status: 400 });
    }
    if (!validateUsername(username)) {
      return NextResponse.json({ error: "Username must be 3-30 chars, letters/numbers/underscore only" }, { status: 400 });
    }
    if (password.length < 8) {
      return NextResponse.json({ error: "Password must be at least 8 characters" }, { status: 400 });
    }

    const existing = await prisma.user.findFirst({
      where: { OR: [{ email }, { username }] },
    });
    if (existing) {
      if (existing.email === email) return NextResponse.json({ error: "Email already registered" }, { status: 409 });
      return NextResponse.json({ error: "Username already taken" }, { status: 409 });
    }

    const hashedPassword = await hashPassword(password);
    const user = await prisma.user.create({
      data: { email, username, displayName, password: hashedPassword, role: "USER" },
      select: { id: true, email: true, username: true, displayName: true, avatar: true, role: true },
    });

    const token = generateToken({ userId: user.id, email: user.email, username: user.username, role: user.role });

    const res = NextResponse.json({ user, token }, { status: 201 });
    res.cookies.set("reps-token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 30,
      path: "/",
    });
    return res;
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
