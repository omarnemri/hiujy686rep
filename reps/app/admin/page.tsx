"use client";

import { useState, useEffect } from "react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import Link from "next/link";
import { formatViews } from "@/lib/utils";
import {
  Users, Film, Eye, MessageCircle, AlertTriangle,
  CheckCircle, XCircle, Clock, ArrowUpRight, BarChart3,
  TrendingUp, Flag, MessageSquare, Settings, Scroll, Crown
} from "lucide-react";

export default function AdminPage() {
  const [stats, setStats]   = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/stats").then(r => r.json()).then(d => { setStats(d); setLoading(false); });
    // Ensure @REPs is always SUPER_ADMIN
    fetch("/api/admin/init", { method: "POST" }).catch(() => {});
  }, []);

  const cards = stats ? [
    { label: "Total Users",     value: formatViews(stats.totalUsers),    icon: Users,         href: "/admin/users",      color: "text-blue-400"   },
    { label: "Total Videos",    value: formatViews(stats.totalVideos),   icon: Film,          href: "/admin/videos",     color: "text-emerald-400"},
    { label: "Total Views",     value: formatViews(stats.totalViews),    icon: Eye,           href: null,                color: "text-zinc-400"   },
    { label: "Comments",        value: formatViews(stats.totalComments), icon: MessageCircle, href: null,                color: "text-zinc-400"   },
    { label: "Pending Review",  value: stats.pendingModeration,          icon: AlertTriangle, href: "/admin/moderation", color: "text-yellow-400" },
    { label: "Rejected",        value: stats.rejectedVideos,             icon: XCircle,       href: "/admin/moderation", color: "text-red-400"    },
    { label: "New Users (30d)", value: stats.recentUsers,                icon: TrendingUp,    href: "/admin/users",      color: "text-purple-400" },
    { label: "Published",       value: stats.publishedVideos,            icon: CheckCircle,   href: null,                color: "text-emerald-400"},
  ] : [];

  const quickLinks = [
    { href: "/admin/moderation", label: "Review Pending Videos",  icon: Clock,         badge: stats?.pendingModeration },
    { href: "/admin/users",      label: "Manage Users",           icon: Users,         badge: null },
    { href: "/admin/support",    label: "Support Inbox",          icon: MessageSquare, badge: null },
    { href: "/admin/reports",    label: "User Reports",           icon: Flag,          badge: null },
    { href: "/admin/audit",      label: "Audit Log",              icon: Scroll,        badge: null },
    { href: "/admin/settings",   label: "Platform Settings",      icon: Settings,      badge: null },
  ];

  return (
    <AdminLayout>
      {/* Stat cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {loading
          ? Array.from({ length: 8 }).map((_, i) => <div key={i} className="h-20 rounded-lg skeleton" />)
          : cards.map(({ label, value, icon: Icon, href, color }) => {
              const card = (
                <div className={`bg-zinc-900 rounded-lg border border-zinc-800/60 p-3 sm:p-4 ${href ? "hover:border-zinc-700 transition-all cursor-pointer" : ""}`}>
                  <div className="flex items-center justify-between mb-2">
                    <Icon className={`w-4 h-4 ${color}`} />
                    {href && <ArrowUpRight className="w-3.5 h-3.5 text-zinc-700" />}
                  </div>
                  <p className="text-xl font-bold text-zinc-100 tracking-tight">{value}</p>
                  <p className="text-[10px] text-zinc-600 mt-0.5 tracking-wide">{label}</p>
                </div>
              );
              return href ? <Link key={label} href={href}>{card}</Link> : <div key={label}>{card}</div>;
            })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Quick Actions */}
        <div className="bg-zinc-900 rounded-lg border border-zinc-800/60 p-4">
          <h2 className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-4 flex items-center gap-2">
            <Crown className="w-3.5 h-3.5 text-purple-400" /> Quick Actions
          </h2>
          <div className="space-y-0.5">
            {quickLinks.map(({ href, label, icon: Icon, badge }) => (
              <Link key={href} href={href} className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-zinc-800/60 transition-colors group">
                <Icon className="w-3.5 h-3.5 text-zinc-600 group-hover:text-zinc-300 transition-colors shrink-0" />
                <span className="flex-1 text-sm text-zinc-400 group-hover:text-zinc-200 transition-colors">{label}</span>
                {badge != null && badge > 0 && (
                  <span className="px-1.5 py-0.5 bg-red-900/60 text-red-400 text-[10px] rounded font-bold border border-red-800/40">{badge}</span>
                )}
                <ArrowUpRight className="w-3.5 h-3.5 text-zinc-700 group-hover:text-zinc-500 transition-colors" />
              </Link>
            ))}
          </div>
        </div>

        {/* Platform Health */}
        <div className="bg-zinc-900 rounded-lg border border-zinc-800/60 p-4">
          <h2 className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-4 flex items-center gap-2">
            <BarChart3 className="w-3.5 h-3.5 text-zinc-500" /> Platform Health
          </h2>
          <div className="space-y-5">
            {[
              { label: "Approval Rate",  value: stats ? (stats.publishedVideos / Math.max(stats.totalVideos, 1)) * 100 : 0, color: "bg-emerald-500" },
              { label: "Rejection Rate", value: stats ? (stats.rejectedVideos  / Math.max(stats.totalVideos, 1)) * 100 : 0, color: "bg-red-500"     },
              { label: "Pending",        value: stats ? (stats.pendingModeration / Math.max(stats.totalVideos, 1)) * 100 : 0, color: "bg-yellow-500" },
            ].map(({ label, value, color }) => (
              <div key={label}>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-zinc-500">{label}</span>
                  <span className="font-semibold text-zinc-300">{Math.round(value)}%</span>
                </div>
                <div className="w-full bg-zinc-800 rounded-full h-1">
                  <div className={`${color} h-1 rounded-full`} style={{ width: `${Math.min(value, 100)}%` }} />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 pt-4 border-t border-zinc-800/60 grid grid-cols-3 gap-3">
            {[
              { label: "Storage",  value: "Coming Soon", color: "text-zinc-500" },
              { label: "Revenue",  value: "Coming Soon", color: "text-zinc-500" },
              { label: "Online",   value: `${stats?.activeSessions ?? "—"}`, color: "text-emerald-400" },
            ].map(({ label, value, color }) => (
              <div key={label} className="text-center">
                <p className={`text-sm font-bold ${color}`}>{value}</p>
                <p className="text-[10px] text-zinc-600 mt-0.5">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
