import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const session = await getSession(req);
    if (!session) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

    const [
      totalVideos, totalViews, totalLikes, totalComments,
      totalSubscribers, recentVideos,
    ] = await Promise.all([
      prisma.video.count({ where: { authorId: session.id } }),
      prisma.video.aggregate({ where: { authorId: session.id }, _sum: { views: true } }),
      prisma.like.count({
        where: { video: { authorId: session.id }, type: "LIKE" },
      }),
      prisma.comment.count({ where: { video: { authorId: session.id } } }),
      prisma.subscription.count({ where: { channelId: session.id } }),
      prisma.video.findMany({
        where: { authorId: session.id },
        take: 5,
        orderBy: { createdAt: "desc" },
        select: {
          id: true, title: true, thumbnailUrl: true, views: true,
          status: true, createdAt: true,
          _count: { select: { likes: true, comments: true } },
        },
      }),
    ]);

    return NextResponse.json({
      totalVideos,
      totalViews: totalViews._sum.views || 0,
      totalLikes,
      totalComments,
      totalSubscribers,
      recentVideos,
    });
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
