import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const session = await getSession(req);
    if (!session) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

    const playlists = await prisma.playlist.findMany({
      where: { authorId: session.id },
      orderBy: { updatedAt: "desc" },
      include: {
        _count: { select: { items: true } },
        items: {
          take: 1,
          orderBy: { position: "asc" },
          include: {
            video: {
              select: { id: true, thumbnailUrl: true },
            },
          },
        },
      },
    });

    return NextResponse.json({ playlists });
  } catch (error) {
    console.error("Playlists error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
