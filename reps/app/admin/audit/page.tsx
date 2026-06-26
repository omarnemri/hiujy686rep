"use client";

import { useState, useEffect, useCallback } from "react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { timeAgo } from "@/lib/utils";
import { Search, Scroll, User, Film, MessageSquare, Settings, Shield } from "lucide-react";

const CAT_ICON: Record<string, any> = {
  USER:       User,
  VIDEO:      Film,
  TICKET:     MessageSquare,
  SETTINGS:   Settings,
  MODERATION: Shield,
  SYSTEM:     Scroll,
};

const CAT_COLOR: Record<string, string> = {
  USER:       "text-blue-400",
  VIDEO:      "text-emerald-400",
  TICKET:     "text-purple-400",
  SETTINGS:   "text-yellow-400",
  MODERATION: "text-orange-400",
  SYSTEM:     "text-zinc-400",
};

const CATS = ["", "USER", "VIDEO", "TICKET", "SETTINGS", "MODERATION", "SYSTEM"];

export default function AdminAuditPage() {
  const [logs,    setLogs]    = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search,  setSearch]  = useState("");
  const [catFilter, setCatFilter] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const p = new URLSearchParams({ limit: "100" });
      if (search)    p.set("search",   search);
      if (catFilter) p.set("category", catFilter);
      const res  = await fetch(`/api/admin/audit?${p}`);
      const data = await res.json();
      setLogs(data.logs || []);
    } finally { setLoading(false); }
  }, [search, catFilter]);

  useEffect(() => { load(); }, [catFilter]);
  useEffect(() => { const t = setTimeout(load, 400); return () => clearTimeout(t); }, [search]);

  return (
    <AdminLayout>
      <div className="mb-5 flex items-center gap-2">
        <Scroll className="w-4 h-4 text-zinc-500" />
        <h2 className="text-sm font-bold text-zinc-100">Audit Log</h2>
      </div>

      <div className="flex gap-2 mb-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-600" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search actions…"
            className="w-full pl-9 pr-4 py-2 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-100 placeholder-zinc-600 focus:outline-none text-sm" />
        </div>
        <select value={catFilter} onChange={e => setCatFilter(e.target.value)}
          className="text-sm bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-zinc-400 focus:outline-none">
          {CATS.map(c => <option key={c} value={c}>{c || "All Categories"}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="space-y-2">{Array.from({ length: 10 }).map((_, i) => <div key={i} className="h-12 skeleton rounded-lg" />)}</div>
      ) : logs.length === 0 ? (
        <div className="text-center py-16">
          <Scroll className="w-8 h-8 text-zinc-700 mx-auto mb-3" />
          <p className="text-zinc-600 text-sm">No audit logs yet. Admin actions will appear here.</p>
        </div>
      ) : (
        <div className="bg-zinc-950 border border-zinc-800/60 rounded-xl overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-zinc-800/60">
                {["Category", "Action", "Admin", "Target", "IP", "Time"].map(h => (
                  <th key={h} className={`text-left text-[10px] font-semibold text-zinc-600 uppercase tracking-wider p-3 ${["IP","Target"].includes(h) ? "hidden lg:table-cell" : ""}`}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/40">
              {logs.map(log => {
                const Icon  = CAT_ICON[log.category] || Scroll;
                const color = CAT_COLOR[log.category] || "text-zinc-400";
                return (
                  <tr key={log.id} className="hover:bg-zinc-900/40 transition-colors">
                    <td className="p-3">
                      <span className="flex items-center gap-1.5">
                        <Icon className={`w-3.5 h-3.5 shrink-0 ${color}`} />
                        <span className={`text-[10px] font-bold ${color}`}>{log.category}</span>
                      </span>
                    </td>
                    <td className="p-3">
                      <span className="text-xs font-mono text-zinc-300">{log.action.replace(/_/g, " ")}</span>
                    </td>
                    <td className="p-3">
                      <span className="text-xs text-zinc-400">@{log.adminName}</span>
                    </td>
                    <td className="p-3 hidden lg:table-cell">
                      {log.targetName && (
                        <span className="text-xs text-zinc-600 truncate max-w-[120px] block">{log.targetName}</span>
                      )}
                    </td>
                    <td className="p-3 hidden lg:table-cell">
                      <span className="text-[11px] text-zinc-700 font-mono">{log.ipAddress || "—"}</span>
                    </td>
                    <td className="p-3">
                      <span className="text-[11px] text-zinc-600">{timeAgo(log.createdAt)}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </AdminLayout>
  );
}
