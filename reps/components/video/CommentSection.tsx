"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { getInitials, timeAgo } from "@/lib/utils";
import { VerifiedBadge } from "@/components/ui/VerifiedBadge";
import { ThumbsUp, ThumbsDown, ChevronDown, MessageSquare, CornerDownRight } from "lucide-react";

interface Comment {
  id: string;
  content: string;
  createdAt: string;
  isPinned: boolean;
  author: { id: string; username: string; displayName: string; avatar?: string | null; isVerified: boolean };
  replies?: Comment[];
  _count: { likes: number; replies: number };
}

function Avatar({ user, size = "sm" }: { user: { avatar?: string | null; displayName: string }; size?: "xs" | "sm" | "md" }) {
  const sz = { xs: "w-6 h-6 text-[9px]", sm: "w-8 h-8 text-xs", md: "w-9 h-9 text-sm" }[size];
  return (
    <div className={`${sz} rounded-full bg-[var(--bg-elevated)] flex items-center justify-center text-[var(--text-primary)] font-semibold overflow-hidden shrink-0 ring-1 ring-[var(--border)]`}>
      {user.avatar
        ? <img src={user.avatar} alt={user.displayName} className="w-full h-full object-cover" />
        : <span>{getInitials(user.displayName)}</span>}
    </div>
  );
}

export function CommentSection({ videoId }: { videoId: string }) {
  const { user } = useAuth();
  const [comments, setComments] = useState<Comment[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [focused, setFocused] = useState(false);
  const [page, setPage] = useState(1);
  const inputRef = useRef<HTMLInputElement | undefined>(undefined);

  useEffect(() => { loadComments(); }, [videoId]);

  async function loadComments(p = 1) {
    try {
      setLoading(true);
      const res = await fetch(`/api/videos/${videoId}/comments?page=${p}`);
      const data = await res.json();
      if (p === 1) setComments(data.comments || []);
      else setComments((prev) => [...prev, ...(data.comments || [])]);
      setTotal(data.pagination?.total || 0);
      setPage(p);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }

  async function submitComment(e: React.FormEvent) {
    e.preventDefault();
    if (!newComment.trim() || !user) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/videos/${videoId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: newComment.trim() }),
      });
      const data = await res.json();
      if (res.ok) {
        setComments((prev) => [data.comment, ...prev]);
        setTotal((t) => t + 1);
        setNewComment("");
        setFocused(false);
      }
    } finally { setSubmitting(false); }
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center gap-2.5 mb-5">
        <MessageSquare className="w-4 h-4 text-[var(--text-muted)]" />
        <h3 className="text-sm font-semibold text-[var(--text-primary)] tracking-tight">
          {total} Comment{total !== 1 ? "s" : ""}
        </h3>
      </div>

      {/* Comment input */}
      {user ? (
        <form onSubmit={submitComment} className="flex gap-3 mb-7">
          <Avatar user={user} size="sm" />
          <div className="flex-1">
            <input
              ref={(el) => { inputRef.current = el ?? undefined; }}
              type="text"
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              onFocus={() => setFocused(true)}
              placeholder="Add a comment..."
              className="w-full bg-transparent border-b border-[var(--border)] focus:border-[var(--text-secondary)] outline-none text-sm text-[var(--text-primary)] placeholder-[var(--text-muted)] pb-2 transition-colors duration-200"
              maxLength={2000}
            />
            {(focused || newComment) && (
              <div className="flex items-center justify-end gap-2 mt-3">
                <button
                  type="button"
                  onClick={() => { setNewComment(""); setFocused(false); }}
                  className="px-4 py-1.5 rounded-full text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--hover-bg)] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!newComment.trim() || submitting}
                  className="px-4 py-1.5 rounded-full text-xs font-semibold disabled:opacity-40 disabled:cursor-not-allowed transition-colors bg-[var(--primary)] text-[var(--primary-fg)] hover:bg-[var(--primary-hover)]"
                >
                  {submitting ? "Posting..." : "Comment"}
                </button>
              </div>
            )}
          </div>
        </form>
      ) : (
        <div className="mb-6 p-4 bg-[var(--bg-surface)] border border-[var(--border)] rounded-xl text-center">
          <p className="text-[var(--text-muted)] text-sm">
            <Link href="/login" className="text-[var(--text-primary)] hover:text-[var(--text-secondary)] font-semibold transition-colors underline underline-offset-2">Sign in</Link>{" "}
            to join the conversation
          </p>
        </div>
      )}

      {/* Comments list */}
      <div className="space-y-5">
        {comments.map((comment) => (
          <CommentItem key={comment.id} comment={comment} videoId={videoId} />
        ))}
      </div>

      {loading && (
        <div className="flex justify-center py-6">
          <div className="w-5 h-5 border-2 border-[var(--border)] border-t-[var(--text-secondary)] rounded-full animate-spin" />
        </div>
      )}

      {!loading && comments.length < total && (
        <button
          onClick={() => loadComments(page + 1)}
          className="w-full mt-5 py-2.5 text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] font-semibold flex items-center justify-center gap-2 transition-colors rounded-full border border-[var(--border)] hover:border-[var(--text-muted)] hover:bg-[var(--hover-bg)]"
        >
          <ChevronDown className="w-3.5 h-3.5" /> Show more comments
        </button>
      )}
    </div>
  );
}

