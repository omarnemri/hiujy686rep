import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const session = await getSession(req);
    if (!session) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

    const likes = await prisma.like.findMany({
      where: { userId: session.id, videoId: { not: null }, type: "LIKE" },
      orderBy: { createdAt: "desc" },
      take: 50,
      include: {
        video: {
          select: {
            id: true, title: true, thumbnailUrl: true, duration: true,
            views: true, publishedAt: true, createdAt: true,
            status: true,
            author: {
              select: { id: true, username: true, displayName: true, avatar: true, isVerified: true },
            },
            _count: { select: { likes: true, comments: true } },
          },
        },
      },
    });

    const videos = likes
      .filter((l) => l.video && l.video.status === "PUBLISHED")
      .map((l) => l.video!);

    return NextResponse.json({ videos });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
