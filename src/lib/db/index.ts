import crypto from "crypto";
import { getSqliteDb } from "./sqlite";
import {
  getSupabaseDbClient,
  getSupabasePublicClient,
  isSupabaseConfigured,
} from "../supabase/server";
import { DEFAULT_SITE_CONTENT, DEFAULT_SITE_SETTINGS } from "../seed-data";
import { hashPassword } from "../security";
import type {
  AdminNotification,
  AuditLog,
  BlogPost,
  ChatbotAnalytics,
  ChatLead,
  ChatLeadStatus,
  ChatMessage,
  ChatSession,
  ClientApproval,
  ClientDocument,
  ClientMaterial,
  ClientMessage,
  ClientMilestone,
  ClientProject,
  ClientProjectBundle,
  ClientUpdate,
  Enquiry,
  EnquiryStatus,
  MediaAsset,
  ProjectItem,
  SeoPage,
  ServiceItem,
  SiteContentBundle,
  SiteSettings,
  UserProfile,
  UserRole,
} from "../types";

function safeParseJson<T>(val: unknown, fallback: T): T {
  if (val === null || val === undefined) return fallback;
  if (typeof val === "object") return val as T;
  if (typeof val === "string") {
    try {
      return JSON.parse(val) as T;
    } catch {
      return fallback;
    }
  }
  return fallback;
}

function toBool(v: unknown): boolean {
  return v === true || v === 1 || v === "1" || v === "true";
}

function toPlain<T>(val: T): T {
  if (val === null || val === undefined) return val;
  if (Array.isArray(val)) return val.map((item) => toPlain(item)) as unknown as T;
  if (typeof val === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
      out[k] = toPlain(v);
    }
    return out as T;
  }
  return val;
}

// ============================================================================
// SITE SETTINGS & CMS CONTENT
// ============================================================================
export async function getSiteSettings(): Promise<SiteSettings> {
  if (isSupabaseConfigured()) {
    const sb = getSupabasePublicClient() || (await getSupabaseDbClient())!;
    const { data } = await sb.from("site_settings").select("*").eq("id", "default").maybeSingle();
    if (data) return data as SiteSettings;
    return DEFAULT_SITE_SETTINGS;
  }
  const db = getSqliteDb();
  const row = db.prepare("SELECT * FROM site_settings WHERE id = 'default'").get() as
    | SiteSettings
    | undefined;
  return row ? toPlain(row) : DEFAULT_SITE_SETTINGS;
}

export async function updateSiteSettings(patch: Partial<SiteSettings>): Promise<SiteSettings> {
  const current = await getSiteSettings();
  const next: SiteSettings = {
    ...current,
    ...patch,
    id: "default",
    updated_at: new Date().toISOString(),
  };

  if (isSupabaseConfigured()) {
    const sb = (await getSupabaseDbClient())!;
    await sb.from("site_settings").upsert(next);
    return next;
  }

  const db = getSqliteDb();
  db.prepare(`
    UPDATE site_settings SET
      brand_name=?, tagline=?, logo_url=?, favicon_url=?, phone=?, email=?, whatsapp_number=?,
      address=?, city=?, state=?, postal_code=?, country=?, google_maps_embed_url=?, google_maps_link=?,
      instagram_url=?, facebook_url=?, linkedin_url=?, pinterest_url=?, ga_measurement_id=?, gsc_verification=?, updated_at=?
    WHERE id='default'
  `).run(
    next.brand_name,
    next.tagline,
    next.logo_url,
    next.favicon_url,
    next.phone,
    next.email,
    next.whatsapp_number,
    next.address,
    next.city,
    next.state,
    next.postal_code,
    next.country,
    next.google_maps_embed_url,
    next.google_maps_link,
    next.instagram_url,
    next.facebook_url,
    next.linkedin_url,
    next.pinterest_url,
    next.ga_measurement_id,
    next.gsc_verification,
    next.updated_at
  );
  return next;
}

export async function getSiteContent(): Promise<SiteContentBundle> {
  const merged: Record<string, unknown> = { ...DEFAULT_SITE_CONTENT };
  if (isSupabaseConfigured()) {
    const sb = getSupabasePublicClient() || (await getSupabaseDbClient())!;
    const { data } = await sb.from("site_content").select("section_key, content_json");
    if (data) {
      for (const row of data) {
        merged[row.section_key] = safeParseJson(row.content_json, merged[row.section_key]);
      }
    }
    return merged as unknown as SiteContentBundle;
  }

  const db = getSqliteDb();
  const rows = db.prepare("SELECT section_key, content_json FROM site_content").all() as {
    section_key: string;
    content_json: string;
  }[];
  for (const r of rows) {
    merged[r.section_key] = safeParseJson(r.content_json, merged[r.section_key]);
  }
  return merged as unknown as SiteContentBundle;
}

export async function updateSiteContentSection(
  sectionKey: keyof SiteContentBundle,
  value: unknown,
  updatedBy: string
): Promise<void> {
  const now = new Date().toISOString();
  if (isSupabaseConfigured()) {
    const sb = (await getSupabaseDbClient())!;
    await sb.from("site_content").upsert({
      section_key: sectionKey,
      content_json: value,
      updated_by: updatedBy,
      updated_at: now,
    });
    return;
  }

  const db = getSqliteDb();
  db.prepare(`
    INSERT INTO site_content (section_key, content_json, updated_by, updated_at)
    VALUES (?, ?, ?, ?)
    ON CONFLICT(section_key) DO UPDATE SET content_json=excluded.content_json, updated_by=excluded.updated_by, updated_at=excluded.updated_at
  `).run(sectionKey, JSON.stringify(value), updatedBy, now);
}

// ============================================================================
// SERVICES
// ============================================================================
function mapService(r: Record<string, unknown>): ServiceItem {
  return {
    id: String(r.id),
    slug: String(r.slug),
    name: String(r.name),
    short_title: String(r.short_title),
    category: (r.category as ServiceItem["category"]) || "Residential",
    tagline: String(r.tagline || ""),
    summary: String(r.summary || ""),
    description: String(r.description || ""),
    deliverables: safeParseJson<string[]>(r.deliverables, []),
    process_notes: String(r.process_notes || ""),
    hero_image: String(r.hero_image || "/images/hero-living.jpg"),
    gallery_images: safeParseJson<string[]>(r.gallery_images, []),
    is_available: toBool(r.is_available),
    is_featured: toBool(r.is_featured),
    sort_order: Number(r.sort_order || 0),
    seo_title: String(r.seo_title || ""),
    seo_description: String(r.seo_description || ""),
    canonical_url: String(r.canonical_url || ""),
    og_image: String(r.og_image || ""),
    image_alt: String(r.image_alt || ""),
    robots_index: toBool(r.robots_index ?? true),
    created_at: String(r.created_at || ""),
    updated_at: String(r.updated_at || ""),
  };
}

export async function listServices(onlyAvailable = false): Promise<ServiceItem[]> {
  if (isSupabaseConfigured()) {
    const sb = getSupabasePublicClient() || (await getSupabaseDbClient())!;
    let q = sb.from("services").select("*").order("sort_order", { ascending: true });
    if (onlyAvailable) q = q.eq("is_available", true);
    const { data } = await q;
    return (data || []).map((r) => mapService(r as Record<string, unknown>));
  }
  const db = getSqliteDb();
  const rows = onlyAvailable
    ? db.prepare("SELECT * FROM services WHERE is_available = 1 ORDER BY sort_order ASC").all()
    : db.prepare("SELECT * FROM services ORDER BY sort_order ASC").all();
  return rows.map((r) => mapService(r as Record<string, unknown>));
}

export async function getServiceBySlug(slug: string): Promise<ServiceItem | null> {
  if (isSupabaseConfigured()) {
    const sb = getSupabasePublicClient() || (await getSupabaseDbClient())!;
    const { data } = await sb.from("services").select("*").eq("slug", slug).maybeSingle();
    return data ? mapService(data as Record<string, unknown>) : null;
  }
  const db = getSqliteDb();
  const row = db.prepare("SELECT * FROM services WHERE slug = ?").get(slug) as
    | Record<string, unknown>
    | undefined;
  return row ? mapService(row) : null;
}

