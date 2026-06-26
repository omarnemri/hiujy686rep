import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSession(req);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id } = await params;
    const ticket = await prisma.supportTicket.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, username: true, displayName: true, avatar: true } },
        messages: {
          orderBy: { createdAt: "asc" },
          include: { author: { select: { id: true, username: true, displayName: true, avatar: true, role: true } } },
        },
      },
    });

    if (!ticket) return NextResponse.json({ error: "Ticket not found" }, { status: 404 });
    if (ticket.userId !== session.id && !["ADMIN","SUPER_ADMIN","MODERATOR"].includes(session.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json({ ticket });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await getSession(req);
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id } = await params;
    const ticket = await prisma.supportTicket.findUnique({ where: { id } });

    if (!ticket) return NextResponse.json({ error: "Ticket not found" }, { status: 404 });
    if (ticket.userId !== session.id && !["ADMIN","SUPER_ADMIN","MODERATOR"].includes(session.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    if (ticket.status === "CLOSED") {
      return NextResponse.json({ error: "Ticket is closed" }, { status: 400 });
    }

    const body = await req.json();
    const { message } = body;
    if (!message?.trim()) return NextResponse.json({ error: "Message required" }, { status: 400 });

    const isAdmin = ["ADMIN","SUPER_ADMIN","MODERATOR"].includes(session.role);
    const msg = await prisma.ticketMessage.create({
      data: { ticketId: id, authorId: session.id, content: message.trim(), isAdminReply: isAdmin },
      include: { author: { select: { id: true, username: true, displayName: true, avatar: true, role: true } } },
    });

    await prisma.supportTicket.update({
      where: { id },
      data: { status: isAdmin ? "ANSWERED" : "PENDING", updatedAt: new Date() },
    });

    return NextResponse.json({ message: msg }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
