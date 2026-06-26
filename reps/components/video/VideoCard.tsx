"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { formatViews, formatDuration, timeAgo, getInitials, cn } from "@/lib/utils";
import { VerifiedBadge } from "@/components/ui/VerifiedBadge";
import { Play } from "lucide-react";

interface VideoCardProps {
  video: {
    id: string;
    title: string;
    thumbnailUrl?: string | null;
    duration?: number | null;
    views: number;
    publishedAt?: string | Date | null;
    createdAt: string | Date;
    category?: string | null;
    author: {
      id: string;
      username: string;
      displayName: string;
      avatar?: string | null;
      isVerified: boolean;
    };
    _count?: { likes: number; comments: number };
  };
  layout?: "grid" | "list" | "featured";
  showChannel?: boolean;
  index?: number;
}

export function VideoCard({ video, layout = "grid", showChannel = true, index = 0 }: VideoCardProps) {
  const displayDate = video.publishedAt || video.createdAt;

  if (layout === "list") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, delay: index * 0.04 }}
      >
        <Link href={`/watch/${video.id}`} className="flex gap-2.5 group p-1.5 rounded-xl hover:bg-[var(--hover-bg)] transition-colors">
          <div className="relative w-36 aspect-video shrink-0 rounded-lg overflow-hidden bg-[var(--bg-elevated)]">
            {video.thumbnailUrl ? (
              <img
                src={video.thumbnailUrl}
                alt={video.title}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Play className="w-4 h-4 text-[var(--text-muted)]" />
              </div>
            )}
            {video.duration && (
              <span className="absolute bottom-1 right-1 bg-black/85 text-white text-[9px] font-bold px-1 py-0.5 rounded leading-none tabular-nums">
                {formatDuration(video.duration)}
              </span>
            )}
          </div>
          <div className="flex-1 min-w-0 py-0.5">
            <h3 className="font-semibold text-[var(--text-primary)] text-xs leading-snug line-clamp-2 group-hover:text-[var(--text-secondary)] transition-colors">{video.title}</h3>
            {showChannel && (
              <div className="flex items-center gap-1 mt-1.5">
                <p className="text-[var(--text-muted)] text-[11px] truncate">{video.author.displayName}</p>
                {video.author.isVerified && <VerifiedBadge size="xs" />}
              </div>
            )}
            <p className="text-[var(--text-muted)] text-[11px] mt-0.5">{formatViews(video.views)} views · {timeAgo(displayDate)}</p>
          </div>
        </Link>
      </motion.div>
    );
  }

  if (layout === "featured") {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="group relative"
      >
        <div className="relative aspect-video rounded-xl overflow-hidden bg-[var(--bg-elevated)] shadow-lg">
          <Link href={`/watch/${video.id}`} className="block w-full h-full">
            {video.thumbnailUrl ? (
              <img
                src={video.thumbnailUrl}
                alt={video.title}
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-700 ease-out"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-[var(--bg-elevated)]">
                <Play className="w-12 h-12 text-[var(--text-muted)]" />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
            {video.duration && (
              <span className="absolute bottom-3 right-3 bg-black/85 text-white text-[11px] font-bold px-2 py-1 rounded leading-none tabular-nums">
                {formatDuration(video.duration)}
              </span>
            )}
          </Link>
        </div>
        <div className="mt-3 flex gap-3">
          {showChannel && (
            <Link href={`/channel/${video.author.username}`} className="shrink-0 mt-0.5">
              <ChannelAvatar user={video.author} size="md" />
            </Link>
          )}
          <div className="flex-1 min-w-0">
            <Link href={`/watch/${video.id}`}>
              <h3 className="font-bold text-[var(--text-primary)] text-sm sm:text-base leading-snug line-clamp-2 group-hover:text-[var(--text-secondary)] transition-colors">{video.title}</h3>
            </Link>
            {showChannel && (
              <Link href={`/channel/${video.author.username}`} className="flex items-center gap-1 mt-1.5">
                <span className="text-[var(--text-muted)] text-xs hover:text-[var(--text-secondary)] transition-colors truncate">{video.author.displayName}</span>
                {video.author.isVerified && <VerifiedBadge size="xs" />}
              </Link>
            )}
            <p className="text-[var(--text-muted)] text-xs mt-1 tabular-nums">{formatViews(video.views)} views · {timeAgo(displayDate)}</p>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: Math.min(index * 0.03, 0.4), ease: "easeOut" }}
      whileHover={{ y: -2 }}
      className="group relative"
    >
      {/* Thumbnail */}
      <div className="relative mb-2.5">
        <div className="relative aspect-video rounded-xl overflow-hidden bg-[var(--bg-elevated)] shadow-sm group-hover:shadow-xl transition-shadow duration-300">
          <Link href={`/watch/${video.id}`} className="block w-full h-full">
            {video.thumbnailUrl ? (
              <img
                src={video.thumbnailUrl}
                alt={video.title}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.05]"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-[var(--bg-elevated)]">
                <Play className="w-6 h-6 text-[var(--text-muted)]" />
              </div>
            )}
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/8 transition-colors duration-300" />
            {video.duration && (
              <span className="absolute bottom-1.5 right-1.5 bg-black/85 text-white text-[10px] font-bold px-1.5 py-0.5 rounded leading-none tabular-nums">
                {formatDuration(video.duration)}
              </span>
            )}
          </Link>
        </div>
      </div>

      {/* Info row */}
      <div className="flex gap-2.5">
        {showChannel && (
          <Link href={`/channel/${video.author.username}`} className="shrink-0 mt-0.5">
            <ChannelAvatar user={video.author} size="sm" />
          </Link>
        )}
        <div className="flex-1 min-w-0">
          <Link href={`/watch/${video.id}`}>
            <h3 className="font-semibold text-[var(--text-primary)] text-[13px] leading-snug line-clamp-2 group-hover:text-[var(--text-secondary)] transition-colors duration-200">
              {video.title}
            </h3>
          </Link>
          {showChannel && (
            <Link href={`/channel/${video.author.username}`} className="flex items-center gap-1 mt-1">
              <span className="text-[var(--text-muted)] text-[12px] hover:text-[var(--text-secondary)] transition-colors truncate">{video.author.displayName}</span>
              {video.author.isVerified && <VerifiedBadge size="xs" />}
            </Link>
          )}
          <p className="text-[var(--text-muted)] text-[12px] mt-0.5 tabular-nums">
            {formatViews(video.views)} views · {timeAgo(displayDate)}
          </p>
        </div>
      </div>
    </motion.div>
  );
}

export function ChannelAvatar({ user, size = "sm" }: {
  user: { avatar?: string | null; displayName: string; isVerified?: boolean };
  size: "xs" | "sm" | "md" | "lg";
}) {
  const sizeClass = {
    xs: "w-6 h-6 text-[9px]",
    sm: "w-9 h-9 text-xs",
    md: "w-10 h-10 text-sm",
    lg: "w-20 h-20 text-xl",
  }[size];

  return (
    <div className={cn(
      "relative rounded-full bg-[var(--bg-elevated)] flex items-center justify-center text-[var(--text-primary)] font-semibold overflow-hidden shrink-0 ring-1 ring-[var(--border)] transition-all group-hover:ring-[var(--text-muted)]",
      sizeClass
    )}>
      {user.avatar ? (
        <img src={user.avatar} alt={user.displayName} className="w-full h-full object-cover" />
      ) : (
        <span>{getInitials(user.displayName)}</span>
      )}
    </div>
  );
}