export async function upsertService(
  input: Partial<ServiceItem> & { name: string; slug: string }
): Promise<ServiceItem> {
  const now = new Date().toISOString();
  const id = input.id || crypto.randomUUID();
  const item: ServiceItem = {
    id,
    slug: input.slug,
    name: input.name,
    short_title: input.short_title || input.name,
    category: input.category || "Residential",
    tagline: input.tagline || "",
    summary: input.summary || "",
    description: input.description || "",
    deliverables: input.deliverables || [],
    process_notes: input.process_notes || "",
    hero_image: input.hero_image || "/images/hero-living.jpg",
    gallery_images: input.gallery_images || [],
    is_available: input.is_available ?? true,
    is_featured: input.is_featured ?? false,
    sort_order: input.sort_order ?? 10,
    seo_title: input.seo_title || `${input.name} | LuxevaCare`,
    seo_description: input.seo_description || input.summary || "",
    canonical_url: input.canonical_url || `https://luxevacare.com/services/${input.slug}`,
    og_image: input.og_image || input.hero_image || "/images/hero-living.jpg",
    image_alt: input.image_alt || input.name,
    robots_index: input.robots_index ?? true,
    created_at: input.created_at || now,
    updated_at: now,
  };

  if (isSupabaseConfigured()) {
    const sb = (await getSupabaseDbClient())!;
    await sb.from("services").upsert(item);
    return item;
  }

  const db = getSqliteDb();
  db.prepare(`
    INSERT INTO services (
      id, slug, name, short_title, category, tagline, summary, description,
      deliverables, process_notes, hero_image, gallery_images, is_available, is_featured,
      sort_order, seo_title, seo_description, canonical_url, og_image, image_alt, robots_index, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      slug=excluded.slug, name=excluded.name, short_title=excluded.short_title, category=excluded.category,
      tagline=excluded.tagline, summary=excluded.summary, description=excluded.description,
      deliverables=excluded.deliverables, process_notes=excluded.process_notes, hero_image=excluded.hero_image,
      gallery_images=excluded.gallery_images, is_available=excluded.is_available, is_featured=excluded.is_featured,
      sort_order=excluded.sort_order, seo_title=excluded.seo_title, seo_description=excluded.seo_description,
      canonical_url=excluded.canonical_url, og_image=excluded.og_image, image_alt=excluded.image_alt,
      robots_index=excluded.robots_index, updated_at=excluded.updated_at
  `).run(
    item.id,
    item.slug,
    item.name,
    item.short_title,
    item.category,
    item.tagline,
    item.summary,
    item.description,
    JSON.stringify(item.deliverables),
    item.process_notes,
    item.hero_image,
    JSON.stringify(item.gallery_images),
    item.is_available ? 1 : 0,
    item.is_featured ? 1 : 0,
    item.sort_order,
    item.seo_title,
    item.seo_description,
    item.canonical_url,
    item.og_image,
    item.image_alt,
    item.robots_index ? 1 : 0,
    item.created_at,
    item.updated_at
  );
  return item;
}

export async function deleteService(id: string): Promise<void> {
  if (isSupabaseConfigured()) {
    await (await getSupabaseDbClient())!.from("services").delete().eq("id", id);
    return;
  }
  getSqliteDb().prepare("DELETE FROM services WHERE id = ?").run(id);
}

// ============================================================================
// PROJECTS / PORTFOLIO
// ============================================================================
function mapProject(r: Record<string, unknown>): ProjectItem {
  return {
    id: String(r.id),
    slug: String(r.slug),
    title: String(r.title),
    subtitle: String(r.subtitle || ""),
    category: (r.category as ProjectItem["category"]) || "Residential",
    project_type: String(r.project_type || "Complete Home"),
    location: String(r.location || "Bengaluru"),
    area_sqft: String(r.area_sqft || ""),
    year: String(r.year || ""),
    summary: String(r.summary || ""),
    description: String(r.description || ""),
    design_concept: String(r.design_concept || ""),
    materials_finishes: safeParseJson<string[]>(r.materials_finishes, []),
    cover_image: String(r.cover_image || "/images/hero-living.jpg"),
    cover_image_alt: String(r.cover_image_alt || r.title || ""),
    gallery_images: safeParseJson(r.gallery_images, []),
    before_image: String(r.before_image || ""),
    after_image: String(r.after_image || ""),
    is_featured: toBool(r.is_featured),
    status: (r.status as ProjectItem["status"]) || "published",
    sort_order: Number(r.sort_order || 0),
    seo_title: String(r.seo_title || ""),
    seo_description: String(r.seo_description || ""),
    canonical_url: String(r.canonical_url || ""),
    og_image: String(r.og_image || ""),
    robots_index: toBool(r.robots_index ?? true),
    created_at: String(r.created_at || ""),
    updated_at: String(r.updated_at || ""),
  };
}

export async function listProjects(opts?: {
  onlyPublished?: boolean;
  featuredOnly?: boolean;
  category?: string;
}): Promise<ProjectItem[]> {
  if (isSupabaseConfigured()) {
    const sb = opts?.onlyPublished
      ? getSupabasePublicClient() || (await getSupabaseDbClient())!
      : (await getSupabaseDbClient())!;
    let q = sb.from("projects").select("*").order("sort_order", { ascending: true }).order("created_at", { ascending: false });
    if (opts?.onlyPublished) q = q.eq("status", "published");
    if (opts?.featuredOnly) q = q.eq("is_featured", true);
    if (opts?.category && opts.category !== "All") q = q.eq("category", opts.category);
    const { data } = await q;
    return (data || []).map((r) => mapProject(r as Record<string, unknown>));
  }

  const db = getSqliteDb();
  const clauses: string[] = [];
  const params: (string | number)[] = [];
  if (opts?.onlyPublished) {
    clauses.push("status = 'published'");
  }
  if (opts?.featuredOnly) {
    clauses.push("is_featured = 1");
  }
  if (opts?.category && opts.category !== "All") {
    clauses.push("category = ?");
    params.push(opts.category);
  }
  const where = clauses.length ? `WHERE ${clauses.join(" AND ")}` : "";
  const rows = db
    .prepare(`SELECT * FROM projects ${where} ORDER BY sort_order ASC, created_at DESC`)
    .all(...params);
  return rows.map((r) => mapProject(r as Record<string, unknown>));
}

export async function getProjectBySlug(
  slug: string,
  includeDraft = false
): Promise<ProjectItem | null> {
  if (isSupabaseConfigured()) {
    const sb = !includeDraft
      ? getSupabasePublicClient() || (await getSupabaseDbClient())!
      : (await getSupabaseDbClient())!;
    let q = sb.from("projects").select("*").eq("slug", slug);
    if (!includeDraft) q = q.eq("status", "published");
    const { data } = await q.maybeSingle();
    return data ? mapProject(data as Record<string, unknown>) : null;
  }
  const db = getSqliteDb();
  const sql = includeDraft
    ? "SELECT * FROM projects WHERE slug = ?"
    : "SELECT * FROM projects WHERE slug = ? AND status = 'published'";
  const row = db.prepare(sql).get(slug) as Record<string, unknown> | undefined;
  return row ? mapProject(row) : null;
}

export async function upsertProject(
  input: Partial<ProjectItem> & { title: string; slug: string }
): Promise<ProjectItem> {
  const now = new Date().toISOString();
  const id = input.id || crypto.randomUUID();
  const item: ProjectItem = {
    id,
    slug: input.slug,
    title: input.title,
    subtitle: input.subtitle || "",
    category: input.category || "Residential",
    project_type: input.project_type || "Complete Home Interiors",
    location: input.location || "Bengaluru",
    area_sqft: input.area_sqft || "",
    year: input.year || String(new Date().getFullYear()),
    summary: input.summary || "",
    description: input.description || "",
    design_concept: input.design_concept || "",
    materials_finishes: input.materials_finishes || [],
    cover_image: input.cover_image || "/images/hero-living.jpg",
    cover_image_alt: input.cover_image_alt || input.title,
    gallery_images: input.gallery_images || [],
    before_image: input.before_image || "",
    after_image: input.after_image || "",
    is_featured: input.is_featured ?? false,
    status: input.status || "published",
    sort_order: input.sort_order ?? 10,
    seo_title: input.seo_title || `${input.title} | LuxevaCare Portfolio`,
    seo_description: input.seo_description || input.summary || "",
    canonical_url: input.canonical_url || `https://luxevacare.com/projects/${input.slug}`,
    og_image: input.og_image || input.cover_image || "/images/hero-living.jpg",
    robots_index: input.robots_index ?? true,
    created_at: input.created_at || now,
    updated_at: now,
  };

  if (isSupabaseConfigured()) {
    await (await getSupabaseDbClient())!.from("projects").upsert(item);
    return item;
  }

  const db = getSqliteDb();
  db.prepare(`
    INSERT INTO projects (
      id, slug, title, subtitle, category, project_type, location, area_sqft, year,
      summary, description, design_concept, materials_finishes, cover_image, cover_image_alt,
      gallery_images, before_image, after_image, is_featured, status, sort_order,
      seo_title, seo_description, canonical_url, og_image, robots_index, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      slug=excluded.slug, title=excluded.title, subtitle=excluded.subtitle, category=excluded.category,
      project_type=excluded.project_type, location=excluded.location, area_sqft=excluded.area_sqft,
      year=excluded.year, summary=excluded.summary, description=excluded.description,
      design_concept=excluded.design_concept, materials_finishes=excluded.materials_finishes,
      cover_image=excluded.cover_image, cover_image_alt=excluded.cover_image_alt,
      gallery_images=excluded.gallery_images, before_image=excluded.before_image, after_image=excluded.after_image,
      is_featured=excluded.is_featured, status=excluded.status, sort_order=excluded.sort_order,
      seo_title=excluded.seo_title, seo_description=excluded.seo_description, canonical_url=excluded.canonical_url,
      og_image=excluded.og_image, robots_index=excluded.robots_index, updated_at=excluded.updated_at
  `).run(
    item.id,
    item.slug,
    item.title,
    item.subtitle,
    item.category,
    item.project_type,
    item.location,
    item.area_sqft,
    item.year,
    item.summary,
    item.description,
    item.design_concept,
    JSON.stringify(item.materials_finishes),
    item.cover_image,
    item.cover_image_alt,
    JSON.stringify(item.gallery_images),
    item.before_image,
    item.after_image,
    item.is_featured ? 1 : 0,
    item.status,
    item.sort_order,
    item.seo_title,
    item.seo_description,
    item.canonical_url,
    item.og_image,
    item.robots_index ? 1 : 0,
    item.created_at,
    item.updated_at
  );
  return item;
}

export async function deleteProject(id: string): Promise<void> {
  if (isSupabaseConfigured()) {
    await (await getSupabaseDbClient())!.from("projects").delete().eq("id", id);
    return;
  }
  getSqliteDb().prepare("DELETE FROM projects WHERE id = ?").run(id);
}

