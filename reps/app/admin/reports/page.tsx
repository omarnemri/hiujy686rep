"use client";

import { useState, useEffect } from "react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import { timeAgo, getInitials } from "@/lib/utils";
import toast from "react-hot-toast";
import { Shield, Flag, Film, CheckCircle, Clock, XCircle, AlertTriangle } from "lucide-react";

const reasonColors: Record<string, string> = {
  SPAM:            "bg-zinc-800 text-zinc-400 border border-zinc-700",
  VIOLENCE:        "bg-red-900/30 text-red-400 border border-red-800/30",
  SEXUAL_CONTENT:  "bg-red-900/30 text-red-400 border border-red-800/30",
  HATE_SPEECH:     "bg-orange-900/30 text-orange-400 border border-orange-800/30",
  MISINFORMATION:  "bg-yellow-900/20 text-yellow-500 border border-yellow-800/20",
  COPYRIGHT:       "bg-blue-900/20 text-blue-400 border border-blue-800/20",
  OTHER:           "bg-zinc-800 text-zinc-400 border border-zinc-700",
};

export default function AdminReportsPage() {
  const { user } = useAuth();
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState("PENDING");
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    loadReports();
  }, [user, status]);

  async function loadReports() {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/reports?status=${status}`);
      const data = await res.json();
      setReports(data.reports || []);
    } catch {
      setReports([]);
    } finally {
      setLoading(false);
    }
  }

  async function handleAction(reportId: string, action: "resolve" | "dismiss") {
    setActionLoading(reportId + action);
    try {
      const res = await fetch("/api/admin/reports", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reportId, action }),
      });
      if (res.ok) {
        toast.success(action === "resolve" ? "Report resolved!" : "Report dismissed!");
        setReports((prev) => prev.filter((r) => r.id !== reportId));
      } else {
        toast.error("Action failed");
      }
    } finally {
      setActionLoading(null);
    }
  }


  const tabs = [
    { key: "PENDING",   label: "Pending",   icon: Clock },
    { key: "REVIEWING", label: "Reviewing", icon: AlertTriangle },
    { key: "RESOLVED",  label: "Resolved",  icon: CheckCircle },
    { key: "DISMISSED", label: "Dismissed", icon: XCircle },
  ];

  return (
    <AdminLayout>
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-9 h-9 rounded-md bg-zinc-900 border border-zinc-800 flex items-center justify-center">
            <Flag className="w-4 h-4 text-zinc-500" />
          </div>
          <div>
            <h1 className="text-base font-semibold text-zinc-100 tracking-tight">User Reports</h1>
            <p className="text-xs text-zinc-600">Community-submitted video reports</p>
          </div>
        </div>

        <div className="flex gap-0 border-b border-zinc-800/60 mb-6">
          {tabs.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setStatus(key)}
              className={`flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium border-b-2 transition-colors ${
                status === key
                  ? "border-[var(--primary)] text-zinc-100"
                  : "border-transparent text-zinc-600 hover:text-zinc-300"
              }`}
            >
              <Icon className="w-3.5 h-3.5" /> {label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-24 skeleton rounded-lg" />)}
          </div>
        ) : reports.length === 0 ? (
          <div className="text-center py-20">
            <CheckCircle className="w-10 h-10 text-emerald-500/50 mx-auto mb-4" />
            <h3 className="text-sm font-semibold text-zinc-500 tracking-tight">No reports in this category</h3>
          </div>
        ) : (
          <div className="space-y-3">
            {reports.map((report) => (
              <div key={report.id} className="bg-zinc-900 rounded-lg border border-zinc-800/60 p-4">
                <div className="flex items-start gap-4">
                  <div className="w-20 h-12 rounded-md bg-zinc-800 overflow-hidden shrink-0">
                    {report.video?.thumbnailUrl ? (
                      <img src={report.video.thumbnailUrl} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Film className="w-4 h-4 text-zinc-600" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        {report.video ? (
                          <Link href={`/watch/${report.video.id}`} target="_blank" className="font-medium text-zinc-200 hover:text-zinc-100 text-sm line-clamp-1 transition-colors">
                            {report.video.title}
                          </Link>
                        ) : (
                          <span className="font-medium text-zinc-400 text-sm">Video unavailable</span>
                        )}
                        <div className="flex items-center gap-2 mt-1 flex-wrap">
                          <span className={`text-[10px] px-1.5 py-0.5 rounded-sm font-medium ${reasonColors[report.reason] ?? "bg-zinc-800 text-zinc-400 border border-zinc-700"}`}>
                            {report.reason.replace(/_/g, " ")}
                          </span>
                          <span className="text-[11px] text-zinc-600">Reported {timeAgo(report.createdAt)}</span>
                          {report.reporter && (
                            <span className="text-[11px] text-zinc-700">by @{report.reporter.username}</span>
                          )}
                        </div>
                        {report.description && (
                          <p className="text-xs text-zinc-500 mt-1.5 line-clamp-2">{report.description}</p>
                        )}
                      </div>
                      {status === "PENDING" || status === "REVIEWING" ? (
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            onClick={() => handleAction(report.id, "resolve")}
                            disabled={!!actionLoading}
                            className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-700/40 hover:bg-emerald-700/60 border border-emerald-700/40 text-emerald-300 text-[11px] font-medium transition-colors disabled:opacity-50"
                          >
                            <CheckCircle className="w-3 h-3" /> Resolve
                          </button>
                          <button
                            onClick={() => handleAction(report.id, "dismiss")}
                            disabled={!!actionLoading}
                            className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-400 text-[11px] font-medium transition-colors disabled:opacity-50"
                          >
                            <XCircle className="w-3 h-3" /> Dismiss
                          </button>
                        </div>
                      ) : null}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
