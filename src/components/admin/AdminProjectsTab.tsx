"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Plus, Trash2, Upload } from "lucide-react";
import type { GalleryImage, ProjectItem } from "@/lib/types";

const EMPTY_PROJECT: Partial<ProjectItem> = {
  title: "",
  slug: "",
  subtitle: "",
  category: "Residential",
  project_type: "Complete Home Interiors",
  location: "Bengaluru",
  area_sqft: "",
  year: "2026",
  summary: "",
  description: "",
  design_concept: "",
  materials_finishes: [],
  cover_image: "/images/hero-living.jpg",
  cover_image_alt: "",
  gallery_images: [],
  before_image: "",
  after_image: "",
  is_featured: false,
  status: "published",
  seo_title: "",
  seo_description: "",
  canonical_url: "",
  og_image: "",
  robots_index: true,
};

export function AdminProjectsTab() {
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [editing, setEditing] = useState<Partial<ProjectItem> | null>(null);
  const [materialsText, setMaterialsText] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState("");

  async function load() {
    const res = await fetch("/api/admin/projects");
    if (res.ok) {
      const data = await res.json();
      setProjects(data.projects || []);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  function startEdit(p: ProjectItem) {
    setEditing({ ...p });
    setMaterialsText((p.materials_finishes || []).join("\n"));
    setNotice("");
  }

  function startCreate() {
    setEditing({ ...EMPTY_PROJECT });
    setMaterialsText("");
    setNotice("");
  }

  async function uploadImageToMedia(file: File, folder = "projects"): Promise<string | null> {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", folder);
      fd.append("alt_text", editing?.title || file.name);
      const res = await fetch("/api/admin/media", { method: "POST", body: fd });
      if (!res.ok) return null;
      const data = await res.json();
      return data.asset?.url || null;
    } finally {
      setUploading(false);
    }
  }

  async function saveProject(e: React.FormEvent) {
    e.preventDefault();
    if (!editing?.title) return;
    setSaving(true);
    setNotice("");
    try {
      const res = await fetch("/api/admin/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...editing,
          materials_finishes: materialsText
            .split("\n")
            .map((s) => s.trim())
            .filter(Boolean),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice(data.error || "Failed to save project.");
      } else {
        setNotice("Project saved and live storefront cache refreshed.");
        setEditing(data.project);
        await load();
      }
    } finally {
      setSaving(false);
    }
  }

  async function removeProject(id: string) {
    if (!confirm("Delete this project permanently?")) return;
    await fetch(`/api/admin/projects?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (editing?.id === id) setEditing(null);
    await load();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-charcoal/12 pb-6 md:flex-row md:items-end">
        <div>
          <p className="eyebrow">Portfolio CMS</p>
          <h1 className="font-editorial mt-1 text-3xl font-light md:text-4xl">
            Project Management ({projects.length})
          </h1>
        </div>
        <button
          type="button"
          onClick={startCreate}
          className="inline-flex items-center gap-2 bg-charcoal px-5 py-2.5 text-[11px] uppercase tracking-[0.2em] text-ivory hover:bg-bronze"
        >
          <Plus className="h-3.5 w-3.5" /> Add Project
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Project List */}
        <div className="space-y-3 lg:col-span-5">
          {projects.map((p) => (
            <div
              key={p.id}
              onClick={() => startEdit(p)}
              className={`flex cursor-pointer items-center justify-between gap-4 border bg-white p-4 transition-colors ${
                editing?.id === p.id ? "border-bronze" : "border-charcoal/12 hover:border-charcoal/35"
              }`}
            >
              <div className="flex items-center gap-3.5">
                <div className="relative h-14 w-16 shrink-0 overflow-hidden bg-stone-warm">
                  <Image src={p.cover_image} alt={p.title} fill sizes="64px" className="object-cover" />
                </div>
                <div>
                  <p className="font-medium text-charcoal text-sm">{p.title}</p>
                  <p className="text-[11px] text-muted">
                    {p.category} · {p.location}
                  </p>
                  <div className="mt-1 flex gap-1.5 text-[9px] uppercase tracking-[0.16em]">
                    <span
                      className={`px-1.5 py-0.5 ${
                        p.status === "published"
                          ? "bg-emerald-900/10 text-emerald-900"
                          : "bg-stone-warm text-muted"
                      }`}
                    >
                      {p.status}
                    </span>
                    {p.is_featured && (
                      <span className="bg-bronze/15 px-1.5 py-0.5 text-bronze-dark">Featured</span>
                    )}
                  </div>
                </div>
              </div>
              <button
                type="button"
                aria-label="Delete project"
                onClick={(ev) => {
                  ev.stopPropagation();
                  void removeProject(p.id);
                }}
                className="p-2 text-muted hover:text-red-800"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>

        {/* Project Editor */}
        <div className="border border-charcoal/12 bg-white p-6 lg:col-span-7">
          {!editing ? (
            <p className="py-16 text-center text-xs text-muted">
              Select a project on the left or click “Add Project” to create a new portfolio showcase.
            </p>
          ) : (
            <form onSubmit={saveProject} className="space-y-5 text-xs">
              <div className="flex items-center justify-between border-b border-charcoal/10 pb-3">
                <h2 className="font-editorial text-2xl font-light">
                  {editing.id ? "Edit Project" : "New Portfolio Project"}
                </h2>
                <div className="flex items-center gap-4">
                  <label className="flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={Boolean(editing.is_featured)}
                      onChange={(e) => setEditing({ ...editing, is_featured: e.target.checked })}
                      className="accent-bronze"
                    />
                    Featured
                  </label>
                  <select
                    value={editing.status || "published"}
                    onChange={(e) =>
                      setEditing({ ...editing, status: e.target.value as "draft" | "published" })
                    }
                    className="border border-charcoal/20 px-2.5 py-1"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft (Unpublished)</option>
                  </select>
                </div>
              </div>

              {notice && (
                <div className="border border-emerald-900/20 bg-emerald-50 px-3 py-2 text-emerald-950">
                  {notice}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[10px] uppercase tracking-[0.18em] text-muted">
                    Project Title *
                  </label>
                  <input
                    required
                    value={editing.title || ""}
                    onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                    className="w-full border border-charcoal/15 px-3 py-2 outline-none focus:border-bronze"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[10px] uppercase tracking-[0.18em] text-muted">
                    SEO URL Slug
                  </label>
                  <input
                    value={editing.slug || ""}
                    onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                    placeholder="auto-generated-from-title"
                    className="w-full border border-charcoal/15 px-3 py-2 outline-none focus:border-bronze"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-[10px] uppercase tracking-[0.18em] text-muted">
                    Category
                  </label>
                  <select
                    value={editing.category || "Residential"}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        category: e.target.value as "Residential" | "Commercial",
                      })
                    }
                    className="w-full border border-charcoal/15 px-3 py-2"
                  >
                    <option value="Residential">Residential</option>
                    <option value="Commercial">Commercial</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[10px] uppercase tracking-[0.18em] text-muted">
                    Project Type
                  </label>
                  <input
                    value={editing.project_type || ""}
                    onChange={(e) => setEditing({ ...editing, project_type: e.target.value })}
                    className="w-full border border-charcoal/15 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[10px] uppercase tracking-[0.18em] text-muted">
                    Location
                  </label>
                  <input
                    value={editing.location || ""}
                    onChange={(e) => setEditing({ ...editing, location: e.target.value })}
                    className="w-full border border-charcoal/15 px-3 py-2"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[10px] uppercase tracking-[0.18em] text-muted">
                  Summary
                </label>
                <textarea
                  rows={2}
                  value={editing.summary || ""}
                  onChange={(e) => setEditing({ ...editing, summary: e.target.value })}
                  className="w-full border border-charcoal/15 p-3"
                />
              </div>

              <div>
                <label className="mb-1 block text-[10px] uppercase tracking-[0.18em] text-muted">
                  Full Project Description
                </label>
                <textarea
                  rows={3}
                  value={editing.description || ""}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  className="w-full border border-charcoal/15 p-3"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[10px] uppercase tracking-[0.18em] text-muted">
                    Design Concept
                  </label>
                  <textarea
                    rows={3}
                    value={editing.design_concept || ""}
                    onChange={(e) => setEditing({ ...editing, design_concept: e.target.value })}
                    className="w-full border border-charcoal/15 p-3"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[10px] uppercase tracking-[0.18em] text-muted">
                    Materials & Finishes (one per line)
                  </label>
                  <textarea
                    rows={3}
                    value={materialsText}
                    onChange={(e) => setMaterialsText(e.target.value)}
                    className="w-full border border-charcoal/15 p-3"
                  />
                </div>
              </div>

              {/* Cover, Before & After Images */}
              <div className="grid gap-4 border-t border-charcoal/10 pt-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-[10px] uppercase tracking-[0.18em] text-muted">
                    Cover Image URL
                  </label>
                  <input
                    value={editing.cover_image || ""}
                    onChange={(e) => setEditing({ ...editing, cover_image: e.target.value })}
                    className="w-full border border-charcoal/15 px-2.5 py-1.5"
                  />
                  <label className="mt-1.5 inline-flex cursor-pointer items-center gap-1 text-[10px] text-bronze hover:underline">
                    <Upload className="h-3 w-3" /> Upload Cover
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        const url = await uploadImageToMedia(f, "projects");
                        if (url) setEditing({ ...editing, cover_image: url });
                      }}
                    />
                  </label>
                </div>
                <div>
                  <label className="mb-1 block text-[10px] uppercase tracking-[0.18em] text-muted">
                    Before Image (Optional)
                  </label>
                  <input
                    value={editing.before_image || ""}
                    onChange={(e) => setEditing({ ...editing, before_image: e.target.value })}
                    className="w-full border border-charcoal/15 px-2.5 py-1.5"
                  />
                  <label className="mt-1.5 inline-flex cursor-pointer items-center gap-1 text-[10px] text-bronze hover:underline">
                    <Upload className="h-3 w-3" /> Upload Before
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        const url = await uploadImageToMedia(f, "renovations");
                        if (url) setEditing({ ...editing, before_image: url });
                      }}
                    />
                  </label>
                </div>
                <div>
                  <label className="mb-1 block text-[10px] uppercase tracking-[0.18em] text-muted">
                    After Image (Optional)
                  </label>
                  <input
                    value={editing.after_image || ""}
                    onChange={(e) => setEditing({ ...editing, after_image: e.target.value })}
                    className="w-full border border-charcoal/15 px-2.5 py-1.5"
                  />
                  <label className="mt-1.5 inline-flex cursor-pointer items-center gap-1 text-[10px] text-bronze hover:underline">
                    <Upload className="h-3 w-3" /> Upload After
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        const url = await uploadImageToMedia(f, "renovations");
                        if (url) setEditing({ ...editing, after_image: url });
                      }}
                    />
                  </label>
                </div>
              </div>

              {/* Gallery Upload */}
              <div className="border-t border-charcoal/10 pt-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase tracking-[0.18em] text-muted">
                    Gallery Images ({editing.gallery_images?.length || 0})
                  </span>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 border border-charcoal/20 px-3 py-1 text-[10px] uppercase tracking-[0.16em] hover:border-bronze">
                    <Upload className="h-3 w-3" /> {uploading ? "Uploading..." : "Add Gallery Photo"}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        const url = await uploadImageToMedia(f, "projects");
                        if (url) {
                          const nextGallery: GalleryImage[] = [
                            ...(editing.gallery_images || []),
                            { url, alt: editing.title || f.name, caption: "" },
                          ];
                          setEditing({ ...editing, gallery_images: nextGallery });
                        }
                      }}
                    />
                  </label>
                </div>
                {(editing.gallery_images || []).length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-3">
                    {(editing.gallery_images || []).map((g, idx) => (
                      <div key={idx} className="relative h-16 w-24 border border-charcoal/15">
                        <Image src={g.url} alt={g.alt} fill sizes="96px" className="object-cover" />
                        <button
                          type="button"
                          onClick={() =>
                            setEditing({
                              ...editing,
                              gallery_images: (editing.gallery_images || []).filter((_, i) => i !== idx),
                            })
                          }
                          className="absolute right-1 top-1 bg-obsidian/80 px-1 text-[9px] text-ivory"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* SEO Fields */}
              <div className="grid gap-3 border-t border-charcoal/10 pt-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[10px] uppercase tracking-[0.18em] text-muted">
                    SEO Title
                  </label>
                  <input
                    value={editing.seo_title || ""}
                    onChange={(e) => setEditing({ ...editing, seo_title: e.target.value })}
                    className="w-full border border-charcoal/15 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[10px] uppercase tracking-[0.18em] text-muted">
                    SEO Meta Description
                  </label>
                  <input
                    value={editing.seo_description || ""}
                    onChange={(e) => setEditing({ ...editing, seo_description: e.target.value })}
                    className="w-full border border-charcoal/15 px-3 py-2"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full bg-charcoal py-3.5 text-[11px] uppercase tracking-[0.2em] text-ivory hover:bg-bronze disabled:opacity-50"
              >
                {saving ? "Saving Project..." : "Save & Publish Changes"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
