"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAuth } from "@/context/AuthContext";
import { EmptyState } from "@/components/ui/EmptyState";
import { BookmarkIcon, Lock, Plus, Film } from "lucide-react";
import { timeAgo } from "@/lib/utils";
import Link from "next/link";

function PlaylistSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="rounded-xl border border-[var(--border)] overflow-hidden animate-pulse">
          <div className="aspect-video skeleton" />
          <div className="p-3 space-y-2">
            <div className="h-3.5 skeleton rounded w-3/4" />
            <div className="h-3 skeleton rounded w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function PlaylistsPage() {
  const { user } = useAuth();
  const [playlists, setPlaylists] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    fetch("/api/playlists")
      .then((r) => r.json())
      .then((data) => { setPlaylists(data.playlists || []); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user]);

  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="flex items-center justify-between gap-3 mb-5 sm:mb-7"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[var(--bg-surface)] border border-[var(--border)] flex items-center justify-center shrink-0">
              <BookmarkIcon className="w-4 h-4 text-[var(--text-muted)]" />
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-bold text-[var(--text-primary)] tracking-tight">Playlists</h1>
              {playlists.length > 0 && (
                <p className="text-[11px] text-[var(--text-muted)]">
                  {playlists.length} playlist{playlists.length !== 1 ? "s" : ""}
                </p>
              )}
            </div>
          </div>
        </motion.div>

        {!user ? (
          <EmptyState
            icon={Lock}
            title="Sign in to see your playlists"
            description="Create and manage collections of your favourite videos"
            action={{ label: "Sign In", href: "/login" }}
          />
        ) : loading ? (
          <PlaylistSkeleton />
        ) : playlists.length === 0 ? (
          <EmptyState
            icon={BookmarkIcon}
            title="No playlists yet"
            description="Save videos to playlists to watch later"
            action={{ label: "Explore videos", href: "/explore" }}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {playlists.map((pl: any, i: number) => (
              <motion.div
                key={pl.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: i * 0.05 }}
              >
                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] overflow-hidden hover:border-[var(--border-hover)] transition-colors">
                  <div className="aspect-video bg-[var(--bg-elevated)] flex items-center justify-center relative overflow-hidden">
                    {pl.items?.[0]?.video?.thumbnailUrl ? (
                      <img src={pl.items[0].video.thumbnailUrl} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <Film className="w-8 h-8 text-[var(--text-muted)]" strokeWidth={1.5} />
                    )}
                    <div className="absolute bottom-2 right-2 bg-black/70 text-white text-[10px] font-medium px-1.5 py-0.5 rounded">
                      {pl._count?.items ?? pl.items?.length ?? 0} videos
                    </div>
                  </div>
                  <div className="p-3">
                    <p className="font-semibold text-sm text-[var(--text-primary)] truncate">{pl.title}</p>
                    <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                      {pl.isPublic ? "Public" : "Private"} · {timeAgo(pl.createdAt)}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
