"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AppLayout } from "@/components/layout/AppLayout";
import { VideoCard } from "@/components/video/VideoCard";
import { CategoryTabs } from "@/components/ui/CategoryTabs";
import { EmptyState } from "@/components/ui/EmptyState";
import { VIDEO_CATEGORIES } from "@/lib/utils";
import { TrendingUp } from "lucide-react";

function VideoSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="aspect-video rounded-xl skeleton mb-3" />
      <div className="flex gap-2">
        <div className="w-8 h-8 rounded-full skeleton shrink-0" />
        <div className="flex-1 space-y-2 pt-0.5">
          <div className="h-3.5 skeleton rounded-lg w-full" />
          <div className="h-3 skeleton rounded-lg w-2/3" />
        </div>
      </div>
    </div>
  );
}

export default function TrendingPage() {
  const [videos, setVideos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("All");

  useEffect(() => { loadTrending(); }, [category]);

  async function loadTrending() {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: "30" });
      if (category !== "All") params.set("category", category);
      const res = await fetch(`/api/trending?${params}`);
      const data = await res.json();
      setVideos(data.videos || []);
    } finally { setLoading(false); }
  }

  return (
    <AppLayout>
      <div>
        <div className="mb-5 sm:mb-6">
          <div className="flex items-baseline gap-2 sm:gap-3 mb-4 sm:mb-5">
            <h1 className="text-base sm:text-lg font-bold text-[var(--text-primary)] tracking-tight">Trending</h1>
            <span className="text-[var(--text-muted)] text-xs hidden sm:inline">What everyone is watching right now</span>
          </div>
          <CategoryTabs
            categories={["All", ...VIDEO_CATEGORIES]}
            selected={category}
            onSelect={setCategory}
            variant="pill"
          />
        </div>

        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div key="skeleton" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6 lg:gap-8">
                {Array.from({ length: 9 }).map((_, i) => <VideoSkeleton key={i} />)}
              </div>
            </motion.div>
          ) : videos.length === 0 ? (
            <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <EmptyState
                icon={TrendingUp}
                title="No trending videos yet"
                description="Check back after some content has been uploaded and viewed"
              />
            </motion.div>
          ) : (
            <motion.div key="content" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
              {videos.slice(0, 3).length > 0 && (
                <div className="mb-8 sm:mb-10">
                  <p className="text-[9px] font-semibold text-[var(--text-muted)] uppercase tracking-[0.14em] mb-4 sm:mb-5">Top This Week</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
                    {videos.slice(0, 3).map((video, i) => (
                      <div key={video.id} className="relative">
                        <span className="absolute -top-2.5 -left-2.5 z-10 w-7 h-7 bg-[var(--bg-base)] border border-[var(--border)] text-[var(--text-muted)] rounded-lg flex items-center justify-center text-[11px] font-bold shadow-sm">
                          {i + 1}
                        </span>
                        <VideoCard video={video} index={i} />
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {videos.slice(3).length > 0 && (
                <div>
                  <p className="text-[9px] font-semibold text-[var(--text-muted)] uppercase tracking-[0.14em] mb-4 sm:mb-5">More Trending</p>
                  <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6 lg:gap-8">
                    {videos.slice(3).map((video, i) => <VideoCard key={video.id} video={video} index={i} />)}
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AppLayout>
  );
}
