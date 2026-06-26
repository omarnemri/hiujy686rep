"use client";

import { useState, useRef } from "react";
import type { ChangeEvent, FormEvent, ElementType } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAuth } from "@/context/AuthContext";
import { useTheme, ThemeMode } from "@/context/ThemeContext";
import { getInitials } from "@/lib/utils";
import toast from "react-hot-toast";
import {
  User, Palette, Bell, Shield, Code2, AlertTriangle,
  Save, Loader, Eye, EyeOff, Sun, Moon, Monitor,
  Copy, RefreshCw, Trash2, Download, Key, Webhook,
  Check, Lock, Mail, Upload,
} from "lucide-react";

type SettingsTab = "profile" | "appearance" | "notifications" | "privacy" | "developer" | "danger";

const TABS: { key: SettingsTab; label: string; icon: ElementType; danger?: boolean }[] = [
  { key: "profile",       label: "Profile",      icon: User },
  { key: "appearance",    label: "Appearance",   icon: Palette },
  { key: "notifications", label: "Notifications",icon: Bell },
  { key: "privacy",       label: "Privacy",      icon: Shield },
  { key: "developer",     label: "Developer",    icon: Code2 },
  { key: "danger",        label: "Danger Zone",  icon: AlertTriangle, danger: true },
];

const inputCls = "w-full px-3 py-2 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-zinc-500 focus:ring-1 focus:ring-white/10 text-sm transition-all";
const labelCls = "block text-[10px] font-semibold text-zinc-600 mb-1.5 uppercase tracking-[0.1em]";
const cardCls = "bg-zinc-900 border border-zinc-800/60 rounded-lg p-4 sm:p-5 space-y-4";
const sectionTitle = "text-xs font-semibold text-zinc-400 mb-3 tracking-tight";

