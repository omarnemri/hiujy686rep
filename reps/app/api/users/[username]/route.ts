import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET(req: NextRequest, { params }: { params: Promise<{ username: string }> }) {
  try {
    const { username } = await params;
    const session = await getSession(req);

    const user = await prisma.user.findUnique({
      where: { username },
      select: {
        id: true, username: true, displayName: true, avatar: true, banner: true,
        bio: true, isVerified: true, role: true, createdAt: true,
        _count: { select: { subscribers: true, subscriptions: true, videos: true } },
      },
    });

    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    let isSubscribed = false;
    if (session) {
      isSubscribed = !!(await prisma.subscription.findFirst({
        where: { subscriberId: session.id, channelId: user.id },
      }));
    }

    return NextResponse.json({ user, isSubscribed });
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ username: string }> }) {
  try {
    const { username } = await params;
    const session = await getSession(req);
    if (!session) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    if (session.username !== username && session.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const { displayName, bio, avatar, banner } = body;

    const user = await prisma.user.update({
      where: { username },
      data: { displayName, bio, avatar, banner },
      select: { id: true, username: true, displayName: true, avatar: true, banner: true, bio: true },
    });

    return NextResponse.json({ user });
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
