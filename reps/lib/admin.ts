import { prisma } from "./db";
import { NextRequest } from "next/server";

interface LogActionParams {
  adminId: string;
  adminName: string;
  action: string;
  category: "USER" | "VIDEO" | "TICKET" | "SETTINGS" | "MODERATION" | "SYSTEM";
  targetId?: string;
  targetType?: string;
  targetName?: string;
  details?: Record<string, unknown>;
  req?: NextRequest;
}

export async function logAdminAction(params: LogActionParams) {
  try {
    const ipAddress = params.req
      ? params.req.headers.get("x-forwarded-for") ||
        params.req.headers.get("x-real-ip") ||
        "unknown"
      : undefined;

    await prisma.adminLog.create({
      data: {
        adminId:    params.adminId,
        adminName:  params.adminName,
        action:     params.action,
        category:   params.category,
        targetId:   params.targetId,
        targetType: params.targetType,
        targetName: params.targetName,
        details:    params.details as any,
        ipAddress:  ipAddress ?? undefined,
      },
    });
  } catch {
    // Non-critical — never let logging failure break the action
  }
}

export async function seedSuperAdmin() {
  try {
    await prisma.user.updateMany({
      where: { username: "REPs" },
      data: { role: "SUPER_ADMIN" },
    });
  } catch {
    // silent
  }
}

export function getRoleColor(role: string): string {
  switch (role) {
    case "SUPER_ADMIN": return "bg-purple-900/40 text-purple-300 border border-purple-700/50";
    case "ADMIN":       return "bg-red-900/40 text-red-400 border border-red-800/40";
    case "MODERATOR":   return "bg-yellow-900/30 text-yellow-500 border border-yellow-800/30";
    case "CREATOR":     return "bg-zinc-800 text-zinc-300 border border-zinc-700";
    default:            return "bg-zinc-900 text-zinc-500 border border-zinc-800";
  }
}

export function getTicketStatusColor(status: string): string {
  switch (status) {
    case "OPEN":     return "bg-blue-900/40 text-blue-400 border border-blue-800/40";
    case "PENDING":  return "bg-yellow-900/30 text-yellow-500 border border-yellow-800/30";
    case "ANSWERED": return "bg-emerald-900/30 text-emerald-500 border border-emerald-800/30";
    case "CLOSED":   return "bg-zinc-800 text-zinc-500 border border-zinc-700";
    default:         return "bg-zinc-800 text-zinc-500 border border-zinc-700";
  }
}

export function getPriorityColor(priority: string): string {
  switch (priority) {
    case "URGENT": return "text-red-400";
    case "HIGH":   return "text-orange-400";
    case "NORMAL": return "text-zinc-400";
    case "LOW":    return "text-zinc-600";
    default:       return "text-zinc-500";
  }
}
