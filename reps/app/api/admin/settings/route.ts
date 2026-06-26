import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession, isSuperAdmin, isAdmin } from "@/lib/auth";
import { logAdminAction } from "@/lib/admin";

const DEFAULT_SETTINGS = [
  { key: "site_name",           value: "REPs",     type: "string",  label: "Site Name",              category: "general" },
  { key: "registration_open",   value: "true",     type: "boolean", label: "Allow Registration",     category: "general" },
  { key: "uploads_enabled",     value: "true",     type: "boolean", label: "Allow Uploads",          category: "general" },
  { key: "comments_enabled",    value: "true",     type: "boolean", label: "Allow Comments",         category: "general" },
  { key: "maintenance_mode",    value: "false",    type: "boolean", label: "Maintenance Mode",       category: "general" },
  { key: "max_upload_size_mb",  value: "500",      type: "number",  label: "Max Upload Size (MB)",   category: "uploads" },
  { key: "allowed_formats",     value: "mp4,webm,mov,avi", type: "string", label: "Allowed Video Formats", category: "uploads" },
  { key: "verify_min_subs",     value: "100000",   type: "number",  label: "Verification Min Subscribers", category: "verification" },
  { key: "verify_min_views",    value: "1000000",  type: "number",  label: "Verification Min Views",  category: "verification" },
];

export async function GET(req: NextRequest) {
  try {
    const session = await getSession(req);
    if (!session || !isAdmin(session.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Seed defaults if not yet in DB
    for (const s of DEFAULT_SETTINGS) {
      await prisma.platformSetting.upsert({
        where:  { key: s.key },
        update: {},
        create: s,
      });
    }

    const settings = await prisma.platformSetting.findMany({ orderBy: [{ category: "asc" }, { label: "asc" }] });
    return NextResponse.json({ settings });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const session = await getSession(req);
    if (!session || !isAdmin(session.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const { key, value } = body;

    const updated = await prisma.platformSetting.update({
      where: { key },
      data:  { value: String(value) },
    });

    await logAdminAction({
      adminId: session.id, adminName: session.username,
      action: `update_setting:${key}`, category: "SETTINGS",
      targetId: key, targetType: "Setting", targetName: key,
      details: { value },
      req,
    });

    return NextResponse.json({ setting: updated });
  } catch {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
