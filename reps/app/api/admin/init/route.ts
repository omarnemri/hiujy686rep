import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

// One-time initialization: promote @REPs to SUPER_ADMIN
// This is safe to call multiple times (idempotent)
export async function POST(req: NextRequest) {
  try {
    const result = await prisma.user.updateMany({
      where: { username: "REPs" },
      data:  { role: "SUPER_ADMIN" },
    });
    return NextResponse.json({ updated: result.count });
  } catch (error) {
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
