import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession, hasAdminAccess } from "@/lib/auth";
import { logAdminAction } from "@/lib/admin";
import { hashPassword } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const session = await getSession(req);
    if (!session || !hasAdminAccess(session.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const page   = parseInt(searchParams.get("page")   || "1");
    const limit  = parseInt(searchParams.get("limit")  || "20");
    const search = searchParams.get("search") || "";
    const role   = searchParams.get("role")   || "";
    const status = searchParams.get("status") || "";
    const skip   = (page - 1) * limit;

    const where: any = {};
    if (search) {
      where.OR = [
        { username:    { contains: search, mode: "insensitive" } },
        { email:       { contains: search, mode: "insensitive" } },
        { displayName: { contains: search, mode: "insensitive" } },
      ];
    }
    if (role)   where.role     = role;
    if (status === "banned")   where.isBanned  = true;
    if (status === "inactive") where.isActive  = false;
    if (status === "active")   { where.isActive = true; where.isBanned = false; }

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: "desc" },
        select: {
          id: true, email: true, username: true, displayName: true,
          avatar: true, role: true, isActive: true, isVerified: true,
          isBanned: true, banReason: true, createdAt: true,
          _count: { select: { videos: true, subscribers: true, sessions: true } },
        },
      }),
      prisma.user.count({ where }),
    ]);

    return NextResponse.json({ users, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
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
    const { userId, action, role, reason, password, displayName, email, username } = body;

    const target = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, username: true, displayName: true, role: true, isActive: true, isBanned: true, isVerified: true },
    });
    if (!target) return NextResponse.json({ error: "User not found" }, { status: 404 });

    // Protect SUPER_ADMIN from being modified by non-SUPER_ADMINs
    if (target.role === "SUPER_ADMIN" && session.role !== "SUPER_ADMIN") {
      return NextResponse.json({ error: "Cannot modify Super Admin" }, { status: 403 });
    }
    // Can't assign SUPER_ADMIN unless you are one
    if (role === "SUPER_ADMIN" && session.role !== "SUPER_ADMIN") {
      return NextResponse.json({ error: "Only Super Admin can grant Super Admin" }, { status: 403 });
    }

    let logAction = action;
    let updateData: any = {};

    switch (action) {
      case "toggle_active":
        updateData = { isActive: !target.isActive };
        logAction  = target.isActive ? "disable_account" : "enable_account";
        break;
      case "ban":
        updateData = { isBanned: true, isActive: false, banReason: reason || "Violated platform rules" };
        logAction  = "ban_user";
        break;
      case "unban":
        updateData = { isBanned: false, isActive: true, banReason: null };
        logAction  = "unban_user";
        break;
      case "set_role":
        if (!role) return NextResponse.json({ error: "Role required" }, { status: 400 });
        updateData = { role };
        logAction  = "change_role";
        break;
      case "verify":
        updateData = { isVerified: true };
        logAction  = "grant_verification";
        break;
      case "unverify":
        updateData = { isVerified: false };
        logAction  = "remove_verification";
        break;
      case "reset_password":
        if (!password) return NextResponse.json({ error: "Password required" }, { status: 400 });
        updateData = { password: await hashPassword(password) };
        logAction  = "reset_password";
        break;
      case "edit_profile":
        if (displayName) updateData.displayName = displayName;
        if (email)       updateData.email       = email;
        if (username)    updateData.username    = username;
        logAction = "edit_profile";
        break;
      case "delete":
        await prisma.user.delete({ where: { id: userId } });
        await logAdminAction({
          adminId: session.id, adminName: session.username,
          action: "delete_user", category: "USER",
          targetId: userId, targetType: "User", targetName: target.username,
          req,
        });
        return NextResponse.json({ message: "User deleted" });
      case "force_logout":
        await prisma.session.deleteMany({ where: { userId } });
        logAction = "force_logout";
        break;
      default:
        return NextResponse.json({ error: "Unknown action" }, { status: 400 });
    }

    if (Object.keys(updateData).length > 0) {
      await prisma.user.update({ where: { id: userId }, data: updateData });
    }

    await logAdminAction({
      adminId: session.id, adminName: session.username,
      action: logAction, category: "USER",
      targetId: userId, targetType: "User", targetName: target.username,
      details: { reason, role },
      req,
    });

    return NextResponse.json({ message: "User updated" });
  } catch (error: any) {
    if (error?.code === "P2002") return NextResponse.json({ error: "Username or email already taken" }, { status: 409 });
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
