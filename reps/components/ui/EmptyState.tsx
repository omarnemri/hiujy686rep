"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: { label: string; href: string };
  compact?: boolean;
}

export function EmptyState({ icon: Icon, title, description, action, compact }: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className={`flex flex-col items-center justify-center text-center ${compact ? "py-16 sm:py-20" : "py-24 sm:py-36"}`}
    >
      <div className="relative mb-5">
        <div className="w-16 h-16 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border)] flex items-center justify-center mx-auto shadow-sm">
          <Icon className="w-7 h-7 text-[var(--text-muted)]" strokeWidth={1.5} />
        </div>
        <div className="absolute inset-0 rounded-2xl bg-[var(--text-muted)]/5 blur-xl scale-150" aria-hidden />
      </div>
      <h3 className="text-sm font-semibold text-[var(--text-secondary)] tracking-tight mb-1">{title}</h3>
      {description && <p className="text-xs text-[var(--text-muted)] max-w-xs leading-relaxed">{description}</p>}
      {action && (
        <Link
          href={action.href}
          className="mt-5 px-5 py-2 rounded-full text-sm font-semibold transition-all bg-[var(--primary)] text-[var(--primary-fg)] hover:bg-[var(--primary-hover)] hover:scale-[1.02] active:scale-[0.98]"
        >
          {action.label}
        </Link>
      )}
    </motion.div>
  );
}
