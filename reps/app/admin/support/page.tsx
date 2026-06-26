"use client";

import { useState, useEffect, useCallback } from "react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { timeAgo, getInitials } from "@/lib/utils";
import { getTicketStatusColor, getPriorityColor } from "@/lib/admin";
import toast from "react-hot-toast";
import { Search, MessageSquare, Send, ChevronDown, X } from "lucide-react";

const STATUS_OPTS   = ["", "OPEN", "PENDING", "ANSWERED", "CLOSED"];
const PRIORITY_OPTS = ["", "LOW", "NORMAL", "HIGH", "URGENT"];
const CAT_LABELS: Record<string, string> = {
  GENERAL: "General", BUG_REPORT: "Bug", ACCOUNT_ISSUE: "Account",
  CONTENT_ISSUE: "Content", APPEAL_BAN: "Appeal", VERIFICATION_REQUEST: "Verification",
  ACCOUNT_RECOVERY: "Recovery", OTHER: "Other",
};

export default function AdminSupportPage() {
  const [tickets,  setTickets]  = useState<any[]>([]);
  const [loading,  setLoading]  = useState(true);
  const [selected, setSelected] = useState<any | null>(null);
  const [msgs,     setMsgs]     = useState<any[]>([]);
  const [reply,    setReply]    = useState("");
  const [sending,  setSending]  = useState(false);
  const [search,   setSearch]   = useState("");
  const [statusFilter, setStatusFilter] = useState("OPEN");

  const loadTickets = useCallback(async () => {
    setLoading(true);
    try {
      const p = new URLSearchParams({ search, limit: "50" });
      if (statusFilter) p.set("status", statusFilter);
      const res  = await fetch(`/api/admin/support?${p}`);
      const data = await res.json();
      setTickets(data.tickets || []);
    } finally { setLoading(false); }
  }, [search, statusFilter]);

  useEffect(() => { loadTickets(); }, [statusFilter]);
  useEffect(() => { const t = setTimeout(loadTickets, 400); return () => clearTimeout(t); }, [search]);

  async function openTicket(ticket: any) {
    setSelected(ticket);
    const res  = await fetch(`/api/support/${ticket.id}`);
    const data = await res.json();
    setMsgs(data.ticket?.messages || []);
  }

  async function sendReply() {
    if (!reply.trim() || !selected) return;
    setSending(true);
    try {
      const res = await fetch("/api/admin/support", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ticketId: selected.id, action: "reply", message: reply }),
      });
      if (res.ok) {
        setReply("");
        const msgRes = await fetch(`/api/support/${selected.id}`);
        const msgData = await msgRes.json();
        setMsgs(msgData.ticket?.messages || []);
        loadTickets();
      } else toast.error("Failed to send reply");
    } finally { setSending(false); }
  }

  async function updateStatus(status: string) {
    if (!selected) return;
    await fetch("/api/admin/support", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ticketId: selected.id, action: "update_status", status }),
    });
    toast.success("Status updated");
    setSelected({ ...selected, status });
    loadTickets();
  }

  return (
    <AdminLayout>
      <div className="mb-5">
        <h2 className="text-sm font-bold text-zinc-100">Support Inbox</h2>
        <p className="text-[11px] text-zinc-600">{tickets.length} tickets</p>
      </div>

      <div className="flex gap-4 h-[600px]">
        {/* Ticket list */}
        <div className="w-80 shrink-0 flex flex-col gap-2">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3 h-3 text-zinc-600" />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search…"
                className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-100 placeholder-zinc-600 focus:outline-none text-xs" />
            </div>
            <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
              className="text-xs bg-zinc-950 border border-zinc-800 rounded-lg px-2 py-1.5 text-zinc-400 focus:outline-none">
              {STATUS_OPTS.map(s => <option key={s} value={s}>{s || "All"}</option>)}
            </select>
          </div>

          <div className="flex-1 overflow-y-auto space-y-1 pr-0.5">
            {loading ? Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-14 skeleton rounded-lg" />) :
              tickets.map(t => (
                <button key={t.id} onClick={() => openTicket(t)}
                  className={`w-full text-left p-3 rounded-lg border transition-all ${selected?.id === t.id ? "bg-zinc-800 border-zinc-700" : "bg-zinc-950 border-zinc-800/60 hover:bg-zinc-900"}`}>
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <p className="text-xs font-medium text-zinc-200 truncate flex-1">{t.subject}</p>
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-sm shrink-0 ${getTicketStatusColor(t.status)}`}>{t.status}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-zinc-600">@{t.user.username}</span>
                    <span className="text-[10px] text-zinc-700">·</span>
                    <span className="text-[10px] text-zinc-600">{CAT_LABELS[t.category]}</span>
                    <span className="text-[10px] text-zinc-700">·</span>
                    <span className={`text-[10px] font-semibold ${getPriorityColor(t.priority)}`}>{t.priority}</span>
                  </div>
                </button>
              ))
            }
          </div>
        </div>

        {/* Chat panel */}
        <div className="flex-1 bg-zinc-950 border border-zinc-800/60 rounded-xl flex flex-col overflow-hidden">
          {!selected ? (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <MessageSquare className="w-8 h-8 text-zinc-700 mx-auto mb-2" />
                <p className="text-zinc-600 text-sm">Select a ticket to view</p>
              </div>
            </div>
          ) : (
            <>
              {/* Ticket header */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-800/60">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-zinc-100 truncate">{selected.subject}</p>
                  <p className="text-[11px] text-zinc-600">@{selected.user?.username} · {CAT_LABELS[selected.category]}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <select value={selected.status} onChange={e => updateStatus(e.target.value)}
                    className="text-xs bg-zinc-900 border border-zinc-700 rounded-lg px-2 py-1 text-zinc-300 focus:outline-none">
                    {["OPEN","PENDING","ANSWERED","CLOSED"].map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                  <button onClick={() => setSelected(null)} className="p-1 rounded-md hover:bg-zinc-800 text-zinc-600 hover:text-zinc-300">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {msgs.map(m => (
                  <div key={m.id} className={`flex gap-2.5 ${m.isAdminReply ? "flex-row-reverse" : ""}`}>
                    <div className="w-7 h-7 rounded-full bg-zinc-700 flex items-center justify-center text-zinc-200 text-[10px] font-bold shrink-0 overflow-hidden">
                      {m.author.avatar ? <img src={m.author.avatar} alt="" className="w-full h-full object-cover" /> : getInitials(m.author.displayName)}
                    </div>
                    <div className={`max-w-[75%] ${m.isAdminReply ? "items-end" : "items-start"} flex flex-col gap-0.5`}>
                      <div className={`px-3 py-2 rounded-xl text-sm ${m.isAdminReply ? "bg-zinc-700 text-zinc-100" : "bg-zinc-900 border border-zinc-800 text-zinc-200"}`}>
                        {m.content}
                      </div>
                      <p className="text-[10px] text-zinc-600">{timeAgo(m.createdAt)}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Reply box */}
              {selected.status !== "CLOSED" && (
                <div className="flex gap-2 p-3 border-t border-zinc-800/60">
                  <textarea value={reply} onChange={e => setReply(e.target.value)}
                    onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendReply(); } }}
                    placeholder="Type a reply… (Enter to send)"
                    rows={2}
                    className="flex-1 px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-zinc-600 text-sm resize-none" />
                  <button onClick={sendReply} disabled={sending || !reply.trim()}
                    className="px-3 py-2 rounded-lg bg-zinc-800 text-zinc-300 hover:bg-zinc-700 transition-colors disabled:opacity-40 shrink-0">
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