// ============================================================================
// BLOG / DESIGN JOURNAL
// ============================================================================
function mapBlogPost(r: Record<string, unknown>): BlogPost {
  return {
    id: String(r.id),
    slug: String(r.slug),
    title: String(r.title),
    excerpt: String(r.excerpt || ""),
    content: String(r.content || ""),
    category: String(r.category || "Architecture & Design"),
    author_name: String(r.author_name || "LuxevaCare Editorial Studio"),
    author_role: String(r.author_role || "Design Desk"),
    featured_image: String(r.featured_image || "/images/studio-atelier.jpg"),
    featured_image_alt: String(r.featured_image_alt || r.title || ""),
    reading_time_minutes: Number(r.reading_time_minutes || 5),
    status: (r.status as BlogPost["status"]) || "draft",
    published_at: r.published_at ? String(r.published_at) : null,
    scheduled_for: r.scheduled_for ? String(r.scheduled_for) : null,
    seo_title: String(r.seo_title || ""),
    seo_description: String(r.seo_description || ""),
    canonical_url: String(r.canonical_url || ""),
    og_image: String(r.og_image || ""),
    robots_index: toBool(r.robots_index ?? true),
    created_at: String(r.created_at || ""),
    updated_at: String(r.updated_at || ""),
  };
}

export async function listBlogPosts(onlyPublished = false): Promise<BlogPost[]> {
  const now = new Date().toISOString();
  if (isSupabaseConfigured()) {
    if (!onlyPublished) {
      const sbAdmin = (await getSupabaseDbClient())!;
      await sbAdmin
        .from("blog_posts")
        .update({ status: "published", published_at: now })
        .eq("status", "scheduled")
        .lte("scheduled_for", now);
    }
    const sb = onlyPublished
      ? getSupabasePublicClient() || (await getSupabaseDbClient())!
      : (await getSupabaseDbClient())!;
    let q = sb.from("blog_posts").select("*").order("created_at", { ascending: false });
    if (onlyPublished) q = q.eq("status", "published");
    const { data } = await q;
    return (data || []).map((r) => mapBlogPost(r as Record<string, unknown>));
  }

  const db = getSqliteDb();
  db.prepare(
    "UPDATE blog_posts SET status = 'published', published_at = COALESCE(published_at, ?) WHERE status = 'scheduled' AND scheduled_for IS NOT NULL AND scheduled_for <= ?"
  ).run(now, now);

  const rows = onlyPublished
    ? db
        .prepare("SELECT * FROM blog_posts WHERE status = 'published' ORDER BY COALESCE(published_at, created_at) DESC")
        .all()
    : db.prepare("SELECT * FROM blog_posts ORDER BY created_at DESC").all();
  return rows.map((r) => mapBlogPost(r as Record<string, unknown>));
}

export async function getBlogPostBySlug(
  slug: string,
  includeDraft = false
): Promise<BlogPost | null> {
  if (includeDraft) await listBlogPosts(false);
  if (isSupabaseConfigured()) {
    const sb = !includeDraft
      ? getSupabasePublicClient() || (await getSupabaseDbClient())!
      : (await getSupabaseDbClient())!;
    let q = sb.from("blog_posts").select("*").eq("slug", slug);
    if (!includeDraft) q = q.eq("status", "published");
    const { data } = await q.maybeSingle();
    return data ? mapBlogPost(data as Record<string, unknown>) : null;
  }
  const db = getSqliteDb();
  const sql = includeDraft
    ? "SELECT * FROM blog_posts WHERE slug = ?"
    : "SELECT * FROM blog_posts WHERE slug = ? AND status = 'published'";
  const row = db.prepare(sql).get(slug) as Record<string, unknown> | undefined;
  return row ? mapBlogPost(row) : null;
}

export async function upsertBlogPost(
  input: Partial<BlogPost> & { title: string; slug: string }
): Promise<BlogPost> {
  const now = new Date().toISOString();
  const id = input.id || crypto.randomUUID();
  const wordCount = (input.content || "").trim().split(/\s+/).filter(Boolean).length;
  const readingTime = input.reading_time_minutes || Math.max(2, Math.ceil(wordCount / 180));
  const status = input.status || "draft";
  const publishedAt =
    status === "published" ? input.published_at || now : input.published_at || null;

  const item: BlogPost = {
    id,
    slug: input.slug,
    title: input.title,
    excerpt: input.excerpt || "",
    content: input.content || "",
    category: input.category || "Architecture & Design",
    author_name: input.author_name || "LuxevaCare Editorial Studio",
    author_role: input.author_role || "Design Desk",
    featured_image: input.featured_image || "/images/studio-atelier.jpg",
    featured_image_alt: input.featured_image_alt || input.title,
    reading_time_minutes: readingTime,
    status,
    published_at: publishedAt,
    scheduled_for: status === "scheduled" ? input.scheduled_for || null : null,
    seo_title: input.seo_title || `${input.title} | LuxevaCare Journal`,
    seo_description: input.seo_description || input.excerpt || "",
    canonical_url: input.canonical_url || `https://luxevacare.com/journal/${input.slug}`,
    og_image: input.og_image || input.featured_image || "/images/studio-atelier.jpg",
    robots_index: input.robots_index ?? true,
    created_at: input.created_at || now,
    updated_at: now,
  };

  if (isSupabaseConfigured()) {
    await (await getSupabaseDbClient())!.from("blog_posts").upsert(item);
    return item;
  }

  const db = getSqliteDb();
  db.prepare(`
    INSERT INTO blog_posts (
      id, slug, title, excerpt, content, category, author_name, author_role,
      featured_image, featured_image_alt, reading_time_minutes, status, published_at,
      scheduled_for, seo_title, seo_description, canonical_url, og_image, robots_index, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      slug=excluded.slug, title=excluded.title, excerpt=excluded.excerpt, content=excluded.content,
      category=excluded.category, author_name=excluded.author_name, author_role=excluded.author_role,
      featured_image=excluded.featured_image, featured_image_alt=excluded.featured_image_alt,
      reading_time_minutes=excluded.reading_time_minutes, status=excluded.status,
      published_at=excluded.published_at, scheduled_for=excluded.scheduled_for,
      seo_title=excluded.seo_title, seo_description=excluded.seo_description,
      canonical_url=excluded.canonical_url, og_image=excluded.og_image,
      robots_index=excluded.robots_index, updated_at=excluded.updated_at
  `).run(
    item.id,
    item.slug,
    item.title,
    item.excerpt,
    item.content,
    item.category,
    item.author_name,
    item.author_role,
    item.featured_image,
    item.featured_image_alt,
    item.reading_time_minutes,
    item.status,
    item.published_at,
    item.scheduled_for,
    item.seo_title,
    item.seo_description,
    item.canonical_url,
    item.og_image,
    item.robots_index ? 1 : 0,
    item.created_at,
    item.updated_at
  );
  return item;
}

export async function deleteBlogPost(id: string): Promise<void> {
  if (isSupabaseConfigured()) {
    await (await getSupabaseDbClient())!.from("blog_posts").delete().eq("id", id);
    return;
  }
  getSqliteDb().prepare("DELETE FROM blog_posts WHERE id = ?").run(id);
}

// ============================================================================
// ENQUIRIES
// ============================================================================
function mapEnquiry(r: Record<string, unknown>): Enquiry {
  return {
    id: String(r.id),
    name: String(r.name),
    email: String(r.email || ""),
    phone: String(r.phone || ""),
    project_type: String(r.project_type || ""),
    location: String(r.location || ""),
    estimated_budget: String(r.estimated_budget || ""),
    message: String(r.message || ""),
    source: String(r.source || "contact_form"),
    status: (r.status as EnquiryStatus) || "New",
    assigned_to: String(r.assigned_to || ""),
    internal_notes: String(r.internal_notes || ""),
    history: safeParseJson(r.history, []),
    chat_lead_id: r.chat_lead_id ? String(r.chat_lead_id) : null,
    created_at: String(r.created_at || ""),
    updated_at: String(r.updated_at || ""),
  };
}

