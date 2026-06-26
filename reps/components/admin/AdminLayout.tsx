"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { AppLayout } from "@/components/layout/AppLayout";
import {
  Shield, Users, Film, Flag, Settings, MessageSquare,
  ClipboardList, BarChart3, ChevronRight, Crown, AlertTriangle, Scroll
} from "lucide-react";

const NAV = [
  { href: "/admin",            label: "Dashboard",     icon: BarChart3,     exact: true },
  { href: "/admin/users",      label: "Users",         icon: Users          },
  { href: "/admin/videos",     label: "Videos",        icon: Film           },
  { href: "/admin/moderation", label: "Moderation",    icon: AlertTriangle  },
  { href: "/admin/reports",    label: "Reports",       icon: Flag           },
  { href: "/admin/support",    label: "Support Inbox", icon: MessageSquare  },
  { href: "/admin/settings",   label: "Settings",      icon: Settings       },
  { href: "/admin/audit",      label: "Audit Log",     icon: Scroll         },
];

const ROLE_BADGE: Record<string, { label: string; cls: string }> = {
  SUPER_ADMIN: { label: "Super Admin", cls: "bg-purple-900/50 text-purple-300 border border-purple-700/50" },
  ADMIN:       { label: "Admin",       cls: "bg-red-900/40 text-red-400 border border-red-800/40" },
  MODERATOR:   { label: "Moderator",   cls: "bg-yellow-900/30 text-yellow-500 border border-yellow-800/30" },
};

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const path = usePathname();

  if (!user || !["ADMIN", "SUPER_ADMIN", "MODERATOR"].includes(user.role)) {
    return (
      <AppLayout>
        <div className="text-center py-24 max-w-sm mx-auto">
          <div className="w-14 h-14 rounded-2xl bg-red-900/20 border border-red-800/40 flex items-center justify-center mx-auto mb-5">
            <Shield className="w-6 h-6 text-red-500" />
          </div>
          <h2 className="text-base font-bold text-zinc-100 mb-2">Access Denied</h2>
          <p className="text-zinc-500 text-sm">You do not have permission to access the Admin Panel.</p>
          <Link href="/" className="inline-block mt-6 px-5 py-2 rounded-full bg-zinc-800 text-zinc-300 text-sm hover:bg-zinc-700 transition-colors">
            Return Home
          </Link>
        </div>
      </AppLayout>
    );
  }

  const badge = ROLE_BADGE[user.role];

  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center">
              {user.role === "SUPER_ADMIN"
                ? <Crown className="w-4 h-4 text-purple-400" />
                : <Shield className="w-4 h-4 text-red-500" />
              }
            </div>
            <div>
              <h1 className="text-sm font-bold text-zinc-100 tracking-tight">Admin Panel</h1>
              <p className="text-[11px] text-zinc-600">Logged in as @{user.username}</p>
            </div>
          </div>
          {badge && (
            <span className={`text-[10px] font-semibold px-2.5 py-1 rounded-full tracking-wide ${badge.cls}`}>
              {badge.label}
            </span>
          )}
        </div>

        <div className="flex gap-6">
          {/* Sidebar */}
          <nav className="w-44 shrink-0 hidden md:block">
            <div className="bg-zinc-950 border border-zinc-800/60 rounded-xl p-1.5 space-y-0.5 sticky top-20">
              {NAV.map(({ href, label, icon: Icon, exact }) => {
                const active = exact ? path === href : path.startsWith(href);
                return (
                  <Link
                    key={href}
                    href={href}
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-all group ${
                      active
                        ? "bg-zinc-800 text-zinc-100"
                        : "text-zinc-500 hover:text-zinc-300 hover:bg-zinc-900"
                    }`}
                  >
                    <Icon className={`w-3.5 h-3.5 shrink-0 ${active ? "text-zinc-300" : "text-zinc-600 group-hover:text-zinc-400"}`} />
                    <span className="flex-1">{label}</span>
                    {active && <ChevronRight className="w-3 h-3 text-zinc-600" />}
                  </Link>
                );
              })}
            </div>
          </nav>

          {/* Mobile tab strip */}
          <div className="md:hidden flex gap-1 overflow-x-auto scrollbar-hide mb-4 pb-1 -mx-3 px-3 w-full">
            {NAV.map(({ href, label, icon: Icon, exact }) => {
              const active = exact ? path === href : path.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-medium whitespace-nowrap transition-all shrink-0 ${
                    active ? "bg-zinc-800 text-zinc-100" : "text-zinc-500 hover:text-zinc-300 bg-zinc-900"
                  }`}
                >
                  <Icon className="w-3 h-3" />{label}
                </Link>
              );
            })}
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            {children}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
