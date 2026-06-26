"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAuth } from "@/context/AuthContext";
import { EmptyState } from "@/components/ui/EmptyState";
import Link from "next/link";
import { formatViews, timeAgo } from "@/lib/utils";
import { BarChart3, Eye, Heart, MessageCircle, Users, Upload, Film, ArrowUpRight, CheckCircle, Clock, XCircle, Play, Lock } from "lucide-react";

function DashSkeleton() {
  return (
    <div className="max-w-6xl mx-auto animate-pulse">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4 mb-6 sm:mb-8">
        {Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-20 sm:h-24 rounded-xl skeleton" />)}
      </div>
      <div className="h-64 skeleton rounded-xl" />
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    fetch("/api/dashboard/stats").then((r) => r.json()).then((data) => { setStats(data); setLoading(false); });
  }, [user]);

  if (!user) {
    return (
      <AppLayout>
        <EmptyState icon={Lock} title="Sign in to access your dashboard" description="Track your views, subscribers, and video performance" action={{ label: "Sign In", href: "/login" }} />
      </AppLayout>
    );
  }

  const statCards = stats ? [
    { label: "Total Views",    value: formatViews(stats.totalViews),       icon: Eye,           change: "+12%" },
    { label: "Total Likes",    value: formatViews(stats.totalLikes),       icon: Heart,         change: "+8%"  },
    { label: "Comments",       value: formatViews(stats.totalComments),    icon: MessageCircle, change: "+5%"  },
    { label: "Subscribers",    value: formatViews(stats.totalSubscribers), icon: Users,         change: "+23%" },
    { label: "Videos",         value: stats.totalVideos,                   icon: Film,          change: null   },
  ] : [];

  const statusIcon = (status: string) => {
    if (status === "PUBLISHED") return <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />;
    if (status === "REJECTED")  return <XCircle className="w-3.5 h-3.5 text-red-400" />;
    return <Clock className="w-3.5 h-3.5 text-yellow-500" />;
  };

  if (loading) return <AppLayout><DashSkeleton /></AppLayout>;

  return (
    <AppLayout>
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="flex items-center justify-between mb-6 sm:mb-8 gap-3"
        >
          <div className="min-w-0">
            <div className="flex items-center gap-2 mb-0.5">
              <BarChart3 className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
              <h1 className="text-base sm:text-lg font-bold text-[var(--text-primary)] tracking-tight">Creator Dashboard</h1>
            </div>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] truncate">Welcome back, <span className="text-[var(--text-secondary)] font-medium">{user.displayName}</span></p>
          </div>
          <Link
            href="/upload"
            className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all bg-[var(--primary)] text-[var(--primary-fg)] hover:bg-[var(--primary-hover)] hover:scale-[1.02] active:scale-[0.98] shrink-0"
          >
            <Upload className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Upload Video</span>
            <span className="sm:hidden">Upload</span>
          </Link>
        </motion.div>

        {/* Stat cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4 mb-6 sm:mb-8">
          {statCards.map(({ label, value, icon: Icon, change }, i) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06, duration: 0.3 }}
              className="bg-[var(--bg-surface)] rounded-xl border border-[var(--border)] p-3 sm:p-4 hover:border-[var(--text-muted)] transition-colors"
            >
              <div className="flex items-center justify-between mb-2 sm:mb-3">
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)] flex items-center justify-center">
                  <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[var(--text-muted)]" />
                </div>
                {change && (
                  <span className="text-[10px] sm:text-[11px] text-emerald-500 font-semibold flex items-center gap-0.5">
                    <ArrowUpRight className="w-3 h-3" />{change}
                  </span>
                )}
              </div>
              <p className="text-lg sm:text-xl font-bold text-[var(--text-primary)] tracking-tight tabular-nums">{value}</p>
              <p className="text-[10px] sm:text-[11px] text-[var(--text-muted)] mt-0.5 tracking-wide">{label}</p>
            </motion.div>
          ))}
        </div>

        {/* Recent videos table */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.3 }}
          className="bg-[var(--bg-surface)] rounded-xl border border-[var(--border)] overflow-hidden"
        >
          <div className="flex items-center justify-between px-4 sm:px-5 py-3.5 sm:py-4 border-b border-[var(--border)]">
            <h2 className="text-sm font-semibold text-[var(--text-primary)] flex items-center gap-2 tracking-tight">
              <Film className="w-4 h-4 text-[var(--text-muted)]" /> Recent Videos
            </h2>
            <Link href={`/channel/${user.username}`} className="text-xs text-[var(--text-muted)] hover:text-[var(--text-secondary)] font-medium flex items-center gap-1 transition-colors">
              View all <ArrowUpRight className="w-3 h-3" />
            </Link>
          </div>

          {stats?.recentVideos?.length === 0 ? (
            <EmptyState icon={Film} title="No videos yet" description="Upload your first video to start tracking performance" action={{ label: "Upload", href: "/upload" }} compact />
          ) : (
            <div className="divide-y divide-[var(--border)]">
              {stats?.recentVideos?.map((video: any, i: number) => (
                <motion.div
                  key={video.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.35 + i * 0.04 }}
                  className="flex items-center gap-3 sm:gap-4 px-4 sm:px-5 py-3 hover:bg-[var(--hover-bg)] transition-colors"
                >
                  <Link href={`/watch/${video.id}`} className="shrink-0">
                    <div className="w-16 h-9 sm:w-20 sm:h-12 rounded-lg bg-[var(--bg-elevated)] overflow-hidden relative border border-[var(--border)]">
                      {video.thumbnailUrl ? (
                        <img src={video.thumbnailUrl} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Play className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[var(--text-muted)]" />
                        </div>
                      )}
                    </div>
                  </Link>
                  <div className="flex-1 min-w-0">
                    <Link href={`/watch/${video.id}`} className="font-medium text-[var(--text-primary)] hover:text-[var(--text-secondary)] line-clamp-1 text-xs sm:text-sm transition-colors">
                      {video.title}
                    </Link>
                    <div className="flex items-center gap-2 sm:gap-3 text-[10px] sm:text-[11px] text-[var(--text-muted)] mt-1">
                      <span className="flex items-center gap-1 tabular-nums"><Eye className="w-3 h-3" /> {formatViews(video.views)}</span>
                      <span className="flex items-center gap-1 tabular-nums"><Heart className="w-3 h-3" /> {video._count.likes}</span>
                      <span className="hidden sm:flex items-center gap-1 tabular-nums"><MessageCircle className="w-3 h-3" /> {video._count.comments}</span>
                      <span className="hidden sm:inline">{timeAgo(video.createdAt)}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
                    {statusIcon(video.status)}
                    <span className={`text-[10px] sm:text-[11px] font-medium tracking-wide hidden sm:inline ${
                      video.status === "PUBLISHED" ? "text-emerald-500" : video.status === "REJECTED" ? "text-red-400" : "text-yellow-500"
                    }`}>{video.status.charAt(0) + video.status.slice(1).toLowerCase()}</span>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </AppLayout>
  );
}
