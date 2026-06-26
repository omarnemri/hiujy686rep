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
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const skip = (page - 1) * limit;

    const [reports, total] = await Promise.all([
      prisma.moderationReport.findMany({
        where: { status: status as "PENDING" | "APPROVED" | "REJECTED" | "NEEDS_REVIEW" | "APPEALED" },
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        include: {
          video: {
            include: {
              author: { select: { id: true, username: true, displayName: true, avatar: true } },
            },
          },
        },
      }),
      prisma.moderationReport.count({
        where: { status: status as "PENDING" | "APPROVED" | "REJECTED" | "NEEDS_REVIEW" | "APPEALED" },
      }),
    ]);

    return NextResponse.json({ reports, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await getSession(req);
    if (!session || (session.role !== "ADMIN" && session.role !== "MODERATOR")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const { reportId, action, notes } = body;

    const report = await prisma.moderationReport.findUnique({
      where: { id: reportId },
      include: { video: { select: { authorId: true, title: true } } },
    });

    if (!report) return NextResponse.json({ error: "Report not found" }, { status: 404 });

    const newStatus = action === "approve" ? "APPROVED" : "REJECTED";
    const videoStatus = action === "approve" ? "PUBLISHED" : "REJECTED";

    await prisma.moderationReport.update({
      where: { id: reportId },
      data: {
        status: newStatus,
        reviewedAt: new Date(),
        reviewNotes: notes,
        reviewedById: session.id,
      },
    });

    await prisma.video.update({
      where: { id: report.videoId },
      data: {
        status: videoStatus,
        publishedAt: action === "approve" ? new Date() : null,
      },
    });

    await prisma.notification.create({
      data: {
        recipientId: report.video.authorId,
        type: action === "approve" ? "VIDEO_APPROVED" : "VIDEO_REJECTED",
        message: action === "approve"
          ? `Your video "${report.video.title}" has been approved!`
          : `Your video "${report.video.title}" was rejected. ${notes || ""}`,
        videoId: report.videoId,
      },
    });

    await prisma.moderationLog.create({
      data: {
        action: `MANUAL_${newStatus}`,
        details: { notes, reportId },
        moderatorId: session.id,
        videoId: report.videoId,
      },
    });

    return NextResponse.json({ message: "Moderation action applied" });
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
