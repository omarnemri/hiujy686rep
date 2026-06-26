"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import { Logo } from "@/components/ui/Logo";
import toast from "react-hot-toast";
import { Eye, EyeOff, ArrowRight, Loader } from "lucide-react";

const inputCls = "w-full px-4 py-2.5 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border)] text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-[var(--text-muted)] focus:bg-[var(--bg-surface)] text-sm transition-all duration-200";
const labelCls = "block text-[10px] font-semibold text-[var(--text-muted)] mb-1.5 uppercase tracking-[0.1em]";

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ email: "", username: "", displayName: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const passwordStrength = (() => {
    const p = form.password;
    let score = 0;
    if (p.length >= 8) score++;
    if (/[A-Z]/.test(p)) score++;
    if (/[0-9]/.test(p)) score++;
    if (/[^A-Za-z0-9]/.test(p)) score++;
    return score;
  })();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (form.password.length < 8) { toast.error("Password must be at least 8 characters"); return; }
    setLoading(true);
    try {
      await register(form);
      toast.success("Account created!");
      router.push("/");
    } catch (err: any) {
      toast.error(err.message || "Registration failed");
    } finally { setLoading(false); }
  }

  const update = (field: string) => (e: React.ChangeEvent<HTMLInputElement>) => setForm((f) => ({ ...f, [field]: e.target.value }));
  const strengthColor = passwordStrength < 2 ? "bg-red-500" : passwordStrength < 3 ? "bg-yellow-500" : "bg-emerald-500";

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--bg-base)] p-4 py-10">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="w-full max-w-sm"
      >
        <div className="flex justify-center mb-8">
          <Logo size="md" />
        </div>

        <div className="mb-6 text-center">
          <h1 className="text-xl font-bold text-[var(--text-primary)] tracking-tight">Create your account</h1>
          <p className="text-[var(--text-muted)] text-sm mt-1">Join REPS and start sharing today</p>
        </div>

        <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-2xl p-6 shadow-lg shadow-black/20">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className={labelCls}>Display Name</label>
              <input type="text" value={form.displayName} onChange={update("displayName")} placeholder="Your full name" required className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Username</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)] text-sm font-medium">@</span>
                <input type="text" value={form.username} onChange={update("username")} placeholder="unique_handle" required pattern="[a-zA-Z0-9_]{3,30}" className={inputCls + " pl-8"} />
              </div>
              <p className="text-[11px] text-[var(--text-muted)] mt-1">3–30 chars · letters, numbers, underscores</p>
            </div>
            <div>
              <label className={labelCls}>Email</label>
              <input type="email" value={form.email} onChange={update("email")} placeholder="you@example.com" required className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Password</label>
              <div className="relative">
                <input type={showPassword ? "text" : "password"} value={form.password} onChange={update("password")} placeholder="Min. 8 characters" required minLength={8} className={inputCls + " pr-10"} />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-secondary)] transition-colors">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {form.password && (
                <div className="mt-2 flex gap-1">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className={`h-0.5 flex-1 rounded-full transition-all duration-300 ${i <= passwordStrength ? strengthColor : "bg-[var(--bg-elevated)]"}`} />
                  ))}
                </div>
              )}
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl text-sm font-semibold tracking-wide transition-all flex items-center justify-center gap-2 disabled:opacity-50 mt-2 bg-[var(--primary)] text-[var(--primary-fg)] hover:bg-[var(--primary-hover)] hover:scale-[1.01] active:scale-[0.99]"
            >
              {loading
                ? <Loader className="w-4 h-4 animate-spin" />
                : <><span>Create Account</span><ArrowRight className="w-3.5 h-3.5" /></>
              }
            </button>
          </form>
          <p className="mt-4 text-[11px] text-center text-[var(--text-muted)]">
            By signing up, you agree to our{" "}
            <Link href="/terms" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">Terms</Link>
            {" "}and{" "}
            <Link href="/privacy" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors">Privacy Policy</Link>
          </p>
        </div>

        <p className="text-[var(--text-muted)] text-sm text-center mt-5">
          Already have an account?{" "}
          <Link href="/login" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] font-semibold transition-colors">
            Sign in
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
