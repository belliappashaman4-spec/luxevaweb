"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ExternalLink, RotateCw, Smartphone, Tablet } from "lucide-react";

const DEVICES = [
  { id: "iphone15", label: "iPhone 15 Pro", width: 390, height: 844, icon: Smartphone },
  { id: "iphonese", label: "iPhone SE", width: 375, height: 667, icon: Smartphone },
  { id: "galaxy", label: "Android 412", width: 412, height: 892, icon: Smartphone },
  { id: "tablet", label: "iPad Mini", width: 768, height: 960, icon: Tablet },
];

const PAGES = [
  { label: "Home", path: "/" },
  { label: "Founder (Anuj Yadav)", path: "/founder" },
  { label: "Cost Estimator", path: "/cost-calculator" },
  { label: "Projects", path: "/projects" },
  { label: "Indiranagar Living", path: "/projects/courtyard-residence-indiranagar" },
  { label: "Koramangala Kitchen", path: "/projects/monolith-kitchen-koramangala" },
  { label: "Whitefield Bedroom", path: "/projects/sanctuary-suite-whitefield" },
  { label: "Services", path: "/services" },
  { label: "Contact", path: "/contact" },
  { label: "Admin", path: "/admin" },
];

export default function MobilePreviewPage() {
  const [deviceId, setDeviceId] = useState("iphone15");
  const [pagePath, setPagePath] = useState("/");
  const [reloadKey, setReloadKey] = useState(0);

  const device = DEVICES.find((d) => d.id === deviceId) || DEVICES[0];

  return (
    <div className="min-h-screen bg-obsidian text-ivory">
      {/* Top Studio Preview Bar */}
      <div className="border-b border-ivory/12 bg-obsidian/95 px-6 py-4">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2 border border-ivory/20 px-3.5 py-2 text-[11px] uppercase tracking-[0.18em] text-ivory/80 hover:border-bronze-light hover:text-ivory"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Desktop View
            </Link>
            <div>
              <p className="text-[10px] uppercase tracking-[0.24em] text-bronze-light">
                LuxevaCare · Live Mobile Simulator
              </p>
              <p className="text-xs text-ivory/70">
                {device.label} ({device.width} × {device.height}px) · Interactive Touch Preview
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {DEVICES.map((d) => {
              const Icon = d.icon;
              const active = d.id === deviceId;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setDeviceId(d.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 text-[11px] uppercase tracking-[0.14em] transition-colors ${
                    active
                      ? "bg-bronze text-ivory"
                      : "border border-ivory/20 text-ivory/75 hover:border-ivory/50 hover:text-ivory"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {d.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setReloadKey((k) => k + 1)}
              title="Reload frame"
              className="inline-flex items-center gap-1.5 border border-ivory/20 px-3 py-2 text-[11px] uppercase tracking-[0.14em] text-ivory/75 hover:border-ivory/50 hover:text-ivory"
            >
              <RotateCw className="h-3.5 w-3.5" />
            </button>
            <a
              href={pagePath}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 border border-ivory/20 px-3 py-2 text-[11px] uppercase tracking-[0.14em] text-ivory/75 hover:border-bronze-light hover:text-bronze-light"
            >
              Open Tab
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>

        {/* Quick Route Switcher */}
        <div className="mx-auto mt-3 flex max-w-[1440px] flex-wrap items-center gap-2 border-t border-ivory/10 pt-3">
          <span className="text-[10px] uppercase tracking-[0.2em] text-ivory/50">Jump to:</span>
          {PAGES.map((p) => {
            const active = p.path === pagePath;
            return (
              <button
                key={p.path}
                type="button"
                onClick={() => setPagePath(p.path)}
                className={`px-3 py-1 text-[11px] transition-colors ${
                  active
                    ? "bg-brand-navy font-medium text-ivory"
                    : "border border-ivory/15 text-ivory/70 hover:border-ivory/40 hover:text-ivory"
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Centered Realistic Mobile Device Frame */}
      <div className="flex flex-col items-center justify-center px-4 py-10">
        <div
          className="relative overflow-hidden rounded-[44px] border-[10px] border-[#081526] bg-ivory shadow-[0_32px_90px_rgba(0,0,0,0.65)] ring-1 ring-ivory/20 transition-all duration-300"
          style={{ width: device.width + 20, height: device.height + 20 }}
        >
          {/* Dynamic Island / Speaker Pill */}
          <div className="pointer-events-none absolute left-1/2 top-2.5 z-20 h-5 w-24 -translate-x-1/2 rounded-full bg-[#081526]" />
          <iframe
            key={`${pagePath}-${reloadKey}`}
            title={`LuxevaCare Mobile Preview — ${pagePath}`}
            src={pagePath}
            className="h-full w-full border-0 bg-ivory"
          />
        </div>
        <p className="mt-6 text-center text-xs text-ivory/55">
          Scroll, tap Call / WhatsApp / Free Quote, or switch pages directly inside the live phone
          frame above.
        </p>
      </div>
    </div>
  );
}
