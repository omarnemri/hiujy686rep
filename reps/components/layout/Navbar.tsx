"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import { Logo } from "@/components/ui/Logo";
import { getInitials } from "@/lib/utils";
import { Search, Upload, Bell, Menu, Sun, Moon, ChevronDown, User, Settings, LogOut, Shield, BarChart3, X, ArrowLeft } from "lucide-react";

export function Navbar({ onMenuToggle }: { onMenuToggle: () => void }) {
  const { user, logout } = useAuth();
  const { resolvedTheme, setTheme } = useTheme();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [notifCount] = useState(0);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const mobileSearchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  useEffect(() => {
    if (mobileSearchOpen) {
      setTimeout(() => mobileSearchRef.current?.focus(), 100);
    }
  }, [mobileSearchOpen]);

  const isDark = resolvedTheme === "dark";

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setMobileSearchOpen(false);
    }
  };

  if (mobileSearchOpen) {
    return (
      <nav className="fixed top-0 left-0 right-0 z-50 h-14 bg-[var(--bg-base)]/95 backdrop-blur-md border-b border-[var(--border)]">
        <form onSubmit={handleSearch} className="flex items-center h-full px-3 gap-2">
          <button
            type="button"
            onClick={() => setMobileSearchOpen(false)}
            className="p-2 rounded-full hover:bg-[var(--hover-bg)] transition-colors text-[var(--text-muted)]"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex items-center h-10 w-full rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] overflow-hidden focus-within:border-[var(--text-muted)] focus-within:bg-[var(--bg-surface)] focus-within:shadow-md transition-all duration-200">
            <input
              ref={mobileSearchRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search videos, creators..."
              className="flex-1 h-full pl-4 pr-2 bg-transparent text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none text-sm"
            />
            {searchQuery && (
              <button type="button" onClick={() => setSearchQuery("")} className="p-2 text-[var(--text-muted)]">
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <button
            type="submit"
            className="p-2 rounded-full bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
          >
            <Search className="w-4 h-4" />
          </button>
        </form>
      </nav>
    );
  }

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 h-14 bg-[var(--bg-base)]/95 backdrop-blur-md border-b border-[var(--border)]">
      <div className="flex items-center h-full px-3 md:px-4 gap-2 md:gap-4">
        <button
          onClick={onMenuToggle}
          className="p-2 rounded-full hover:bg-[var(--hover-bg)] transition-colors text-[var(--text-muted)] hover:text-[var(--text-primary)] shrink-0"
          aria-label="Toggle sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>

        <Link href="/" className="shrink-0"><Logo size="sm" /></Link>

        {/* Desktop search bar */}
        <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-2xl mx-auto">
          <div className="flex items-center h-10 w-full rounded-full border border-[var(--border)] bg-[var(--bg-elevated)] overflow-hidden focus-within:border-[var(--text-muted)] focus-within:bg-[var(--bg-surface)] focus-within:shadow-md transition-all duration-200 shadow-sm">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search"
              className="flex-1 h-full pl-5 pr-2 bg-transparent text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none text-sm"
            />
            <button
              type="submit"
              className="h-full px-4 bg-transparent hover:text-[var(--text-primary)] transition-colors flex items-center justify-center text-[var(--text-muted)] shrink-0"
              aria-label="Search"
            >
              <Search className="w-4 h-4" />
            </button>
          </div>
        </form>

        {/* Spacer on mobile */}
        <div className="flex-1 md:hidden" />

        <div className="flex items-center gap-0.5 md:gap-1 shrink-0">
          {/* Mobile search icon */}
          <button
            onClick={() => setMobileSearchOpen(true)}
            className="md:hidden p-2 rounded-full hover:bg-[var(--hover-bg)] transition-colors text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            aria-label="Search"
          >
            <Search className="w-5 h-5" />
          </button>

          

          {user ? (
            <>
              <Link
                href="/upload"
                className="hidden sm:flex items-center gap-1.5 px-3 md:px-4 py-1.5 rounded-full text-sm font-medium transition-colors bg-[var(--primary)] text-[var(--primary-fg)] hover:bg-[var(--primary-hover)]"
              >
                <Upload className="w-3.5 h-3.5" />
                <span className="hidden lg:inline">Upload</span>
              </Link>

              {/* Bell — hidden on mobile (bottom nav has it) */}
              <Link
                href="/notifications"
                className="relative hidden lg:flex p-2 rounded-full hover:bg-[var(--hover-bg)] transition-colors text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              >
                <Bell className="w-4 h-4" />
                {notifCount > 0 && (
                  <span className="absolute top-0.5 right-0.5 w-3.5 h-3.5 bg-red-500 rounded-full text-white text-[9px] flex items-center justify-center font-bold">
                    {notifCount > 9 ? "9+" : notifCount}
                  </span>
                )}
              </Link>

              {/* Avatar dropdown — hidden on mobile (bottom nav has it) */}
              <div className="relative hidden lg:block" ref={dropdownRef}>
                <button
                  onClick={() => setShowDropdown(!showDropdown)}
                  className="flex items-center gap-1.5 p-0.5 rounded-full hover:ring-2 hover:ring-zinc-600 transition-all"
                >
                  <div className="w-8 h-8 rounded-full bg-zinc-700 flex items-center justify-center text-zinc-100 text-xs font-semibold overflow-hidden ring-2 ring-zinc-600">
                    {user.avatar ? (
                      <img src={user.avatar} alt={user.displayName} className="w-full h-full object-cover" />
                    ) : (
                      getInitials(user.displayName)
                    )}
                  </div>
                </button>

                {showDropdown && (
                  <div className="absolute right-0 top-11 w-60 bg-[var(--bg-surface)] border border-[var(--border)] rounded-xl shadow-2xl shadow-black/40 py-1.5 z-50">
                    <div className="px-4 py-3 border-b border-[var(--border)] flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-zinc-700 flex items-center justify-center text-zinc-100 text-sm font-semibold overflow-hidden shrink-0 ring-2 ring-zinc-600">
                        {user.avatar ? (
                          <img src={user.avatar} alt={user.displayName} className="w-full h-full object-cover" />
                        ) : (
                          getInitials(user.displayName)
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-[var(--text-primary)] text-sm truncate">{user.displayName}</p>
                        <p className="text-[var(--text-muted)] text-xs mt-0.5 truncate">@{user.username}</p>
                      </div>
                    </div>
                    <div className="py-1.5">
                      <DropdownItem href={`/channel/${user.username}`} icon={<User className="w-4 h-4" />} label="Your Channel" onClick={() => setShowDropdown(false)} />
                      <DropdownItem href="/dashboard" icon={<BarChart3 className="w-4 h-4" />} label="Creator Dashboard" onClick={() => setShowDropdown(false)} />
                      <DropdownItem href="/settings" icon={<Settings className="w-4 h-4" />} label="Settings" onClick={() => setShowDropdown(false)} />
                      {(user.role === "ADMIN" || user.role === "MODERATOR") && (
                        <DropdownItem href="/admin" icon={<Shield className="w-4 h-4" />} label="Admin Panel" onClick={() => setShowDropdown(false)} />
                      )}
                      <div className="border-t border-[var(--border)] mt-1 pt-1">
                        <button
                          onClick={() => { setShowDropdown(false); logout(); }}
                          className="w-full flex items-center gap-3 px-4 py-2 text-red-400 hover:bg-[var(--hover-bg)] transition-colors text-sm"
                        >
                          <LogOut className="w-4 h-4" /> Sign Out
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex items-center gap-1.5 md:gap-2">
              <Link
                href="/login"
                className="px-3 md:px-4 py-1.5 rounded-full text-xs md:text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--hover-bg)] transition-colors border border-[var(--border)]"
              >
                Sign In
              </Link>
              <Link
                href="/register"
                className="px-3 md:px-4 py-1.5 rounded-full text-xs md:text-sm font-semibold transition-colors bg-[var(--primary)] text-[var(--primary-fg)] hover:bg-[var(--primary-hover)]"
              >
                <span className="hidden sm:inline">Get Started</span>
                <span className="sm:hidden">Join</span>
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

function DropdownItem({ href, icon, label, onClick }: { href: string; icon: React.ReactNode; label: string; onClick: () => void }) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className="flex items-center gap-3 px-4 py-2 text-[var(--text-secondary)] hover:bg-[var(--hover-bg)] hover:text-[var(--text-primary)] transition-colors text-sm"
    >
      {icon}{label}
    </Link>
  );
}
