"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import { VideoPlayer } from "@/components/video/VideoPlayer";
import { CommentSection } from "@/components/video/CommentSection";
import { VideoCard } from "@/components/video/VideoCard";
import { ChannelAvatar } from "@/components/video/VideoCard";
import { formatViews, timeAgo, getInitials, formatSubscribers } from "@/lib/utils";
import toast from "react-hot-toast";
import { VerifiedBadge } from "@/components/ui/VerifiedBadge";
import {
  ThumbsUp, ThumbsDown, Share2, Bell,
  Flag, ChevronDown, ChevronUp, Play, CheckCircle
} from "lucide-react";

function WatchSkeleton() {
  return (
    <div className="max-w-7xl mx-auto animate-pulse">
      <div className="flex flex-col xl:flex-row gap-4 xl:gap-6">
        <div className="flex-1 min-w-0">
          <div className="aspect-video rounded-xl skeleton mb-4" />
          <div className="h-5 skeleton rounded-lg w-4/5 mb-3" />
          <div className="flex gap-3 items-center mb-4">
            <div className="w-10 h-10 rounded-full skeleton" />
            <div>
              <div className="h-4 skeleton rounded w-28 mb-1.5" />
              <div className="h-3 skeleton rounded w-20" />
            </div>
          </div>
          <div className="h-24 skeleton rounded-xl" />
        </div>
        <div className="xl:w-96 space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex gap-2">
              <div className="w-36 aspect-video rounded-lg skeleton shrink-0" />
              <div className="flex-1 space-y-2 pt-1">
                <div className="h-3.5 skeleton rounded w-full" />
                <div className="h-3 skeleton rounded w-3/4" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function WatchPage({ videoId }: { videoId: string }) {
  const { user } = useAuth();
  const [video, setVideo] = useState<any>(null);
  const [userLike, setUserLike] = useState<string | null>(null);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [likes, setLikes] = useState(0);
  const [loading, setLoading] = useState(true);
  const [relatedVideos, setRelatedVideos] = useState<any[]>([]);
  const [showFullDesc, setShowFullDesc] = useState(false);

  useEffect(() => { loadVideo(); loadRelated(); }, [videoId]);

  async function loadVideo() {
    try {
      setLoading(true);
      const res = await fetch(`/api/videos/${videoId}`);
      if (!res.ok) { setLoading(false); return; }
      const data = await res.json();
      setVideo(data.video);
      setUserLike(data.userLike?.type || null);
      setIsSubscribed(data.isSubscribed || false);
      setLikes(data.video._count.likes || 0);
    } finally { setLoading(false); }
  }

  async function loadRelated() {
    try {
      const res = await fetch("/api/videos?limit=15");
      const data = await res.json();
      setRelatedVideos(data.videos || []);
    } catch {}
  }

  async function handleLike(type: "LIKE" | "DISLIKE") {
    if (!user) { toast.error("Sign in to like videos"); return; }
    const res = await fetch(`/api/videos/${videoId}/like`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type }),
    });
    const data = await res.json();
    if (data.action === "removed") { setUserLike(null); if (type === "LIKE") setLikes((l) => Math.max(0, l - 1)); }
    else if (data.action === "added") { setUserLike(type); if (type === "LIKE") setLikes((l) => l + 1); }
    else if (data.action === "changed") { setUserLike(type); if (type === "LIKE") setLikes((l) => l + 1); }
  }

  async function handleSubscribe() {
    if (!user) { toast.error("Sign in to subscribe"); return; }
    const res = await fetch(`/api/users/${video.author.username}/subscribe`, { method: "POST" });
    const data = await res.json();
    setIsSubscribed(data.subscribed);
    toast.success(data.subscribed ? "Subscribed!" : "Unsubscribed");
  }

  if (loading) return <WatchSkeleton />;

  if (!video) {
    return (
      <div className="max-w-7xl mx-auto text-center py-16 sm:py-24">
        <div className="w-16 h-16 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)] flex items-center justify-center mx-auto mb-5">
          <Play className="w-7 h-7 text-[var(--text-muted)]" strokeWidth={1.5} />
        </div>
        <h2 className="text-base font-semibold text-[var(--text-primary)] mb-2">Video not found</h2>
        <p className="text-[var(--text-muted)] text-sm mb-6">This video may have been removed or is unavailable.</p>
        <Link href="/" className="px-6 py-2.5 rounded-full text-sm font-semibold bg-[var(--primary)] text-[var(--primary-fg)] hover:bg-[var(--primary-hover)] transition-all hover:scale-[1.02] active:scale-[0.98]">
          Go Home
        </Link>
      </div>
    );
  }

  const displayDate = video.publishedAt || video.createdAt;
  const formattedDate = new Date(displayDate).toLocaleDateString("en-US", {
    year: "numeric", month: "short", day: "numeric",
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className="max-w-7xl mx-auto"
    >
      <div className="flex flex-col xl:flex-row gap-4 xl:gap-8">
        {/* Main column */}
        <div className="flex-1 min-w-0">

          {/* Video player — no overflow:hidden so ambient glow can bleed out */}
          <div className="rounded-xl">
            {video.videoUrl ? (
              <VideoPlayer src={video.videoUrl} poster={video.thumbnailUrl} title={video.title} />
            ) : (
              <div className="aspect-video rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] flex flex-col items-center justify-center gap-2">
                <div className="w-10 h-10 rounded-full bg-[var(--bg-base)] border border-[var(--border)] flex items-center justify-center">
                  <Play className="w-4 h-4 text-[var(--text-muted)]" />
                </div>
                <p className="text-[var(--text-muted)] text-xs">Video processing…</p>
              </div>
            )}
          </div>

          {/* Title */}
          <h1 className="text-sm sm:text-base xl:text-lg font-bold text-[var(--text-primary)] leading-snug mt-3 sm:mt-4">
            {video.title}
          </h1>

          {/* Channel + Subscribe + Action buttons */}
          <div className="flex flex-col sm:flex-row sm:flex-wrap items-start sm:items-center justify-between gap-3 mt-3 sm:mt-4 py-3 border-y border-[var(--border)]">
            {/* Channel */}
            <Link href={`/channel/${video.author.username}`} className="flex items-center gap-3 group min-w-0">
              <ChannelAvatar user={video.author} size="sm" />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-semibold text-[var(--text-primary)] text-sm group-hover:text-[var(--text-secondary)] transition-colors truncate">
                    {video.author.displayName}
                  </span>
                  {video.author.isVerified && <VerifiedBadge size="sm" />}
                </div>
                <p className="text-[11px] text-[var(--text-muted)]">
                  {formatSubscribers(video.author._count.subscribers)} subscribers
                </p>
              </div>
            </Link>

            {/* Actions */}
            <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto">
              <button
                onClick={handleSubscribe}
                className={`flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all hover:scale-[1.02] active:scale-[0.98] ${
                  isSubscribed
                    ? "bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--hover-bg)] border border-[var(--border)]"
                    : "bg-[var(--primary)] text-[var(--primary-fg)] hover:bg-[var(--primary-hover)]"
                }`}
              >
                {isSubscribed && <Bell className="w-3.5 h-3.5" />}
                {isSubscribed ? "Subscribed" : "Subscribe"}
              </button>

              {/* Like/Dislike pill */}
              <div className="flex items-center bg-[var(--bg-surface)] border border-[var(--border)] rounded-full overflow-hidden">
                <button
                  onClick={() => handleLike("LIKE")}
                  className={`flex items-center gap-1.5 pl-3 sm:pl-4 pr-2 sm:pr-3 py-2 text-xs sm:text-sm font-semibold transition-all hover:bg-[var(--hover-bg)] active:scale-95 ${
                    userLike === "LIKE" ? "text-[var(--text-primary)]" : "text-[var(--text-muted)]"
                  }`}
                >
                  <ThumbsUp className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${userLike === "LIKE" ? "fill-current" : ""}`} />
                  {likes > 0 && <span className="tabular-nums">{formatViews(likes)}</span>}
                </button>
                <div className="w-px h-5 bg-[var(--border)]" />
                <button
                  onClick={() => handleLike("DISLIKE")}
                  className={`flex items-center gap-1.5 pl-2 sm:pl-3 pr-3 sm:pr-4 py-2 text-xs sm:text-sm font-semibold transition-all hover:bg-[var(--hover-bg)] active:scale-95 ${
                    userLike === "DISLIKE" ? "text-[var(--text-primary)]" : "text-[var(--text-muted)]"
                  }`}
                >
                  <ThumbsDown className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${userLike === "DISLIKE" ? "fill-current" : ""}`} />
                </button>
              </div>

              <button
                onClick={() => { navigator.clipboard?.writeText(window.location.href); toast.success("Link copied!"); }}
                className="flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-full bg-[var(--bg-surface)] border border-[var(--border)] hover:bg-[var(--hover-bg)] text-xs sm:text-sm font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                <Share2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                <span className="hidden sm:inline">Share</span>
              </button>

              <button className="p-2 rounded-full hover:bg-[var(--hover-bg)] text-[var(--text-muted)] hover:text-[var(--text-secondary)] transition-all hover:scale-105">
                <Flag className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Description box — YouTube style */}
          <motion.div
            layout
            className="mt-3 rounded-xl bg-[var(--bg-surface)] border border-[var(--border)]/60 overflow-hidden cursor-pointer hover:bg-[var(--hover-bg)] transition-colors duration-200"
            onClick={() => setShowFullDesc(!showFullDesc)}
          >
            <div className="px-3 sm:px-4 py-3 sm:py-3.5">
              {/* Stats row — always visible */}
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mb-2.5">
                <span className="text-[var(--text-primary)] text-sm font-semibold tabular-nums">
                  {formatViews(video.views)} views
                </span>
                <span className="text-[var(--text-muted)]">·</span>
                <span className="text-[var(--text-primary)] text-sm font-semibold">
                  {formattedDate}
                </span>
                {video.category && (
                  <>
                    <span className="text-[var(--text-muted)]">·</span>
                    <span className="text-[var(--text-secondary)] text-sm">#{video.category}</span>
                  </>
                )}
              </div>

              {/* Description text */}
              {video.description && (
                <div
                  className="overflow-hidden transition-all duration-300 ease-in-out"
                  style={{ maxHeight: showFullDesc ? "600px" : "3.5rem" }}
                >
                  <p className="text-[var(--text-secondary)] text-sm leading-relaxed whitespace-pre-wrap">
                    {video.description}
                  </p>
                </div>
              )}

              {/* Tags — shown when expanded */}
              {video.tags?.length > 0 && showFullDesc && (
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {video.tags.map((tag: string) => (
                    <span
                      key={tag}
                      className="px-2.5 py-0.5 bg-[var(--bg-elevated)] text-[var(--text-secondary)] text-[12px] rounded-full border border-[var(--border)] hover:border-[var(--text-muted)] transition-colors cursor-pointer"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}

              {/* Show more / less */}
              <button
                onClick={(e) => { e.stopPropagation(); setShowFullDesc(!showFullDesc); }}
                className="flex items-center gap-1 mt-2.5 text-xs font-bold text-[var(--text-primary)] hover:text-[var(--text-secondary)] transition-colors"
              >
                {showFullDesc
                  ? <><ChevronUp className="w-3.5 h-3.5" /> Show less</>
                  : <><ChevronDown className="w-3.5 h-3.5" /> Show more</>
                }
              </button>
            </div>
          </motion.div>

          {video.allowComments !== false && (
            <div className="mt-5 sm:mt-7">
              <CommentSection videoId={videoId} />
            </div>
          )}
        </div>

        {/* Up next sidebar */}
        <div className="xl:w-[360px] shrink-0">
          <p className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-[0.12em] mb-3 sm:mb-4">Up next</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-1 gap-2 xl:gap-3">
            {relatedVideos.filter((v) => v.id !== videoId).slice(0, 12).map((v, i) => (
              <VideoCard key={v.id} video={v} layout="list" index={i} />
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
