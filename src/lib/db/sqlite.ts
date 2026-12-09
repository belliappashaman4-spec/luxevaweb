import fs from "fs";
import path from "path";
import crypto from "crypto";
import { DatabaseSync } from "node:sqlite";
import { hashPassword } from "../security";
import {
  DEFAULT_BLOG_POSTS,
  DEFAULT_PROJECTS,
  DEFAULT_SEO_PAGES,
  DEFAULT_SERVICES,
  DEFAULT_SITE_CONTENT,
  DEFAULT_SITE_SETTINGS,
} from "../seed-data";

const globalForDb = globalThis as unknown as {
  __luxevacareSqlite?: DatabaseSync;
};

function getDbPath(): string {
  const dir = path.join(process.cwd(), "data");
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  return path.join(dir, "luxevacare.db");
}

function initSchema(db: DatabaseSync) {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS user_profiles (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      full_name TEXT NOT NULL,
      role TEXT NOT NULL CHECK (role IN ('super_admin', 'content_manager', 'sales_manager', 'client')),
      phone TEXT NOT NULL DEFAULT '',
      title TEXT NOT NULL DEFAULT '',
      bio TEXT NOT NULL DEFAULT '',
      avatar_url TEXT NOT NULL DEFAULT '',
      is_active INTEGER NOT NULL DEFAULT 1,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS auth_sessions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
      token_hash TEXT UNIQUE NOT NULL,
      expires_at TEXT NOT NULL,
      ip_address TEXT NOT NULL DEFAULT '',
      user_agent TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS password_reset_tokens (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
      token_hash TEXT UNIQUE NOT NULL,
      expires_at TEXT NOT NULL,
      used_at TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS site_settings (
      id TEXT PRIMARY KEY,
      brand_name TEXT NOT NULL,
      tagline TEXT NOT NULL,
      logo_url TEXT NOT NULL,
      favicon_url TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL,
      whatsapp_number TEXT NOT NULL,
      address TEXT NOT NULL,
      city TEXT NOT NULL,
      state TEXT NOT NULL,
      postal_code TEXT NOT NULL,
      country TEXT NOT NULL,
      google_maps_embed_url TEXT NOT NULL,
      google_maps_link TEXT NOT NULL,
      instagram_url TEXT NOT NULL DEFAULT '',
      facebook_url TEXT NOT NULL DEFAULT '',
      linkedin_url TEXT NOT NULL DEFAULT '',
      pinterest_url TEXT NOT NULL DEFAULT '',
      ga_measurement_id TEXT NOT NULL DEFAULT '',
      gsc_verification TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS site_content (
      section_key TEXT PRIMARY KEY,
      content_json TEXT NOT NULL,
      updated_by TEXT NOT NULL DEFAULT 'system',
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS services (
      id TEXT PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      short_title TEXT NOT NULL,
      category TEXT NOT NULL,
      tagline TEXT NOT NULL DEFAULT '',
      summary TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      deliverables TEXT NOT NULL DEFAULT '[]',
      process_notes TEXT NOT NULL DEFAULT '',
      hero_image TEXT NOT NULL DEFAULT '/images/hero-living.jpg',
      gallery_images TEXT NOT NULL DEFAULT '[]',
      is_available INTEGER NOT NULL DEFAULT 1,
      is_featured INTEGER NOT NULL DEFAULT 0,
      sort_order INTEGER NOT NULL DEFAULT 0,
      seo_title TEXT NOT NULL DEFAULT '',
      seo_description TEXT NOT NULL DEFAULT '',
      canonical_url TEXT NOT NULL DEFAULT '',
      og_image TEXT NOT NULL DEFAULT '',
      image_alt TEXT NOT NULL DEFAULT '',
      robots_index INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      subtitle TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL,
      project_type TEXT NOT NULL DEFAULT 'Complete Home',
      location TEXT NOT NULL DEFAULT 'Bengaluru',
      area_sqft TEXT NOT NULL DEFAULT '',
      year TEXT NOT NULL DEFAULT '',
      summary TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      design_concept TEXT NOT NULL DEFAULT '',
      materials_finishes TEXT NOT NULL DEFAULT '[]',
      cover_image TEXT NOT NULL DEFAULT '/images/hero-living.jpg',
      cover_image_alt TEXT NOT NULL DEFAULT '',
      gallery_images TEXT NOT NULL DEFAULT '[]',
      before_image TEXT NOT NULL DEFAULT '',
      after_image TEXT NOT NULL DEFAULT '',
      is_featured INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'published',
      sort_order INTEGER NOT NULL DEFAULT 0,
      seo_title TEXT NOT NULL DEFAULT '',
      seo_description TEXT NOT NULL DEFAULT '',
      canonical_url TEXT NOT NULL DEFAULT '',
      og_image TEXT NOT NULL DEFAULT '',
      robots_index INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS blog_posts (
      id TEXT PRIMARY KEY,
      slug TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      excerpt TEXT NOT NULL DEFAULT '',
      content TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL DEFAULT 'Architecture & Design',
      author_name TEXT NOT NULL DEFAULT 'LuxevaCare Editorial Studio',
      author_role TEXT NOT NULL DEFAULT 'Design Desk',
      featured_image TEXT NOT NULL DEFAULT '/images/studio-atelier.jpg',
      featured_image_alt TEXT NOT NULL DEFAULT '',
      reading_time_minutes INTEGER NOT NULL DEFAULT 5,
      status TEXT NOT NULL DEFAULT 'draft',
      published_at TEXT,
      scheduled_for TEXT,
      seo_title TEXT NOT NULL DEFAULT '',
      seo_description TEXT NOT NULL DEFAULT '',
      canonical_url TEXT NOT NULL DEFAULT '',
      og_image TEXT NOT NULL DEFAULT '',
      robots_index INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS enquiries (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      project_type TEXT NOT NULL DEFAULT 'Complete Home Interiors',
      location TEXT NOT NULL DEFAULT 'Bengaluru',
      estimated_budget TEXT NOT NULL DEFAULT '',
      message TEXT NOT NULL DEFAULT '',
      source TEXT NOT NULL DEFAULT 'contact_form',
      status TEXT NOT NULL DEFAULT 'New',
      assigned_to TEXT NOT NULL DEFAULT '',
      internal_notes TEXT NOT NULL DEFAULT '',
      history TEXT NOT NULL DEFAULT '[]',
      chat_lead_id TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS media_assets (
      id TEXT PRIMARY KEY,
      file_name TEXT NOT NULL,
      url TEXT NOT NULL,
      mime_type TEXT NOT NULL DEFAULT 'image/jpeg',
      file_size INTEGER NOT NULL DEFAULT 0,
      folder TEXT NOT NULL DEFAULT 'general',
      alt_text TEXT NOT NULL DEFAULT '',
      caption TEXT NOT NULL DEFAULT '',
      uploaded_by TEXT NOT NULL DEFAULT 'system',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS seo_pages (
      path TEXT PRIMARY KEY,
      page_name TEXT NOT NULL,
      seo_title TEXT NOT NULL,
      meta_description TEXT NOT NULL,
      canonical_url TEXT NOT NULL DEFAULT '',
      og_image TEXT NOT NULL DEFAULT '/images/hero-living.jpg',
      image_alt TEXT NOT NULL DEFAULT '',
      robots_index INTEGER NOT NULL DEFAULT 1,
      structured_data_enabled INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id TEXT PRIMARY KEY,
      actor_id TEXT NOT NULL DEFAULT '',
      actor_email TEXT NOT NULL DEFAULT '',
      action TEXT NOT NULL,
      resource_type TEXT NOT NULL,
      resource_id TEXT NOT NULL DEFAULT '',
      details TEXT NOT NULL DEFAULT '{}',
      ip_address TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS client_projects (
      id TEXT PRIMARY KEY,
      client_id TEXT NOT NULL REFERENCES user_profiles(id) ON DELETE CASCADE,
      project_code TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      location TEXT NOT NULL DEFAULT 'Bengaluru',
      status TEXT NOT NULL DEFAULT 'Concept Design',
      progress_percent INTEGER NOT NULL DEFAULT 0,
      start_date TEXT NOT NULL DEFAULT '',
      estimated_handover TEXT NOT NULL DEFAULT '',
      lead_designer TEXT NOT NULL DEFAULT '',
      overview TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS client_milestones (
      id TEXT PRIMARY KEY,
      client_project_id TEXT NOT NULL REFERENCES client_projects(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      due_date TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'Upcoming',
      sort_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS client_documents (
      id TEXT PRIMARY KEY,
      client_project_id TEXT NOT NULL REFERENCES client_projects(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      doc_type TEXT NOT NULL DEFAULT 'Design Presentation',
      file_url TEXT NOT NULL,
      notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS client_materials (
      id TEXT PRIMARY KEY,
      client_project_id TEXT NOT NULL REFERENCES client_projects(id) ON DELETE CASCADE,
      room TEXT NOT NULL,
      category TEXT NOT NULL,
      material_name TEXT NOT NULL,
      finish TEXT NOT NULL DEFAULT '',
      supplier TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'Pending Approval',
      image_url TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS client_updates (
      id TEXT PRIMARY KEY,
      client_project_id TEXT NOT NULL REFERENCES client_projects(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      body TEXT NOT NULL,
      author_name TEXT NOT NULL DEFAULT 'LuxevaCare Studio',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS client_messages (
      id TEXT PRIMARY KEY,
      client_project_id TEXT NOT NULL REFERENCES client_projects(id) ON DELETE CASCADE,
      sender_id TEXT NOT NULL,
      sender_name TEXT NOT NULL,
      sender_role TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS client_approvals (
      id TEXT PRIMARY KEY,
      client_project_id TEXT NOT NULL REFERENCES client_projects(id) ON DELETE CASCADE,
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      document_url TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'Pending',
      client_comment TEXT NOT NULL DEFAULT '',
      responded_at TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS chat_sessions (
      id TEXT PRIMARY KEY,
      customer_id TEXT,
      session_token TEXT UNIQUE NOT NULL,
      status TEXT NOT NULL DEFAULT 'active',
      consent_given INTEGER NOT NULL DEFAULT 0,
      started_at TEXT NOT NULL,
      last_message_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS chat_messages (
      id TEXT PRIMARY KEY,
      session_id TEXT NOT NULL REFERENCES chat_sessions(id) ON DELETE CASCADE,
      sender TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS chat_leads (
      id TEXT PRIMARY KEY,
      session_id TEXT NOT NULL REFERENCES chat_sessions(id) ON DELETE CASCADE,
      customer_name TEXT NOT NULL DEFAULT '',
      phone TEXT NOT NULL DEFAULT '',
      email TEXT NOT NULL DEFAULT '',
      project_type TEXT NOT NULL DEFAULT '',
      location TEXT NOT NULL DEFAULT '',
      property_type TEXT NOT NULL DEFAULT '',
      property_size TEXT NOT NULL DEFAULT '',
      budget TEXT NOT NULL DEFAULT '',
      expected_start_date TEXT NOT NULL DEFAULT '',
      requirements TEXT NOT NULL DEFAULT '',
      lead_status TEXT NOT NULL DEFAULT 'New',
      assigned_to TEXT NOT NULL DEFAULT '',
      internal_notes TEXT NOT NULL DEFAULT '',
      converted_enquiry_id TEXT,
      notification_sent INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS data_deletion_requests (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL DEFAULT '',
      phone TEXT NOT NULL DEFAULT '',
      session_token TEXT NOT NULL DEFAULT '',
      reason TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'Pending',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS admin_notifications (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      link TEXT NOT NULL DEFAULT '/admin',
      is_read INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_projects_status ON projects(status, is_featured, sort_order);
    CREATE INDEX IF NOT EXISTS idx_services_order ON services(is_available, sort_order);
    CREATE INDEX IF NOT EXISTS idx_blog_status ON blog_posts(status, published_at);
    CREATE INDEX IF NOT EXISTS idx_enquiries_status ON enquiries(status, created_at);
    CREATE INDEX IF NOT EXISTS idx_chat_messages_session ON chat_messages(session_id, created_at);
    CREATE INDEX IF NOT EXISTS idx_chat_leads_status ON chat_leads(lead_status, created_at);
    CREATE INDEX IF NOT EXISTS idx_client_projects_client ON client_projects(client_id);
  `);
}

function seedIfEmpty(db: DatabaseSync) {
  const settingsRow = db.prepare("SELECT id FROM site_settings WHERE id = 'default'").get();
  const now = new Date().toISOString();

  if (!settingsRow) {
    const s = DEFAULT_SITE_SETTINGS;
    db.prepare(`
      INSERT INTO site_settings (
        id, brand_name, tagline, logo_url, favicon_url, phone, email, whatsapp_number,
        address, city, state, postal_code, country, google_maps_embed_url, google_maps_link,
        instagram_url, facebook_url, linkedin_url, pinterest_url, ga_measurement_id, gsc_verification, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      s.id,
      s.brand_name,
      s.tagline,
      s.logo_url,
      s.favicon_url,
      s.phone,
      s.email,
      s.whatsapp_number,
      s.address,
      s.city,
      s.state,
      s.postal_code,
      s.country,
      s.google_maps_embed_url,
      s.google_maps_link,
      s.instagram_url,
      s.facebook_url,
      s.linkedin_url,
      s.pinterest_url,
      s.ga_measurement_id,
      s.gsc_verification,
      now
    );
  }

  const contentCount = (db.prepare("SELECT COUNT(*) as c FROM site_content").get() as { c: number }).c;
  if (contentCount === 0) {
    const stmt = db.prepare(
      "INSERT INTO site_content (section_key, content_json, updated_by, updated_at) VALUES (?, ?, 'seed', ?)"
    );
    for (const [key, val] of Object.entries(DEFAULT_SITE_CONTENT)) {
      stmt.run(key, JSON.stringify(val), now);
    }
  }

  const serviceCount = (db.prepare("SELECT COUNT(*) as c FROM services").get() as { c: number }).c;
  if (serviceCount === 0) {
    const stmt = db.prepare(`
      INSERT INTO services (
        id, slug, name, short_title, category, tagline, summary, description,
        deliverables, process_notes, hero_image, gallery_images, is_available, is_featured,
        sort_order, seo_title, seo_description, canonical_url, og_image, image_alt, robots_index, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const svc of DEFAULT_SERVICES) {
      stmt.run(
        crypto.randomUUID(),
        svc.slug,
        svc.name,
        svc.short_title,
        svc.category,
        svc.tagline,
        svc.summary,
        svc.description,
        JSON.stringify(svc.deliverables),
        svc.process_notes,
        svc.hero_image,
        JSON.stringify(svc.gallery_images),
        svc.is_available ? 1 : 0,
        svc.is_featured ? 1 : 0,
        svc.sort_order,
        svc.seo_title,
        svc.seo_description,
        svc.canonical_url,
        svc.og_image,
        svc.image_alt,
        svc.robots_index ? 1 : 0,
        now,
        now
      );
    }
  }

  const projectCount = (db.prepare("SELECT COUNT(*) as c FROM projects").get() as { c: number }).c;
  if (projectCount === 0) {
    const stmt = db.prepare(`
      INSERT INTO projects (
        id, slug, title, subtitle, category, project_type, location, area_sqft, year,
        summary, description, design_concept, materials_finishes, cover_image, cover_image_alt,
        gallery_images, before_image, after_image, is_featured, status, sort_order,
        seo_title, seo_description, canonical_url, og_image, robots_index, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const proj of DEFAULT_PROJECTS) {
      stmt.run(
        crypto.randomUUID(),
        proj.slug,
        proj.title,
        proj.subtitle,
        proj.category,
        proj.project_type,
        proj.location,
        proj.area_sqft,
        proj.year,
        proj.summary,
        proj.description,
        proj.design_concept,
        JSON.stringify(proj.materials_finishes),
        proj.cover_image,
        proj.cover_image_alt,
        JSON.stringify(proj.gallery_images),
        proj.before_image,
        proj.after_image,
        proj.is_featured ? 1 : 0,
        proj.status,
        proj.sort_order,
        proj.seo_title,
        proj.seo_description,
        proj.canonical_url,
        proj.og_image,
        proj.robots_index ? 1 : 0,
        now,
        now
      );
    }
  }

  const blogCount = (db.prepare("SELECT COUNT(*) as c FROM blog_posts").get() as { c: number }).c;
  if (blogCount === 0) {
    const stmt = db.prepare(`
      INSERT INTO blog_posts (
        id, slug, title, excerpt, content, category, author_name, author_role,
        featured_image, featured_image_alt, reading_time_minutes, status, published_at,
        scheduled_for, seo_title, seo_description, canonical_url, og_image, robots_index, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const post of DEFAULT_BLOG_POSTS) {
      stmt.run(
        crypto.randomUUID(),
        post.slug,
        post.title,
        post.excerpt,
        post.content,
        post.category,
        post.author_name,
        post.author_role,
        post.featured_image,
        post.featured_image_alt,
        post.reading_time_minutes,
        post.status,
        post.published_at,
        post.scheduled_for,
        post.seo_title,
        post.seo_description,
        post.canonical_url,
        post.og_image,
        post.robots_index ? 1 : 0,
        now,
        now
      );
    }
  }

  const seoCount = (db.prepare("SELECT COUNT(*) as c FROM seo_pages").get() as { c: number }).c;
  if (seoCount === 0) {
    const stmt = db.prepare(`
      INSERT INTO seo_pages (
        path, page_name, seo_title, meta_description, canonical_url, og_image,
        image_alt, robots_index, structured_data_enabled, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const p of DEFAULT_SEO_PAGES) {
      stmt.run(
        p.path,
        p.page_name,
        p.seo_title,
        p.meta_description,
        p.canonical_url,
        p.og_image,
        p.image_alt,
        p.robots_index ? 1 : 0,
        p.structured_data_enabled ? 1 : 0,
        now
      );
    }
  }

  const mediaCount = (db.prepare("SELECT COUNT(*) as c FROM media_assets").get() as { c: number }).c;
  if (mediaCount === 0) {
    const initialMedia = [
      { file_name: "Living_Rooms_01.jpg", url: "/images/portfolio/living-rooms/Living_Rooms_01.jpg", folder: "living-rooms", alt_text: "Luxury living room with backlit wood niches and brass chandelier" },
      { file_name: "Living_Rooms_02.jpg", url: "/images/portfolio/living-rooms/Living_Rooms_02.jpg", folder: "living-rooms", alt_text: "Contemporary living room with warm cove lighting" },
      { file_name: "Living_Rooms_03.jpg", url: "/images/portfolio/living-rooms/Living_Rooms_03.jpg", folder: "living-rooms", alt_text: "Refined family lounge with marble accents and sheer drapery" },
      { file_name: "Living_Rooms_04.jpg", url: "/images/portfolio/living-rooms/Living_Rooms_04.jpg", folder: "living-rooms", alt_text: "Evening formal living room with warm wood and bronze highlights" },
      { file_name: "Living_Rooms_05.jpg", url: "/images/portfolio/living-rooms/Living_Rooms_05.jpg", folder: "living-rooms", alt_text: "Minimalist luxury living room with tailored seating" },
      { file_name: "Bedrooms_01.jpg", url: "/images/portfolio/bedrooms/Bedrooms_01.jpg", folder: "bedrooms", alt_text: "Master bedroom suite with fluted walnut paneling" },
      { file_name: "Bedrooms_02.jpg", url: "/images/portfolio/bedrooms/Bedrooms_02.jpg", folder: "bedrooms", alt_text: "Serene luxury bedroom in warm beige and indirect light" },
      { file_name: "Bedrooms_03.jpg", url: "/images/portfolio/bedrooms/Bedrooms_03.jpg", folder: "bedrooms", alt_text: "Contemporary master bedroom with architectural millwork" },
      { file_name: "Bedrooms_04.jpg", url: "/images/portfolio/bedrooms/Bedrooms_04.jpg", folder: "bedrooms", alt_text: "Luxury bedroom with calm lounge seating corner" },
      { file_name: "Bedrooms_05.jpg", url: "/images/portfolio/bedrooms/Bedrooms_05.jpg", folder: "bedrooms", alt_text: "Master bedroom with backlit veined marble headboard wall and brass trim" },
      { file_name: "Kitchens_01.jpg", url: "/images/portfolio/kitchens/Kitchens_01.jpg", folder: "kitchens", alt_text: "Modular walnut kitchen with marble waterfall island and brass pendants" },
      { file_name: "Kitchens_02.jpg", url: "/images/portfolio/kitchens/Kitchens_02.jpg", folder: "kitchens", alt_text: "Architectural island kitchen with dark veined marble cladding" },
      { file_name: "Kitchens_03.jpg", url: "/images/portfolio/kitchens/Kitchens_03.jpg", folder: "kitchens", alt_text: "Dual-tone modular kitchen with built-in oven towers" },
      { file_name: "Kitchens_04.jpg", url: "/images/portfolio/kitchens/Kitchens_04.jpg", folder: "kitchens", alt_text: "Modern European-style handleless modular kitchen" },
      { file_name: "Kitchens_05.jpg", url: "/images/portfolio/kitchens/Kitchens_05.jpg", folder: "kitchens", alt_text: "Minimalist warm timber and stone modular kitchen" },
      { file_name: "Wardrobes_01.jpg", url: "/images/portfolio/wardrobes/Wardrobes_01.jpg", folder: "wardrobes", alt_text: "Walk-in dressing gallery with tinted glass doors and center ottoman" },
      { file_name: "Wardrobes_02.jpg", url: "/images/portfolio/wardrobes/Wardrobes_02.jpg", folder: "wardrobes", alt_text: "Illuminated walnut wardrobe joinery with warm vertical LEDs" },
      { file_name: "Wardrobes_03.jpg", url: "/images/portfolio/wardrobes/Wardrobes_03.jpg", folder: "wardrobes", alt_text: "Boutique luxury walk-in closet in smoked glass and walnut" },
      { file_name: "Dining_01.jpg", url: "/images/portfolio/dining/Dining_01.jpg", folder: "dining", alt_text: "Formal dining room with dark marble table and crystal brass chandelier" },
      { file_name: "Dining_02.jpg", url: "/images/portfolio/dining/Dining_02.jpg", folder: "dining", alt_text: "Warm contemporary dining salon with timber backdrop" },
      { file_name: "Dining_03.jpg", url: "/images/portfolio/dining/Dining_03.jpg", folder: "dining", alt_text: "Luxury architectural dining space with ambient evening light" },
      { file_name: "Bathrooms_01.jpg", url: "/images/portfolio/bathrooms/Bathrooms_01.jpg", folder: "bathrooms", alt_text: "Spa marble bathroom with floating oak vanity and frameless glass shower" },
      { file_name: "Bathrooms_02.jpg", url: "/images/portfolio/bathrooms/Bathrooms_02.jpg", folder: "bathrooms", alt_text: "Modern luxury honed marble bathroom suite" },
      { file_name: "Bathrooms_03.jpg", url: "/images/portfolio/bathrooms/Bathrooms_03.jpg", folder: "bathrooms", alt_text: "Contemporary stone bathroom with concealed warm mirror light" },
      { file_name: "Apartments_01.jpg", url: "/images/portfolio/apartments/Apartments_01.jpg", folder: "apartments", alt_text: "Open-plan luxury apartment flowing across living, dining, and kitchen" },
      { file_name: "Apartments_02.jpg", url: "/images/portfolio/apartments/Apartments_02.jpg", folder: "apartments", alt_text: "Turnkey contemporary Bengaluru residence with marble floors and cove lighting" },
      { file_name: "Apartments_03.jpg", url: "/images/portfolio/apartments/Apartments_03.jpg", folder: "apartments", alt_text: "Full-home luxury interior architecture perspective" },
      { file_name: "Interior_Details_01.jpg", url: "/images/portfolio/details/Interior_Details_01.jpg", folder: "details", alt_text: "Close-up of fluted timber, brushed brass trim, and veined marble" },
      { file_name: "Interior_Details_02.jpg", url: "/images/portfolio/details/Interior_Details_02.jpg", folder: "details", alt_text: "Architectural junction of fluted walnut, brushed brass, and marble" },
      { file_name: "Interior_Details_03.jpg", url: "/images/portfolio/details/Interior_Details_03.jpg", folder: "details", alt_text: "Luxury material craft and finish detailing close-up" },
      { file_name: "luxevacare-logo.png", url: "/images/luxevacare-logo.png", folder: "brand", alt_text: "LuxevaCare brand emblem" },
    ];
    const stmt = db.prepare(`
      INSERT INTO media_assets (id, file_name, url, mime_type, file_size, folder, alt_text, caption, uploaded_by, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, '', 'seed', ?)
    `);
    for (const m of initialMedia) {
      stmt.run(
        crypto.randomUUID(),
        m.file_name,
        m.url,
        m.file_name.endsWith(".png") ? "image/png" : "image/jpeg",
        720000,
        m.folder,
        m.alt_text,
        now
      );
    }
  }

  // Seed default development RBAC accounts (change immediately via Admin -> Users or env vars in production)
  const userCount = (db.prepare("SELECT COUNT(*) as c FROM user_profiles").get() as { c: number }).c;
  if (userCount === 0) {
    const adminPass = process.env.SEED_ADMIN_PASSWORD || "LuxevaAdmin!2026";
    const contentPass = process.env.SEED_CONTENT_PASSWORD || "LuxevaContent!2026";
    const salesPass = process.env.SEED_SALES_PASSWORD || "LuxevaSales!2026";
    const clientPass = process.env.SEED_CLIENT_PASSWORD || "LuxevaClient!2026";

    const superAdminId = crypto.randomUUID();
    const contentId = crypto.randomUUID();
    const salesId = crypto.randomUUID();
    const clientId = crypto.randomUUID();

    const uStmt = db.prepare(`
      INSERT INTO user_profiles (id, email, full_name, role, phone, title, bio, avatar_url, is_active, password_hash, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, '', 1, ?, ?, ?)
    `);
    uStmt.run(
      superAdminId,
      "admin@luxevacare.com",
      "LuxevaCare Super Admin",
      "super_admin",
      "+91 80 0000 0001",
      "Managing Director",
      "Full administrative access across studio operations, settings, and security.",
      hashPassword(adminPass),
      now,
      now
    );
    uStmt.run(
      contentId,
      "content@luxevacare.com",
      "Studio Content Manager",
      "content_manager",
      "+91 80 0000 0002",
      "Editorial & Portfolio Lead",
      "Manages projects, journal articles, services, media library, and SEO.",
      hashPassword(contentPass),
      now,
      now
    );
    uStmt.run(
      salesId,
      "sales@luxevacare.com",
      "Client Advisory Lead",
      "sales_manager",
      "+91 80 0000 0003",
      "Head of Enquiries & Client Relations",
      "Manages incoming enquiries, AI chatbot leads, and client consultations.",
      hashPassword(salesPass),
      now,
      now
    );
    uStmt.run(
      clientId,
      "client@luxevacare.com",
      "Aarav & Meera (Demo Client)",
      "client",
      "+91 98000 00000",
      "Residence Owner",
      "Private client portal demonstration account.",
      hashPassword(clientPass),
      now,
      now
    );

    // Seed sample Client Portal project for client@luxevacare.com
    const cpId = crypto.randomUUID();
    db.prepare(`
      INSERT INTO client_projects (
        id, client_id, project_code, title, location, status, progress_percent,
        start_date, estimated_handover, lead_designer, overview, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      cpId,
      clientId,
      "LC-BLR-2026-01",
      "Indiranagar 4BHK Residence Interiors",
      "Indiranagar, Bengaluru",
      "Material Selection",
      54,
      "2026-09-15",
      "2027-02-28",
      "Principal Interior Architect",
      "Complete turnkey residential interiors covering formal living pavilion, dining gallery, architectural modular kitchen, master sanctuary suite, and bespoke walk-in wardrobe.",
      now,
      now
    );

    const msStmt = db.prepare(`
      INSERT INTO client_milestones (id, client_project_id, title, description, due_date, status, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    msStmt.run(crypto.randomUUID(), cpId, "Spatial Audit & Measured Drawings", "Complete laser site survey, daylight orientation audit, and furniture zoning.", "2026-09-28", "Completed", 1);
    msStmt.run(crypto.randomUUID(), cpId, "Architectural Concept & 3D Views", "Approved visual language, travertine & oak palette, and lighting mood boards.", "2026-10-20", "Completed", 2);
    msStmt.run(crypto.randomUUID(), cpId, "Material Sign-Off & Working Drawings", "Physical stone slab selection, veneer lot approval, and final MEP drawings.", "2026-12-12", "In Progress", 3);
    msStmt.run(crypto.randomUUID(), cpId, "Modular Fabrication & Site Execution", "Factory-finished kitchen & wardrobe production alongside civil finishing.", "2027-01-25", "Upcoming", 4);
    msStmt.run(crypto.randomUUID(), cpId, "Final Styling & Handover Inspection", "Lighting calibration, soft furnishings placement, and snag-free handover.", "2027-02-28", "Upcoming", 5);

    const docStmt = db.prepare(`
      INSERT INTO client_documents (id, client_project_id, title, doc_type, file_url, notes, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    docStmt.run(crypto.randomUUID(), cpId, "Living Pavilion Architectural Presentation", "Design Presentation", "/images/portfolio/living-rooms/Living_Rooms_01.jpg", "Approved Rev 3 view showing backlit display niches and brass chandelier.", now);
    docStmt.run(crypto.randomUUID(), cpId, "Modular Kitchen Waterfall Island Elevation", "Design Presentation", "/images/portfolio/kitchens/Kitchens_01.jpg", "Book-matched marble island elevation with walnut cabinetry.", now);
    docStmt.run(crypto.randomUUID(), cpId, "Master Material & Finish Board", "Material Board", "/images/portfolio/details/Interior_Details_01.jpg", "Fluted walnut, brushed brass, and veined marble finish samples.", now);

    const matStmt = db.prepare(`
      INSERT INTO client_materials (id, client_project_id, room, category, material_name, finish, supplier, status, image_url, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    matStmt.run(crypto.randomUUID(), cpId, "Living & Dining", "Cladding", "Fluted Walnut & Brushed Brass Inlay", "Natural Matte Oil", "LuxevaCare Millwork Workshop", "Approved", "/images/portfolio/details/Interior_Details_02.jpg", now);
    matStmt.run(crypto.randomUUID(), cpId, "Kitchen", "Countertop", "Book-Matched Veined Marble Slab", "Honed Matte", "Architectural Stone Studio", "Pending Approval", "/images/portfolio/kitchens/Kitchens_02.jpg", now);
    matStmt.run(crypto.randomUUID(), cpId, "Master Suite", "Joinery", "Fluted American Walnut Wall", "Natural Oil Matte", "LuxevaCare Millwork Workshop", "Approved", "/images/portfolio/bedrooms/Bedrooms_01.jpg", now);

    const updStmt = db.prepare(`
      INSERT INTO client_updates (id, client_project_id, title, body, author_name, created_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    updStmt.run(crypto.randomUUID(), cpId, "MEP & False Ceiling Marking Complete", "Site electrical conduit routing and concealed cove pelmet markings have been verified against working drawings.", "Head of Execution", now);
    updStmt.run(crypto.randomUUID(), cpId, "Marble Slab Inspection Scheduled", "We have shortlisted two book-matched veined marble lots for your review prior to kitchen fabrication.", "Material & Styling Lead", now);

    const appStmt = db.prepare(`
      INSERT INTO client_approvals (id, client_project_id, title, description, document_url, status, client_comment, responded_at, created_at)
      VALUES (?, ?, ?, ?, ?, ?, '', NULL, ?)
    `);
    appStmt.run(
      crypto.randomUUID(),
      cpId,
      "Kitchen Island Marble Slab Lot #14",
      "Please review the selected book-matched marble lot and approve to proceed with waterfall mitre fabrication.",
      "/images/portfolio/kitchens/Kitchens_01.jpg",
      "Pending",
      now
    );
    appStmt.run(
      crypto.randomUUID(),
      cpId,
      "Walk-In Wardrobe Tinted Glass Shutters",
      "Confirm 6mm bronze-tinted glass specification with warm 2700K integrated vertical LED profiles.",
      "/images/portfolio/wardrobes/Wardrobes_01.jpg",
      "Pending",
      now
    );

    const msgStmt = db.prepare(`
      INSERT INTO client_messages (id, client_project_id, sender_id, sender_name, sender_role, message, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    msgStmt.run(
      crypto.randomUUID(),
      cpId,
      superAdminId,
      "LuxevaCare Studio Team",
      "studio",
      "Welcome to your private LuxevaCare Client Portal. Your latest quartzite countertop approval and material board are ready for review whenever convenient.",
      now
    );
  }
}

export function getSqliteDb(): DatabaseSync {
  if (!globalForDb.__luxevacareSqlite) {
    const db = new DatabaseSync(getDbPath());
    initSchema(db);
    seedIfEmpty(db);
    globalForDb.__luxevacareSqlite = db;
  }
  return globalForDb.__luxevacareSqlite;
}
