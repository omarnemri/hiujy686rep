import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET(req: NextRequest, { params }: { params: Promise<{ username: string }> }) {
  try {
    const { username } = await params;
    const session = await getSession(req);
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const skip = (page - 1) * limit;

    const user = await prisma.user.findUnique({ where: { username }, select: { id: true } });
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    const isOwner = session?.id === user.id;
    const where = {
      authorId: user.id,
      status: isOwner ? undefined : "PUBLISHED" as const,
      visibility: isOwner ? undefined : "PUBLIC" as const,
    };

    const [videos, total] = await Promise.all([
      prisma.video.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        select: {
          id: true, title: true, thumbnailUrl: true, duration: true,
          views: true, status: true, visibility: true, createdAt: true, publishedAt: true,
          _count: { select: { likes: true, comments: true } },
        },
      }),
      prisma.video.count({ where }),
    ]);

    return NextResponse.json({ videos, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
