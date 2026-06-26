"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAuth } from "@/context/AuthContext";
import { EmptyState } from "@/components/ui/EmptyState";
import Link from "next/link";
import { getInitials, timeAgo } from "@/lib/utils";
import { Bell, Film, Heart, MessageCircle, Users, CheckCheck, Shield, Lock } from "lucide-react";

const notifIconMap: Record<string, React.ReactNode> = {
  NEW_VIDEO:       <Film className="w-3.5 h-3.5 text-[var(--text-muted)]" />,
  NEW_COMMENT:     <MessageCircle className="w-3.5 h-3.5 text-[var(--text-muted)]" />,
  NEW_LIKE:        <Heart className="w-3.5 h-3.5 text-[var(--text-muted)]" />,
  NEW_SUBSCRIBER:  <Users className="w-3.5 h-3.5 text-[var(--text-muted)]" />,
  VIDEO_APPROVED:  <CheckCheck className="w-3.5 h-3.5 text-emerald-500" />,
  VIDEO_REJECTED:  <Shield className="w-3.5 h-3.5 text-red-400" />,
  SYSTEM:          <Bell className="w-3.5 h-3.5 text-[var(--text-muted)]" />,
};

function NotifSkeleton() {
  return (
    <div className="space-y-1.5">
      {Array.from({ length: 7 }).map((_, i) => (
        <div key={i} className="flex gap-3 p-3 rounded-xl animate-pulse">
          <div className="w-9 h-9 rounded-xl skeleton shrink-0" />
          <div className="flex-1 space-y-2 pt-1">
            <div className="h-3.5 skeleton rounded-lg w-5/6" />
            <div className="h-3 skeleton rounded-lg w-1/3" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function NotificationsPage() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    fetch("/api/notifications").then((r) => r.json()).then((data) => {
      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
    }).finally(() => setLoading(false));
  }, [user]);

  async function markAllRead() {
    await fetch("/api/notifications", { method: "PATCH" });
    setNotifications((ns) => ns.map((n) => ({ ...n, isRead: true })));
    setUnreadCount(0);
  }

  if (!user) {
    return (
      <AppLayout>
        <EmptyState icon={Lock} title="Sign in to see notifications" description="You'll be notified about new subscribers, comments, likes, and more" action={{ label: "Sign In", href: "/login" }} />
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="flex items-center justify-between mb-5 sm:mb-7"
        >
          <div className="flex items-center gap-3">
            <div className="relative w-9 h-9 rounded-xl bg-[var(--bg-surface)] border border-[var(--border)] flex items-center justify-center">
              <Bell className="w-4 h-4 text-[var(--text-muted)]" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-[var(--primary)] text-[var(--primary-fg)] text-[9px] rounded-full flex items-center justify-center font-bold shadow-sm">
                  {unreadCount > 9 ? "9+" : unreadCount}
                </span>
              )}
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-bold text-[var(--text-primary)] tracking-tight">Notifications</h1>
              <p className="text-[11px] text-[var(--text-muted)]">{unreadCount > 0 ? `${unreadCount} unread` : "All caught up"}</p>
            </div>
          </div>
          {unreadCount > 0 && (
            <button
              onClick={markAllRead}
              className="flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-secondary)] transition-all py-2 px-3 rounded-lg hover:bg-[var(--hover-bg)] active:scale-95"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Mark all read</span>
              <span className="sm:hidden">Read all</span>
            </button>
          )}
        </motion.div>

        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div key="skeleton" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <NotifSkeleton />
            </motion.div>
          ) : notifications.length === 0 ? (
            <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <EmptyState icon={Bell} title="No notifications yet" description="We'll notify you about new subscribers, comments, likes, and more" compact />
            </motion.div>
          ) : (
            <motion.div key="content" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-px">
              {notifications.map((notif, i) => (
                <motion.div
                  key={notif.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03 }}
                  className={`flex items-start gap-3 p-3 rounded-xl transition-colors ${
                    !notif.isRead
                      ? "bg-[var(--bg-surface)] border border-[var(--border)]"
                      : "hover:bg-[var(--hover-bg)]"
                  }`}
                >
                  {notif.triggeredBy ? (
                    <Link href={`/channel/${notif.triggeredBy.username}`} className="w-9 h-9 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] flex items-center justify-center text-[var(--text-primary)] text-xs font-bold overflow-hidden shrink-0 hover:ring-2 hover:ring-[var(--text-muted)] transition-all">
                      {notif.triggeredBy.avatar ? <img src={notif.triggeredBy.avatar} alt="" className="w-full h-full object-cover" /> : getInitials(notif.triggeredBy.displayName)}
                    </Link>
                  ) : (
                    <div className="w-9 h-9 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] flex items-center justify-center shrink-0">
                      {notifIconMap[notif.type] || <Bell className="w-3.5 h-3.5 text-[var(--text-muted)]" />}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{notif.message}</p>
                    {notif.video && (
                      <Link href={`/watch/${notif.video.id}`} className="text-[11px] text-[var(--text-muted)] hover:text-[var(--text-secondary)] mt-0.5 block transition-colors truncate">
                        {notif.video.title}
                      </Link>
                    )}
                    <p className="text-[10px] text-[var(--text-muted)] mt-1">{timeAgo(notif.createdAt)}</p>
                  </div>
                  {!notif.isRead && (
                    <div className="w-2 h-2 rounded-full bg-[var(--text-primary)] mt-1.5 shrink-0" />
                  )}
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AppLayout>
  );
}
