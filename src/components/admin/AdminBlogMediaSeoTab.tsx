"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Copy, Plus, Trash2, Upload } from "lucide-react";
import type { BlogPost, MediaAsset, SeoPage } from "@/lib/types";

// ============================================================================
// BLOG / DESIGN JOURNAL MANAGEMENT
// ============================================================================
export function AdminBlogTab() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [editing, setEditing] = useState<Partial<BlogPost> | null>(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");

  async function load() {
    const res = await fetch("/api/admin/blog");
    if (res.ok) setPosts((await res.json()).posts || []);
  }

  useEffect(() => {
    void load();
  }, []);

  async function savePost(e: React.FormEvent) {
    e.preventDefault();
    if (!editing?.title) return;
    setSaving(true);
    setNotice("");
    try {
      const res = await fetch("/api/admin/blog", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      });
      const data = await res.json();
      if (res.ok) {
        setEditing(data.post);
        setNotice(`Article saved with status "${data.post.status}".`);
        await load();
      } else {
        setNotice(data.error || "Unable to save article.");
      }
    } finally {
      setSaving(false);
    }
  }

  async function removePost(id: string) {
    if (!confirm("Delete this journal article permanently?")) return;
    await fetch(`/api/admin/blog?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (editing?.id === id) setEditing(null);
    await load();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-charcoal/12 pb-6 md:flex-row md:items-end">
        <div>
          <p className="eyebrow">Design Journal</p>
          <h1 className="font-editorial mt-1 text-3xl font-light md:text-4xl">
            Blog Management ({posts.length})
          </h1>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditing({
              title: "",
              slug: "",
              excerpt: "",
              content: "",
              category: "Materiality & Craft",
              author_name: "LuxevaCare Editorial Studio",
              author_role: "Architecture & Design Desk",
              featured_image: "/images/studio-atelier.jpg",
              status: "draft",
              scheduled_for: null,
              seo_title: "",
              seo_description: "",
              robots_index: true,
            });
            setNotice("");
          }}
          className="inline-flex items-center gap-2 bg-charcoal px-5 py-2.5 text-[11px] uppercase tracking-[0.2em] text-ivory hover:bg-bronze"
        >
          <Plus className="h-3.5 w-3.5" /> New Article
        </button>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-2.5 lg:col-span-5">
          {posts.map((p) => (
            <div
              key={p.id}
              onClick={() => {
                setEditing({ ...p });
                setNotice("");
              }}
              className={`flex cursor-pointer items-center justify-between gap-3 border bg-white p-4 text-xs ${
                editing?.id === p.id ? "border-bronze" : "border-charcoal/12 hover:border-charcoal/35"
              }`}
            >
              <div>
                <p className="font-medium text-charcoal">{p.title}</p>
                <p className="mt-1 text-[11px] text-muted">
                  {p.category} · {p.reading_time_minutes} min
                </p>
                <span className="mt-1 inline-block bg-bronze/15 px-2 py-0.5 text-[10px] uppercase tracking-[0.14em] text-bronze-dark">
                  {p.status}
                </span>
              </div>
              <button
                type="button"
                aria-label="Delete article"
                onClick={(e) => {
                  e.stopPropagation();
                  void removePost(p.id);
                }}
                className="p-1.5 text-muted hover:text-red-800"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>

        <div className="border border-charcoal/12 bg-white p-6 lg:col-span-7">
          {!editing ? (
            <p className="py-16 text-center text-xs text-muted">
              Select an article or create a new Design Journal essay.
            </p>
          ) : (
            <form onSubmit={savePost} className="space-y-4 text-xs">
              {notice && <p className="bg-emerald-50 px-3 py-2 text-emerald-950">{notice}</p>}

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[10px] uppercase tracking-[0.16em] text-muted">
                    Title *
                  </label>
                  <input
                    required
                    value={editing.title || ""}
                    onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                    className="w-full border border-charcoal/15 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[10px] uppercase tracking-[0.16em] text-muted">
                    URL Slug
                  </label>
                  <input
                    value={editing.slug || ""}
                    onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
                    placeholder="auto-from-title"
                    className="w-full border border-charcoal/15 px-3 py-2"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-[10px] uppercase tracking-[0.16em] text-muted">
                    Category
                  </label>
                  <input
                    value={editing.category || ""}
                    onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                    className="w-full border border-charcoal/15 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[10px] uppercase tracking-[0.16em] text-muted">
                    Status
                  </label>
                  <select
                    value={editing.status || "draft"}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        status: e.target.value as "draft" | "scheduled" | "published",
                      })
                    }
                    className="w-full border border-charcoal/15 px-3 py-2"
                  >
                    <option value="draft">Draft</option>
                    <option value="scheduled">Scheduled</option>
                    <option value="published">Published</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[10px] uppercase tracking-[0.16em] text-muted">
                    Cover Image URL
                  </label>
                  <input
                    value={editing.featured_image || ""}
                    onChange={(e) => setEditing({ ...editing, featured_image: e.target.value })}
                    className="w-full border border-charcoal/15 px-3 py-2"
                  />
                </div>
              </div>

              {editing.status === "scheduled" && (
                <div>
                  <label className="mb-1 block text-[10px] uppercase tracking-[0.16em] text-muted">
                    Schedule Publish Date/Time (ISO / UTC)
                  </label>
                  <input
                    type="datetime-local"
                    value={(editing.scheduled_for || "").slice(0, 16)}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        scheduled_for: e.target.value ? new Date(e.target.value).toISOString() : null,
                      })
                    }
                    className="w-full border border-charcoal/15 px-3 py-2"
                  />
                </div>
              )}

              <div>
                <label className="mb-1 block text-[10px] uppercase tracking-[0.16em] text-muted">
                  Excerpt
                </label>
                <textarea
                  rows={2}
                  value={editing.excerpt || ""}
                  onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })}
                  className="w-full border border-charcoal/15 p-3"
                />
              </div>

              <div>
                <label className="mb-1 block text-[10px] uppercase tracking-[0.16em] text-muted">
                  Article Content (supports ## Section Headings)
                </label>
                <textarea
                  rows={9}
                  value={editing.content || ""}
                  onChange={(e) => setEditing({ ...editing, content: e.target.value })}
                  className="w-full border border-charcoal/15 p-3 leading-relaxed"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  placeholder="SEO Title"
                  value={editing.seo_title || ""}
                  onChange={(e) => setEditing({ ...editing, seo_title: e.target.value })}
                  className="border border-charcoal/15 px-3 py-2"
                />
                <input
                  placeholder="SEO Meta Description"
                  value={editing.seo_description || ""}
                  onChange={(e) => setEditing({ ...editing, seo_description: e.target.value })}
                  className="border border-charcoal/15 px-3 py-2"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full bg-charcoal py-3 text-[11px] uppercase tracking-[0.2em] text-ivory hover:bg-bronze"
              >
                {saving ? "Saving..." : "Save Article"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// MEDIA LIBRARY
// ============================================================================
export function AdminMediaTab() {
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [folder, setFolder] = useState("all");
  const [uploadFolder, setUploadFolder] = useState("projects");
  const [altInput, setAltInput] = useState("");
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState("");

  async function load(f = folder) {
    const res = await fetch(`/api/admin/media?folder=${encodeURIComponent(f)}`);
    if (res.ok) setAssets((await res.json()).assets || []);
  }

  useEffect(() => {
    void load(folder);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [folder]);

  async function handleUpload(file: File, replaceId?: string) {
    setUploading(true);
    setNotice("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", uploadFolder);
      fd.append("alt_text", altInput || file.name);
      if (replaceId) fd.append("replace_id", replaceId);
      const res = await fetch("/api/admin/media", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setNotice(data.error || "Upload failed.");
      } else {
        setNotice(replaceId ? "Asset replaced successfully." : "Media asset uploaded.");
        setAltInput("");
        await load(folder);
      }
    } finally {
      setUploading(false);
    }
  }

  async function updateAlt(id: string, alt_text: string) {
    await fetch("/api/admin/media", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, alt_text }),
    });
    setNotice("Alt text updated.");
    await load(folder);
  }

  async function removeAsset(id: string) {
    if (!confirm("Remove this file from Media Library?")) return;
    await fetch(`/api/admin/media?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    await load(folder);
  }

  const folders = [
    "all",
    "living-rooms",
    "bedrooms",
    "kitchens",
    "wardrobes",
    "dining",
    "bathrooms",
    "apartments",
    "details",
    "brand",
    "general",
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-charcoal/12 pb-6 md:flex-row md:items-end">
        <div>
          <p className="eyebrow">Asset Repository</p>
          <h1 className="font-editorial mt-1 text-3xl font-light md:text-4xl">
            Media Library ({assets.length})
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <select
            value={uploadFolder}
            onChange={(e) => setUploadFolder(e.target.value)}
            className="border border-charcoal/15 bg-white px-3 py-2"
          >
            {folders
              .filter((f) => f !== "all")
              .map((f) => (
                <option key={f} value={f}>
                  Folder: {f}
                </option>
              ))}
          </select>
          <input
            value={altInput}
            onChange={(e) => setAltInput(e.target.value)}
            placeholder="Descriptive SEO alt text"
            className="border border-charcoal/15 bg-white px-3 py-2"
          />
          <label className="inline-flex cursor-pointer items-center gap-2 bg-charcoal px-4 py-2 text-[11px] uppercase tracking-[0.18em] text-ivory hover:bg-bronze">
            <Upload className="h-3.5 w-3.5" />
            {uploading ? "Uploading..." : "Upload Image/Video"}
            <input
              type="file"
              accept="image/*,video/mp4,video/webm,application/pdf"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void handleUpload(f);
              }}
            />
          </label>
        </div>
      </div>

      {notice && <p className="bg-emerald-50 px-4 py-2 text-xs text-emerald-950">{notice}</p>}

      <div className="flex flex-wrap gap-2">
        {folders.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFolder(f)}
            className={`px-3.5 py-1.5 text-[10px] uppercase tracking-[0.18em] ${
              folder === f
                ? "bg-charcoal text-ivory"
                : "border border-charcoal/15 bg-white text-charcoal hover:border-bronze"
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {assets.map((asset) => (
          <div key={asset.id} className="border border-charcoal/12 bg-white p-3 text-xs">
            <div className="relative aspect-[4/3] overflow-hidden bg-stone-warm">
              {asset.mime_type.startsWith("video/") ? (
                <video src={asset.url} controls className="h-full w-full object-cover" />
              ) : (
                <Image
                  src={asset.url}
                  alt={asset.alt_text || asset.file_name}
                  fill
                  sizes="25vw"
                  className="object-cover"
                />
              )}
            </div>
            <p className="mt-2 truncate font-medium text-charcoal">{asset.file_name}</p>
            <p className="text-[10px] uppercase tracking-[0.16em] text-bronze">{asset.folder}</p>

            <input
              defaultValue={asset.alt_text}
              onBlur={(e) => {
                if (e.target.value !== asset.alt_text) void updateAlt(asset.id, e.target.value);
              }}
              placeholder="Alt text..."
              className="mt-2 w-full border border-charcoal/15 px-2 py-1 text-[11px]"
            />

            <div className="mt-2.5 flex items-center justify-between gap-2 text-[10px]">
              <button
                type="button"
                onClick={() => {
                  void navigator.clipboard.writeText(asset.url);
                  setNotice(`Copied URL: ${asset.url}`);
                }}
                className="inline-flex items-center gap-1 text-muted hover:text-charcoal"
              >
                <Copy className="h-3 w-3" /> Copy URL
              </button>
              <label className="cursor-pointer text-bronze hover:underline">
                Replace
                <input
                  type="file"
                  accept="image/*,video/mp4,video/webm"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void handleUpload(f, asset.id);
                  }}
                />
              </label>
              <button
                type="button"
                onClick={() => removeAsset(asset.id)}
                className="text-muted hover:text-red-800"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// SEO MANAGEMENT
// ============================================================================
export function AdminSeoTab() {
  const [pages, setPages] = useState<SeoPage[]>([]);
  const [selected, setSelected] = useState<SeoPage | null>(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");

  async function load() {
    const res = await fetch("/api/admin/seo");
    if (res.ok) {
      const data = await res.json();
      setPages(data.pages || []);
      if (!selected && data.pages?.[0]) setSelected(data.pages[0]);
    }
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function saveSeo(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    setNotice("");
    try {
      const res = await fetch("/api/admin/seo", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(selected),
      });
      if (res.ok) {
        setNotice(`SEO metadata updated for ${selected.path}.`);
        await load();
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-charcoal/12 pb-6">
        <p className="eyebrow">Search Optimization</p>
        <h1 className="font-editorial mt-1 text-3xl font-light md:text-4xl">SEO Management</h1>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-2 lg:col-span-4">
          {pages.map((p) => (
            <button
              key={p.path}
              type="button"
              onClick={() => {
                setSelected({ ...p });
                setNotice("");
              }}
              className={`block w-full border p-4 text-left text-xs ${
                selected?.path === p.path
                  ? "border-charcoal bg-charcoal text-ivory"
                  : "border-charcoal/12 bg-white hover:border-bronze"
              }`}
            >
              <p className="font-medium">{p.page_name}</p>
              <p className="opacity-70">{p.path}</p>
            </button>
          ))}
        </div>

        <div className="border border-charcoal/12 bg-white p-6 lg:col-span-8">
          {selected && (
            <form onSubmit={saveSeo} className="space-y-4 text-xs">
              {notice && <p className="bg-emerald-50 px-3 py-2 text-emerald-950">{notice}</p>}
              <h2 className="font-editorial text-2xl font-light">
                {selected.page_name} ({selected.path})
              </h2>

              <div>
                <label className="mb-1 block text-[10px] uppercase tracking-[0.16em] text-muted">
                  SEO Title
                </label>
                <input
                  value={selected.seo_title}
                  onChange={(e) => setSelected({ ...selected, seo_title: e.target.value })}
                  className="w-full border border-charcoal/15 px-3 py-2"
                />
              </div>
              <div>
                <label className="mb-1 block text-[10px] uppercase tracking-[0.16em] text-muted">
                  Meta Description
                </label>
                <textarea
                  rows={3}
                  value={selected.meta_description}
                  onChange={(e) => setSelected({ ...selected, meta_description: e.target.value })}
                  className="w-full border border-charcoal/15 p-3"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[10px] uppercase tracking-[0.16em] text-muted">
                    Canonical URL
                  </label>
                  <input
                    value={selected.canonical_url}
                    onChange={(e) => setSelected({ ...selected, canonical_url: e.target.value })}
                    className="w-full border border-charcoal/15 px-3 py-2"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[10px] uppercase tracking-[0.16em] text-muted">
                    Open Graph Image
                  </label>
                  <input
                    value={selected.og_image}
                    onChange={(e) => setSelected({ ...selected, og_image: e.target.value })}
                    className="w-full border border-charcoal/15 px-3 py-2"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-[10px] uppercase tracking-[0.16em] text-muted">
                  OG Image Alt Text
                </label>
                <input
                  value={selected.image_alt}
                  onChange={(e) => setSelected({ ...selected, image_alt: e.target.value })}
                  className="w-full border border-charcoal/15 px-3 py-2"
                />
              </div>

              <div className="flex flex-wrap gap-6 pt-2">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={selected.robots_index}
                    onChange={(e) => setSelected({ ...selected, robots_index: e.target.checked })}
                    className="accent-bronze"
                  />
                  Allow Search Indexing (index, follow)
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={selected.structured_data_enabled}
                    onChange={(e) =>
                      setSelected({ ...selected, structured_data_enabled: e.target.checked })
                    }
                    className="accent-bronze"
                  />
                  Enable Structured Data (JSON-LD)
                </label>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full bg-charcoal py-3 text-[11px] uppercase tracking-[0.2em] text-ivory hover:bg-bronze"
              >
                {saving ? "Saving..." : "Save SEO Configuration"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
