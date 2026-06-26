"use client";

import { useState } from "react";
import { Navbar } from "./Navbar";
import { Sidebar } from "./Sidebar";
import { MobileBottomNav } from "./MobileBottomNav";
import { cn } from "@/lib/utils";

export function AppLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[var(--bg-base)] text-[var(--text-primary)]">
      <Navbar onMenuToggle={() => setSidebarOpen(!sidebarOpen)} />
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <MobileBottomNav />
      <main className={cn(
        "pt-14 min-h-screen transition-all duration-200",
        "lg:pl-[72px] xl:pl-52",
        "pb-20 lg:pb-0"
      )}>
        <div className="px-3 py-4 sm:px-5 sm:py-6 md:px-8 md:py-8 lg:p-10 xl:p-12 max-w-screen-2xl">
          {children}
        </div>
      </main>
    </div>
  );
}