export async function listEnquiries(filters?: {
  search?: string;
  status?: string;
  projectType?: string;
  fromDate?: string;
  toDate?: string;
}): Promise<Enquiry[]> {
  let items: Enquiry[];
  if (isSupabaseConfigured()) {
    const { data } = await (await getSupabaseDbClient())!
      .from("enquiries")
      .select("*")
      .order("created_at", { ascending: false });
    items = (data || []).map((r) => mapEnquiry(r as Record<string, unknown>));
  } else {
    const rows = getSqliteDb()
      .prepare("SELECT * FROM enquiries ORDER BY created_at DESC")
      .all();
    items = rows.map((r) => mapEnquiry(r as Record<string, unknown>));
  }

  return items.filter((e) => {
    if (filters?.status && filters.status !== "All" && e.status !== filters.status) return false;
    if (filters?.projectType && filters.projectType !== "All" && e.project_type !== filters.projectType)
      return false;
    if (filters?.fromDate && e.created_at < filters.fromDate) return false;
    if (filters?.toDate && e.created_at > `${filters.toDate}T23:59:59.999Z`) return false;
    if (filters?.search) {
      const q = filters.search.toLowerCase();
      const hay = `${e.name} ${e.email} ${e.phone} ${e.location} ${e.project_type} ${e.message}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export async function createEnquiry(input: {
  name: string;
  email: string;
  phone: string;
  project_type: string;
  location: string;
  estimated_budget: string;
  message: string;
  source?: string;
  chat_lead_id?: string | null;
}): Promise<Enquiry> {
  const now = new Date().toISOString();
  const item: Enquiry = {
    id: crypto.randomUUID(),
    name: input.name,
    email: input.email,
    phone: input.phone,
    project_type: input.project_type || "Complete Home Interiors",
    location: input.location || "Bengaluru",
    estimated_budget: input.estimated_budget || "",
    message: input.message || "",
    source: input.source || "contact_form",
    status: "New",
    assigned_to: "",
    internal_notes: "",
    history: [{ at: now, by: "System", action: "Enquiry created", note: `Source: ${input.source || "contact_form"}` }],
    chat_lead_id: input.chat_lead_id || null,
    created_at: now,
    updated_at: now,
  };

  if (isSupabaseConfigured()) {
    const { error } = await (await getSupabaseDbClient())!.from("enquiries").insert(item);
    if (error) {
      const pub = getSupabasePublicClient();
      if (pub) await pub.from("enquiries").insert(item);
    }
  } else {
    getSqliteDb()
      .prepare(`
        INSERT INTO enquiries (
          id, name, email, phone, project_type, location, estimated_budget, message,
          source, status, assigned_to, internal_notes, history, chat_lead_id, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
        item.id,
        item.name,
        item.email,
        item.phone,
        item.project_type,
        item.location,
        item.estimated_budget,
        item.message,
        item.source,
        item.status,
        item.assigned_to,
        item.internal_notes,
        JSON.stringify(item.history),
        item.chat_lead_id,
        item.created_at,
        item.updated_at
      );
  }

  await createAdminNotification({
    type: "enquiry",
    title: `New Enquiry: ${item.name}`,
    message: `${item.project_type} in ${item.location} (${item.phone})`,
    link: "/admin?tab=enquiries",
  });

  return item;
}

export async function updateEnquiry(
  id: string,
  patch: {
    status?: EnquiryStatus;
    assigned_to?: string;
    internal_notes?: string;
    actorName?: string;
  }
): Promise<Enquiry | null> {
  const all = await listEnquiries();
  const existing = all.find((e) => e.id === id);
  if (!existing) return null;

  const now = new Date().toISOString();
  const history = [...existing.history];
  if (patch.status && patch.status !== existing.status) {
    history.push({
      at: now,
      by: patch.actorName || "Admin",
      action: `Status updated: ${existing.status} → ${patch.status}`,
    });
  }
  if (patch.assigned_to !== undefined && patch.assigned_to !== existing.assigned_to) {
    history.push({
      at: now,
      by: patch.actorName || "Admin",
      action: `Assigned to: ${patch.assigned_to || "Unassigned"}`,
    });
  }
  if (patch.internal_notes !== undefined && patch.internal_notes !== existing.internal_notes) {
    history.push({
      at: now,
      by: patch.actorName || "Admin",
      action: "Internal notes updated",
      note: patch.internal_notes.slice(0, 140),
    });
  }

  const updated: Enquiry = {
    ...existing,
    status: patch.status ?? existing.status,
    assigned_to: patch.assigned_to ?? existing.assigned_to,
    internal_notes: patch.internal_notes ?? existing.internal_notes,
    history,
    updated_at: now,
  };

  if (isSupabaseConfigured()) {
    await (await getSupabaseDbClient())!
      .from("enquiries")
      .update({
        status: updated.status,
        assigned_to: updated.assigned_to,
        internal_notes: updated.internal_notes,
        history: updated.history,
        updated_at: updated.updated_at,
      })
      .eq("id", id);
  } else {
    getSqliteDb()
      .prepare(
        "UPDATE enquiries SET status=?, assigned_to=?, internal_notes=?, history=?, updated_at=? WHERE id=?"
      )
      .run(
        updated.status,
        updated.assigned_to,
        updated.internal_notes,
        JSON.stringify(updated.history),
        updated.updated_at,
        id
      );
  }

  return updated;
}

// ============================================================================
// MEDIA LIBRARY
// ============================================================================
export async function listMediaAssets(folder?: string): Promise<MediaAsset[]> {
  if (isSupabaseConfigured()) {
    let q = (await getSupabaseDbClient())!
      .from("media_assets")
      .select("*")
      .order("created_at", { ascending: false });
    if (folder && folder !== "all") q = q.eq("folder", folder);
    const { data } = await q;
    return (data || []) as MediaAsset[];
  }
  const db = getSqliteDb();
  const rows =
    folder && folder !== "all"
      ? db.prepare("SELECT * FROM media_assets WHERE folder = ? ORDER BY created_at DESC").all(folder)
      : db.prepare("SELECT * FROM media_assets ORDER BY created_at DESC").all();
  return toPlain(rows) as unknown as MediaAsset[];
}

export async function createMediaAsset(input: Omit<MediaAsset, "id" | "created_at">): Promise<MediaAsset> {
  const asset: MediaAsset = {
    ...input,
    id: crypto.randomUUID(),
    created_at: new Date().toISOString(),
  };
  if (isSupabaseConfigured()) {
    await (await getSupabaseDbClient())!.from("media_assets").insert(asset);
    return asset;
  }
  getSqliteDb()
    .prepare(`
      INSERT INTO media_assets (id, file_name, url, mime_type, file_size, folder, alt_text, caption, uploaded_by, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      asset.id,
      asset.file_name,
      asset.url,
      asset.mime_type,
      asset.file_size,
      asset.folder,
      asset.alt_text,
      asset.caption,
      asset.uploaded_by,
      asset.created_at
    );
  return asset;
}

export async function updateMediaAsset(
  id: string,
  patch: Partial<Pick<MediaAsset, "alt_text" | "caption" | "folder" | "url" | "file_name">>
): Promise<void> {
  if (isSupabaseConfigured()) {
    await (await getSupabaseDbClient())!.from("media_assets").update(patch).eq("id", id);
    return;
  }
  const db = getSqliteDb();
  const current = db.prepare("SELECT * FROM media_assets WHERE id = ?").get(id) as MediaAsset | undefined;
  if (!current) return;
  db.prepare(
    "UPDATE media_assets SET alt_text=?, caption=?, folder=?, url=?, file_name=? WHERE id=?"
  ).run(
    patch.alt_text ?? current.alt_text,
    patch.caption ?? current.caption,
    patch.folder ?? current.folder,
    patch.url ?? current.url,
    patch.file_name ?? current.file_name,
    id
  );
}

export async function deleteMediaAsset(id: string): Promise<void> {
  if (isSupabaseConfigured()) {
    await (await getSupabaseDbClient())!.from("media_assets").delete().eq("id", id);
    return;
  }
  getSqliteDb().prepare("DELETE FROM media_assets WHERE id = ?").run(id);
}

// ============================================================================
// SEO PAGES
// ============================================================================
function mapSeoPage(r: Record<string, unknown>): SeoPage {
  return {
    path: String(r.path),
    page_name: String(r.page_name),
    seo_title: String(r.seo_title),
    meta_description: String(r.meta_description),
    canonical_url: String(r.canonical_url || ""),
    og_image: String(r.og_image || "/images/hero-living.jpg"),
    image_alt: String(r.image_alt || ""),
    robots_index: toBool(r.robots_index ?? true),
    structured_data_enabled: toBool(r.structured_data_enabled ?? true),
    updated_at: String(r.updated_at || ""),
  };
}

export async function listSeoPages(): Promise<SeoPage[]> {
  if (isSupabaseConfigured()) {
    const { data } = await (await getSupabaseDbClient())!.from("seo_pages").select("*").order("path");
    return (data || []).map((r) => mapSeoPage(r as Record<string, unknown>));
  }
  const rows = getSqliteDb().prepare("SELECT * FROM seo_pages ORDER BY path ASC").all();
  return rows.map((r) => mapSeoPage(r as Record<string, unknown>));
}

export async function getSeoPage(pagePath: string): Promise<SeoPage | null> {
  if (isSupabaseConfigured()) {
    const sb = getSupabasePublicClient() || (await getSupabaseDbClient())!;
    const { data } = await sb
      .from("seo_pages")
      .select("*")
      .eq("path", pagePath)
      .maybeSingle();
    return data ? mapSeoPage(data as Record<string, unknown>) : null;
  }
  const row = getSqliteDb().prepare("SELECT * FROM seo_pages WHERE path = ?").get(pagePath) as
    | Record<string, unknown>
    | undefined;
  return row ? mapSeoPage(row) : null;
}

export async function upsertSeoPage(page: Omit<SeoPage, "updated_at">): Promise<SeoPage> {
  const now = new Date().toISOString();
  const next: SeoPage = { ...page, updated_at: now };
  if (isSupabaseConfigured()) {
    await (await getSupabaseDbClient())!.from("seo_pages").upsert(next);
    return next;
  }
  getSqliteDb()
    .prepare(`
      INSERT INTO seo_pages (path, page_name, seo_title, meta_description, canonical_url, og_image, image_alt, robots_index, structured_data_enabled, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(path) DO UPDATE SET
        page_name=excluded.page_name, seo_title=excluded.seo_title, meta_description=excluded.meta_description,
        canonical_url=excluded.canonical_url, og_image=excluded.og_image, image_alt=excluded.image_alt,
        robots_index=excluded.robots_index, structured_data_enabled=excluded.structured_data_enabled, updated_at=excluded.updated_at
    `)
    .run(
      next.path,
      next.page_name,
      next.seo_title,
      next.meta_description,
      next.canonical_url,
      next.og_image,
      next.image_alt,
      next.robots_index ? 1 : 0,
      next.structured_data_enabled ? 1 : 0,
      next.updated_at
    );
  return next;
}

// ============================================================================
// USERS & RBAC
// ============================================================================
function mapUser(r: Record<string, unknown>): UserProfile {
  return {
    id: String(r.id),
    email: String(r.email),
    full_name: String(r.full_name),
    role: r.role as UserRole,
    phone: String(r.phone || ""),
    title: String(r.title || ""),
    bio: String(r.bio || ""),
    avatar_url: String(r.avatar_url || ""),
    is_active: toBool(r.is_active ?? true),
    created_at: String(r.created_at || ""),
    updated_at: String(r.updated_at || ""),
  };
}

export async function listUsers(roleFilter?: UserRole): Promise<UserProfile[]> {
  if (isSupabaseConfigured()) {
    let q = (await getSupabaseDbClient())!.from("user_profiles").select("*").order("created_at", { ascending: false });
    if (roleFilter) q = q.eq("role", roleFilter);
    const { data } = await q;
    return (data || []).map((r) => mapUser(r as Record<string, unknown>));
  }
  const db = getSqliteDb();
  const rows = roleFilter
    ? db.prepare("SELECT * FROM user_profiles WHERE role = ? ORDER BY created_at DESC").all(roleFilter)
    : db.prepare("SELECT * FROM user_profiles ORDER BY created_at DESC").all();
  return rows.map((r) => mapUser(r as Record<string, unknown>));
}

export async function getUserByEmail(
  email: string
): Promise<(UserProfile & { password_hash?: string }) | null> {
  const normalized = email.trim().toLowerCase();
  if (isSupabaseConfigured()) {
    const { data } = await (await getSupabaseDbClient())!
      .from("user_profiles")
      .select("*")
      .eq("email", normalized)
      .maybeSingle();
    return data ? mapUser(data as Record<string, unknown>) : null;
  }
  const row = getSqliteDb()
    .prepare("SELECT * FROM user_profiles WHERE lower(email) = ?")
    .get(normalized) as Record<string, unknown> | undefined;
  if (!row) return null;
  return { ...mapUser(row), password_hash: String(row.password_hash || "") };
}

export async function getUserById(id: string): Promise<UserProfile | null> {
  if (isSupabaseConfigured()) {
    const { data } = await (await getSupabaseDbClient())!
      .from("user_profiles")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    return data ? mapUser(data as Record<string, unknown>) : null;
  }
  const row = getSqliteDb().prepare("SELECT * FROM user_profiles WHERE id = ?").get(id) as
    | Record<string, unknown>
    | undefined;
  return row ? mapUser(row) : null;
}

export async function createUserAccount(input: {
  email: string;
  full_name: string;
  role: UserRole;
  password: string;
  phone?: string;
  title?: string;
}): Promise<UserProfile> {
  const now = new Date().toISOString();
  const normalizedEmail = input.email.trim().toLowerCase();
  const id = crypto.randomUUID();

  if (isSupabaseConfigured()) {
    const sb = (await getSupabaseDbClient())!;
    const { data: authData, error } = await sb.auth.admin.createUser({
      email: normalizedEmail,
      password: input.password,
      email_confirm: true,
    });
    if (error) throw new Error(error.message);
    const profile = {
      id,
      auth_user_id: authData.user.id,
      email: normalizedEmail,
      full_name: input.full_name,
      role: input.role,
      phone: input.phone || "",
      title: input.title || "",
      bio: "",
      avatar_url: "",
      is_active: true,
      created_at: now,
      updated_at: now,
    };
    await sb.from("user_profiles").insert(profile);
    return mapUser(profile);
  }

  getSqliteDb()
    .prepare(`
      INSERT INTO user_profiles (id, email, full_name, role, phone, title, bio, avatar_url, is_active, password_hash, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, '', '', 1, ?, ?, ?)
    `)
    .run(
      id,
      normalizedEmail,
      input.full_name,
      input.role,
      input.phone || "",
      input.title || "",
      hashPassword(input.password),
      now,
      now
    );
  return (await getUserById(id))!;
}

export async function updateUserAccount(
  id: string,
  patch: { full_name?: string; role?: UserRole; phone?: string; title?: string; is_active?: boolean; password?: string }
): Promise<UserProfile | null> {
  const existing = await getUserById(id);
  if (!existing) return null;
  const now = new Date().toISOString();

  if (isSupabaseConfigured()) {
    const sb = (await getSupabaseDbClient())!;
    await sb
      .from("user_profiles")
      .update({
        full_name: patch.full_name ?? existing.full_name,
        role: patch.role ?? existing.role,
        phone: patch.phone ?? existing.phone,
        title: patch.title ?? existing.title,
        is_active: patch.is_active ?? existing.is_active,
        updated_at: now,
      })
      .eq("id", id);
    return getUserById(id);
  }

  const db = getSqliteDb();
  if (patch.password) {
    db.prepare(
      "UPDATE user_profiles SET full_name=?, role=?, phone=?, title=?, is_active=?, password_hash=?, updated_at=? WHERE id=?"
    ).run(
      patch.full_name ?? existing.full_name,
      patch.role ?? existing.role,
      patch.phone ?? existing.phone,
      patch.title ?? existing.title,
      (patch.is_active ?? existing.is_active) ? 1 : 0,
      hashPassword(patch.password),
      now,
      id
    );
  } else {
    db.prepare(
      "UPDATE user_profiles SET full_name=?, role=?, phone=?, title=?, is_active=?, updated_at=? WHERE id=?"
    ).run(
      patch.full_name ?? existing.full_name,
      patch.role ?? existing.role,
      patch.phone ?? existing.phone,
      patch.title ?? existing.title,
      (patch.is_active ?? existing.is_active) ? 1 : 0,
      now,
      id
    );
  }
  return getUserById(id);
}

// ============================================================================
// AUDIT LOGS & NOTIFICATIONS
// ============================================================================
export async function recordAuditLog(entry: {
  actor_id: string;
  actor_email: string;
  action: string;
  resource_type: string;
  resource_id?: string;
  details?: Record<string, unknown>;
  ip_address?: string;
}): Promise<void> {
  const now = new Date().toISOString();
  const id = crypto.randomUUID();
  if (isSupabaseConfigured()) {
    await (await getSupabaseDbClient())!.from("audit_logs").insert({
      id,
      actor_id: entry.actor_id,
      actor_email: entry.actor_email,
      action: entry.action,
      resource_type: entry.resource_type,
      resource_id: entry.resource_id || "",
      details: entry.details || {},
      ip_address: entry.ip_address || "",
      created_at: now,
    });
    return;
  }
  getSqliteDb()
    .prepare(`
      INSERT INTO audit_logs (id, actor_id, actor_email, action, resource_type, resource_id, details, ip_address, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      id,
      entry.actor_id,
      entry.actor_email,
      entry.action,
      entry.resource_type,
      entry.resource_id || "",
      JSON.stringify(entry.details || {}),
      entry.ip_address || "",
      now
    );
}

export async function listAuditLogs(limit = 60): Promise<AuditLog[]> {
  if (isSupabaseConfigured()) {
    const { data } = await (await getSupabaseDbClient())!
      .from("audit_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(limit);
    return (data || []) as AuditLog[];
  }
  const rows = getSqliteDb()
    .prepare("SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT ?")
    .all(limit) as Record<string, unknown>[];
  return rows.map((r) => ({
    id: String(r.id),
    actor_id: String(r.actor_id),
    actor_email: String(r.actor_email),
    action: String(r.action),
    resource_type: String(r.resource_type),
    resource_id: String(r.resource_id),
    details: safeParseJson(r.details, {}),
    ip_address: String(r.ip_address),
    created_at: String(r.created_at),
  }));
}

export async function createAdminNotification(input: {
  type: string;
  title: string;
  message: string;
  link?: string;
}): Promise<void> {
  const item = {
    id: crypto.randomUUID(),
    type: input.type,
    title: input.title,
    message: input.message,
    link: input.link || "/admin",
    is_read: false,
    created_at: new Date().toISOString(),
  };
  if (isSupabaseConfigured()) {
    await (await getSupabaseDbClient())!.from("admin_notifications").insert(item);
    return;
  }
  getSqliteDb()
    .prepare(
      "INSERT INTO admin_notifications (id, type, title, message, link, is_read, created_at) VALUES (?, ?, ?, ?, ?, 0, ?)"
    )
    .run(item.id, item.type, item.title, item.message, item.link, item.created_at);
}

export async function listAdminNotifications(limit = 25): Promise<AdminNotification[]> {
  if (isSupabaseConfigured()) {
    const { data } = await (await getSupabaseDbClient())!
      .from("admin_notifications")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(limit);
    return (data || []) as AdminNotification[];
  }
  const rows = getSqliteDb()
    .prepare("SELECT * FROM admin_notifications ORDER BY created_at DESC LIMIT ?")
    .all(limit) as Record<string, unknown>[];
  return rows.map((r) => ({
    id: String(r.id),
    type: String(r.type),
    title: String(r.title),
    message: String(r.message),
    link: String(r.link),
    is_read: toBool(r.is_read),
    created_at: String(r.created_at),
  }));
}

export async function markNotificationsRead(): Promise<void> {
  if (isSupabaseConfigured()) {
    await (await getSupabaseDbClient())!.from("admin_notifications").update({ is_read: true }).eq("is_read", false);
    return;
  }
  getSqliteDb().prepare("UPDATE admin_notifications SET is_read = 1 WHERE is_read = 0").run();
}

// ============================================================================
// CLIENT PORTAL (Strict per-client isolation)
// ============================================================================
export async function listClientProjects(clientId?: string): Promise<ClientProject[]> {
  if (isSupabaseConfigured()) {
    const sb = (await getSupabaseDbClient())!;
    let q = sb.from("client_projects").select("*, user_profiles(full_name, email)").order("created_at", { ascending: false });
    if (clientId) q = q.eq("client_id", clientId);
    const { data } = await q;
    return (data || []).map((r: Record<string, unknown>) => {
      const up = r.user_profiles as { full_name?: string; email?: string } | null;
      return {
        ...(r as unknown as ClientProject),
        client_name: up?.full_name || "",
        client_email: up?.email || "",
      };
    });
  }

  const db = getSqliteDb();
  const rows = clientId
    ? db
        .prepare(`
          SELECT cp.*, up.full_name as client_name, up.email as client_email
          FROM client_projects cp
          JOIN user_profiles up ON up.id = cp.client_id
          WHERE cp.client_id = ?
          ORDER BY cp.created_at DESC
        `)
        .all(clientId)
    : db
        .prepare(`
          SELECT cp.*, up.full_name as client_name, up.email as client_email
          FROM client_projects cp
          JOIN user_profiles up ON up.id = cp.client_id
          ORDER BY cp.created_at DESC
        `)
        .all();
  return toPlain(rows) as unknown as ClientProject[];
}

export async function getClientProjectBundle(
  projectId: string,
  restrictToClientId?: string
): Promise<ClientProjectBundle | null> {
  const projects = await listClientProjects(restrictToClientId);
  const project = projects.find((p) => p.id === projectId);
  if (!project) return null;

  if (isSupabaseConfigured()) {
    const sb = (await getSupabaseDbClient())!;
    const [ms, docs, mats, upds, msgs, apps] = await Promise.all([
      sb.from("client_milestones").select("*").eq("client_project_id", projectId).order("sort_order"),
      sb.from("client_documents").select("*").eq("client_project_id", projectId).order("created_at", { ascending: false }),
      sb.from("client_materials").select("*").eq("client_project_id", projectId).order("updated_at", { ascending: false }),
      sb.from("client_updates").select("*").eq("client_project_id", projectId).order("created_at", { ascending: false }),
      sb.from("client_messages").select("*").eq("client_project_id", projectId).order("created_at", { ascending: true }),
      sb.from("client_approvals").select("*").eq("client_project_id", projectId).order("created_at", { ascending: false }),
    ]);
    return {
      project,
      milestones: (ms.data || []) as ClientMilestone[],
      documents: (docs.data || []) as ClientDocument[],
      materials: (mats.data || []) as ClientMaterial[],
      updates: (upds.data || []) as ClientUpdate[],
      messages: (msgs.data || []) as ClientMessage[],
      approvals: (apps.data || []) as ClientApproval[],
    };
  }

  const db = getSqliteDb();
  return toPlain({
    project,
    milestones: db
      .prepare("SELECT * FROM client_milestones WHERE client_project_id=? ORDER BY sort_order ASC")
      .all(projectId) as unknown as ClientMilestone[],
    documents: db
      .prepare("SELECT * FROM client_documents WHERE client_project_id=? ORDER BY created_at DESC")
      .all(projectId) as unknown as ClientDocument[],
    materials: db
      .prepare("SELECT * FROM client_materials WHERE client_project_id=? ORDER BY updated_at DESC")
      .all(projectId) as unknown as ClientMaterial[],
    updates: db
      .prepare("SELECT * FROM client_updates WHERE client_project_id=? ORDER BY created_at DESC")
      .all(projectId) as unknown as ClientUpdate[],
    messages: db
      .prepare("SELECT * FROM client_messages WHERE client_project_id=? ORDER BY created_at ASC")
      .all(projectId) as unknown as ClientMessage[],
    approvals: db
      .prepare("SELECT * FROM client_approvals WHERE client_project_id=? ORDER BY created_at DESC")
      .all(projectId) as unknown as ClientApproval[],
  });
}

export async function createClientProject(input: {
  client_id: string;
  title: string;
  location: string;
  status?: string;
  progress_percent?: number;
  start_date?: string;
  estimated_handover?: string;
  lead_designer?: string;
  overview?: string;
}): Promise<ClientProject> {
  const now = new Date().toISOString();
  const id = crypto.randomUUID();
  const code = `LC-BLR-${new Date().getFullYear()}-${String(Math.floor(100 + Math.random() * 900))}`;
  const item: ClientProject = {
    id,
    client_id: input.client_id,
    project_code: code,
    title: input.title,
    location: input.location || "Bengaluru",
    status: input.status || "Discovery",
    progress_percent: input.progress_percent ?? 10,
    start_date: input.start_date || now.slice(0, 10),
    estimated_handover: input.estimated_handover || "",
    lead_designer: input.lead_designer || "LuxevaCare Studio Lead",
    overview: input.overview || "",
    created_at: now,
    updated_at: now,
  };

  if (isSupabaseConfigured()) {
    await (await getSupabaseDbClient())!.from("client_projects").insert(item);
  } else {
    getSqliteDb()
      .prepare(`
        INSERT INTO client_projects (
          id, client_id, project_code, title, location, status, progress_percent,
          start_date, estimated_handover, lead_designer, overview, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
        item.id,
        item.client_id,
        item.project_code,
        item.title,
        item.location,
        item.status,
        item.progress_percent,
        item.start_date,
        item.estimated_handover,
        item.lead_designer,
        item.overview,
        item.created_at,
        item.updated_at
      );
  }
  return item;
}

export async function addClientMessage(input: {
  client_project_id: string;
  sender_id: string;
  sender_name: string;
  sender_role: "client" | "studio";
  message: string;
}): Promise<ClientMessage> {
  const item: ClientMessage = {
    id: crypto.randomUUID(),
    ...input,
    created_at: new Date().toISOString(),
  };
  if (isSupabaseConfigured()) {
    await (await getSupabaseDbClient())!.from("client_messages").insert(item);
  } else {
    getSqliteDb()
      .prepare(
        "INSERT INTO client_messages (id, client_project_id, sender_id, sender_name, sender_role, message, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)"
      )
      .run(
        item.id,
        item.client_project_id,
        item.sender_id,
        item.sender_name,
        item.sender_role,
        item.message,
        item.created_at
      );
  }
  if (input.sender_role === "client") {
    await createAdminNotification({
      type: "client_message",
      title: `Client Message from ${input.sender_name}`,
      message: input.message.slice(0, 120),
      link: "/admin?tab=clients",
    });
  }
  return item;
}

export async function respondClientApproval(
  approvalId: string,
  clientProjectId: string,
  status: "Approved" | "Changes Requested",
  comment: string
): Promise<void> {
  const now = new Date().toISOString();
  if (isSupabaseConfigured()) {
    await (await getSupabaseDbClient())!
      .from("client_approvals")
      .update({ status, client_comment: comment, responded_at: now })
      .eq("id", approvalId)
      .eq("client_project_id", clientProjectId);
  } else {
    getSqliteDb()
      .prepare(
        "UPDATE client_approvals SET status=?, client_comment=?, responded_at=? WHERE id=? AND client_project_id=?"
      )
      .run(status, comment, now, approvalId, clientProjectId);
  }
  await createAdminNotification({
    type: "client_approval",
    title: `Client Approval: ${status}`,
    message: comment || `Client marked an approval item as ${status}.`,
    link: "/admin?tab=clients",
  });
}

export async function respondClientMaterial(
  materialId: string,
  clientProjectId: string,
  status: "Approved" | "Revision Requested"
): Promise<void> {
  const now = new Date().toISOString();
  if (isSupabaseConfigured()) {
    await (await getSupabaseDbClient())!
      .from("client_materials")
      .update({ status, updated_at: now })
      .eq("id", materialId)
      .eq("client_project_id", clientProjectId);
    return;
  }
  getSqliteDb()
    .prepare("UPDATE client_materials SET status=?, updated_at=? WHERE id=? AND client_project_id=?")
    .run(status, now, materialId, clientProjectId);
}

export async function addClientProjectUpdate(input: {
  client_project_id: string;
  title: string;
  body: string;
  author_name: string;
}): Promise<void> {
  const now = new Date().toISOString();
  const id = crypto.randomUUID();
  if (isSupabaseConfigured()) {
    await (await getSupabaseDbClient())!
      .from("client_updates")
      .insert({ id, ...input, created_at: now });
    return;
  }
  getSqliteDb()
    .prepare(
      "INSERT INTO client_updates (id, client_project_id, title, body, author_name, created_at) VALUES (?, ?, ?, ?, ?, ?)"
    )
    .run(id, input.client_project_id, input.title, input.body, input.author_name, now);
}

export async function addClientProjectDocument(input: {
  client_project_id: string;
  title: string;
  doc_type: string;
  file_url: string;
  notes: string;
}): Promise<void> {
  const now = new Date().toISOString();
  const id = crypto.randomUUID();
  if (isSupabaseConfigured()) {
    await (await getSupabaseDbClient())!
      .from("client_documents")
      .insert({ id, ...input, created_at: now });
    return;
  }
  getSqliteDb()
    .prepare(
      "INSERT INTO client_documents (id, client_project_id, title, doc_type, file_url, notes, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)"
    )
    .run(id, input.client_project_id, input.title, input.doc_type, input.file_url, input.notes, now);
}

export async function updateClientProjectProgress(
  projectId: string,
  status: string,
  progressPercent: number
): Promise<void> {
  const now = new Date().toISOString();
  if (isSupabaseConfigured()) {
    await (await getSupabaseDbClient())!
      .from("client_projects")
      .update({ status, progress_percent: progressPercent, updated_at: now })
      .eq("id", projectId);
    return;
  }
  getSqliteDb()
    .prepare("UPDATE client_projects SET status=?, progress_percent=?, updated_at=? WHERE id=?")
    .run(status, progressPercent, now, projectId);
}

// ============================================================================
// AI CHATBOT SESSIONS, MESSAGES, LEADS & ANALYTICS (Section 13)
// ============================================================================
export async function getOrCreateChatSession(sessionToken?: string): Promise<ChatSession> {
  const now = new Date().toISOString();
  if (sessionToken) {
    const existing = await getChatSessionByToken(sessionToken);
    if (existing) return existing;
  }

  const session: ChatSession = {
    id: crypto.randomUUID(),
    customer_id: null,
    session_token: sessionToken || crypto.randomBytes(24).toString("hex"),
    status: "active",
    consent_given: false,
    started_at: now,
    last_message_at: now,
  };

  if (isSupabaseConfigured()) {
    await (await getSupabaseDbClient())!.from("chat_sessions").insert(session);
  } else {
    getSqliteDb()
      .prepare(
        "INSERT INTO chat_sessions (id, customer_id, session_token, status, consent_given, started_at, last_message_at) VALUES (?, NULL, ?, ?, 0, ?, ?)"
      )
      .run(session.id, session.session_token, session.status, session.started_at, session.last_message_at);
  }
  return session;
}

export async function getChatSessionByToken(token: string): Promise<ChatSession | null> {
  if (isSupabaseConfigured()) {
    const { data } = await (await getSupabaseDbClient())!
      .from("chat_sessions")
      .select("*")
      .eq("session_token", token)
      .maybeSingle();
    return data as ChatSession | null;
  }
  const row = getSqliteDb()
    .prepare("SELECT * FROM chat_sessions WHERE session_token = ?")
    .get(token) as Record<string, unknown> | undefined;
  if (!row) return null;
  return {
    id: String(row.id),
    customer_id: row.customer_id ? String(row.customer_id) : null,
    session_token: String(row.session_token),
    status: row.status as ChatSession["status"],
    consent_given: toBool(row.consent_given),
    started_at: String(row.started_at),
    last_message_at: String(row.last_message_at),
  };
}

export async function updateChatSessionConsent(sessionId: string, consent: boolean): Promise<void> {
  if (isSupabaseConfigured()) {
    await (await getSupabaseDbClient())!
      .from("chat_sessions")
      .update({ consent_given: consent })
      .eq("id", sessionId);
    return;
  }
  getSqliteDb()
    .prepare("UPDATE chat_sessions SET consent_given = ? WHERE id = ?")
    .run(consent ? 1 : 0, sessionId);
}

export async function listChatMessages(sessionId: string): Promise<ChatMessage[]> {
  if (isSupabaseConfigured()) {
    const { data } = await (await getSupabaseDbClient())!
      .from("chat_messages")
      .select("*")
      .eq("session_id", sessionId)
      .order("created_at", { ascending: true });
    return (data || []) as ChatMessage[];
  }
  return toPlain(
    getSqliteDb()
      .prepare("SELECT * FROM chat_messages WHERE session_id = ? ORDER BY created_at ASC")
      .all(sessionId)
  ) as unknown as ChatMessage[];
}

export async function addChatMessage(
  sessionId: string,
  sender: "user" | "assistant" | "system",
  message: string
): Promise<ChatMessage> {
  const now = new Date().toISOString();
  const msg: ChatMessage = {
    id: crypto.randomUUID(),
    session_id: sessionId,
    sender,
    message,
    created_at: now,
  };
  if (isSupabaseConfigured()) {
    const sb = (await getSupabaseDbClient())!;
    await sb.from("chat_messages").insert(msg);
    await sb.from("chat_sessions").update({ last_message_at: now }).eq("id", sessionId);
  } else {
    const db = getSqliteDb();
    db.prepare(
      "INSERT INTO chat_messages (id, session_id, sender, message, created_at) VALUES (?, ?, ?, ?, ?)"
    ).run(msg.id, msg.session_id, msg.sender, msg.message, msg.created_at);
    db.prepare("UPDATE chat_sessions SET last_message_at = ? WHERE id = ?").run(now, sessionId);
  }
  return msg;
}

function mapChatLead(r: Record<string, unknown>): ChatLead {
  return {
    id: String(r.id),
    session_id: String(r.session_id),
    customer_name: String(r.customer_name || ""),
    phone: String(r.phone || ""),
    email: String(r.email || ""),
    project_type: String(r.project_type || ""),
    location: String(r.location || ""),
    property_type: String(r.property_type || ""),
    property_size: String(r.property_size || ""),
    budget: String(r.budget || ""),
    expected_start_date: String(r.expected_start_date || ""),
    requirements: String(r.requirements || ""),
    lead_status: (r.lead_status as ChatLeadStatus) || "New",
    assigned_to: String(r.assigned_to || ""),
    internal_notes: String(r.internal_notes || ""),
    converted_enquiry_id: r.converted_enquiry_id ? String(r.converted_enquiry_id) : null,
    notification_sent: toBool(r.notification_sent),
    created_at: String(r.created_at || ""),
    updated_at: String(r.updated_at || ""),
  };
}

export async function getChatLeadBySession(sessionId: string): Promise<ChatLead | null> {
  if (isSupabaseConfigured()) {
    const { data } = await (await getSupabaseDbClient())!
      .from("chat_leads")
      .select("*")
      .eq("session_id", sessionId)
      .maybeSingle();
    return data ? mapChatLead(data as Record<string, unknown>) : null;
  }
  const row = getSqliteDb()
    .prepare("SELECT * FROM chat_leads WHERE session_id = ?")
    .get(sessionId) as Record<string, unknown> | undefined;
  return row ? mapChatLead(row) : null;
}

export async function upsertChatLead(
  sessionId: string,
  extracted: Partial<
    Pick<
      ChatLead,
      | "customer_name"
      | "phone"
      | "email"
      | "project_type"
      | "location"
      | "property_type"
      | "property_size"
      | "budget"
      | "expected_start_date"
      | "requirements"
    >
  >
): Promise<{ lead: ChatLead; isNewlyCapturedContact: boolean }> {
  const existing = await getChatLeadBySession(sessionId);
  const now = new Date().toISOString();

  const pick = (nextVal?: string, prevVal?: string) =>
    nextVal && nextVal.trim().length > 0 ? nextVal.trim() : prevVal || "";

  const hadContactBefore = Boolean(existing?.phone || existing?.email);

  const merged: ChatLead = {
    id: existing?.id || crypto.randomUUID(),
    session_id: sessionId,
    customer_name: pick(extracted.customer_name, existing?.customer_name),
    phone: pick(extracted.phone, existing?.phone),
    email: pick(extracted.email, existing?.email),
    project_type: pick(extracted.project_type, existing?.project_type),
    location: pick(extracted.location, existing?.location),
    property_type: pick(extracted.property_type, existing?.property_type),
    property_size: pick(extracted.property_size, existing?.property_size),
    budget: pick(extracted.budget, existing?.budget),
    expected_start_date: pick(extracted.expected_start_date, existing?.expected_start_date),
    requirements:
      extracted.requirements && extracted.requirements.trim()
        ? existing?.requirements && !existing.requirements.includes(extracted.requirements.trim())
          ? `${existing.requirements} | ${extracted.requirements.trim()}`.slice(0, 1500)
          : extracted.requirements.trim()
        : existing?.requirements || "",
    lead_status: existing?.lead_status || "New",
    assigned_to: existing?.assigned_to || "",
    internal_notes: existing?.internal_notes || "",
    converted_enquiry_id: existing?.converted_enquiry_id || null,
    notification_sent: existing?.notification_sent || false,
    created_at: existing?.created_at || now,
    updated_at: now,
  };

  const hasContactNow = Boolean(merged.phone || merged.email);
  const isNewlyCapturedContact = !hadContactBefore && hasContactNow;

  if (isSupabaseConfigured()) {
    const sb = (await getSupabaseDbClient())!;
    if (existing) {
      await sb.from("chat_leads").update(merged).eq("id", merged.id);
    } else {
      await sb.from("chat_leads").insert(merged);
    }
    if (hasContactNow) {
      await sb.from("chat_sessions").update({ status: "lead_captured" }).eq("id", sessionId);
    }
  } else {
    const db = getSqliteDb();
    if (existing) {
      db.prepare(`
        UPDATE chat_leads SET
          customer_name=?, phone=?, email=?, project_type=?, location=?, property_type=?,
          property_size=?, budget=?, expected_start_date=?, requirements=?, updated_at=?
        WHERE id=?
      `).run(
        merged.customer_name,
        merged.phone,
        merged.email,
        merged.project_type,
        merged.location,
        merged.property_type,
        merged.property_size,
        merged.budget,
        merged.expected_start_date,
        merged.requirements,
        merged.updated_at,
        merged.id
      );
    } else {
      db.prepare(`
        INSERT INTO chat_leads (
          id, session_id, customer_name, phone, email, project_type, location, property_type,
          property_size, budget, expected_start_date, requirements, lead_status, assigned_to,
          internal_notes, converted_enquiry_id, notification_sent, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '', '', NULL, 0, ?, ?)
      `).run(
        merged.id,
        merged.session_id,
        merged.customer_name,
        merged.phone,
        merged.email,
        merged.project_type,
        merged.location,
        merged.property_type,
        merged.property_size,
        merged.budget,
        merged.expected_start_date,
        merged.requirements,
        merged.lead_status,
        merged.created_at,
        merged.updated_at
      );
    }
    if (hasContactNow) {
      db.prepare("UPDATE chat_sessions SET status = 'lead_captured' WHERE id = ?").run(sessionId);
    }
  }

  if (isNewlyCapturedContact) {
    await createAdminNotification({
      type: "chatbot_lead",
      title: `New AI Concierge Lead: ${merged.customer_name || merged.phone || merged.email}`,
      message: `${merged.project_type || "Interior Consultation"} — ${merged.location || "Bengaluru"}`,
      link: "/admin?tab=chatbot",
    });
  }

  return { lead: merged, isNewlyCapturedContact };
}

export async function listChatLeads(): Promise<ChatLead[]> {
  let leads: ChatLead[];
  if (isSupabaseConfigured()) {
    const { data } = await (await getSupabaseDbClient())!
      .from("chat_leads")
      .select("*")
      .order("updated_at", { ascending: false });
    leads = (data || []).map((r) => mapChatLead(r as Record<string, unknown>));
  } else {
    const rows = getSqliteDb()
      .prepare("SELECT * FROM chat_leads ORDER BY updated_at DESC")
      .all();
    leads = rows.map((r) => mapChatLead(r as Record<string, unknown>));
  }

  // Attach messages for admin review
  const withMessages = await Promise.all(
    leads.map(async (lead) => ({
      ...lead,
      messages: await listChatMessages(lead.session_id),
    }))
  );
  return withMessages;
}

export async function updateChatLead(
  id: string,
  patch: {
    lead_status?: ChatLeadStatus;
    assigned_to?: string;
    internal_notes?: string;
    notification_sent?: boolean;
  }
): Promise<ChatLead | null> {
  const all = await listChatLeads();
  const existing = all.find((l) => l.id === id);
  if (!existing) return null;
  const now = new Date().toISOString();

  if (isSupabaseConfigured()) {
    await (await getSupabaseDbClient())!
      .from("chat_leads")
      .update({
        lead_status: patch.lead_status ?? existing.lead_status,
        assigned_to: patch.assigned_to ?? existing.assigned_to,
        internal_notes: patch.internal_notes ?? existing.internal_notes,
        notification_sent: patch.notification_sent ?? existing.notification_sent,
        updated_at: now,
      })
      .eq("id", id);
  } else {
    getSqliteDb()
      .prepare(
        "UPDATE chat_leads SET lead_status=?, assigned_to=?, internal_notes=?, notification_sent=?, updated_at=? WHERE id=?"
      )
      .run(
        patch.lead_status ?? existing.lead_status,
        patch.assigned_to ?? existing.assigned_to,
        patch.internal_notes ?? existing.internal_notes,
        (patch.notification_sent ?? existing.notification_sent) ? 1 : 0,
        now,
        id
      );
  }
  return {
    ...existing,
    ...patch,
    updated_at: now,
  };
}

export async function convertChatLeadToEnquiry(leadId: string): Promise<Enquiry | null> {
  const leads = await listChatLeads();
  const lead = leads.find((l) => l.id === leadId);
  if (!lead) return null;

  const enquiry = await createEnquiry({
    name: lead.customer_name || "AI Concierge Visitor",
    email: lead.email || "not-provided@luxevacare.com",
    phone: lead.phone || "Not provided",
    project_type: lead.project_type || "Complete Home Interiors",
    location: lead.location || "Bengaluru",
    estimated_budget: lead.budget || "To be discussed",
    message: `Converted from AI Chatbot Lead.\nProperty: ${lead.property_type || "N/A"} (${lead.property_size || "N/A"})\nStart: ${lead.expected_start_date || "Flexible"}\nRequirements: ${lead.requirements || "See chat transcript"}`,
    source: "chatbot_converted",
    chat_lead_id: lead.id,
  });

  if (isSupabaseConfigured()) {
    await (await getSupabaseDbClient())!
      .from("chat_leads")
      .update({
        converted_enquiry_id: enquiry.id,
        lead_status: "Qualified",
        updated_at: new Date().toISOString(),
      })
      .eq("id", leadId);
  } else {
    getSqliteDb()
      .prepare(
        "UPDATE chat_leads SET converted_enquiry_id=?, lead_status='Qualified', updated_at=? WHERE id=?"
      )
      .run(enquiry.id, new Date().toISOString(), leadId);
  }

  return enquiry;
}

export async function getChatbotAnalytics(): Promise<ChatbotAnalytics> {
  let sessions: ChatSession[] = [];
  let leads: ChatLead[] = [];

  if (isSupabaseConfigured()) {
    const sb = (await getSupabaseDbClient())!;
    const [sRes, lRes] = await Promise.all([
      sb.from("chat_sessions").select("*"),
      sb.from("chat_leads").select("*"),
    ]);
    sessions = (sRes.data || []) as ChatSession[];
    leads = (lRes.data || []).map((r) => mapChatLead(r as Record<string, unknown>));
  } else {
    const db = getSqliteDb();
    sessions = db.prepare("SELECT * FROM chat_sessions").all() as unknown as ChatSession[];
    leads = db
      .prepare("SELECT * FROM chat_leads")
      .all()
      .map((r) => mapChatLead(r as Record<string, unknown>));
  }

  const totalConversations = sessions.length;
  const leadsWithContact = leads.filter((l) => Boolean(l.phone || l.email));
  const totalLeads = leads.length;
  const convertedToEnquiries = leads.filter((l) => Boolean(l.converted_enquiry_id)).length;
  const incompleteConversations = Math.max(0, totalConversations - leadsWithContact.length);
  const leadConversionRate =
    totalConversations > 0 ? Math.round((leadsWithContact.length / totalConversations) * 100) : 0;
  const contactCollectionRate =
    totalLeads > 0 ? Math.round((leadsWithContact.length / totalLeads) * 100) : 0;

  const serviceCounts = new Map<string, number>();
  for (const l of leads) {
    const key = l.project_type || "General Consultation";
    serviceCounts.set(key, (serviceCounts.get(key) || 0) + 1);
  }
  const mostRequestedServices = Array.from(serviceCounts.entries())
    .map(([service, count]) => ({ service, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  // Build 7-day daily series
  const dailyMap = new Map<string, { conversations: number; leads: number }>();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
    dailyMap.set(d, { conversations: 0, leads: 0 });
  }
  for (const s of sessions) {
    const day = String(s.started_at || "").slice(0, 10);
    if (dailyMap.has(day)) dailyMap.get(day)!.conversations += 1;
  }
  for (const l of leads) {
    const day = String(l.created_at || "").slice(0, 10);
    if (dailyMap.has(day)) dailyMap.get(day)!.leads += 1;
  }
  const dailySeries = Array.from(dailyMap.entries()).map(([date, val]) => ({
    date,
    ...val,
  }));

  // Monthly series
  const monthlyMap = new Map<string, { conversations: number; leads: number }>();
  for (const s of sessions) {
    const m = String(s.started_at || "").slice(0, 7);
    if (!m) continue;
    const prev = monthlyMap.get(m) || { conversations: 0, leads: 0 };
    prev.conversations += 1;
    monthlyMap.set(m, prev);
  }
  for (const l of leads) {
    const m = String(l.created_at || "").slice(0, 7);
    if (!m) continue;
    const prev = monthlyMap.get(m) || { conversations: 0, leads: 0 };
    prev.leads += 1;
    monthlyMap.set(m, prev);
  }
  const monthlySeries = Array.from(monthlyMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, val]) => ({ month, ...val }));

  return {
    totalConversations,
    totalLeads,
    convertedToEnquiries,
    leadConversionRate,
    contactCollectionRate,
    incompleteConversations,
    mostRequestedServices,
    dailySeries,
    monthlySeries,
  };
}

export async function createDataDeletionRequest(input: {
  email: string;
  phone: string;
  session_token?: string;
  reason?: string;
}): Promise<void> {
  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  if (isSupabaseConfigured()) {
    await (await getSupabaseDbClient())!.from("data_deletion_requests").insert({
      id,
      email: input.email,
      phone: input.phone,
      session_token: input.session_token || "",
      reason: input.reason || "",
      status: "Pending",
      created_at: now,
    });
  } else {
    getSqliteDb()
      .prepare(
        "INSERT INTO data_deletion_requests (id, email, phone, session_token, reason, status, created_at) VALUES (?, ?, ?, ?, ?, 'Pending', ?)"
      )
      .run(id, input.email, input.phone, input.session_token || "", input.reason || "", now);
  }
  await createAdminNotification({
    type: "privacy",
    title: "Data Deletion Request Received",
    message: `Privacy deletion request for ${input.email || input.phone}`,
    link: "/admin?tab=settings",
  });
}

// ============================================================================
// DASHBOARD OVERVIEW STATS
// ============================================================================
export async function getDashboardOverview() {
  const [enquiries, projects, chatLeads, posts, notifications, auditLogs, settings, chatAnalytics] =
    await Promise.all([
      listEnquiries(),
      listProjects(),
      listChatLeads(),
      listBlogPosts(),
      listAdminNotifications(15),
      listAuditLogs(12),
      getSiteSettings(),
      getChatbotAnalytics(),
    ]);

  return {
    totalEnquiries: enquiries.length,
    newEnquiries: enquiries.filter((e) => e.status === "New").length,
    contactedLeads: enquiries.filter((e) => e.status === "Contacted").length,
    qualifiedLeads: enquiries.filter((e) => e.status === "Qualified").length,
    convertedClients: enquiries.filter((e) => e.status === "Converted").length,
    totalProjects: projects.length,
    publishedProjects: projects.filter((p) => p.status === "published").length,
    totalBlogPosts: posts.length,
    publishedBlogPosts: posts.filter((p) => p.status === "published").length,
    totalChatLeads: chatLeads.length,
    newChatLeads: chatLeads.filter((c) => c.lead_status === "New").length,
    analyticsConnected: Boolean(settings.ga_measurement_id),
    gaMeasurementId: settings.ga_measurement_id,
    chatAnalytics,
    notifications,
    recentActivities: auditLogs,
    databaseMode: isSupabaseConfigured() ? "Supabase PostgreSQL" : "Local Server SQLite (Ready for Supabase)",
  };
}
