"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { cn, getInitials } from "@/lib/utils";
import { Home, Compass, Upload, Bell, User } from "lucide-react";

export function MobileBottomNav() {
  const { user } = useAuth();
  const pathname = usePathname();

  const tabs = [
    { href: "/", icon: Home, label: "Home" },
    { href: "/explore", icon: Compass, label: "Explore" },
    { href: "/upload", icon: Upload, label: "Upload" },
    { href: "/notifications", icon: Bell, label: "Alerts" },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 lg:hidden bg-[var(--bg-base)]/95 backdrop-blur-md border-t border-[var(--border)] safe-area-pb">
      <div className="flex items-center h-16">
        {tabs.map(({ href, icon: Icon, label }) => {
          const isActive = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex-1 flex flex-col items-center justify-center gap-1 h-full transition-colors",
                isActive ? "text-[var(--text-primary)]" : "text-[var(--text-muted)] hover:text-[var(--text-secondary)]"
              )}
            >
              <Icon
                className="w-5 h-5"
                strokeWidth={isActive ? 2.5 : 1.75}
              />
              <span className="text-[10px] font-medium">{label}</span>
            </Link>
          );
        })}

        {/* Profile / Sign In */}
        {user ? (
          <Link
            href={`/channel/${user.username}`}
            className={cn(
              "flex-1 flex flex-col items-center justify-center gap-1 h-full transition-colors",
              pathname.startsWith("/channel/") && pathname.includes(user.username)
                ? "text-[var(--text-primary)]"
                : "text-[var(--text-muted)] hover:text-[var(--text-secondary)]"
            )}
          >
            <div className="w-6 h-6 rounded-full bg-zinc-700 flex items-center justify-center text-zinc-100 text-[9px] font-semibold overflow-hidden ring-1 ring-zinc-600">
              {user.avatar ? (
                <img src={user.avatar} alt="" className="w-full h-full object-cover" />
              ) : (
                getInitials(user.displayName)
              )}
            </div>
            <span className="text-[10px] font-medium">You</span>
          </Link>
        ) : (
          <Link
            href="/login"
            className="flex-1 flex flex-col items-center justify-center gap-1 h-full text-[var(--text-muted)] hover:text-[var(--text-secondary)] transition-colors"
          >
            <User className="w-5 h-5" strokeWidth={1.75} />
            <span className="text-[10px] font-medium">Sign In</span>
          </Link>
        )}
      </div>
    </nav>
  );
}
