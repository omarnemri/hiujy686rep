import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q") || "";
    const type = searchParams.get("type") || "all";
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const skip = (page - 1) * limit;

    if (!q.trim()) return NextResponse.json({ videos: [], users: [], total: 0 });

    const results: Record<string, unknown> = {};

    if (type === "all" || type === "videos") {
      const [videos, videoCount] = await Promise.all([
        prisma.video.findMany({
          where: {
            status: "PUBLISHED",
            visibility: "PUBLIC",
            OR: [
              { title: { contains: q, mode: "insensitive" } },
              { description: { contains: q, mode: "insensitive" } },
              { tags: { has: q } },
              { category: { contains: q, mode: "insensitive" } },
            ],
          },
          skip,
          take: limit,
          select: {
            id: true, title: true, thumbnailUrl: true, duration: true,
            views: true, publishedAt: true, category: true,
            author: { select: { id: true, username: true, displayName: true, avatar: true, isVerified: true } },
            _count: { select: { likes: true, comments: true } },
          },
          orderBy: { views: "desc" },
        }),
        prisma.video.count({
          where: {
            status: "PUBLISHED",
            visibility: "PUBLIC",
            OR: [
              { title: { contains: q, mode: "insensitive" } },
              { description: { contains: q, mode: "insensitive" } },
            ],
          },
        }),
      ]);
      results.videos = videos;
      results.videoCount = videoCount;
    }

    if (type === "all" || type === "users") {
      const users = await prisma.user.findMany({
        where: {
          isActive: true,
          OR: [
            { username: { contains: q, mode: "insensitive" } },
            { displayName: { contains: q, mode: "insensitive" } },
          ],
        },
        take: 10,
        select: {
          id: true, username: true, displayName: true, avatar: true, isVerified: true, bio: true,
          _count: { select: { subscribers: true, videos: true } },
        },
      });
      results.users = users;
    }

    return NextResponse.json(results);
  } catch (error) {
    console.error("Search error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
