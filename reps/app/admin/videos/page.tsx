"use client";

import { useState, useEffect, useCallback } from "react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import Link from "next/link";
import toast from "react-hot-toast";
import { formatViews, timeAgo } from "@/lib/utils";
import { Search, MoreHorizontal, Eye, Trash2, Star, StarOff, CheckCircle, XCircle, RefreshCw, Edit3 } from "lucide-react";

const STATUS_OPTS = ["", "PROCESSING", "PUBLISHED", "REJECTED", "REMOVED", "DRAFT"];
const STATUS_COLOR: Record<string, string> = {
  PUBLISHED:  "bg-emerald-900/30 text-emerald-500 border border-emerald-800/30",
  REJECTED:   "bg-red-900/30 text-red-400 border border-red-800/30",
  REMOVED:    "bg-red-900/50 text-red-500 border border-red-800/50",
  PROCESSING: "bg-yellow-900/30 text-yellow-500 border border-yellow-800/30",
  DRAFT:      "bg-zinc-800 text-zinc-500 border border-zinc-700",
};

export default function AdminVideosPage() {
  const [videos,  setVideos]  = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search,  setSearch]  = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [editing,  setEditing]  = useState<any | null>(null);

  const loadVideos = useCallback(async () => {
    setLoading(true);
    try {
      const p = new URLSearchParams({ search, limit: "50" });
      if (statusFilter) p.set("status", statusFilter);
      const res  = await fetch(`/api/admin/videos?${p}`);
      const data = await res.json();
      setVideos(data.videos || []);
    } finally { setLoading(false); }
  }, [search, statusFilter]);

  useEffect(() => { loadVideos(); }, [statusFilter]);
  useEffect(() => { const t = setTimeout(loadVideos, 400); return () => clearTimeout(t); }, [search]);

  async function handleAction(videoId: string, action: string, extra?: Record<string, unknown>) {
    setOpenMenu(null);
    try {
      const res = await fetch("/api/admin/videos", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ videoId, action, ...extra }),
      });
      const data = await res.json();
      if (res.ok) { toast.success("Done!"); loadVideos(); }
      else toast.error(data.error || "Failed");
    } catch { toast.error("Error"); }
  }

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-sm font-bold text-zinc-100">Video Management</h2>
          <p className="text-[11px] text-zinc-600">{videos.length} videos shown</p>
        </div>
      </div>

      <div className="flex gap-2 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-600" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search videos…"
            className="w-full pl-9 pr-4 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-zinc-600 text-sm" />
        </div>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
          className="text-sm bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-zinc-400 focus:outline-none">
          {STATUS_OPTS.map(s => <option key={s} value={s}>{s || "All Status"}</option>)}
        </select>
      </div>

      {editing && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4" onClick={() => setEditing(null)}>
          <div className="bg-zinc-900 border border-zinc-700 rounded-xl p-5 w-full max-w-md" onClick={e => e.stopPropagation()}>
            <h3 className="text-sm font-bold text-zinc-100 mb-4">Edit Video</h3>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-zinc-500 mb-1 block">Title</label>
                <input value={editing.title} onChange={e => setEditing({ ...editing, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-100 text-sm focus:outline-none focus:border-zinc-600" />
              </div>
              <div>
                <label className="text-xs text-zinc-500 mb-1 block">Visibility</label>
                <select value={editing.visibility} onChange={e => setEditing({ ...editing, visibility: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-400 text-sm focus:outline-none">
                  <option value="PUBLIC">Public</option>
                  <option value="UNLISTED">Unlisted</option>
                  <option value="PRIVATE">Private</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-zinc-500 mb-1 block">Status</label>
                <select value={editing.status} onChange={e => setEditing({ ...editing, status: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-400 text-sm focus:outline-none">
                  {STATUS_OPTS.filter(Boolean).map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>
            <div className="flex gap-2 mt-5">
              <button onClick={() => setEditing(null)} className="flex-1 py-2 rounded-lg bg-zinc-800 text-zinc-400 text-sm hover:bg-zinc-700 transition-colors">Cancel</button>
              <button onClick={() => { handleAction(editing.id, "edit", { title: editing.title, visibility: editing.visibility, status: editing.status }); setEditing(null); }}
                className="flex-1 py-2 rounded-lg bg-zinc-100 text-zinc-900 text-sm font-semibold hover:bg-white transition-colors">Save</button>
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <div className="space-y-2">{Array.from({ length: 8 }).map((_, i) => <div key={i} className="h-14 skeleton rounded-lg" />)}</div>
      ) : (
        <div className="bg-zinc-950 rounded-xl border border-zinc-800/60 overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-zinc-800/60">
                {["Video", "Author", "Status", "Views", "Actions"].map(h => (
                  <th key={h} className={`text-left text-[10px] font-semibold text-zinc-600 uppercase tracking-wider p-3 ${["Author","Views"].includes(h) ? "hidden md:table-cell" : ""}`}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/40">
              {videos.map(v => (
                <tr key={v.id} className="hover:bg-zinc-900/50 transition-colors">
                  <td className="p-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-16 h-9 rounded-md bg-zinc-800 overflow-hidden shrink-0">
                        {v.thumbnailUrl && <img src={v.thumbnailUrl} alt="" className="w-full h-full object-cover" />}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm text-zinc-200 truncate max-w-[200px] font-medium">{v.title}</p>
                        <p className="text-[11px] text-zinc-600">{timeAgo(v.createdAt)}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-3 hidden md:table-cell"><span className="text-[11px] text-zinc-500">@{v.author.username}</span></td>
                  <td className="p-3">
                    <span className={`text-[10px] font-medium px-2 py-0.5 rounded-sm ${STATUS_COLOR[v.status] || "bg-zinc-800 text-zinc-500 border border-zinc-700"}`}>{v.status}</span>
                  </td>
                  <td className="p-3 hidden md:table-cell"><span className="text-[11px] text-zinc-500">{formatViews(v.views)}</span></td>
                  <td className="p-3">
                    <div className="relative flex items-center gap-1">
                      <Link href={`/watch/${v.id}`} className="p-1.5 rounded-md hover:bg-zinc-800 text-zinc-600 hover:text-zinc-300 transition-colors" title="Watch">
                        <Eye className="w-3.5 h-3.5" />
                      </Link>
                      <button onClick={() => setOpenMenu(openMenu === v.id ? null : v.id)}
                        className="p-1.5 rounded-md hover:bg-zinc-800 text-zinc-600 hover:text-zinc-300 transition-colors">
                        <MoreHorizontal className="w-3.5 h-3.5" />
                      </button>
                      {openMenu === v.id && (
                        <div className="absolute right-0 top-8 w-44 bg-zinc-900 border border-zinc-700 rounded-xl shadow-2xl z-50 py-1">
                          <button onClick={() => { setEditing(v); setOpenMenu(null); }}
                            className="w-full text-left text-sm px-3 py-2 hover:bg-zinc-800 text-zinc-300 flex items-center gap-2">
                            <Edit3 className="w-3.5 h-3.5 text-zinc-400" /> Edit
                          </button>
                          {v.status !== "PUBLISHED" && (
                            <button onClick={() => handleAction(v.id, "approve")}
                              className="w-full text-left text-sm px-3 py-2 hover:bg-zinc-800 text-emerald-400 flex items-center gap-2">
                              <CheckCircle className="w-3.5 h-3.5" /> Approve
                            </button>
                          )}
                          {v.status !== "REJECTED" && (
                            <button onClick={() => handleAction(v.id, "reject")}
                              className="w-full text-left text-sm px-3 py-2 hover:bg-zinc-800 text-yellow-400 flex items-center gap-2">
                              <XCircle className="w-3.5 h-3.5" /> Reject
                            </button>
                          )}
                          {!v.isFeatured
                            ? <button onClick={() => handleAction(v.id, "feature")} className="w-full text-left text-sm px-3 py-2 hover:bg-zinc-800 text-zinc-300 flex items-center gap-2"><Star className="w-3.5 h-3.5 text-yellow-400" /> Feature</button>
                            : <button onClick={() => handleAction(v.id, "unfeature")} className="w-full text-left text-sm px-3 py-2 hover:bg-zinc-800 text-zinc-300 flex items-center gap-2"><StarOff className="w-3.5 h-3.5" /> Unfeature</button>
                          }
                          {v.status === "REMOVED" && (
                            <button onClick={() => handleAction(v.id, "restore")}
                              className="w-full text-left text-sm px-3 py-2 hover:bg-zinc-800 text-blue-400 flex items-center gap-2">
                              <RefreshCw className="w-3.5 h-3.5" /> Restore
                            </button>
                          )}
                          <div className="border-t border-zinc-800/60 my-1" />
                          <button onClick={() => { if (confirm("Remove this video?")) handleAction(v.id, "delete"); }}
                            className="w-full text-left text-sm px-3 py-2 hover:bg-red-900/30 text-red-400 flex items-center gap-2">
                            <Trash2 className="w-3.5 h-3.5" /> Remove
                          </button>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminLayout>
  );
}
