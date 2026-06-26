"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { VideoCard } from "@/components/video/VideoCard";
import { CategoryTabs } from "@/components/ui/CategoryTabs";
import { EmptyState } from "@/components/ui/EmptyState";
import { VIDEO_CATEGORIES } from "@/lib/utils";
import { Play, Loader } from "lucide-react";

const ALL_CATEGORIES = ["All", ...VIDEO_CATEGORIES];

function VideoSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="aspect-video rounded-xl skeleton mb-3" />
      <div className="flex gap-2.5">
        <div className="w-8 h-8 rounded-full skeleton shrink-0 mt-0.5" />
        <div className="flex-1 space-y-2 pt-0.5">
          <div className="h-3.5 skeleton rounded-md w-full" />
          <div className="h-3.5 skeleton rounded-md w-4/5" />
          <div className="h-3 skeleton rounded-md w-3/5 mt-1" />
        </div>
      </div>
    </div>
  );
}

export function HomeFeed() {
  const [videos, setVideos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("All");
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const loadVideos = useCallback(async (p: number, cat: string, reset = false) => {
    if (reset) setLoading(true); else setLoadingMore(true);
    try {
      const params = new URLSearchParams({ page: p.toString(), limit: "24" });
      if (cat !== "All") params.set("category", cat);
      const res = await fetch(`/api/videos?${params}`, { cache: "no-store" });
      const data = await res.json();
      const newVideos = data.videos || [];
      if (reset) setVideos(newVideos);
      else setVideos((prev) => [...prev, ...newVideos]);
      setHasMore(p < (data.pagination?.pages || 1));
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    setPage(1);
    setVideos([]);
    loadVideos(1, category, true);
  }, [category, loadVideos]);

  function loadMore() {
    const next = page + 1;
    setPage(next);
    loadVideos(next, category);
  }

  return (
    <div>
      <CategoryTabs
        categories={ALL_CATEGORIES}
        selected={category}
        onSelect={setCategory}
        variant="pill"
        className="mb-4 sm:mb-6"
      />

      <AnimatePresence mode="wait">
        {loading ? (
          <motion.div
            key="skeleton"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-x-3 gap-y-6 sm:gap-x-4"
          >
            {Array.from({ length: 12 }).map((_, i) => <VideoSkeleton key={i} />)}
          </motion.div>
        ) : videos.length === 0 ? (
          <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <EmptyState
              icon={Play}
              title="No videos yet"
              description="Be the first to upload a video in this category"
              action={{ label: "Upload a Video", href: "/upload" }}
            />
          </motion.div>
        ) : (
          <motion.div
            key="content"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-x-3 gap-y-6 sm:gap-x-4">
              {videos.map((video, i) => (
                <VideoCard key={video.id} video={video} index={i} />
              ))}
            </div>

            {hasMore && (
              <div className="flex justify-center mt-10">
                <button
                  onClick={loadMore}
                  disabled={loadingMore}
                  className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-[var(--bg-surface)] hover:bg-[var(--hover-bg)] border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] text-sm font-medium transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-40"
                >
                  {loadingMore ? (
                    <><Loader className="w-3.5 h-3.5 animate-spin" /> Loading...</>
                  ) : "Load more"}
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