function CommentItem({ comment, videoId, depth = 0 }: { comment: Comment; videoId: string; depth?: number }) {
  const { user } = useAuth();
  const [showReplies, setShowReplies] = useState(false);
  const [replying, setReplying] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(comment._count?.likes ?? 0);

  async function submitReply(e: React.FormEvent) {
    e.preventDefault();
    if (!replyText.trim() || !user) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/videos/${videoId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: replyText.trim(), parentId: comment.id }),
      });
      if (res.ok) { setReplyText(""); setReplying(false); }
    } finally { setSubmitting(false); }
  }

  return (
    <div className={`flex gap-3 ${depth > 0 ? "ml-10 mt-3" : ""}`}>
      <Link href={`/channel/${comment.author.username}`} className="shrink-0 mt-0.5">
        <Avatar user={comment.author} size={depth > 0 ? "xs" : "sm"} />
      </Link>
      <div className="flex-1 min-w-0">
        {/* Author + meta */}
        <div className="flex items-center gap-1.5 mb-1 flex-wrap">
          <Link href={`/channel/${comment.author.username}`} className="text-xs font-semibold text-[var(--text-primary)] hover:text-[var(--text-secondary)] transition-colors">
            {comment.author.displayName}
          </Link>
          {comment.author.isVerified && <VerifiedBadge size="xs" />}
          {comment.isPinned && (
            <span className="text-[10px] text-[var(--text-muted)] font-medium tracking-wide border border-[var(--border)] px-1.5 py-px rounded-full">Pinned</span>
          )}
          <span className="text-[11px] text-[var(--text-muted)]">{timeAgo(comment.createdAt)}</span>
        </div>

        {/* Body */}
        <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{comment.content}</p>

        {/* Action row */}
        <div className="flex items-center gap-1 mt-2">
          <button
            onClick={() => { setLiked(!liked); setLikeCount((c) => liked ? Math.max(0, c - 1) : c + 1); }}
            className={`flex items-center gap-1 px-2 py-1 rounded-full text-[11px] font-medium transition-colors hover:bg-[var(--hover-bg)] ${liked ? "text-[var(--text-primary)]" : "text-[var(--text-muted)] hover:text-[var(--text-secondary)]"}`}
          >
            <ThumbsUp className={`w-3 h-3 ${liked ? "fill-current" : ""}`} />
            {likeCount > 0 && likeCount}
          </button>
          <button className="flex items-center gap-1 px-2 py-1 rounded-full text-[11px] font-medium text-[var(--text-muted)] hover:text-[var(--text-secondary)] hover:bg-[var(--hover-bg)] transition-colors">
            <ThumbsDown className="w-3 h-3" />
          </button>
          {user && depth === 0 && (
            <button
              onClick={() => setReplying(!replying)}
              className="flex items-center gap-1 px-2 py-1 rounded-full text-[11px] font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--hover-bg)] transition-colors ml-1"
            >
              Reply
            </button>
          )}
        </div>

        {/* Reply input */}
        {replying && user && (
          <form onSubmit={submitReply} className="flex gap-2.5 mt-3">
            <Avatar user={user} size="xs" />
            <div className="flex-1">
              <input
                type="text"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder={`Reply to ${comment.author.displayName}...`}
                autoFocus
                className="w-full bg-transparent border-b border-[var(--border)] focus:border-[var(--text-secondary)] outline-none text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] pb-1.5 transition-colors"
                maxLength={2000}
              />
              <div className="flex items-center justify-end gap-2 mt-2">
                <button
                  type="button"
                  onClick={() => { setReplying(false); setReplyText(""); }}
                  className="px-3 py-1 rounded-full text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--hover-bg)] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!replyText.trim() || submitting}
                  className="px-3 py-1 rounded-full text-xs font-semibold disabled:opacity-40 bg-[var(--primary)] text-[var(--primary-fg)] hover:bg-[var(--primary-hover)] transition-colors"
                >
                  Reply
                </button>
              </div>
            </div>
          </form>
        )}

        {/* Replies toggle */}
        {comment._count.replies > 0 && depth === 0 && (
          <button
            onClick={() => setShowReplies(!showReplies)}
            className="flex items-center gap-1.5 mt-3 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
          >
            <CornerDownRight className="w-3 h-3" />
            {showReplies ? "Hide replies" : `${comment._count.replies} ${comment._count.replies === 1 ? "reply" : "replies"}`}
          </button>
        )}

        {/* Nested replies */}
        {showReplies && comment.replies && comment.replies.length > 0 && (
          <div className="mt-2 space-y-3">
            {comment.replies.map((reply) => (
              <CommentItem key={reply.id} comment={reply} videoId={videoId} depth={depth + 1} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
