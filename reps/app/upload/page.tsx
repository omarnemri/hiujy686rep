"use client";

import { useState, useRef } from "react";
import { motion } from "framer-motion";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAuth } from "@/context/AuthContext";
import { EmptyState } from "@/components/ui/EmptyState";
import { useRouter } from "next/navigation";
import { VIDEO_CATEGORIES } from "@/lib/utils";
import toast from "react-hot-toast";
import { Upload, X, Film, ImageIcon, Tag, AlertCircle, CheckCircle, Loader, Lock } from "lucide-react";

const inputCls = "w-full px-3 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--text-muted)] focus:bg-[var(--bg-surface)] text-sm transition-all duration-200";
const labelCls = "block text-[10px] font-semibold text-[var(--text-muted)] mb-1.5 uppercase tracking-[0.1em]";

export default function UploadPage() {
  const { user } = useAuth();
  const router = useRouter();
  const videoRef = useRef<HTMLInputElement>(null);
  const thumbnailRef = useRef<HTMLInputElement>(null);

  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState<string>("");
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [form, setForm] = useState({ title: "", description: "", category: "", tags: "", visibility: "PUBLIC", allowComments: true, allowSharing: true });

  const update = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [field]: e.target.type === "checkbox" ? (e.target as HTMLInputElement).checked : e.target.value }));

  function handleVideoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 500 * 1024 * 1024) { toast.error("Video must be under 500MB"); return; }
    setVideoFile(file);
    if (!form.title) setForm((f) => ({ ...f, title: file.name.replace(/\.[^.]+$/, "") }));
  }

  function handleThumbnailChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error("Thumbnail must be under 5MB"); return; }
    setThumbnailFile(file);
    setThumbnailPreview(URL.createObjectURL(file));
  }

  async function uploadFile(file: File, type: "video" | "image"): Promise<string> {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("type", type);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const data = await res.json().catch(() => ({ error: `Server error (${res.status})` }));
    if (!res.ok) throw new Error(data.error || `Upload failed (${res.status})`);
    return data.url;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!videoFile) { toast.error("Please select a video to upload"); return; }
    if (!form.title.trim()) { toast.error("Please enter a title"); return; }
    setUploading(true);
    setUploadProgress(10);
    try {
      const videoUrl = await uploadFile(videoFile, "video");
      setUploadProgress(60);
      let thumbnailUrl = "";
      if (thumbnailFile) thumbnailUrl = await uploadFile(thumbnailFile, "image");
      setUploadProgress(80);
      const tags = form.tags.split(",").map((t) => t.trim()).filter(Boolean);
      const res = await fetch("/api/videos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: form.title.trim(), description: form.description.trim(), category: form.category || null, tags, visibility: form.visibility, allowComments: form.allowComments, allowSharing: form.allowSharing, videoUrl, thumbnailUrl: thumbnailUrl || null }),
      });
      setUploadProgress(100);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success("Video published!");
      router.push(`/watch/${data.video.id}`);
    } catch (err: any) {
      toast.error(err.message || "Upload failed");
      setUploadProgress(0);
    } finally { setUploading(false); }
  }

  if (!user) {
    return (
      <AppLayout>
        <EmptyState icon={Lock} title="Sign in to upload" description="Create an account to start sharing your videos with the world" action={{ label: "Sign In", href: "/login" }} />
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="mb-5 sm:mb-7"
        >
          <div className="flex items-center gap-2 mb-0.5">
            <Upload className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
            <h1 className="text-base sm:text-lg font-bold text-[var(--text-primary)] tracking-tight">Upload Video</h1>
          </div>
          <p className="text-xs sm:text-sm text-[var(--text-muted)]">Publish your content to the platform</p>
        </motion.div>

        <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-xl p-3 sm:p-4 mb-5 sm:mb-6 flex items-start gap-3">
          <AlertCircle className="w-4 h-4 text-[var(--text-muted)] shrink-0 mt-0.5" />
          <div className="text-xs">
            <p className="font-semibold text-[var(--text-secondary)] mb-0.5">AI Content Moderation</p>
            <p className="text-[var(--text-muted)] leading-relaxed">All videos are automatically scanned for policy violations before publishing.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 sm:space-y-6">
          {/* Video drop zone */}
          <div
            onClick={() => videoRef.current?.click()}
            className={`relative border border-dashed rounded-xl p-6 sm:p-8 text-center cursor-pointer transition-all ${
              videoFile
                ? "border-[var(--text-muted)] bg-[var(--bg-surface)]"
                : "border-[var(--border)] hover:border-[var(--text-muted)] hover:bg-[var(--bg-surface)]"
            }`}
          >
            <input ref={videoRef} type="file" accept="video/*" className="hidden" onChange={handleVideoChange} />
            {videoFile ? (
              <div className="flex items-center justify-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border)] flex items-center justify-center shrink-0">
                  <Film className="w-4 h-4 text-[var(--text-muted)]" />
                </div>
                <div className="text-left min-w-0">
                  <p className="font-semibold text-[var(--text-primary)] text-sm truncate">{videoFile.name}</p>
                  <p className="text-xs text-[var(--text-muted)]">{(videoFile.size / 1024 / 1024).toFixed(1)} MB</p>
                </div>
                <button type="button" onClick={(e) => { e.stopPropagation(); setVideoFile(null); }} className="ml-auto p-1.5 text-[var(--text-muted)] hover:text-red-400 transition-colors shrink-0">
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div>
                <div className="w-12 h-12 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] flex items-center justify-center mx-auto mb-3">
                  <Upload className="w-5 h-5 text-[var(--text-muted)]" />
                </div>
                <p className="font-semibold text-[var(--text-secondary)] text-sm">Tap to select a video</p>
                <p className="text-xs text-[var(--text-muted)] mt-1">MP4, WebM, MOV · max 500 MB</p>
              </div>
            )}
          </div>

          {/* Form fields */}
          <div className="space-y-4 md:grid md:grid-cols-2 md:gap-6 md:space-y-0">
            <div className="space-y-4">
              <div>
                <label className={labelCls}>Title <span className="text-[var(--text-muted)]">*</span></label>
                <input type="text" value={form.title} onChange={update("title")} placeholder="Give your video a title" required maxLength={100} className={inputCls} />
              </div>
              <div>
                <label className={labelCls}>Description</label>
                <textarea value={form.description} onChange={update("description")} placeholder="Describe your video..." rows={4} maxLength={5000} className={inputCls + " resize-none"} />
              </div>
              <div>
                <label className={labelCls}>Category</label>
                <select value={form.category} onChange={update("category")} className={inputCls}>
                  <option value="">Select a category</option>
                  {VIDEO_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className={labelCls + " flex items-center gap-1.5"}><Tag className="w-3 h-3" /> Tags</label>
                <input type="text" value={form.tags} onChange={update("tags")} placeholder="gaming, tutorial, tech (comma separated)" className={inputCls} />
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className={labelCls}>Thumbnail</label>
                <div
                  onClick={() => thumbnailRef.current?.click()}
                  className="relative aspect-video rounded-xl border border-dashed border-[var(--border)] hover:border-[var(--text-muted)] overflow-hidden cursor-pointer transition-all hover:bg-[var(--bg-surface)]"
                >
                  <input ref={thumbnailRef} type="file" accept="image/*" className="hidden" onChange={handleThumbnailChange} />
                  {thumbnailPreview ? (
                    <>
                      <img src={thumbnailPreview} alt="" className="w-full h-full object-cover" />
                      <button type="button" onClick={(e) => { e.stopPropagation(); setThumbnailFile(null); setThumbnailPreview(""); }} className="absolute top-2 right-2 p-1 bg-black/70 rounded-lg text-white hover:bg-black/90 transition-colors">
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full gap-2">
                      <ImageIcon className="w-6 h-6 text-[var(--text-muted)]" />
                      <p className="text-xs text-[var(--text-muted)]">Upload thumbnail</p>
                      <p className="text-[11px] text-[var(--text-muted)]">JPG, PNG, WebP · max 5 MB</p>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className={labelCls}>Visibility</label>
                <div className="grid grid-cols-3 gap-2">
                  {["PUBLIC", "UNLISTED", "PRIVATE"].map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, visibility: v }))}
                      className={`py-2 px-2 rounded-xl text-xs font-medium tracking-wide transition-all border ${
                        form.visibility === v
                          ? "bg-[var(--primary)] text-[var(--primary-fg)] border-[var(--primary)]"
                          : "bg-[var(--bg-elevated)] border-[var(--border)] text-[var(--text-muted)] hover:border-[var(--text-muted)] hover:text-[var(--text-secondary)]"
                      }`}
                    >
                      {v.charAt(0) + v.slice(1).toLowerCase()}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3 pt-1">
                {[{ field: "allowComments", label: "Allow comments" }, { field: "allowSharing", label: "Allow sharing" }].map(({ field, label }) => (
                  <label key={field} className="flex items-center gap-3 cursor-pointer py-1">
                    <input type="checkbox" checked={form[field as keyof typeof form] as boolean} onChange={update(field)} className="w-4 h-4 rounded" />
                    <span className="text-sm text-[var(--text-secondary)]">{label}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {uploading && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                <span className="flex items-center gap-2"><Loader className="w-3.5 h-3.5 animate-spin" /> Uploading & processing…</span>
                <span className="text-[var(--text-secondary)] font-semibold tabular-nums">{uploadProgress}%</span>
              </div>
              <div className="w-full bg-[var(--bg-elevated)] rounded-full h-1.5">
                <div className="bg-[var(--primary)] h-1.5 rounded-full transition-all duration-500" style={{ width: `${uploadProgress}%` }} />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={uploading || !videoFile}
            className="w-full py-3 rounded-xl font-semibold text-sm tracking-wide transition-all flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed bg-[var(--primary)] text-[var(--primary-fg)] hover:bg-[var(--primary-hover)] hover:scale-[1.01] active:scale-[0.99]"
          >
            {uploading
              ? <><Loader className="w-4 h-4 animate-spin" /> Uploading…</>
              : <><CheckCircle className="w-4 h-4" /> Publish Video</>
            }
          </button>
        </form>
      </div>
    </AppLayout>
  );
}
