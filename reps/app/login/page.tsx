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

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [emailOrUsername, setEmailOrUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await login(emailOrUsername, password);
      toast.success("Welcome back!");
      router.push("/");
    } catch (err: any) {
      toast.error(err.message || "Login failed");
    } finally { setLoading(false); }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--bg-base)] p-4">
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
          <h1 className="text-xl font-bold text-[var(--text-primary)] tracking-tight">Welcome back</h1>
          <p className="text-[var(--text-muted)] text-sm mt-1">Sign in to your account to continue</p>
        </div>

        <div className="bg-[var(--bg-surface)] border border-[var(--border)] rounded-2xl p-6 shadow-lg shadow-black/20">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className={labelCls}>Email or Username</label>
              <input
                type="text"
                value={emailOrUsername}
                onChange={(e) => setEmailOrUsername(e.target.value)}
                placeholder="you@example.com"
                required
                autoComplete="username"
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  autoComplete="current-password"
                  className={inputCls + " pr-10"}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-secondary)] transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-xl text-sm font-semibold tracking-wide transition-all flex items-center justify-center gap-2 disabled:opacity-50 mt-2 bg-[var(--primary)] text-[var(--primary-fg)] hover:bg-[var(--primary-hover)] hover:scale-[1.01] active:scale-[0.99]"
            >
              {loading
                ? <Loader className="w-4 h-4 animate-spin" />
                : <><span>Sign In</span><ArrowRight className="w-3.5 h-3.5" /></>
              }
            </button>
          </form>
        </div>

        <p className="text-[var(--text-muted)] text-sm text-center mt-5">
          No account?{" "}
          <Link href="/register" className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] font-semibold transition-colors">
            Create one
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
