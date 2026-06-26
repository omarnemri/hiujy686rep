"use client";

import { useState, useEffect } from "react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import toast from "react-hot-toast";
import { Settings, Save } from "lucide-react";

const CAT_LABELS: Record<string, string> = {
  general:      "General",
  uploads:      "Uploads",
  verification: "Verification",
};

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<any[]>([]);
  const [loading,  setLoading]  = useState(true);
  const [saving,   setSaving]   = useState<string | null>(null);
  const [vals,     setVals]     = useState<Record<string, string>>({});

  useEffect(() => {
    fetch("/api/admin/settings").then(r => r.json()).then(data => {
      const s = data.settings || [];
      setSettings(s);
      const v: Record<string, string> = {};
      s.forEach((x: any) => { v[x.key] = x.value; });
      setVals(v);
      setLoading(false);
    });
  }, []);

  async function save(key: string) {
    setSaving(key);
    try {
      const res  = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key, value: vals[key] }),
      });
      if (res.ok) toast.success("Saved!");
      else toast.error("Failed to save");
    } finally { setSaving(null); }
  }

  const byCategory = settings.reduce<Record<string, any[]>>((acc, s) => {
    (acc[s.category] = acc[s.category] || []).push(s);
    return acc;
  }, {});

  function renderInput(s: any) {
    const val = vals[s.key] ?? s.value;
    if (s.type === "boolean") {
      return (
        <label className="relative inline-flex items-center cursor-pointer">
          <input type="checkbox" checked={val === "true"} className="sr-only peer"
            onChange={e => setVals(v => ({ ...v, [s.key]: e.target.checked ? "true" : "false" }))} />
          <div className="w-10 h-5 bg-zinc-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-5 peer-checked:bg-emerald-600 after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all" />
        </label>
      );
    }
    if (s.type === "number") {
      return (
        <input type="number" value={val}
          onChange={e => setVals(v => ({ ...v, [s.key]: e.target.value }))}
          className="w-40 px-3 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-100 text-sm focus:outline-none focus:border-zinc-600" />
      );
    }
    return (
      <input type="text" value={val}
        onChange={e => setVals(v => ({ ...v, [s.key]: e.target.value }))}
        className="w-64 px-3 py-1.5 rounded-lg bg-zinc-950 border border-zinc-800 text-zinc-100 text-sm focus:outline-none focus:border-zinc-600" />
    );
  }

  return (
    <AdminLayout>
      <div className="mb-5 flex items-center gap-2">
        <Settings className="w-4 h-4 text-zinc-500" />
        <h2 className="text-sm font-bold text-zinc-100">Platform Settings</h2>
      </div>

      {loading ? (
        <div className="space-y-3">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-12 skeleton rounded-lg" />)}</div>
      ) : (
        <div className="space-y-6">
          {Object.entries(byCategory).map(([cat, items]) => (
            <div key={cat} className="bg-zinc-950 border border-zinc-800/60 rounded-xl overflow-hidden">
              <div className="px-4 py-3 border-b border-zinc-800/60 bg-zinc-900/50">
                <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-widest">{CAT_LABELS[cat] || cat}</h3>
              </div>
              <div className="divide-y divide-zinc-800/40">
                {items.map(s => (
                  <div key={s.key} className="flex items-center justify-between px-4 py-3.5 gap-4">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-zinc-200">{s.label}</p>
                      <p className="text-[11px] text-zinc-600 font-mono mt-0.5">{s.key}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {renderInput(s)}
                      <button onClick={() => save(s.key)} disabled={saving === s.key}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-medium transition-colors disabled:opacity-40">
                        <Save className="w-3 h-3" />
                        {saving === s.key ? "…" : "Save"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}

          {/* Revenue placeholder */}
          <div className="bg-zinc-950 border border-zinc-800/60 rounded-xl p-6 text-center">
            <p className="text-zinc-600 text-sm font-medium">💳 Revenue & Monetization Settings</p>
            <p className="text-zinc-700 text-xs mt-1">Coming soon — connect a payment provider in a future release</p>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
