"use client";

import { cn } from "@/lib/utils";

interface VerifiedBadgeProps {
  className?: string;
  size?: "xs" | "sm" | "md" | "lg";
}

const SIZE_MAP = {
  xs:  "w-3 h-3",
  sm:  "w-3.5 h-3.5",
  md:  "w-4 h-4",
  lg:  "w-5 h-5",
};

export function VerifiedBadge({ className, size = "sm" }: VerifiedBadgeProps) {
  return (
    <span
      className={cn("inline-flex items-center justify-center shrink-0", SIZE_MAP[size], className)}
      title="Verified Creator"
      aria-label="Verified"
    >
      <svg
        viewBox="0 0 20 20"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
        aria-hidden="true"
      >
        <circle cx="10" cy="10" r="10" fill="#3B82F6" />
        <path
          d="M6 10.5L8.5 13L14 7.5"
          stroke="white"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}
