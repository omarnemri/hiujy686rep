import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const skip = (page - 1) * limit;

    const [comments, total] = await Promise.all([
      prisma.comment.findMany({
        where: { videoId: id, parentId: null, isDeleted: false },
        orderBy: [{ isPinned: "desc" }, { createdAt: "desc" }],
        skip,
        take: limit,
        include: {
          author: { select: { id: true, username: true, displayName: true, avatar: true, isVerified: true } },
          replies: {
            where: { isDeleted: false },
            take: 3,
            include: {
              author: { select: { id: true, username: true, displayName: true, avatar: true, isVerified: true } },
              _count: { select: { likes: true, replies: true } },
            },
          },
          _count: { select: { likes: true, replies: true } },
        },
      }),
      prisma.comment.count({ where: { videoId: id, parentId: null, isDeleted: false } }),
    ]);

    return NextResponse.json({ comments, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const session = await getSession(req);
    if (!session) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

    const body = await req.json();
    const { content, parentId } = body;

    if (!content?.trim()) return NextResponse.json({ error: "Comment cannot be empty" }, { status: 400 });
    if (content.length > 2000) return NextResponse.json({ error: "Comment too long" }, { status: 400 });

    const video = await prisma.video.findUnique({ where: { id }, select: { allowComments: true, authorId: true } });
    if (!video) return NextResponse.json({ error: "Video not found" }, { status: 404 });
    if (!video.allowComments) return NextResponse.json({ error: "Comments are disabled" }, { status: 403 });

    const comment = await prisma.comment.create({
      data: { content: content.trim(), authorId: session.id, videoId: id, parentId: parentId || null },
      include: {
        author: { select: { id: true, username: true, displayName: true, avatar: true, isVerified: true } },
        _count: { select: { likes: true, replies: true } },
      },
    });

    // Notify video author
    if (video.authorId !== session.id) {
      await prisma.notification.create({
        data: {
          recipientId: video.authorId,
          type: "NEW_COMMENT",
          message: `${session.username} commented on your video`,
          triggeredById: session.id,
          videoId: id,
        },
      });
    }

    return NextResponse.json({ comment }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
