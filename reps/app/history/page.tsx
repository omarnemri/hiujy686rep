"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAuth } from "@/context/AuthContext";
import { VideoCard } from "@/components/video/VideoCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { History, Clock } from "lucide-react";

function HistorySkeleton() {
  return (
    <div className="space-y-2">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="flex gap-2 sm:gap-3 p-1.5 sm:p-2 animate-pulse">
          <div className="w-32 sm:w-40 aspect-video rounded-lg skeleton shrink-0" />
          <div className="flex-1 space-y-2 pt-1">
            <div className="h-3.5 skeleton rounded-lg w-5/6" />
            <div className="h-3 skeleton rounded-lg w-1/2" />
            <div className="h-3 skeleton rounded-lg w-1/3" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function HistoryPage() {
  const { user } = useAuth();
  const [videos, setVideos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    fetch("/api/history")
      .then((r) => r.json())
      .then((data) => { setVideos(data.videos || []); })
      .finally(() => setLoading(false));
  }, [user]);

  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="flex items-center gap-3 mb-5 sm:mb-7"
        >
          <div className="w-9 h-9 rounded-xl bg-[var(--bg-surface)] border border-[var(--border)] flex items-center justify-center shrink-0">
            <History className="w-4 h-4 text-[var(--text-muted)]" />
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-bold text-[var(--text-primary)] tracking-tight">Watch History</h1>
            {videos.length > 0 && <p className="text-[11px] text-[var(--text-muted)]">{videos.length} video{videos.length !== 1 ? "s" : ""} watched</p>}
          </div>
        </motion.div>

        <AnimatePresence mode="wait">
          {!user ? (
            <motion.div key="auth" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <EmptyState icon={Clock} title="Sign in to see your history" description="Your watch history will appear here once you sign in" action={{ label: "Sign In", href: "/login" }} />
            </motion.div>
          ) : loading ? (
            <motion.div key="skeleton" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <HistorySkeleton />
            </motion.div>
          ) : videos.length === 0 ? (
            <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <EmptyState icon={History} title="No watch history yet" description="Videos you watch will appear here" />
            </motion.div>
          ) : (
            <motion.div key="content" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-1">
              {videos.map((video: any, i: number) => (
                <VideoCard key={video.id} video={video} layout="list" index={i} />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AppLayout>
  );
}
