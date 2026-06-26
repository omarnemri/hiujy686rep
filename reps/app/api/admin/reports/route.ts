import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const session = await getSession(req);
    if (!session || (session.role !== "ADMIN" && session.role !== "MODERATOR")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status") || "PENDING";

    const reports = await prisma.report.findMany({
      where: { status: status as "PENDING" | "REVIEWING" | "RESOLVED" | "DISMISSED" },
      orderBy: { createdAt: "desc" },
      take: 50,
      include: {
        reporter: {
          select: { id: true, username: true, displayName: true, avatar: true },
        },
        video: {
          select: {
            id: true, title: true, thumbnailUrl: true,
            author: {
              select: { id: true, username: true, displayName: true, avatar: true },
            },
          },
        },
      },
    });

    return NextResponse.json({ reports });
  } catch (error) {
    console.error("Admin reports error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await getSession(req);
    if (!session || (session.role !== "ADMIN" && session.role !== "MODERATOR")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { reportId, action } = await req.json();
    if (!reportId || !action) {
      return NextResponse.json({ error: "Missing reportId or action" }, { status: 400 });
    }

    const newStatus = action === "resolve" ? "RESOLVED" : "DISMISSED";

    await prisma.report.update({
      where: { id: reportId },
      data: { status: newStatus, resolvedAt: new Date() },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Admin report action error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
