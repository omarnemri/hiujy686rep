"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { AppLayout } from "@/components/layout/AppLayout";
import { VideoCard } from "@/components/video/VideoCard";
import { CategoryTabs } from "@/components/ui/CategoryTabs";
import { EmptyState } from "@/components/ui/EmptyState";
import Link from "next/link";
import { VerifiedBadge } from "@/components/ui/VerifiedBadge";
import { Search, Users, Film, CheckCircle } from "lucide-react";
import { formatSubscribers, getInitials } from "@/lib/utils";

function SearchResults() {
  const searchParams = useSearchParams();
  const q = searchParams.get("q") || "";
  const [videos, setVideos] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [tab, setTab] = useState("All");

  useEffect(() => {
    if (!q) return;
    setLoading(true);
    fetch(`/api/search?q=${encodeURIComponent(q)}&type=all`)
      .then((r) => r.json())
      .then((data) => { setVideos(data.videos || []); setUsers(data.users || []); })
      .finally(() => setLoading(false));
  }, [q]);

  if (!q) {
    return (
      <EmptyState
        icon={Search}
        title="Search for videos or creators"
        description="Type something in the search bar above to get started"
      />
    );
  }

  const tabs = [
    "All",
    `Videos (${videos.length})`,
    `Channels (${users.length})`,
  ];
  const tabKey = tab.startsWith("Videos") ? "videos" : tab.startsWith("Channels") ? "channels" : "all";

  return (
    <div>
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="mb-4 sm:mb-5"
      >
        <h1 className="text-sm sm:text-base font-bold text-[var(--text-primary)] tracking-tight mb-0.5">
          Results for &quot;<span className="text-[var(--text-secondary)]">{q}</span>&quot;
        </h1>
        <p className="text-[var(--text-muted)] text-xs">{videos.length + users.length} results found</p>
      </motion.div>

      <CategoryTabs
        categories={tabs}
        selected={tab}
        onSelect={setTab}
        variant="pill"
        className="mb-5 sm:mb-8"
      />

      <AnimatePresence mode="wait">
        {loading ? (
          <motion.div key="skeleton" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="aspect-video rounded-xl skeleton mb-3" />
                  <div className="flex gap-2.5">
                    <div className="w-8 h-8 rounded-full skeleton shrink-0" />
                    <div className="flex-1 space-y-2 pt-0.5">
                      <div className="h-3.5 skeleton rounded-lg w-full" />
                      <div className="h-3 skeleton rounded-lg w-2/3" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="content"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="space-y-8 sm:space-y-10"
          >
            {/* Channel results */}
            {(tabKey === "all" || tabKey === "channels") && users.length > 0 && (
              <div>
                <p className="text-[10px] font-semibold text-[var(--text-muted)] uppercase tracking-[0.14em] mb-3 sm:mb-4 flex items-center gap-2">
                  <Users className="w-3 h-3" /> Channels
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                  {users.map((u) => (
                    <Link
                      key={u.id}
                      href={`/channel/${u.username}`}
                      className="flex items-center gap-3 p-3 sm:p-4 bg-[var(--bg-surface)] border border-[var(--border)] rounded-xl hover:border-[var(--text-muted)] transition-all group hover:shadow-sm"
                    >
                      {/* Circular channel avatar */}
                      <div className="w-12 h-12 rounded-full bg-[var(--bg-elevated)] flex items-center justify-center text-[var(--text-primary)] font-bold text-sm overflow-hidden shrink-0 ring-1 ring-[var(--border)] group-hover:ring-2 group-hover:ring-[var(--text-muted)] transition-all">
                        {u.avatar
                          ? <img src={u.avatar} alt={u.displayName} className="w-full h-full object-cover" />
                          : getInitials(u.displayName)}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <p className="font-semibold text-[var(--text-primary)] text-sm group-hover:text-[var(--text-secondary)] transition-colors truncate">{u.displayName}</p>
                          {u.isVerified && <VerifiedBadge size="sm" />}
                        </div>
                        <p className="text-xs text-[var(--text-muted)]">@{u.username}</p>
                        <p className="text-[11px] text-[var(--text-muted)] mt-0.5">{formatSubscribers(u._count.subscribers)} subs · {u._count.videos} videos</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Video results */}
            {(tabKey === "all" || tabKey === "videos") && videos.length > 0 && (
              <div>
                <p className="text-[10px] font-semibold text-[var(--text-muted)] uppercase tracking-[0.14em] mb-3 sm:mb-4 flex items-center gap-2">
                  <Film className="w-3 h-3" /> Videos
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
                  {videos.map((video, i) => <VideoCard key={video.id} video={video} index={i} />)}
                </div>
              </div>
            )}

            {videos.length === 0 && users.length === 0 && (
              <EmptyState
                icon={Search}
                title="No results found"
                description="Try different keywords or check your spelling"
                compact
              />
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function SearchPage() {
  return (
    <AppLayout>
      <Suspense fallback={
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {Array.from({ length: 8 }).map((_, i) => <div key={i} className="aspect-video skeleton rounded-xl animate-pulse" />)}
        </div>
      }>
        <SearchResults />
      </Suspense>
    </AppLayout>
  );
}
