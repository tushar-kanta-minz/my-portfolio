"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Lock, LogIn } from "lucide-react";

export function AdminLoginForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();

      if (!res.ok || !data.ok) {
        setError(data.error || "Sign in failed.");
        return;
      }

      router.refresh();
    } catch {
      setError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#080909] text-[#F5F3EF] flex flex-col justify-center items-center px-4 py-12 relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[540px] h-[540px] rounded-full theme-halo opacity-60"
      />

      <div className="relative z-10 w-full max-w-md space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs text-[#999999] hover:text-[#F5F3EF] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Public Portfolio</span>
        </Link>

        <div className="p-7 sm:p-8 rounded-3xl glass-panel-strong shadow-[0_24px_80px_rgba(0,0,0,0.75)] space-y-6">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-[#D6A45C]/15 border border-[#D6A45C]/35 text-[#F5F3EF]">
              <Lock className="w-5 h-5" />
            </span>
            <div>
              <h1 className="text-xl font-semibold text-[#F5F3EF]">Admin Console</h1>
              <p className="text-xs text-[#999999]">
                Sign in to manage portfolio content & media
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="admin-username"
                className="block text-xs uppercase tracking-[0.14em] text-[#999999] mb-2"
              >
                Username
              </label>
              <input
                id="admin-username"
                type="text"
                autoComplete="username"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter admin username"
                className="w-full px-4 py-3 rounded-xl bg-[#0E0F11]/85 border border-[#F5F3EF]/18 text-sm text-[#F5F3EF] placeholder:text-[#999999]/50 focus:outline-none focus:border-[#D6A45C]"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs uppercase tracking-[0.14em] text-[#999999] mb-2"
              >
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
                className="w-full px-4 py-3 rounded-xl bg-[#0E0F11]/85 border border-[#F5F3EF]/18 text-sm text-[#F5F3EF] placeholder:text-[#999999]/50 focus:outline-none focus:border-[#D6A45C]"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="p-3 rounded-xl bg-[#D6A45C]/12 border border-[#D6A45C]/40 text-xs text-[#F5F3EF]"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full text-sm font-semibold bg-[#D6A45C] text-[#080909] hover:bg-[#E2B26B] disabled:opacity-60 transition-all"
            >
              <LogIn className="w-4 h-4" />
              <span>{loading ? "Authenticating..." : "Sign In"}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
