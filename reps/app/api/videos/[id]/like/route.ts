import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const session = await getSession(req);
    if (!session) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

    const body = await req.json();
    const { type = "LIKE" } = body;

    const existing = await prisma.like.findFirst({
      where: { userId: session.id, videoId: id },
    });

    if (existing) {
      if (existing.type === type) {
        await prisma.like.delete({ where: { id: existing.id } });
        return NextResponse.json({ action: "removed", type });
      } else {
        await prisma.like.update({ where: { id: existing.id }, data: { type } });
        return NextResponse.json({ action: "changed", type });
      }
    }

    await prisma.like.create({ data: { userId: session.id, videoId: id, type } });
    return NextResponse.json({ action: "added", type });
  } catch (error) {
    console.error("Like error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const [likes, dislikes] = await Promise.all([
      prisma.like.count({ where: { videoId: id, type: "LIKE" } }),
      prisma.like.count({ where: { videoId: id, type: "DISLIKE" } }),
    ]);
    return NextResponse.json({ likes, dislikes });
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
