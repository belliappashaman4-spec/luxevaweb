"use client";

import { useEffect, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import type { ServiceItem, SiteContentBundle } from "@/lib/types";

const CMS_SECTIONS: { key: keyof SiteContentBundle; label: string }[] = [
  { key: "homepage_hero", label: "Homepage Hero" },
  { key: "homepage_intro", label: "Homepage Introduction" },
  { key: "homepage_philosophy", label: "Design Philosophy" },
  { key: "homepage_why_choose", label: "Why Choose Us" },
  { key: "homepage_process", label: "5-Stage Process" },
  { key: "homepage_stats", label: "Company Statistics" },
  { key: "homepage_cta", label: "Consultation CTA" },
  { key: "about_content", label: "About Page" },
  { key: "testimonials", label: "Testimonials" },
  { key: "team_members", label: "Team Profiles" },
  { key: "navigation", label: "Navigation Menu" },
  { key: "footer", label: "Footer Content" },
];

export function AdminContentTab() {
  const [content, setContent] = useState<SiteContentBundle | null>(null);
  const [activeKey, setActiveKey] = useState<keyof SiteContentBundle>("homepage_hero");
  const [jsonText, setJsonText] = useState("");
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  async function load() {
    const res = await fetch("/api/admin/content");
    if (res.ok) {
      const data = await res.json();
      setContent(data.content);
      setJsonText(JSON.stringify(data.content[activeKey], null, 2));
    }
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function selectSection(key: keyof SiteContentBundle) {
    setActiveKey(key);
    setNotice("");
    setError("");
    if (content) setJsonText(JSON.stringify(content[key], null, 2));
  }

  async function saveSection() {
    setError("");
    setNotice("");
    let parsed: unknown;
    try {
      parsed = JSON.parse(jsonText);
    } catch {
      setError("Invalid JSON syntax. Please check quotes and commas.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sectionKey: activeKey, value: parsed }),
      });
      if (res.ok) {
        setNotice("Live website content updated immediately.");
        await load();
      } else {
        setError("Failed to save section.");
      }
    } finally {
      setSaving(false);
    }
  }

  // Dedicated friendly quick-fields for Homepage Hero
  const heroObj = activeKey === "homepage_hero" && content ? content.homepage_hero : null;

  return (
    <div className="space-y-6">
      <div className="border-b border-charcoal/12 pb-6">
        <p className="eyebrow">Live Website CMS</p>
        <h1 className="font-editorial mt-1 text-3xl font-light md:text-4xl">
          Website Content Management
        </h1>
        <p className="mt-2 text-xs text-muted">
          Edit headlines, imagery, philosophy, statistics, testimonials, team profiles, navigation,
          and footer without touching source code.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-1.5 lg:col-span-4">
          {CMS_SECTIONS.map((s) => (
            <button
              key={s.key}
              type="button"
              onClick={() => selectSection(s.key)}
              className={`block w-full border px-4 py-3 text-left text-xs transition-colors ${
                activeKey === s.key
                  ? "border-charcoal bg-charcoal text-ivory"
                  : "border-charcoal/12 bg-white text-charcoal hover:border-bronze"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        <div className="space-y-4 border border-charcoal/12 bg-white p-6 lg:col-span-8">
          <div className="flex items-center justify-between border-b border-charcoal/10 pb-3">
            <h2 className="font-editorial text-2xl font-light">
              {CMS_SECTIONS.find((s) => s.key === activeKey)?.label}
            </h2>
            <button
              type="button"
              disabled={saving}
              onClick={saveSection}
              className="bg-charcoal px-6 py-2.5 text-[11px] uppercase tracking-[0.2em] text-ivory hover:bg-bronze disabled:opacity-50"
            >
              {saving ? "Publishing..." : "Publish Section Live"}
            </button>
          </div>

          {error && <p className="bg-red-50 px-3 py-2 text-xs text-red-900">{error}</p>}
          {notice && (
            <div className="flex items-center gap-2 bg-emerald-50 px-3 py-2 text-xs text-emerald-950">
              <CheckCircle2 className="h-4 w-4 text-emerald-700" />
              <span>{notice}</span>
            </div>
          )}

          {heroObj && (
            <div className="grid gap-3 border-b border-charcoal/10 pb-4 text-xs sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[10px] uppercase tracking-[0.18em] text-muted">
                  Quick Edit: Hero Headline
                </label>
                <input
                  value={(() => {
                    try {
                      return JSON.parse(jsonText).headline || "";
                    } catch {
                      return "";
                    }
                  })()}
                  onChange={(e) => {
                    try {
                      const obj = JSON.parse(jsonText);
                      obj.headline = e.target.value;
                      setJsonText(JSON.stringify(obj, null, 2));
                    } catch {
                      // ignore while malformed
                    }
                  }}
                  className="w-full border border-charcoal/15 px-3 py-2"
                />
              </div>
              <div>
                <label className="mb-1 block text-[10px] uppercase tracking-[0.18em] text-muted">
                  Quick Edit: Hero Image URL
                </label>
                <input
                  value={(() => {
                    try {
                      return JSON.parse(jsonText).heroImage || "";
                    } catch {
                      return "";
                    }
                  })()}
                  onChange={(e) => {
                    try {
                      const obj = JSON.parse(jsonText);
                      obj.heroImage = e.target.value;
                      setJsonText(JSON.stringify(obj, null, 2));
                    } catch {
                      // ignore
                    }
                  }}
                  className="w-full border border-charcoal/15 px-3 py-2"
                />
              </div>
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-[10px] uppercase tracking-[0.18em] text-muted">
              Structured Content Editor (JSON)
            </label>
            <textarea
              rows={18}
              value={jsonText}
              onChange={(e) => setJsonText(e.target.value)}
              className="w-full border border-charcoal/15 bg-ivory/40 p-4 font-mono text-xs leading-relaxed outline-none focus:border-bronze"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export function AdminServicesTab() {
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [editing, setEditing] = useState<ServiceItem | null>(null);
  const [deliverablesText, setDeliverablesText] = useState("");
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");

  async function load() {
    const res = await fetch("/api/admin/services");
    if (res.ok) {
      const data = await res.json();
      setServices(data.services || []);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  function pick(s: ServiceItem) {
    setEditing({ ...s });
    setDeliverablesText((s.deliverables || []).join("\n"));
    setNotice("");
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/services", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...editing,
          deliverables: deliverablesText
            .split("\n")
            .map((x) => x.trim())
            .filter(Boolean),
        }),
      });
      if (res.ok) {
        setNotice("Service updated live (including availability & SEO metadata).");
        await load();
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-charcoal/12 pb-6">
        <p className="eyebrow">Service Offerings & Availability</p>
        <h1 className="font-editorial mt-1 text-3xl font-light md:text-4xl">
          Services Management ({services.length})
        </h1>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-2 lg:col-span-5">
          {services.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => pick(s)}
              className={`flex w-full items-center justify-between border p-4 text-left text-xs ${
                editing?.id === s.id
                  ? "border-bronze bg-ivory-deep"
                  : "border-charcoal/12 bg-white hover:border-charcoal/35"
              }`}
            >
              <div>
                <p className="font-medium text-charcoal">{s.name}</p>
                <p className="text-[11px] text-muted">
                  /services/{s.slug} · {s.category}
                </p>
              </div>
              <span
                className={`px-2 py-0.5 text-[10px] uppercase tracking-[0.14em] ${
                  s.is_available
                    ? "bg-emerald-900/10 text-emerald-900"
                    : "bg-stone-warm text-muted"
                }`}
              >
                {s.is_available ? "Active" : "Paused"}
              </span>
            </button>
          ))}
        </div>

        <div className="border border-charcoal/12 bg-white p-6 lg:col-span-7">
          {!editing ? (
            <p className="py-16 text-center text-xs text-muted">
              Select any of the 10 interior design services to update copy, imagery, availability,
              or SEO metadata.
            </p>
          ) : (
            <form onSubmit={save} className="space-y-4 text-xs">
              {notice && <p className="bg-emerald-50 px-3 py-2 text-emerald-950">{notice}</p>}

              <div className="flex items-center justify-between border-b border-charcoal/10 pb-3">
                <h2 className="font-editorial text-2xl font-light">{editing.name}</h2>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={editing.is_available}
                    onChange={(e) => setEditing({ ...editing, is_available: e.target.checked })}
                    className="accent-bronze"
                  />
                  <span>Service Available Publicly</span>
                </label>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[10px] uppercase tracking-[0.16em] text-muted">
                    Service Name
                  </label>
                  <input
                    value={editing.name}
                    onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                    className="w-full border border-charcoal/15 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[10px] uppercase tracking-[0.16em] text-muted">
                    Hero Image URL
                  </label>
                  <input
                    value={editing.hero_image}
                    onChange={(e) => setEditing({ ...editing, hero_image: e.target.value })}
                    className="w-full border border-charcoal/15 px-3 py-2"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[10px] uppercase tracking-[0.16em] text-muted">
                  Summary
                </label>
                <textarea
                  rows={2}
                  value={editing.summary}
                  onChange={(e) => setEditing({ ...editing, summary: e.target.value })}
                  className="w-full border border-charcoal/15 p-3"
                />
              </div>

              <div>
                <label className="mb-1 block text-[10px] uppercase tracking-[0.16em] text-muted">
                  Detailed Description
                </label>
                <textarea
                  rows={3}
                  value={editing.description}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  className="w-full border border-charcoal/15 p-3"
                />
              </div>

              <div>
                <label className="mb-1 block text-[10px] uppercase tracking-[0.16em] text-muted">
                  Deliverables (one per line)
                </label>
                <textarea
                  rows={4}
                  value={deliverablesText}
                  onChange={(e) => setDeliverablesText(e.target.value)}
                  className="w-full border border-charcoal/15 p-3"
                />
              </div>

              <div className="grid gap-3 border-t border-charcoal/10 pt-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[10px] uppercase tracking-[0.16em] text-muted">
                    SEO Title
                  </label>
                  <input
                    value={editing.seo_title}
                    onChange={(e) => setEditing({ ...editing, seo_title: e.target.value })}
                    className="w-full border border-charcoal/15 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[10px] uppercase tracking-[0.16em] text-muted">
                    SEO Meta Description
                  </label>
                  <input
                    value={editing.seo_description}
                    onChange={(e) => setEditing({ ...editing, seo_description: e.target.value })}
                    className="w-full border border-charcoal/15 px-3 py-2"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full bg-charcoal py-3 text-[11px] uppercase tracking-[0.2em] text-ivory hover:bg-bronze"
              >
                {saving ? "Saving..." : "Save Service Changes"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
