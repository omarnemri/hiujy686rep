import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession, hasAdminAccess } from "@/lib/auth";
import { logAdminAction } from "@/lib/admin";

export async function GET(req: NextRequest) {
  try {
    const session = await getSession(req);
    if (!session || !hasAdminAccess(session.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const { searchParams } = new URL(req.url);
    const status   = searchParams.get("status")   || "";
    const category = searchParams.get("category") || "";
    const priority = searchParams.get("priority") || "";
    const search   = searchParams.get("search")   || "";
    const page     = parseInt(searchParams.get("page")  || "1");
    const limit    = parseInt(searchParams.get("limit") || "20");
    const skip     = (page - 1) * limit;

    const where: any = {};
    if (status)   where.status   = status;
    if (category) where.category = category;
    if (priority) where.priority = priority;
    if (search)   where.subject  = { contains: search, mode: "insensitive" };

    const [tickets, total] = await Promise.all([
      prisma.supportTicket.findMany({
        where, skip, take: limit,
        orderBy: { updatedAt: "desc" },
        include: {
          user: { select: { id: true, username: true, displayName: true, avatar: true } },
          messages: { orderBy: { createdAt: "desc" }, take: 1 },
          _count: { select: { messages: true } },
        },
      }),
      prisma.supportTicket.count({ where }),
    ]);

    return NextResponse.json({ tickets, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await getSession(req);
    if (!session || !hasAdminAccess(session.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const body = await req.json();
    const { ticketId, action, message, status, priority, assignedToId } = body;

    const ticket = await prisma.supportTicket.findUnique({
      where: { id: ticketId },
      select: { id: true, subject: true, userId: true },
    });
    if (!ticket) return NextResponse.json({ error: "Ticket not found" }, { status: 404 });

    if (action === "reply" && message) {
      await prisma.ticketMessage.create({
        data: { ticketId, authorId: session.id, content: message, isAdminReply: true },
      });
      await prisma.supportTicket.update({
        where: { id: ticketId },
        data: { status: "ANSWERED", updatedAt: new Date() },
      });
    } else if (action === "update_status" && status) {
      await prisma.supportTicket.update({
        where: { id: ticketId },
        data: { status, closedAt: status === "CLOSED" ? new Date() : undefined },
      });
    } else if (action === "update_priority" && priority) {
      await prisma.supportTicket.update({ where: { id: ticketId }, data: { priority } });
    } else if (action === "assign") {
      await prisma.supportTicket.update({ where: { id: ticketId }, data: { assignedToId } });
    }

    await logAdminAction({
      adminId: session.id, adminName: session.username,
      action: `ticket_${action}`, category: "TICKET",
      targetId: ticketId, targetType: "Ticket", targetName: ticket.subject,
      req,
    });

    return NextResponse.json({ message: "Ticket updated" });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
