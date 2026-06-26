import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const skip = (page - 1) * limit;

    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

    const where: Record<string, unknown> = {
      status: "PUBLISHED",
      visibility: "PUBLIC",
      publishedAt: { gte: sevenDaysAgo },
    };
    if (category) where.category = category;

    const videos = await prisma.video.findMany({
      where,
      orderBy: [{ views: "desc" }, { publishedAt: "desc" }],
      skip,
      take: limit,
      select: {
        id: true, title: true, thumbnailUrl: true, duration: true,
        views: true, publishedAt: true, category: true,
        author: { select: { id: true, username: true, displayName: true, avatar: true, isVerified: true } },
        _count: { select: { likes: true, comments: true } },
      },
    });

    return NextResponse.json({ videos });
  } catch (error) {
    console.error("Trending error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
