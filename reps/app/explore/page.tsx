"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { AppLayout } from "@/components/layout/AppLayout";
import { VideoCard } from "@/components/video/VideoCard";
import { CategoryTabs } from "@/components/ui/CategoryTabs";
import { EmptyState } from "@/components/ui/EmptyState";
import { VIDEO_CATEGORIES } from "@/lib/utils";
import { Play } from "lucide-react";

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

function ExploreContent() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category") || "All";
  const [videos, setVideos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState(initialCategory);
  const [sort, setSort] = useState("recent");

  useEffect(() => { loadVideos(); }, [category, sort]);

  async function loadVideos() {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: "24", sort });
      if (category !== "All") params.set("category", category);
      const res = await fetch(`/api/videos?${params}`);
      const data = await res.json();
      setVideos(data.videos || []);
    } finally { setLoading(false); }
  }

  return (
    <div>
      <div className="mb-5 sm:mb-6">
        <div className="flex items-center justify-between mb-4 sm:mb-5 gap-3">
          <div>
            <h1 className="text-base sm:text-lg font-bold text-[var(--text-primary)] tracking-tight">Explore</h1>
            <p className="text-xs text-[var(--text-muted)] mt-0.5 hidden sm:block">Discover content across all categories</p>
          </div>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="px-2.5 sm:px-3 py-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border)] text-[var(--text-secondary)] text-xs font-medium focus:outline-none focus:border-[var(--text-muted)] cursor-pointer shrink-0 transition-colors"
          >
            <option value="recent">Latest</option>
            <option value="popular">Popular</option>
          </select>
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
              icon={Play}
              title="No videos in this category"
              description="Try a different filter or check back later"
            />
          </motion.div>
        ) : (
          <motion.div
            key="content"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6 lg:gap-8"
          >
            {videos.map((video, i) => <VideoCard key={video.id} video={video} index={i} />)}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function ExplorePage() {
  return (
    <AppLayout>
      <Suspense fallback={
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-8">
          {Array.from({length:9}).map((_,i)=><div key={i}><div className="aspect-video rounded-xl skeleton mb-3 animate-pulse" /><div className="h-4 skeleton rounded w-3/4 animate-pulse" /></div>)}
        </div>
      }>
        <ExploreContent />
      </Suspense>
    </AppLayout>
  );
}
