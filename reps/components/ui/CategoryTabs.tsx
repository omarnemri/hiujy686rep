"use client";

import { useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface CategoryTabsProps {
  categories: string[];
  selected: string;
  onSelect: (cat: string) => void;
  variant?: "pill" | "underline";
  className?: string;
}

export function CategoryTabs({ categories, selected, onSelect, variant = "pill", className }: CategoryTabsProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const active = el.querySelector("[data-active='true']") as HTMLElement;
    if (active) {
      active.scrollIntoView({ inline: "center", behavior: "smooth", block: "nearest" });
    }
  }, [selected]);

  if (variant === "underline") {
    return (
      <div
        ref={scrollRef}
        className={cn("flex overflow-x-auto scrollbar-hide border-b border-[var(--border)] -mx-3 px-3 sm:mx-0 sm:px-0", className)}
      >
        {categories.map((cat) => {
          const isActive = cat === selected;
          return (
            <button
              key={cat}
              data-active={isActive}
              onClick={() => onSelect(cat)}
              className={cn(
                "relative shrink-0 px-3 sm:px-4 py-2.5 text-[11px] sm:text-xs font-medium tracking-wide transition-colors whitespace-nowrap -mb-px",
                isActive ? "text-[var(--text-primary)]" : "text-[var(--text-muted)] hover:text-[var(--text-secondary)]"
              )}
            >
              {cat}
              {isActive && (
                <motion.div
                  layoutId="tab-underline"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-[var(--text-primary)] rounded-full"
                  transition={{ type: "spring", stiffness: 400, damping: 35 }}
                />
              )}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      ref={scrollRef}
      className={cn("flex gap-2 overflow-x-auto scrollbar-hide -mx-3 px-3 sm:mx-0 sm:px-0 pb-1", className)}
    >
      {categories.map((cat) => {
        const isActive = cat === selected;
        return (
          <button
            key={cat}
            data-active={isActive}
            onClick={() => onSelect(cat)}
            className={cn(
              "relative shrink-0 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all whitespace-nowrap",
              isActive
                ? "bg-[var(--text-primary)] text-[var(--bg-base)]"
                : "bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--hover-bg)] hover:text-[var(--text-primary)]"
            )}
          >
            {cat}
            {isActive && (
              <motion.div
                layoutId="pill-active"
                className="absolute inset-0 bg-[var(--text-primary)] rounded-lg -z-10"
                transition={{ type: "spring", stiffness: 400, damping: 35 }}
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
