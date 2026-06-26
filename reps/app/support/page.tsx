"use client";

import { useState, useEffect } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { getTicketStatusColor, getPriorityColor } from "@/lib/admin";
import { timeAgo } from "@/lib/utils";
import { MessageSquare, Plus, ChevronRight, HelpCircle, Bug, User, Film, ShieldAlert, BadgeCheck, Lock, Flag } from "lucide-react";

const CATEGORIES = [
  { value: "GENERAL",              label: "General Help",          icon: HelpCircle,  desc: "General questions and help" },
  { value: "BUG_REPORT",           label: "Report a Bug",          icon: Bug,         desc: "Something not working correctly" },
  { value: "ACCOUNT_ISSUE",        label: "Account Issue",         icon: User,        desc: "Login, settings, profile problems" },
  { value: "CONTENT_ISSUE",        label: "Content Issue",         icon: Film,        desc: "Video or comment issues" },
  { value: "APPEAL_BAN",           label: "Appeal a Ban",          icon: ShieldAlert, desc: "Contest a ban or suspension" },
  { value: "VERIFICATION_REQUEST", label: "Verification Request",  icon: BadgeCheck,  desc: "Apply for a verified badge" },
  { value: "ACCOUNT_RECOVERY",     label: "Account Recovery",      icon: Lock,        desc: "Recover access to your account" },
  { value: "OTHER",                label: "Other",                 icon: Flag,        desc: "Anything else" },
];

export default function SupportPage() {
  const { user }  = useAuth();
  const router    = useRouter();
  const [tickets, setTickets] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ subject: "", category: "", message: "" });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!user) return;
    fetch("/api/support").then(r => r.json()).then(d => { setTickets(d.tickets || []); setLoading(false); });
  }, [user]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.subject.trim() || !form.category || !form.message.trim()) {
      toast.error("Please fill in all fields"); return;
    }
    setSubmitting(true);
    try {
      const res  = await fetch("/api/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success("Ticket submitted!");
        router.push(`/support/${data.ticket.id}`);
      } else toast.error(data.error || "Failed to submit");
    } finally { setSubmitting(false); }
  }

  if (!user) {
    return (
      <AppLayout>
        <div className="max-w-lg mx-auto text-center py-20">
          <HelpCircle className="w-10 h-10 text-zinc-600 mx-auto mb-4" />
          <h2 className="text-base font-bold text-zinc-100 mb-2">Help & Support</h2>
          <p className="text-zinc-500 text-sm mb-6">Sign in to open a support ticket or view your existing tickets.</p>
          <Link href="/auth/login" className="px-5 py-2.5 rounded-full bg-zinc-100 text-zinc-900 text-sm font-semibold hover:bg-white transition-colors">Sign In</Link>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-base font-bold text-[var(--text-primary)]">Help & Support</h1>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">Get help from our support team</p>
          </div>
          {!creating && (
            <button onClick={() => setCreating(true)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-[var(--primary)] text-[var(--primary-fg)] text-sm font-semibold hover:bg-[var(--primary-hover)] transition-colors">
              <Plus className="w-3.5 h-3.5" /> New Ticket
            </button>
          )}
        </div>

        {creating ? (
          <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-2xl p-5 mb-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-sm font-bold text-[var(--text-primary)]">Open a Support Ticket</h2>
              <button onClick={() => setCreating(false)} className="text-xs text-[var(--text-muted)] hover:text-[var(--text-secondary)]">Cancel</button>
            </div>
            <form onSubmit={submit} className="space-y-4">
              <div>
                <label className="text-xs font-medium text-[var(--text-secondary)] mb-2 block">Category</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {CATEGORIES.map(c => (
                    <button key={c.value} type="button" onClick={() => setForm(f => ({ ...f, category: c.value }))}
                      className={`p-2.5 rounded-xl border text-left transition-all ${form.category === c.value ? "border-[var(--primary)] bg-[var(--primary)]/10" : "border-[var(--border)] hover:border-[var(--border-hover)] bg-[var(--bg-elevated)]"}`}>
                      <c.icon className={`w-4 h-4 mb-1.5 ${form.category === c.value ? "text-[var(--primary)]" : "text-[var(--text-muted)]"}`} />
                      <p className="text-xs font-medium text-[var(--text-primary)] leading-tight">{c.label}</p>
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-[var(--text-secondary)] mb-1.5 block">Subject</label>
                <input value={form.subject} onChange={e => setForm(f => ({ ...f, subject: e.target.value }))}
                  placeholder="Brief description of your issue"
                  className="w-full px-3 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--text-muted)] text-sm" />
              </div>
              <div>
                <label className="text-xs font-medium text-[var(--text-secondary)] mb-1.5 block">Message</label>
                <textarea value={form.message} onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
                  placeholder="Describe your issue in detail…"
                  rows={5}
                  className="w-full px-3 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--text-muted)] text-sm resize-none" />
              </div>
              <button type="submit" disabled={submitting}
                className="w-full py-2.5 rounded-xl bg-[var(--primary)] text-[var(--primary-fg)] text-sm font-semibold hover:bg-[var(--primary-hover)] transition-colors disabled:opacity-50">
                {submitting ? "Submitting…" : "Submit Ticket"}
              </button>
            </form>
          </div>
        ) : null}

        <div>
          <h2 className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-widest mb-3">Your Tickets</h2>
          {loading ? (
            <div className="space-y-2">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-16 skeleton rounded-xl" />)}</div>
          ) : tickets.length === 0 ? (
            <div className="text-center py-12 bg-[var(--bg-surface)] rounded-2xl border border-[var(--border)]">
              <MessageSquare className="w-8 h-8 text-[var(--text-muted)] mx-auto mb-3" />
              <p className="text-[var(--text-muted)] text-sm">No tickets yet</p>
              <button onClick={() => setCreating(true)} className="mt-3 text-xs text-[var(--primary)] hover:underline">Open your first ticket</button>
            </div>
          ) : (
            <div className="space-y-2">
              {tickets.map(t => (
                <Link key={t.id} href={`/support/${t.id}`}
                  className="flex items-center gap-3 p-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border)] hover:border-[var(--border-hover)] hover:bg-[var(--hover-bg)] transition-all group">
                  <MessageSquare className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-[var(--text-primary)] truncate">{t.subject}</p>
                    <p className="text-[11px] text-[var(--text-muted)] mt-0.5">{timeAgo(t.updatedAt)} · {t._count.messages} messages</p>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${getTicketStatusColor(t.status)}`}>{t.status}</span>
                  <ChevronRight className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[var(--text-secondary)] transition-colors shrink-0" />
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
