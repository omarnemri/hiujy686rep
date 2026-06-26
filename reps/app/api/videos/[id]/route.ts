import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const session = await getSession(req);

    const video = await prisma.video.findUnique({
      where: { id },
      include: {
        author: {
          select: {
            id: true, username: true, displayName: true, avatar: true,
            bio: true, isVerified: true,
            _count: { select: { subscribers: true, videos: true } },
          },
        },
        _count: { select: { likes: true, comments: true } },
        moderation: {
          select: { status: true, violationTypes: true },
        },
      },
    });

    if (!video) return NextResponse.json({ error: "Video not found" }, { status: 404 });
    if (video.status !== "PUBLISHED" && video.authorId !== session?.id) {
      return NextResponse.json({ error: "Video not available" }, { status: 403 });
    }

    // Increment view count
    if (video.status === "PUBLISHED") {
      await prisma.video.update({ where: { id }, data: { views: { increment: 1 } } });
    }

    // Check if user liked
    let userLike = null;
    let isSubscribed = false;
    if (session) {
      userLike = await prisma.like.findFirst({
        where: { userId: session.id, videoId: id },
        select: { type: true },
      });
      isSubscribed = !!(await prisma.subscription.findFirst({
        where: { subscriberId: session.id, channelId: video.authorId },
      }));
      await prisma.watchHistory.upsert({
        where: { userId_videoId: { userId: session.id, videoId: id } },
        create: { userId: session.id, videoId: id },
        update: { watchedAt: new Date() },
      });
    }

    return NextResponse.json({ video, userLike, isSubscribed });
  } catch (error) {
    console.error("Get video error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const session = await getSession(req);
    if (!session) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

    const video = await prisma.video.findUnique({ where: { id } });
    if (!video) return NextResponse.json({ error: "Video not found" }, { status: 404 });
    if (video.authorId !== session.id && session.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const { title, description, thumbnailUrl, category, tags, visibility, allowComments } = body;

    const updated = await prisma.video.update({
      where: { id },
      data: { title, description, thumbnailUrl, category, tags, visibility, allowComments },
    });

    return NextResponse.json({ video: updated });
  } catch (error) {
    console.error("Update video error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const session = await getSession(req);
    if (!session) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

    const video = await prisma.video.findUnique({ where: { id } });
    if (!video) return NextResponse.json({ error: "Video not found" }, { status: 404 });
    if (video.authorId !== session.id && session.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await prisma.video.delete({ where: { id } });
    return NextResponse.json({ message: "Video deleted" });
  } catch (error) {
    console.error("Delete video error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
