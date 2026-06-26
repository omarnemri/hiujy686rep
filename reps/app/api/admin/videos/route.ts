import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession, hasAdminAccess } from "@/lib/auth";
import { logAdminAction } from "@/lib/admin";

export async function GET(req: NextRequest) {
  try {
    const session = await getSession(req);
    if (!session || !hasAdminAccess(session.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || "";
    const status = searchParams.get("status") || "";
    const limit  = Math.min(parseInt(searchParams.get("limit") || "50"), 100);
    const page   = parseInt(searchParams.get("page") || "1");
    const skip   = (page - 1) * limit;

    const where: Record<string, unknown> = {};
    if (status) where.status = status;
    if (search) where.title  = { contains: search, mode: "insensitive" };

    const [videos, total] = await Promise.all([
      prisma.video.findMany({
        where, orderBy: { createdAt: "desc" }, take: limit, skip,
        select: {
          id: true, title: true, thumbnailUrl: true, duration: true,
          views: true, status: true, visibility: true, isFeatured: true,
          createdAt: true, publishedAt: true,
          author: { select: { id: true, username: true, displayName: true, avatar: true } },
          _count: { select: { likes: true, comments: true } },
        },
      }),
      prisma.video.count({ where }),
    ]);

    return NextResponse.json({ videos, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await getSession(req);
    if (!session || !hasAdminAccess(session.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const body = await req.json();
    const { videoId, action, title, description, visibility, status, category } = body;

    const video = await prisma.video.findUnique({
      where: { id: videoId },
      select: { id: true, title: true },
    });
    if (!video) return NextResponse.json({ error: "Video not found" }, { status: 404 });

    let updateData: any = {};
    switch (action) {
      case "edit":
        if (title !== undefined)       updateData.title       = title;
        if (description !== undefined) updateData.description = description;
        if (visibility)                updateData.visibility  = visibility;
        if (status)                    updateData.status      = status;
        if (category !== undefined)    updateData.category    = category;
        break;
      case "delete":   updateData = { status: "REMOVED" };  break;
      case "restore":  updateData = { status: "PUBLISHED" }; break;
      case "feature":  updateData = { isFeatured: true };   break;
      case "unfeature":updateData = { isFeatured: false };  break;
      case "approve":  updateData = { status: "PUBLISHED" }; break;
      case "reject":   updateData = { status: "REJECTED" };  break;
      default: return NextResponse.json({ error: "Unknown action" }, { status: 400 });
    }

    if (Object.keys(updateData).length > 0) {
      await prisma.video.update({ where: { id: videoId }, data: updateData });
    }

    await logAdminAction({
      adminId: session.id, adminName: session.username,
      action, category: "VIDEO",
      targetId: videoId, targetType: "Video", targetName: video.title,
      details: { visibility, status, title },
      req,
    });

    return NextResponse.json({ message: "Video updated" });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
