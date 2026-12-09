"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowRight, KeyRound, ShieldCheck } from "lucide-react";

export function AdminLogin() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "reset_request" | "reset_complete">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setInfo("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid credentials.");
        setLoading(false);
        return;
      }
      if (data.user?.role === "client") {
        setError("This is a client portal account. Please sign in at /client-portal.");
        setLoading(false);
        return;
      }
      router.refresh();
    } catch {
      setError("Authentication request failed.");
      setLoading(false);
    }
  }

  async function handleResetRequest(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setInfo("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "request", email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to issue reset token.");
      } else {
        setInfo(
          data.devToken
            ? `${data.message} (Development reset token: ${data.devToken})`
            : data.message
        );
        if (data.devToken) {
          setResetToken(data.devToken);
          setMode("reset_complete");
        }
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleResetComplete(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setInfo("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "complete", token: resetToken, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to reset password.");
      } else {
        setInfo(data.message);
        setMode("login");
        setPassword("");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid min-h-screen bg-ivory lg:grid-cols-12">
      <div className="relative hidden bg-obsidian lg:col-span-5 lg:flex lg:flex-col lg:justify-between lg:p-12 lg:text-ivory">
        <Image
          src="/images/portfolio/living-rooms/Living_Rooms_01.jpg"
          alt="LuxevaCare Studio Interior"
          fill
          priority
          sizes="42vw"
          className="object-cover opacity-40"
        />
        <div className="relative z-10 flex items-center gap-3">
          <div className="relative h-9 w-9 bg-ivory p-1">
            <Image
              src="/images/luxevacare-logo.png"
              alt="LuxevaCare"
              fill
              sizes="36px"
              className="object-contain p-0.5"
            />
          </div>
          <div>
            <p className="font-editorial text-xl tracking-[0.08em] uppercase">LuxevaCare</p>
            <p className="text-[10px] uppercase tracking-[0.22em] text-bronze-light">
              Studio Operations Portal
            </p>
          </div>
        </div>

        <div className="relative z-10">
          <p className="text-[11px] uppercase tracking-[0.24em] text-bronze-light">
            Protected Studio Access
          </p>
          <h1 className="font-editorial mt-3 text-4xl font-light leading-tight">
            Manage commissions, editorial content, AI enquiries, and client portals.
          </h1>
          <p className="mt-4 text-xs leading-relaxed text-ivory/65">
            Role-based access control for Super Admins, Content Managers, and Sales Advisors.
            Public registration is disabled.
          </p>
        </div>
      </div>

      <div className="flex flex-col justify-between px-6 py-12 sm:px-14 lg:col-span-7 lg:px-24">
        <div className="flex items-center justify-between">
          <Link href="/" className="text-xs uppercase tracking-[0.2em] text-muted hover:text-charcoal">
            ← Return to Website
          </Link>
          <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] text-bronze">
            <ShieldCheck className="h-3.5 w-3.5" /> Encrypted Session
          </span>
        </div>

        <div className="mx-auto w-full max-w-md py-10">
          {mode === "login" && (
            <>
              <p className="eyebrow">Studio Admin</p>
              <h2 className="font-editorial mt-2 text-4xl font-light">Sign in to LuxevaCare</h2>
              {error && (
                <div className="mt-6 border border-red-800/25 bg-red-50 px-4 py-3 text-xs text-red-900">
                  {error}
                </div>
              )}
              {info && (
                <div className="mt-6 border border-emerald-900/25 bg-emerald-50 px-4 py-3 text-xs text-emerald-900">
                  {info}
                </div>
              )}

              <form onSubmit={handleLogin} className="mt-8 space-y-6">
                <div>
                  <label className="mb-2 block text-[11px] uppercase tracking-[0.2em] text-muted">
                    Studio Email
                  </label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@luxevacare.com"
                    className="w-full border-b border-charcoal/25 bg-transparent py-2.5 text-sm outline-none focus:border-bronze"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-[11px] uppercase tracking-[0.2em] text-muted">
                    Password
                  </label>
                  <input
                    required
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full border-b border-charcoal/25 bg-transparent py-2.5 text-sm outline-none focus:border-bronze"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-3 bg-charcoal py-4 text-[11px] font-medium uppercase tracking-[0.22em] text-ivory transition-colors hover:bg-bronze disabled:opacity-50"
                >
                  {loading ? "Verifying..." : "Enter Admin Portal"}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>

              <button
                type="button"
                onClick={() => {
                  setMode("reset_request");
                  setError("");
                  setInfo("");
                }}
                className="mt-6 inline-flex items-center gap-1.5 text-xs text-muted hover:text-charcoal"
              >
                <KeyRound className="h-3.5 w-3.5 text-bronze" />
                Forgot password? Request reset
              </button>
            </>
          )}

          {mode === "reset_request" && (
            <>
              <p className="eyebrow">Account Recovery</p>
              <h2 className="font-editorial mt-2 text-3xl font-light">Reset Admin Password</h2>
              {error && <p className="mt-4 bg-red-50 p-3 text-xs text-red-900">{error}</p>}
              {info && <p className="mt-4 bg-emerald-50 p-3 text-xs text-emerald-900">{info}</p>}
              <form onSubmit={handleResetRequest} className="mt-6 space-y-5">
                <div>
                  <label className="mb-2 block text-[11px] uppercase tracking-[0.2em] text-muted">
                    Registered Studio Email
                  </label>
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full border-b border-charcoal/25 bg-transparent py-2.5 text-sm outline-none focus:border-bronze"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-charcoal py-3.5 text-[11px] uppercase tracking-[0.2em] text-ivory hover:bg-bronze"
                >
                  {loading ? "Issuing..." : "Send Reset Instructions"}
                </button>
              </form>
              <div className="mt-6 flex justify-between text-xs text-muted">
                <button type="button" onClick={() => setMode("login")} className="hover:text-charcoal">
                  ← Back to Sign In
                </button>
                <button
                  type="button"
                  onClick={() => setMode("reset_complete")}
                  className="hover:text-charcoal"
                >
                  Have a reset token?
                </button>
              </div>
            </>
          )}

          {mode === "reset_complete" && (
            <>
              <p className="eyebrow">Set New Password</p>
              <h2 className="font-editorial mt-2 text-3xl font-light">Complete Password Reset</h2>
              {error && <p className="mt-4 bg-red-50 p-3 text-xs text-red-900">{error}</p>}
              {info && <p className="mt-4 bg-emerald-50 p-3 text-xs text-emerald-900">{info}</p>}
              <form onSubmit={handleResetComplete} className="mt-6 space-y-5">
                <div>
                  <label className="mb-1.5 block text-[11px] uppercase tracking-[0.2em] text-muted">
                    Reset Token
                  </label>
                  <input
                    required
                    value={resetToken}
                    onChange={(e) => setResetToken(e.target.value)}
                    className="w-full border border-charcoal/20 bg-white px-3 py-2 text-xs outline-none focus:border-bronze"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-[11px] uppercase tracking-[0.2em] text-muted">
                    New Password (min 10 characters)
                  </label>
                  <input
                    required
                    type="password"
                    minLength={10}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full border border-charcoal/20 bg-white px-3 py-2 text-xs outline-none focus:border-bronze"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-charcoal py-3.5 text-[11px] uppercase tracking-[0.2em] text-ivory hover:bg-bronze"
                >
                  {loading ? "Updating..." : "Update Password"}
                </button>
              </form>
              <button
                type="button"
                onClick={() => setMode("login")}
                className="mt-6 text-xs text-muted hover:text-charcoal"
              >
                ← Back to Sign In
              </button>
            </>
          )}
        </div>

        <p className="text-[11px] text-muted">
          No public admin registration. Authorized LuxevaCare personnel only.
        </p>
      </div>
    </div>
  );
}
