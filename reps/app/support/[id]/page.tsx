"use client";

import { useState, useEffect, useRef } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import { use } from "react";
import { timeAgo, getInitials } from "@/lib/utils";
import { getTicketStatusColor } from "@/lib/admin";
import toast from "react-hot-toast";
import { ArrowLeft, Send, Shield, MessageSquare } from "lucide-react";

const CAT_LABELS: Record<string, string> = {
  GENERAL: "General", BUG_REPORT: "Bug Report", ACCOUNT_ISSUE: "Account Issue",
  CONTENT_ISSUE: "Content Issue", APPEAL_BAN: "Ban Appeal", VERIFICATION_REQUEST: "Verification",
  ACCOUNT_RECOVERY: "Account Recovery", OTHER: "Other",
};

export default function TicketPage({ params }: { params: Promise<{ id: string }> }) {
  const { id }   = use(params);
  const { user } = useAuth();
  const [ticket, setTicket] = useState<any | null>(null);
  const [msgs,   setMsgs]   = useState<any[]>([]);
  const [reply,  setReply]  = useState("");
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const bottomRef = useRef<HTMLDivElement | undefined>(undefined);

  useEffect(() => {
    fetch(`/api/support/${id}`).then(r => r.json()).then(d => {
      setTicket(d.ticket);
      setMsgs(d.ticket?.messages || []);
      setLoading(false);
    });
  }, [id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs]);

  async function sendReply(e: React.FormEvent) {
    e.preventDefault();
    if (!reply.trim()) return;
    setSending(true);
    try {
      const res  = await fetch(`/api/support/${id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: reply }),
      });
      const data = await res.json();
      if (res.ok) {
        setMsgs(m => [...m, data.message]);
        setReply("");
      } else toast.error(data.error || "Failed to send");
    } finally { setSending(false); }
  }

  if (loading) {
    return <AppLayout><div className="max-w-2xl mx-auto py-10 space-y-3">{Array.from({length:4}).map((_,i) => <div key={i} className="h-12 skeleton rounded-xl" />)}</div></AppLayout>;
  }

  if (!ticket) {
    return <AppLayout><div className="text-center py-20"><p className="text-zinc-500">Ticket not found</p></div></AppLayout>;
  }

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto">
        <Link href="/support" className="flex items-center gap-1.5 text-xs text-[var(--text-muted)] hover:text-[var(--text-secondary)] mb-5 transition-colors">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to tickets
        </Link>

        <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-2xl overflow-hidden">
          {/* Header */}
          <div className="px-5 py-4 border-b border-[var(--border)]">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h1 className="text-sm font-bold text-[var(--text-primary)]">{ticket.subject}</h1>
                <p className="text-[11px] text-[var(--text-muted)] mt-0.5">{CAT_LABELS[ticket.category]} · #{ticket.id.slice(-8)}</p>
              </div>
              <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full shrink-0 ${getTicketStatusColor(ticket.status)}`}>{ticket.status}</span>
            </div>
          </div>

          {/* Messages */}
          <div className="p-5 space-y-4 min-h-[300px] max-h-[500px] overflow-y-auto">
            {msgs.map(m => {
              const isAdmin = m.isAdminReply;
              return (
                <div key={m.id} className={`flex gap-3 ${isAdmin ? "flex-row-reverse" : ""}`}>
                  <div className="w-8 h-8 rounded-full bg-[var(--bg-elevated)] border border-[var(--border)] flex items-center justify-center text-[var(--text-primary)] text-xs font-bold overflow-hidden shrink-0">
                    {isAdmin
                      ? <Shield className="w-4 h-4 text-purple-400" />
                      : m.author.avatar
                        ? <img src={m.author.avatar} alt="" className="w-full h-full object-cover" />
                        : getInitials(m.author.displayName)
                    }
                  </div>
                  <div className={`max-w-[80%] flex flex-col gap-0.5 ${isAdmin ? "items-end" : "items-start"}`}>
                    <div className={`flex items-center gap-1.5 ${isAdmin ? "flex-row-reverse" : ""}`}>
                      <span className="text-[11px] font-semibold text-[var(--text-secondary)]">
                        {isAdmin ? "Support Team" : m.author.displayName}
                      </span>
                      <span className="text-[10px] text-[var(--text-muted)]">{timeAgo(m.createdAt)}</span>
                    </div>
                    <div className={`px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed ${isAdmin ? "bg-[var(--primary)] text-[var(--primary-fg)] rounded-tr-sm" : "bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-primary)] rounded-tl-sm"}`}>
                      {m.content}
                    </div>
                  </div>
                </div>
              );
            })}
            <div ref={(el) => { bottomRef.current = el ?? undefined; }} />
          </div>

          {/* Reply */}
          {ticket.status !== "CLOSED" ? (
            <div className="px-5 pb-5 border-t border-[var(--border)] pt-4">
              <form onSubmit={sendReply} className="flex gap-2">
                <textarea value={reply} onChange={e => setReply(e.target.value)}
                  onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendReply(e); } }}
                  placeholder="Type your reply…"
                  rows={2}
                  className="flex-1 px-3 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--text-muted)] text-sm resize-none" />
                <button type="submit" disabled={sending || !reply.trim()}
                  className="px-4 py-2.5 rounded-xl bg-[var(--primary)] text-[var(--primary-fg)] hover:bg-[var(--primary-hover)] transition-colors disabled:opacity-40 shrink-0">
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          ) : (
            <div className="px-5 pb-5 pt-4 border-t border-[var(--border)] text-center">
              <p className="text-sm text-[var(--text-muted)]">This ticket is closed.</p>
              <Link href="/support" className="text-xs text-[var(--primary)] hover:underline mt-1 inline-block">Open a new ticket</Link>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
