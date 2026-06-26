import { prisma } from "./db";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { NextRequest } from "next/server";

const JWT_SECRET = process.env.JWT_SECRET || "reps-fallback-secret";

export interface TokenPayload {
  userId: string;
  email: string;
  username: string;
  role: string;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function generateToken(payload: TokenPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "30d" });
}

export function verifyToken(token: string): TokenPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as TokenPayload;
  } catch {
    return null;
  }
}

export async function getSession(req?: NextRequest) {
  try {
    let token: string | undefined;
    if (req) {
      token = req.cookies.get("reps-token")?.value;
      if (!token) {
        const auth = req.headers.get("authorization");
        if (auth?.startsWith("Bearer ")) token = auth.slice(7);
      }
    } else {
      const cookieStore = await cookies();
      token = cookieStore.get("reps-token")?.value;
    }
    if (!token) return null;
    const payload = verifyToken(token);
    if (!payload) return null;
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: {
        id: true, email: true, username: true, displayName: true,
        avatar: true, role: true, isVerified: true, isActive: true, isBanned: true,
      },
    });
    if (!user || !user.isActive || user.isBanned) return null;
    return user;
  } catch {
    return null;
  }
}

export function isSuperAdmin(role: string) {
  return role === "SUPER_ADMIN";
}

export function isAdmin(role: string) {
  return role === "ADMIN" || role === "SUPER_ADMIN";
}

export function isModerator(role: string) {
  return role === "ADMIN" || role === "MODERATOR" || role === "SUPER_ADMIN";
}

export function hasAdminAccess(role: string) {
  return ["ADMIN", "MODERATOR", "SUPER_ADMIN"].includes(role);
}
