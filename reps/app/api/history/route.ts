import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const session = await getSession(req);
    if (!session) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

    const history = await prisma.watchHistory.findMany({
      where: { userId: session.id },
      orderBy: { watchedAt: "desc" },
      take: 50,
      include: {
        video: {
          select: {
            id: true, title: true, thumbnailUrl: true, duration: true,
            views: true, publishedAt: true, createdAt: true,
            author: {
              select: { id: true, username: true, displayName: true, avatar: true, isVerified: true },
            },
            _count: { select: { likes: true, comments: true } },
          },
        },
      },
    });

    const videos = history
      .filter((h) => h.video.id)
      .map((h) => h.video);

    return NextResponse.json({ videos });
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
