"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";
import {
  Home, TrendingUp, Compass, Bell, History, Heart, BookmarkIcon,
  Upload, BarChart3, Settings, Shield, Users, HelpCircle,
  Gamepad2, Music, Trophy, Cpu, GraduationCap, Laugh, Globe, Utensils,
} from "lucide-react";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const mainLinks = [
  { href: "/", label: "Home", icon: Home },
  { href: "/trending", label: "Trending", icon: TrendingUp },
  { href: "/explore", label: "Explore", icon: Compass },
];

const categories = [
  { href: "/explore?category=Gaming", label: "Gaming", icon: Gamepad2 },
  { href: "/explore?category=Music", label: "Music", icon: Music },
  { href: "/explore?category=Sports", label: "Sports", icon: Trophy },
  { href: "/explore?category=Technology", label: "Technology", icon: Cpu },
  { href: "/explore?category=Education", label: "Education", icon: GraduationCap },
  { href: "/explore?category=Comedy", label: "Comedy", icon: Laugh },
  { href: "/explore?category=Travel", label: "Travel", icon: Globe },
  { href: "/explore?category=Food", label: "Food", icon: Utensils },
];

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const { user } = useAuth();
  const pathname = usePathname();

  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 bg-black/60 z-30 lg:hidden" onClick={onClose} />
      )}
      <aside className={cn(
        "fixed left-0 top-14 bottom-0 z-40 bg-[var(--bg-base)] overflow-y-auto transition-all duration-200 scrollbar-hide",
        isOpen ? "w-60 translate-x-0" : "-translate-x-full lg:translate-x-0 lg:w-[72px] xl:w-60"
      )}>
        <nav className="py-2 px-2">
          <NavSection>
            {mainLinks.map((link) => (
              <NavLink key={link.href} href={link.href} label={link.label} icon={link.icon}
                active={pathname === link.href} expanded={isOpen} onClick={onClose} />
            ))}
          </NavSection>

          {user && (
            <NavSection label="You">
              <NavLink href="/notifications" label="Notifications" icon={Bell} active={pathname === "/notifications"} expanded={isOpen} onClick={onClose} />
              <NavLink href="/history" label="History" icon={History} active={pathname === "/history"} expanded={isOpen} onClick={onClose} />
              <NavLink href="/liked" label="Liked videos" icon={Heart} active={pathname === "/liked"} expanded={isOpen} onClick={onClose} />
              <NavLink href="/playlists" label="Playlists" icon={BookmarkIcon} active={pathname === "/playlists"} expanded={isOpen} onClick={onClose} />
            </NavSection>
          )}

          {user && (
            <NavSection label="Creator">
              <NavLink href="/upload" label="Upload" icon={Upload} active={pathname === "/upload"} expanded={isOpen} onClick={onClose} />
              <NavLink href="/dashboard" label="Dashboard" icon={BarChart3} active={pathname.startsWith("/dashboard")} expanded={isOpen} onClick={onClose} />
            </NavSection>
          )}

          <NavSection label="Explore">
            {categories.map((cat) => (
              <NavLink key={cat.href} href={cat.href} label={cat.label} icon={cat.icon}
                active={false} expanded={isOpen} onClick={onClose} />
            ))}
          </NavSection>

          {user && (
            <NavSection label="Help">
              <NavLink href="/support" label="Support" icon={HelpCircle} active={pathname.startsWith("/support")} expanded={isOpen} onClick={onClose} />
            </NavSection>
          )}

          {(user?.role === "ADMIN" || user?.role === "MODERATOR" || user?.role === "SUPER_ADMIN") && (
            <NavSection label="Admin">
              <NavLink href="/admin" label="Admin Panel" icon={Shield} active={pathname.startsWith("/admin")} expanded={isOpen} onClick={onClose} />
              <NavLink href="/admin/users" label="Users" icon={Users} active={pathname === "/admin/users"} expanded={isOpen} onClick={onClose} />
            </NavSection>
          )}

          <NavSection>
            <NavLink href="/settings" label="Settings" icon={Settings} active={pathname === "/settings"} expanded={isOpen} onClick={onClose} />
          </NavSection>
        </nav>
      </aside>
    </>
  );
}

function NavSection({ children, label }: { children: React.ReactNode; label?: string }) {
  return (
    <div className="mb-1">
      {label && (
        <p className="hidden xl:block px-3 pt-4 pb-1 text-xs font-semibold text-[var(--text-muted)] tracking-wide">
          {label}
        </p>
      )}
      {!label && <div className="h-2" />}
      <div>{children}</div>
      <div className="mx-2 mt-2 border-b border-[var(--border)]" />
    </div>
  );
}

function NavLink({ href, label, icon: Icon, active, expanded, onClick }: {
  href: string; label: string; icon: React.ElementType;
  active: boolean; expanded: boolean; onClick: () => void;
}) {
  return (
    <Link href={href} onClick={onClick} title={label}
      className={cn(
        "relative flex items-center h-10 rounded-xl transition-all duration-150 group mb-0.5",
        "lg:justify-center xl:justify-start",
        expanded ? "justify-start" : "",
        active
          ? "bg-[var(--hover-bg)] text-[var(--text-primary)]"
          : "text-[var(--text-secondary)] hover:bg-[var(--hover-bg)] hover:text-[var(--text-primary)]"
      )}
    >
      <span className={cn(
        "flex items-center justify-center shrink-0 w-[72px] lg:w-[72px] xl:w-14 transition-colors",
        active ? "text-[var(--text-primary)]" : "text-[var(--text-secondary)] group-hover:text-[var(--text-primary)]"
      )}>
        <Icon className="w-5 h-5" strokeWidth={active ? 2.5 : 1.75} />
      </span>
      <span className={cn(
        "text-[13px] truncate pr-3 transition-all hidden xl:block",
        expanded ? "!block" : "",
        active ? "font-semibold" : "font-normal"
      )}>
        {label}
      </span>
    </Link>
  );
}
