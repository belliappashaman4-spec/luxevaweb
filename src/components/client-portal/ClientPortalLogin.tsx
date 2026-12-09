"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowRight, Lock } from "lucide-react";

export function ClientPortalLogin() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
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
      if (data.user?.role !== "client") {
        setError("This account is a studio admin account. Please sign in at /admin.");
        setLoading(false);
        return;
      }
      router.refresh();
    } catch {
      setError("Unable to sign in right now.");
      setLoading(false);
    }
  }

  return (
    <div className="grid min-h-screen bg-ivory lg:grid-cols-12">
      {/* Left Editorial Photography Panel */}
      <div className="relative hidden bg-obsidian lg:col-span-6 lg:block">
        <Image
          src="/images/portfolio/bedrooms/Bedrooms_01.jpg"
          alt="LuxevaCare Private Client Residence"
          fill
          priority
          sizes="50vw"
          className="object-cover opacity-75"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-obsidian/90 via-obsidian/35 to-obsidian/40" />
        <div className="relative z-10 flex h-full flex-col justify-between p-12 text-ivory">
          <Link href="/" className="inline-flex items-center gap-3">
            <div className="relative h-9 w-9 bg-ivory p-1">
              <Image
                src="/images/luxevacare-logo.png"
                alt="LuxevaCare"
                fill
                sizes="36px"
                className="object-contain p-0.5"
              />
            </div>
            <span className="font-editorial text-xl tracking-[0.08em] uppercase">LuxevaCare</span>
          </Link>
          <div>
            <p className="text-[11px] uppercase tracking-[0.24em] text-bronze-light">
              Private Client Experience
            </p>
            <h1 className="font-editorial mt-3 max-w-md text-4xl font-light leading-tight">
              Every drawing, material board, and milestone—in one quiet place.
            </h1>
          </div>
        </div>
      </div>

      {/* Right Sign-in Form */}
      <div className="flex flex-col justify-between px-6 py-12 sm:px-14 lg:col-span-6 lg:px-20">
        <div className="flex items-center justify-between">
          <Link href="/" className="text-xs uppercase tracking-[0.2em] text-muted hover:text-charcoal">
            ← Back to Website
          </Link>
          <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] text-bronze">
            <Lock className="h-3 w-3" /> Private Access
          </span>
        </div>

        <div className="mx-auto w-full max-w-md py-12">
          <p className="eyebrow">Client Portal</p>
          <h2 className="font-editorial mt-3 text-4xl font-light">Sign in to your residence</h2>
          <p className="mt-3 text-sm text-muted">
            Access is by studio invitation only. Enter the credentials issued by your LuxevaCare
            project advisor.
          </p>

          {error && (
            <div className="mt-6 border border-red-800/25 bg-red-50 px-4 py-3 text-xs text-red-900">
              {error}
            </div>
          )}

          <form onSubmit={onSubmit} className="mt-8 space-y-6">
            <div>
              <label className="mb-2 block text-[11px] uppercase tracking-[0.2em] text-muted">
                Email Address
              </label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="client@domain.com"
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
                placeholder="Enter your password"
                className="w-full border-b border-charcoal/25 bg-transparent py-2.5 text-sm outline-none focus:border-bronze"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-3 bg-charcoal py-4 text-[11px] font-medium uppercase tracking-[0.22em] text-ivory transition-colors hover:bg-bronze disabled:opacity-50"
            >
              {loading ? "Authenticating..." : "Enter Client Portal"}
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <p className="mt-8 text-xs text-muted">
            Need help accessing your portal? Contact your LuxevaCare advisor or{" "}
            <Link href="/contact" className="text-charcoal underline">
              reach the studio
            </Link>
            .
          </p>
        </div>

        <p className="text-[11px] text-muted">
          Protected with strict per-client isolation. You can only view your own projects.
        </p>
      </div>
    </div>
  );
}