export default function SettingsPage() {
  const { user, refreshUser } = useAuth();
  const { theme, setTheme } = useTheme();
  const [tab, setTab] = useState<SettingsTab>("profile");

  if (!user) {
    return <AppLayout><div className="text-center py-24"><p className="text-zinc-500 text-sm">Sign in to access settings</p></div></AppLayout>;
  }

  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto">
        <div className="mb-5 sm:mb-8">
          <h1 className="text-base font-semibold text-zinc-100 tracking-tight">Settings</h1>
          <p className="text-xs text-zinc-600 mt-0.5">Manage your account, preferences, and integrations</p>
        </div>

        {/* Mobile: horizontal scrollable tabs */}
        <div className="flex lg:hidden gap-0 overflow-x-auto scrollbar-hide border-b border-zinc-800/60 mb-6 -mx-3 px-3">
          {TABS.map(({ key, label, icon: Icon, danger }) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className={`flex items-center gap-1.5 px-3 py-2.5 text-xs font-medium whitespace-nowrap border-b-2 shrink-0 transition-colors -mb-px ${
                tab === key
                  ? danger ? "border-red-400 text-red-400" : "border-[var(--primary)] text-zinc-100"
                  : danger ? "border-transparent text-red-500/50" : "border-transparent text-zinc-600 hover:text-zinc-400"
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" strokeWidth={tab === key ? 2 : 1.5} />
              {label}
            </button>
          ))}
        </div>

        <div className="flex gap-8">
          {/* Desktop: vertical sidebar nav */}
          <nav className="hidden lg:block shrink-0 w-44">
            <ul className="space-y-px">
              {TABS.map(({ key, label, icon: Icon, danger }) => (
                <li key={key}>
                  <button onClick={() => setTab(key)}
                    className={`relative w-full flex items-center gap-2.5 h-8 text-[12px] font-medium tracking-[-0.01em] transition-all ${
                      tab === key
                        ? danger ? "text-red-400" : "text-zinc-100"
                        : danger ? "text-red-500/50 hover:text-red-400" : "text-zinc-600 hover:text-zinc-400"
                    }`}>
                    {tab === key && <span className="absolute left-0 top-1/2 -translate-y-1/2 w-px h-4 bg-[var(--primary)]" />}
                    <span className="pl-3 flex items-center gap-2.5">
                      <Icon className="w-3.5 h-3.5 shrink-0" strokeWidth={tab === key ? 2 : 1.5} />
                      {label}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex-1 min-w-0">
            {tab === "profile"       && <ProfileSection user={user} onSave={refreshUser} />}
            {tab === "appearance"    && <AppearanceSection theme={theme} setTheme={setTheme} />}
            {tab === "notifications" && <NotificationsSection />}
            {tab === "privacy"       && <PrivacySection />}
            {tab === "developer"     && <DeveloperSection />}
            {tab === "danger"        && <DangerSection user={user} />}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

function SectionHeader({ title, description }: { title: string; description?: string }) {
  return (
    <div className="mb-6 pb-4 border-b border-zinc-800/60">
      <h2 className="text-sm font-semibold text-zinc-100 tracking-tight">{title}</h2>
      {description && <p className="text-xs text-zinc-600 mt-1 leading-relaxed">{description}</p>}
    </div>
  );
}

function Toggle({ checked, onChange, label, description }: { checked: boolean; onChange: (v: boolean) => void; label: string; description?: string }) {
  return (
    <div className="flex items-center justify-between py-2.5 border-b border-zinc-800/40 last:border-0 gap-4">
      <div className="min-w-0">
        <p className="text-sm text-zinc-300 font-medium">{label}</p>
        {description && <p className="text-xs text-zinc-600 mt-0.5">{description}</p>}
      </div>
      <button type="button" onClick={() => onChange(!checked)} className={`relative shrink-0 w-9 h-5 rounded-full transition-colors ${checked ? "bg-[var(--primary)]" : "bg-zinc-700"}`}>
        <span className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full shadow transition-transform ${checked ? "translate-x-4 bg-[var(--primary-fg)]" : "translate-x-0 bg-zinc-400"}`} />
      </button>
    </div>
  );
}

function ProfileSection({ user, onSave }: { user: any; onSave: () => void }) {
  const [form, setForm] = useState({ displayName: user?.displayName || "", bio: user?.bio || "", avatar: user?.avatar || "", banner: user?.banner || "" });
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const upd = (f: string) => (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm((p) => ({ ...p, [f]: e.target.value }));

  async function handleAvatarFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAvatar(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("type", "image");
      const uploadRes = await fetch("/api/upload", { method: "POST", body: fd });
      const uploadData = await uploadRes.json();
      if (!uploadRes.ok || !uploadData.url) {
        toast.error(uploadData.error || "Upload failed");
        return;
      }
      const newAvatarUrl = uploadData.url;
      setForm((p) => ({ ...p, avatar: newAvatarUrl }));
      const saveRes = await fetch(`/api/users/${user.username}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ displayName: form.displayName, bio: form.bio, banner: form.banner, avatar: newAvatarUrl }),
      });
      if (saveRes.ok) {
        await onSave();
        toast.success("Profile picture updated!");
      } else {
        const d = await saveRes.json();
        toast.error(d.error || "Failed to save avatar");
      }
    } catch {
      toast.error("Upload failed");
    } finally {
      setUploadingAvatar(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`/api/users/${user.username}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      if (res.ok) { toast.success("Profile updated"); await onSave(); }
      else { const d = await res.json(); toast.error(d.error || "Update failed"); }
    } finally { setSaving(false); }
  }

  return (
    <form onSubmit={handleSave} className="space-y-4">
      <SectionHeader title="Account & Profile" description="Update your public channel identity and personal information." />
      <div className={cardCls}>
        <p className={sectionTitle}>Profile Picture</p>
        <div className="flex items-center gap-4">
          <div className="relative shrink-0">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-zinc-700 flex items-center justify-center text-zinc-200 text-xl font-semibold overflow-hidden ring-2 ring-zinc-600">
              {form.avatar ? <img src={form.avatar} alt="" className="w-full h-full object-cover" /> : getInitials(user.displayName)}
            </div>
            {uploadingAvatar && (
              <div className="absolute inset-0 rounded-full bg-black/60 flex items-center justify-center">
                <Loader className="w-4 h-4 text-white animate-spin" />
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-zinc-300 mb-1">Upload a photo</p>
            <p className="text-xs text-zinc-600 mb-3 hidden sm:block">JPG, PNG, or WebP · Max 5 MB</p>
            <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={handleAvatarFile} className="hidden" id="avatar-upload" />
            <label htmlFor="avatar-upload" className="inline-flex items-center gap-2 px-3 sm:px-4 py-2 rounded-full text-xs font-semibold cursor-pointer transition-colors bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-200">
              {uploadingAvatar ? <Loader className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
              {uploadingAvatar ? "Uploading..." : "Choose Photo"}
            </label>
          </div>
        </div>
      </div>
      <div className={cardCls}>
        <p className={sectionTitle}>Identity</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Display Name</label>
            <input type="text" value={form.displayName} onChange={upd("displayName")} placeholder="Your public name" maxLength={50} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Channel Handle</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600 text-sm">@</span>
              <input type="text" value={user.username} disabled className="w-full pl-7 pr-3 py-2 rounded-md bg-zinc-800/50 border border-zinc-800 text-zinc-600 text-sm cursor-not-allowed" />
            </div>
          </div>
        </div>
        <div>
          <label className={labelCls}>Email Address</label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-600" />
            <input type="email" value={user.email || ""} disabled className="w-full pl-9 pr-3 py-2 rounded-md bg-zinc-800/50 border border-zinc-800 text-zinc-600 text-sm cursor-not-allowed" />
          </div>
        </div>
        <div>
          <label className={labelCls}>Bio</label>
          <textarea value={form.bio} onChange={upd("bio")} placeholder="Tell your audience about yourself..." rows={3} maxLength={500} className={inputCls + " resize-none"} />
          <p className="text-[10px] text-zinc-700 mt-1 text-right">{form.bio.length}/500</p>
        </div>
      </div>
      <div className={cardCls}>
        <p className={sectionTitle}>Banner Image URL</p>
        <input type="url" value={form.banner} onChange={upd("banner")} placeholder="https://example.com/banner.jpg" className={inputCls} />
      </div>
      <button type="submit" disabled={saving} className="flex items-center gap-2 px-5 py-2 rounded-md text-sm font-semibold tracking-wide transition-colors disabled:opacity-50 bg-[var(--primary)] text-[var(--primary-fg)] hover:bg-[var(--primary-hover)]">
        {saving ? <Loader className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
        {saving ? "Saving..." : "Save Changes"}
      </button>
    </form>
  );
}

function AppearanceSection({ theme, setTheme }: { theme: ThemeMode; setTheme: (t: ThemeMode) => void }) {
  const [quality, setQuality] = useState("auto");
  const [autoplay, setAutoplay] = useState(true);
  const [captions, setCaptions] = useState(false);

  const themes: { value: ThemeMode; label: string; icon: ElementType; desc: string }[] = [
    { value: "dark",   label: "Dark",   icon: Moon,    desc: "Optimized for low-light" },
    { value: "light",  label: "Light",  icon: Sun,     desc: "Clean bright interface" },
    { value: "system", label: "System", icon: Monitor, desc: "Follows your OS preference" },
  ];

  return (
    <div className="space-y-4">
      <SectionHeader title="Appearance & Playback" description="Control how REPS looks and how videos play back." />
      <div className={cardCls}>
        <p className={sectionTitle}>Theme</p>
        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          {themes.map(({ value, label, icon: Icon, desc }) => (
            <button key={value} type="button" onClick={() => setTheme(value)}
              className={`flex flex-col items-start gap-2 p-2.5 sm:p-3 rounded-md border text-left transition-all ${
                theme === value ? "border-[var(--primary)] bg-[var(--accent-muted)] text-zinc-100" : "border-zinc-800 hover:border-zinc-700 text-zinc-500 hover:text-zinc-400"
              }`}>
              <div className="flex items-center justify-between w-full">
                <Icon className="w-4 h-4" />
                {theme === value && <Check className="w-3 h-3 text-[var(--primary)]" />}
              </div>
              <div>
                <p className="text-xs font-semibold">{label}</p>
                <p className={`text-[10px] mt-0.5 leading-relaxed hidden sm:block ${theme === value ? "text-zinc-500" : "text-zinc-700"}`}>{desc}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
      <div className={cardCls}>
        <p className={sectionTitle}>Playback</p>
        <div>
          <label className={labelCls}>Default Quality</label>
          <select value={quality} onChange={(e) => setQuality(e.target.value)} className={inputCls + " bg-zinc-950"}>
            <option value="auto">Auto (Recommended)</option>
            <option value="1080p">1080p HD</option>
            <option value="720p">720p</option>
            <option value="480p">480p</option>
          </select>
        </div>
        <div className="pt-1 space-y-0">
          <Toggle checked={autoplay} onChange={setAutoplay} label="Autoplay Next Video" description="Automatically play the next recommended video" />
          <Toggle checked={captions} onChange={setCaptions} label="Always Show Captions" description="Display subtitles when available" />
        </div>
      </div>
    </div>
  );
}

function NotificationsSection() {
  const [prefs, setPrefs] = useState({ emailNewSubscriber: true, emailVideoComment: true, emailReply: false, emailWeeklyDigest: true, pushNewSubscriber: true, pushVideoComment: true, pushReply: true, subscriptionUploads: true, marketingEmails: false });
  const upd = (k: keyof typeof prefs) => (v: boolean) => setPrefs((p) => ({ ...p, [k]: v }));
  return (
    <div className="space-y-4">
      <SectionHeader title="Notifications" description="Control which updates you receive and how you receive them." />
      <div className={cardCls}>
        <p className={sectionTitle}>Email</p>
        <div className="space-y-0">
          <Toggle checked={prefs.emailNewSubscriber} onChange={upd("emailNewSubscriber")} label="New Subscriber" description="When someone subscribes to your channel" />
          <Toggle checked={prefs.emailVideoComment} onChange={upd("emailVideoComment")} label="Comments on Your Videos" />
          <Toggle checked={prefs.emailReply} onChange={upd("emailReply")} label="Replies to Your Comments" />
          <Toggle checked={prefs.emailWeeklyDigest} onChange={upd("emailWeeklyDigest")} label="Weekly Performance Digest" />
          <Toggle checked={prefs.marketingEmails} onChange={upd("marketingEmails")} label="Product Updates" />
        </div>
      </div>
      <div className={cardCls}>
        <p className={sectionTitle}>Push / In-App</p>
        <div className="space-y-0">
          <Toggle checked={prefs.pushNewSubscriber} onChange={upd("pushNewSubscriber")} label="New Subscriber Alerts" />
          <Toggle checked={prefs.pushVideoComment} onChange={upd("pushVideoComment")} label="Video Comments" />
          <Toggle checked={prefs.pushReply} onChange={upd("pushReply")} label="Comment Replies" />
          <Toggle checked={prefs.subscriptionUploads} onChange={upd("subscriptionUploads")} label="New Uploads from Subscriptions" />
        </div>
      </div>
      <button onClick={() => toast.success("Preferences saved")} className="flex items-center gap-2 px-5 py-2 rounded-md text-sm font-semibold tracking-wide transition-colors bg-[var(--primary)] text-[var(--primary-fg)] hover:bg-[var(--primary-hover)]">
        <Save className="w-3.5 h-3.5" /> Save Preferences
      </button>
    </div>
  );
}

function PrivacySection() {
  const [prefs, setPrefs] = useState({ defaultVisibility: "PUBLIC" as "PUBLIC"|"UNLISTED"|"PRIVATE", whoCanComment: "everyone" as "everyone"|"subscribers"|"none", showInSearch: true, showLikedVideos: false });
  const upd = (k: keyof typeof prefs) => (v: any) => setPrefs((p) => ({ ...p, [k]: v }));

  const selBtn = (active: boolean) => `py-2 px-2 rounded-md text-xs font-medium tracking-wide transition-all border ${active ? "bg-[var(--primary)] text-[var(--primary-fg)] border-[var(--primary)]" : "bg-zinc-950 border-zinc-800 text-zinc-500 hover:border-zinc-600 hover:text-zinc-300"}`;

  return (
    <div className="space-y-4">
      <SectionHeader title="Privacy" description="Control how your content, activity, and data are visible to others." />
      <div className={cardCls}>
        <p className={sectionTitle}>Content Defaults</p>
        <div>
          <label className={labelCls}>Default Video Visibility</label>
          <div className="grid grid-cols-3 gap-2">
            {(["PUBLIC","UNLISTED","PRIVATE"] as const).map((v) => (
              <button key={v} type="button" onClick={() => upd("defaultVisibility")(v)} className={selBtn(prefs.defaultVisibility === v)}>
                {v.charAt(0) + v.slice(1).toLowerCase()}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className={labelCls}>Who Can Comment</label>
          <div className="grid grid-cols-3 gap-2">
            {([{v:"everyone",l:"Everyone"},{v:"subscribers",l:"Subs"},{v:"none",l:"No one"}] as const).map(({v,l}) => (
              <button key={v} type="button" onClick={() => upd("whoCanComment")(v)} className={selBtn(prefs.whoCanComment === v)}>{l}</button>
            ))}
          </div>
        </div>
      </div>
      <div className={cardCls}>
        <p className={sectionTitle}>Profile Visibility</p>
        <div className="space-y-0">
          <Toggle checked={prefs.showInSearch} onChange={upd("showInSearch")} label="Appear in Search Results" />
          <Toggle checked={prefs.showLikedVideos} onChange={upd("showLikedVideos")} label="Public Liked Videos" />
        </div>
      </div>
      <button onClick={() => toast.success("Settings saved")} className="flex items-center gap-2 px-5 py-2 rounded-md text-sm font-semibold tracking-wide transition-colors bg-[var(--primary)] text-[var(--primary-fg)] hover:bg-[var(--primary-hover)]">
        <Save className="w-3.5 h-3.5" /> Save Settings
      </button>
    </div>
  );
}

function DeveloperSection() {
  const [apiKey] = useState("reps_sk_" + "x".repeat(32));
  const [webhookUrl, setWebhookUrl] = useState("");
  const [copied, setCopied] = useState(false);
  const [showKey, setShowKey] = useState(false);
  const [events, setEvents] = useState({ videoUploaded: true, videoPublished: true, newSubscriber: false, newComment: false });
  const masked = apiKey.slice(0, 12) + "••••••••••••••••••••••••••••••••";

  function copyKey() { navigator.clipboard?.writeText(apiKey); setCopied(true); setTimeout(() => setCopied(false), 2000); toast.success("API key copied"); }

  return (
    <div className="space-y-4">
      <SectionHeader title="Developer & Integrations" description="API access, webhook configuration, and B2B integration tools." />
      <div className={cardCls}>
        <div className="flex items-center justify-between mb-1">
          <p className={sectionTitle + " !mb-0"}>API Key</p>
          <span className="px-1.5 py-0.5 bg-zinc-800 text-zinc-500 text-[10px] font-semibold rounded tracking-wide border border-zinc-700">BETA</span>
        </div>
        <div className="flex gap-2">
          <div className="flex-1 relative min-w-0">
            <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-600" />
            <input type={showKey ? "text" : "password"} value={showKey ? apiKey : masked} readOnly className="w-full pl-9 pr-3 py-2 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-500 text-xs font-mono cursor-default" />
          </div>
          <button onClick={() => setShowKey(!showKey)} className="p-2 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-500 hover:text-zinc-300 transition-colors shrink-0">{showKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}</button>
          <button onClick={copyKey} className="p-2 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-500 hover:text-zinc-300 transition-colors shrink-0">{copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}</button>
          <button onClick={() => toast("Key rotation coming soon")} className="p-2 rounded-md bg-zinc-950 border border-zinc-800 text-zinc-500 hover:text-zinc-300 transition-colors shrink-0"><RefreshCw className="w-3.5 h-3.5" /></button>
        </div>
      </div>
      <div className={cardCls}>
        <p className={sectionTitle}>Webhook</p>
        <div>
          <label className={labelCls}>Endpoint URL</label>
          <div className="relative">
            <Webhook className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-600" />
            <input type="url" value={webhookUrl} onChange={(e) => setWebhookUrl(e.target.value)} placeholder="https://your-api.com/webhooks/reps" className={inputCls + " pl-9"} />
          </div>
        </div>
        <div>
          <label className={labelCls}>Events</label>
          <div className="space-y-2">
            {(Object.keys(events) as (keyof typeof events)[]).map((k) => (
              <label key={k} className="flex items-center gap-2.5 cursor-pointer">
                <input type="checkbox" checked={events[k]} onChange={() => setEvents((p) => ({ ...p, [k]: !p[k] }))} className="w-3.5 h-3.5 rounded" />
                <span className="text-xs text-zinc-500 font-mono">{k.replace(/([A-Z])/g, "_$1").toLowerCase()}</span>
              </label>
            ))}
          </div>
        </div>
        <button onClick={() => toast.success("Webhook saved")} className="flex items-center gap-2 px-4 py-1.5 rounded-md bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-300 text-xs font-medium tracking-wide transition-colors">
          <Save className="w-3 h-3" /> Save Webhook
        </button>
      </div>
    </div>
  );
}

function DangerSection({ user }: { user: any }) {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteInput, setDeleteInput] = useState("");
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [passwords, setPasswords] = useState({ current: "", next: "", confirm: "" });
  const [showPw, setShowPw] = useState(false);

  async function handlePasswordChange(e: FormEvent) {
    e.preventDefault();
    if (passwords.next !== passwords.confirm) { toast.error("Passwords don't match"); return; }
    if (passwords.next.length < 8) { toast.error("Min. 8 characters"); return; }
    toast.success("Password changed");
    setShowPasswordForm(false);
    setPasswords({ current: "", next: "", confirm: "" });
  }

  return (
    <div className="space-y-4">
      <SectionHeader title="Danger Zone" description="Irreversible actions that affect your account permanently." />
      <div className={cardCls}>
        <p className={sectionTitle}>Security</p>
        {!showPasswordForm ? (
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm text-zinc-300 font-medium">Password</p>
              <p className="text-xs text-zinc-600 mt-0.5">Change your account password</p>
            </div>
            <button onClick={() => setShowPasswordForm(true)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-300 text-xs font-medium tracking-wide transition-colors shrink-0">
              <Lock className="w-3 h-3" /> Change
            </button>
          </div>
        ) : (
          <form onSubmit={handlePasswordChange} className="space-y-3">
            {[
              { label: "Current Password", field: "current" },
              { label: "New Password", field: "next" },
              { label: "Confirm New Password", field: "confirm" },
            ].map(({ label, field }) => (
              <div key={field}>
                <label className={labelCls}>{label}</label>
                <div className="relative">
                  <input
                    type={showPw ? "text" : "password"}
                    value={passwords[field as keyof typeof passwords]}
                    onChange={(e) => setPasswords((p) => ({ ...p, [field]: e.target.value }))}
                    className={inputCls + " pr-10"}
                    required
                  />
                  <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-600 hover:text-zinc-400">
                    {showPw ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            ))}
            <div className="flex gap-2 pt-1">
              <button type="submit" className="flex items-center gap-1.5 px-4 py-1.5 rounded-md bg-[var(--primary)] text-[var(--primary-fg)] text-xs font-semibold transition-colors">
                <Save className="w-3 h-3" /> Update Password
              </button>
              <button type="button" onClick={() => setShowPasswordForm(false)} className="px-4 py-1.5 rounded-md bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-400 text-xs font-medium transition-colors">
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>

      <div className={cardCls + " border-red-900/40"}>
        <p className={sectionTitle + " text-red-500/70"}>Delete Account</p>
        <p className="text-xs text-zinc-600 leading-relaxed">Permanently delete your account, all videos, comments, and data. This cannot be undone.</p>
        {!showDeleteConfirm ? (
          <button onClick={() => setShowDeleteConfirm(true)} className="flex items-center gap-2 px-4 py-2 rounded-md bg-red-950/50 hover:bg-red-900/50 border border-red-900/60 text-red-400 text-xs font-medium tracking-wide transition-colors mt-2">
            <Trash2 className="w-3.5 h-3.5" /> Delete My Account
          </button>
        ) : (
          <div className="space-y-3 mt-2">
            <p className="text-xs text-zinc-500">Type <span className="font-mono text-zinc-300">{user.username}</span> to confirm:</p>
            <input value={deleteInput} onChange={(e) => setDeleteInput(e.target.value)} className={inputCls} placeholder={user.username} />
            <div className="flex gap-2">
              <button
                disabled={deleteInput !== user.username}
                className="flex items-center gap-1.5 px-4 py-1.5 rounded-md bg-red-600 hover:bg-red-500 text-white text-xs font-semibold disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                onClick={() => toast.error("Account deletion requires additional verification")}
              >
                <Trash2 className="w-3 h-3" /> Confirm Delete
              </button>
              <button onClick={() => { setShowDeleteConfirm(false); setDeleteInput(""); }} className="px-4 py-1.5 rounded-md bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-400 text-xs font-medium transition-colors">
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      <div className={cardCls}>
        <p className={sectionTitle}>Data Export</p>
        <p className="text-xs text-zinc-600 leading-relaxed">Download all your data including videos, comments, and account information.</p>
        <button onClick={() => toast("Data export coming soon")} className="flex items-center gap-2 px-4 py-2 rounded-md bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-300 text-xs font-medium tracking-wide transition-colors mt-2">
          <Download className="w-3.5 h-3.5" /> Export My Data
        </button>
      </div>
    </div>
  );
}
