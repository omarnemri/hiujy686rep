"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import { timeAgo, getInitials } from "@/lib/utils";
import toast from "react-hot-toast";
import { Shield, AlertTriangle, CheckCircle, XCircle, Clock, Eye, Film } from "lucide-react";

function ModerationContent() {
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState(searchParams.get("status") || "NEEDS_REVIEW");
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({});

  useEffect(() => { loadReports(); }, [status]);

  async function loadReports() {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/moderation?status=${status}`);
      const data = await res.json();
      setReports(data.reports || []);
    } finally { setLoading(false); }
  }

  async function handleAction(reportId: string, action: "approve" | "reject") {
    setActionLoading(reportId);
    try {
      const res = await fetch("/api/admin/moderation", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ reportId, action, notes: reviewNotes[reportId] || "" }) });
      if (res.ok) { toast.success(action === "approve" ? "Video approved!" : "Video rejected!"); setReports((r) => r.filter((r2) => r2.id !== reportId)); }
      else { toast.error("Action failed"); }
    } finally { setActionLoading(null); }
  }

  const tabs = [
    { key: "PENDING",      label: "Pending",      icon: Clock },
    { key: "NEEDS_REVIEW", label: "Needs Review", icon: AlertTriangle },
    { key: "APPROVED",     label: "Approved",     icon: CheckCircle },
    { key: "REJECTED",     label: "Rejected",     icon: XCircle },
  ];

  const violationColor = (v: string) => {
    if (["GRAPHIC_VIOLENCE", "EXPLICIT_ADULT_CONTENT", "DANGEROUS_CONTENT"].includes(v)) return "bg-red-900/30 text-red-400 border border-red-800/30";
    if (["HATE_SPEECH", "SEXUALLY_SUGGESTIVE", "HARASSMENT"].includes(v)) return "bg-yellow-900/20 text-yellow-500 border border-yellow-800/20";
    return "bg-zinc-800 text-zinc-400 border border-zinc-700";
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-9 h-9 rounded-md bg-zinc-900 border border-zinc-800 flex items-center justify-center">
          <AlertTriangle className="w-4 h-4 text-yellow-500" />
        </div>
        <div>
          <h1 className="text-base font-semibold text-zinc-100 tracking-tight">Content Moderation</h1>
          <p className="text-xs text-zinc-600">AI-powered + manual review queue</p>
        </div>
      </div>

      <div className="flex gap-0 border-b border-zinc-800/60 mb-6">
        {tabs.map(({ key, label, icon: Icon }) => (
          <button key={key} onClick={() => setStatus(key)}
            className={`flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium border-b-2 transition-colors ${
              status === key ? "border-[var(--primary)] text-zinc-100" : "border-transparent text-zinc-600 hover:text-zinc-300"
            }`}>
            <Icon className="w-3.5 h-3.5" />{label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-4">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-32 skeleton rounded-lg" />)}</div>
      ) : reports.length === 0 ? (
        <div className="text-center py-20">
          <CheckCircle className="w-10 h-10 text-emerald-500/50 mx-auto mb-4" />
          <h3 className="text-sm font-semibold text-zinc-500 tracking-tight">Queue is clear</h3>
          <p className="text-zinc-700 text-xs mt-1">No videos in {status.toLowerCase().replace("_", " ")} status</p>
        </div>
      ) : (
        <div className="space-y-3">
          {reports.map((report) => (
            <div key={report.id} className="bg-zinc-900 rounded-lg border border-zinc-800/60 overflow-hidden">
              <div className="p-4">
                <div className="flex items-start gap-4">
                  <div className="w-28 h-18 rounded-md bg-zinc-800 overflow-hidden shrink-0" style={{height: '72px', minWidth: '112px'}}>
                    {report.video.thumbnailUrl ? (
                      <img src={report.video.thumbnailUrl} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center"><Film className="w-5 h-5 text-zinc-600" /></div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link href={`/watch/${report.video.id}`} target="_blank" className="font-semibold text-zinc-200 hover:text-zinc-100 text-sm line-clamp-1 transition-colors">
                          {report.video.title}
                        </Link>
                        <div className="flex items-center gap-2 mt-1">
                          <div className="w-5 h-5 rounded-sm bg-zinc-700 flex items-center justify-center text-zinc-200 text-[9px] overflow-hidden">
                            {report.video.author.avatar ? <img src={report.video.author.avatar} alt="" className="w-full h-full object-cover" /> : getInitials(report.video.author.displayName)}
                          </div>
                          <Link href={`/channel/${report.video.author.username}`} className="text-xs text-zinc-600 hover:text-zinc-400 transition-colors">@{report.video.author.username}</Link>
                          <span className="text-zinc-700">·</span>
                          <span className="text-[11px] text-zinc-700">{timeAgo(report.createdAt)}</span>
                        </div>
                      </div>
                      <Link href={`/watch/${report.video.id}`} target="_blank" className="p-1.5 rounded-md hover:bg-zinc-800 text-zinc-600 hover:text-zinc-400 transition-colors shrink-0">
                        <Eye className="w-3.5 h-3.5" />
                      </Link>
                    </div>

                    <div className="flex items-center gap-3 mt-2">
                      {report.aiScore !== null && (
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] text-zinc-600">AI Risk:</span>
                          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-sm ${
                            report.aiScore > 0.7 ? "bg-red-900/30 text-red-400" : report.aiScore > 0.4 ? "bg-yellow-900/20 text-yellow-500" : "bg-emerald-900/20 text-emerald-500"
                          }`}>{Math.round(report.aiScore * 100)}%</span>
                        </div>
                      )}
                    </div>

                    {report.violationTypes?.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {report.violationTypes.map((v: string) => (
                          <span key={v} className={`text-[10px] px-1.5 py-0.5 rounded-sm font-medium tracking-wide ${violationColor(v)}`}>
                            {v.replace(/_/g, " ")}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {(status === "NEEDS_REVIEW" || status === "PENDING") && (
                  <div className="mt-4 pt-4 border-t border-zinc-800/60">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Review notes (optional)..."
                        value={reviewNotes[report.id] || ""}
                        onChange={(e) => setReviewNotes((n) => ({ ...n, [report.id]: e.target.value }))}
                        className="flex-1 px-3 py-1.5 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-300 placeholder-zinc-600 text-xs focus:outline-none focus:border-zinc-600"
                      />
                      <button onClick={() => handleAction(report.id, "approve")} disabled={actionLoading === report.id} className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-emerald-700/60 hover:bg-emerald-700 border border-emerald-700/60 text-emerald-300 text-xs font-medium transition-colors disabled:opacity-50">
                        <CheckCircle className="w-3.5 h-3.5" /> Approve
                      </button>
                      <button onClick={() => handleAction(report.id, "reject")} disabled={actionLoading === report.id} className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-red-900/40 hover:bg-red-900/60 border border-red-800/40 text-red-400 text-xs font-medium transition-colors disabled:opacity-50">
                        <XCircle className="w-3.5 h-3.5" /> Reject
                      </button>
                    </div>
                  </div>
                )}

                {report.reviewNotes && (
                  <div className="mt-3 p-2.5 bg-zinc-800/50 rounded-md">
                    <p className="text-[10px] text-zinc-600 font-medium mb-0.5">Review Notes:</p>
                    <p className="text-xs text-zinc-400">{report.reviewNotes}</p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ModerationPage() {
  return (
    <AdminLayout>
      <Suspense fallback={<div className="space-y-4">{Array.from({length:5}).map((_,i)=><div key={i} className="h-32 skeleton rounded-lg" />)}</div>}>
        <ModerationContent />
      </Suspense>
    </AdminLayout>
  );
}
