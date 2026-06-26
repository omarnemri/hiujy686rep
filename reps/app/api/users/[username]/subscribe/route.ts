import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { VERIFICATION_MIN_SUBSCRIBERS, VERIFICATION_MIN_VIEWS } from "@/lib/utils";

async function checkAndUpdateVerification(channelId: string) {
  const channel = await prisma.user.findUnique({
    where: { id: channelId },
    select: {
      isActive: true,
      isVerified: true,
      _count: { select: { subscribers: true, videos: true } },
      videos: { select: { views: true } },
    },
  });
  if (!channel) return;

  const totalViews = channel.videos.reduce((sum, v) => sum + v.views, 0);
  const subsCount = channel._count.subscribers;
  const meetsRequirements =
    channel.isActive &&
    subsCount >= VERIFICATION_MIN_SUBSCRIBERS &&
    totalViews >= VERIFICATION_MIN_VIEWS;

  if (meetsRequirements !== channel.isVerified) {
    await prisma.user.update({
      where: { id: channelId },
      data: { isVerified: meetsRequirements },
    });
  }
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ username: string }> }) {
  try {
    const { username } = await params;
    const session = await getSession(req);
    if (!session) return NextResponse.json({ error: "Not authenticated" }, { status: 401 });

    const channel = await prisma.user.findUnique({ where: { username }, select: { id: true } });
    if (!channel) return NextResponse.json({ error: "User not found" }, { status: 404 });
    if (channel.id === session.id) return NextResponse.json({ error: "Cannot subscribe to yourself" }, { status: 400 });

    const existing = await prisma.subscription.findFirst({
      where: { subscriberId: session.id, channelId: channel.id },
    });

    if (existing) {
      await prisma.subscription.delete({ where: { id: existing.id } });
      await checkAndUpdateVerification(channel.id);
      return NextResponse.json({ subscribed: false });
    }

    await prisma.subscription.create({
      data: { subscriberId: session.id, channelId: channel.id },
    });

    await prisma.notification.create({
      data: {
        recipientId: channel.id,
        type: "NEW_SUBSCRIBER",
        message: `${session.username} subscribed to your channel`,
        triggeredById: session.id,
      },
    });

    await checkAndUpdateVerification(channel.id);
    return NextResponse.json({ subscribed: true });
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
