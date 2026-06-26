import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession, hasAdminAccess } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const session = await getSession(req);
    if (!session || !hasAdminAccess(session.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const page     = parseInt(searchParams.get("page")     || "1");
    const limit    = parseInt(searchParams.get("limit")    || "50");
    const category = searchParams.get("category") || "";
    const search   = searchParams.get("search")   || "";
    const skip     = (page - 1) * limit;

    const where: any = {};
    if (category) where.category = category;
    if (search)   where.OR = [
      { action:     { contains: search, mode: "insensitive" } },
      { adminName:  { contains: search, mode: "insensitive" } },
      { targetName: { contains: search, mode: "insensitive" } },
    ];

    const [logs, total] = await Promise.all([
      prisma.adminLog.findMany({ where, skip, take: limit, orderBy: { createdAt: "desc" } }),
      prisma.adminLog.count({ where }),
    ]);

    return NextResponse.json({ logs, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
