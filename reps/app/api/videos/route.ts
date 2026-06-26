import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { runModerationPipeline } from "@/lib/moderation";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const category = searchParams.get("category");
    const sort = searchParams.get("sort") || "recent";

    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = {
      status: "PUBLISHED",
      visibility: "PUBLIC",
    };
    if (category) where.category = category;

    const orderBy =
      sort === "popular" ? { views: "desc" as const }
      : sort === "trending" ? { views: "desc" as const }
      : { publishedAt: "desc" as const };

    const [videos, total] = await Promise.all([
      prisma.video.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        select: {
          id: true, title: true, thumbnailUrl: true, duration: true,
          views: true, createdAt: true, publishedAt: true, category: true,
          author: {
            select: { id: true, username: true, displayName: true, avatar: true, isVerified: true },
          },
          _count: { select: { likes: true, comments: true } },
        },
      }),
      prisma.video.count({ where }),
    ]);

    return NextResponse.json({
      videos,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error("Videos error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSession(req);
    if (!session) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

    const body = await req.json();
    const { title, description, thumbnailUrl, videoUrl, duration, category, tags, visibility } = body;

    if (!title || !videoUrl) {
      return NextResponse.json({ error: "Title and video URL are required" }, { status: 400 });
    }

    const video = await prisma.video.create({
      data: {
        title,
        description,
        thumbnailUrl,
        videoUrl,
        duration: duration ? parseInt(duration) : null,
        category,
        tags: tags || [],
        visibility: visibility || "PUBLIC",
        status: "PUBLISHED",
        publishedAt: new Date(),
        authorId: session.id,
      },
    });

    // Run AI moderation asynchronously — may revoke if violations found
    Promise.resolve().then(() =>
      runModerationPipeline(video.id, videoUrl, title, description || "").catch((e) =>
        console.error("Moderation pipeline failed:", e)
      )
    );

    return NextResponse.json({ video }, { status: 201 });
  } catch (error) {
    console.error("Create video error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
