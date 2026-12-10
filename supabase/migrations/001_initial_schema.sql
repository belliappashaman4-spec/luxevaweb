-- ============================================================================
-- LUXEVACARE.COM — PRODUCTION POSTGRESQL / SUPABASE SCHEMA & RLS POLICIES
-- ============================================================================
-- Run this migration in your Supabase SQL Editor or via `supabase db push`.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. USER PROFILES (RBAC: super_admin, content_manager, sales_manager, client)
CREATE TABLE IF NOT EXISTS public.user_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_user_id UUID UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('super_admin', 'content_manager', 'sales_manager', 'client')),
  phone TEXT DEFAULT '',
  title TEXT DEFAULT '',
  bio TEXT DEFAULT '',
  avatar_url TEXT DEFAULT '',
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. SITE SETTINGS (Singleton row 'default')
CREATE TABLE IF NOT EXISTS public.site_settings (
  id TEXT PRIMARY KEY DEFAULT 'default',
  brand_name TEXT NOT NULL DEFAULT 'LuxevaCare',
  tagline TEXT NOT NULL DEFAULT 'Spaces That Speak. Living That Inspires.',
  logo_url TEXT NOT NULL DEFAULT '/images/luxevacare-logo.png',
  favicon_url TEXT NOT NULL DEFAULT '/images/luxevacare-logo.png',
  phone TEXT NOT NULL DEFAULT '+91 80 0000 0000',
  email TEXT NOT NULL DEFAULT 'luxevacareinteriors@gmail.com',
  whatsapp_number TEXT NOT NULL DEFAULT '918000000000',
  address TEXT NOT NULL DEFAULT 'Indiranagar, Bengaluru, Karnataka 560038 (Studio address placeholder — update in Admin Settings)',
  city TEXT NOT NULL DEFAULT 'Bengaluru',
  state TEXT NOT NULL DEFAULT 'Karnataka',
  postal_code TEXT NOT NULL DEFAULT '560038',
  country TEXT NOT NULL DEFAULT 'India',
  google_maps_embed_url TEXT NOT NULL DEFAULT 'https://www.google.com/maps?q=Indiranagar,Bengaluru,Karnataka&output=embed',
  google_maps_link TEXT NOT NULL DEFAULT 'https://maps.google.com/?q=Indiranagar,Bengaluru,Karnataka',
  instagram_url TEXT DEFAULT 'https://instagram.com/luxevacare',
  facebook_url TEXT DEFAULT 'https://facebook.com/luxevacare',
  linkedin_url TEXT DEFAULT 'https://linkedin.com/company/luxevacare',
  pinterest_url TEXT DEFAULT '',
  ga_measurement_id TEXT DEFAULT '',
  gsc_verification TEXT DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. CMS SITE CONTENT SECTIONS
CREATE TABLE IF NOT EXISTS public.site_content (
  section_key TEXT PRIMARY KEY,
  content_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_by TEXT DEFAULT 'system',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. SERVICES (10 core services, editable & configurable availability)
CREATE TABLE IF NOT EXISTS public.services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  short_title TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('Residential', 'Commercial', 'Bespoke')),
  tagline TEXT NOT NULL DEFAULT '',
  summary TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  deliverables JSONB NOT NULL DEFAULT '[]'::jsonb,
  process_notes TEXT NOT NULL DEFAULT '',
  hero_image TEXT NOT NULL DEFAULT '/images/hero-living.jpg',
  gallery_images JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_available BOOLEAN NOT NULL DEFAULT TRUE,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  seo_title TEXT NOT NULL DEFAULT '',
  seo_description TEXT NOT NULL DEFAULT '',
  canonical_url TEXT NOT NULL DEFAULT '',
  og_image TEXT NOT NULL DEFAULT '',
  image_alt TEXT NOT NULL DEFAULT '',
  robots_index BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. PROJECTS / PORTFOLIO
CREATE TABLE IF NOT EXISTS public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL CHECK (category IN ('Residential', 'Commercial')),
  project_type TEXT NOT NULL DEFAULT 'Complete Home',
  location TEXT NOT NULL DEFAULT 'Bengaluru',
  area_sqft TEXT NOT NULL DEFAULT '',
  year TEXT NOT NULL DEFAULT '',
  summary TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  design_concept TEXT NOT NULL DEFAULT '',
  materials_finishes JSONB NOT NULL DEFAULT '[]'::jsonb,
  cover_image TEXT NOT NULL DEFAULT '/images/hero-living.jpg',
  cover_image_alt TEXT NOT NULL DEFAULT '',
  gallery_images JSONB NOT NULL DEFAULT '[]'::jsonb,
  before_image TEXT DEFAULT '',
  after_image TEXT DEFAULT '',
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'published' CHECK (status IN ('draft', 'published')),
  sort_order INTEGER NOT NULL DEFAULT 0,
  seo_title TEXT NOT NULL DEFAULT '',
  seo_description TEXT NOT NULL DEFAULT '',
  canonical_url TEXT NOT NULL DEFAULT '',
  og_image TEXT NOT NULL DEFAULT '',
  robots_index BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. BLOG / DESIGN JOURNAL
CREATE TABLE IF NOT EXISTS public.blog_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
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
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'scheduled', 'published')),
  published_at TIMESTAMPTZ,
  scheduled_for TIMESTAMPTZ,
  seo_title TEXT NOT NULL DEFAULT '',
  seo_description TEXT NOT NULL DEFAULT '',
  canonical_url TEXT NOT NULL DEFAULT '',
  og_image TEXT NOT NULL DEFAULT '',
  robots_index BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 7. ENQUIRIES
CREATE TABLE IF NOT EXISTS public.enquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  project_type TEXT NOT NULL DEFAULT 'Complete Home Interiors',
  location TEXT NOT NULL DEFAULT 'Bengaluru',
  estimated_budget TEXT NOT NULL DEFAULT '',
  message TEXT NOT NULL DEFAULT '',
  source TEXT NOT NULL DEFAULT 'contact_form',
  status TEXT NOT NULL DEFAULT 'New' CHECK (status IN ('New', 'Contacted', 'Qualified', 'Proposal Sent', 'Converted', 'Lost')),
  assigned_to TEXT DEFAULT '',
  internal_notes TEXT DEFAULT '',
  history JSONB NOT NULL DEFAULT '[]'::jsonb,
  chat_lead_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. MEDIA LIBRARY
CREATE TABLE IF NOT EXISTS public.media_assets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  file_name TEXT NOT NULL,
  url TEXT NOT NULL,
  mime_type TEXT NOT NULL DEFAULT 'image/jpeg',
  file_size INTEGER NOT NULL DEFAULT 0,
  folder TEXT NOT NULL DEFAULT 'general',
  alt_text TEXT NOT NULL DEFAULT '',
  caption TEXT NOT NULL DEFAULT '',
  uploaded_by TEXT DEFAULT 'admin',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. STATIC PAGE SEO SETTINGS
CREATE TABLE IF NOT EXISTS public.seo_pages (
  path TEXT PRIMARY KEY,
  page_name TEXT NOT NULL,
  seo_title TEXT NOT NULL,
  meta_description TEXT NOT NULL,
  canonical_url TEXT NOT NULL DEFAULT '',
  og_image TEXT NOT NULL DEFAULT '/images/hero-living.jpg',
  image_alt TEXT NOT NULL DEFAULT '',
  robots_index BOOLEAN NOT NULL DEFAULT TRUE,
  structured_data_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. AUDIT LOGS
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id TEXT DEFAULT '',
  actor_email TEXT DEFAULT '',
  action TEXT NOT NULL,
  resource_type TEXT NOT NULL,
  resource_id TEXT DEFAULT '',
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  ip_address TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 11. CLIENT PORTAL TABLES (Strictly isolated per client_id)
CREATE TABLE IF NOT EXISTS public.client_projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID NOT NULL REFERENCES public.user_profiles(id) ON DELETE CASCADE,
  project_code TEXT UNIQUE NOT NULL,
  title TEXT NOT NULL,
  location TEXT NOT NULL DEFAULT 'Bengaluru',
  status TEXT NOT NULL DEFAULT 'Concept Design',
  progress_percent INTEGER NOT NULL DEFAULT 0 CHECK (progress_percent BETWEEN 0 AND 100),
  start_date TEXT DEFAULT '',
  estimated_handover TEXT DEFAULT '',
  lead_designer TEXT DEFAULT '',
  overview TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.client_milestones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_project_id UUID NOT NULL REFERENCES public.client_projects(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  due_date TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'Upcoming' CHECK (status IN ('Completed', 'In Progress', 'Upcoming')),
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS public.client_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_project_id UUID NOT NULL REFERENCES public.client_projects(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  doc_type TEXT NOT NULL DEFAULT 'Design Presentation',
  file_url TEXT NOT NULL,
  notes TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.client_materials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_project_id UUID NOT NULL REFERENCES public.client_projects(id) ON DELETE CASCADE,
  room TEXT NOT NULL,
  category TEXT NOT NULL,
  material_name TEXT NOT NULL,
  finish TEXT DEFAULT '',
  supplier TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'Pending Approval' CHECK (status IN ('Pending Approval', 'Approved', 'Revision Requested')),
  image_url TEXT DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.client_updates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_project_id UUID NOT NULL REFERENCES public.client_projects(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  author_name TEXT NOT NULL DEFAULT 'LuxevaCare Studio',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.client_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_project_id UUID NOT NULL REFERENCES public.client_projects(id) ON DELETE CASCADE,
  sender_id TEXT NOT NULL,
  sender_name TEXT NOT NULL,
  sender_role TEXT NOT NULL CHECK (sender_role IN ('client', 'studio')),
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.client_approvals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_project_id UUID NOT NULL REFERENCES public.client_projects(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  document_url TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Approved', 'Changes Requested')),
  client_comment TEXT DEFAULT '',
  responded_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 12. AI CHATBOT TABLES (Exact Section 13G structure)
CREATE TABLE IF NOT EXISTS public.chat_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id UUID,
  session_token TEXT UNIQUE NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'lead_captured', 'closed')),
  consent_given BOOLEAN NOT NULL DEFAULT FALSE,
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_message_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.chat_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES public.chat_sessions(id) ON DELETE CASCADE,
  sender TEXT NOT NULL CHECK (sender IN ('user', 'assistant', 'system')),
  message TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.chat_leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID NOT NULL REFERENCES public.chat_sessions(id) ON DELETE CASCADE,
  customer_name TEXT DEFAULT '',
  phone TEXT DEFAULT '',
  email TEXT DEFAULT '',
  project_type TEXT DEFAULT '',
  location TEXT DEFAULT '',
  property_type TEXT DEFAULT '',
  property_size TEXT DEFAULT '',
  budget TEXT DEFAULT '',
  expected_start_date TEXT DEFAULT '',
  requirements TEXT DEFAULT '',
  lead_status TEXT NOT NULL DEFAULT 'New' CHECK (lead_status IN ('New', 'Contacted', 'Qualified', 'Consultation Scheduled', 'Proposal Sent', 'Converted', 'Lost')),
  assigned_to TEXT DEFAULT '',
  internal_notes TEXT DEFAULT '',
  converted_enquiry_id UUID REFERENCES public.enquiries(id) ON DELETE SET NULL,
  notification_sent BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 13. PRIVACY DATA DELETION REQUESTS & ADMIN NOTIFICATIONS
CREATE TABLE IF NOT EXISTS public.data_deletion_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT DEFAULT '',
  phone TEXT DEFAULT '',
  session_token TEXT DEFAULT '',
  reason TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'Pending' CHECK (status IN ('Pending', 'Completed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.admin_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  link TEXT DEFAULT '/admin',
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- INDEXES
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_projects_status_featured ON public.projects(status, is_featured, sort_order);
CREATE INDEX IF NOT EXISTS idx_services_available_order ON public.services(is_available, sort_order);
CREATE INDEX IF NOT EXISTS idx_blog_posts_status_published ON public.blog_posts(status, published_at DESC);
CREATE INDEX IF NOT EXISTS idx_enquiries_status_created ON public.enquiries(status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_chat_messages_session ON public.chat_messages(session_id, created_at ASC);
CREATE INDEX IF NOT EXISTS idx_chat_leads_status_created ON public.chat_leads(lead_status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_chat_leads_session ON public.chat_leads(session_id);
CREATE INDEX IF NOT EXISTS idx_client_projects_client ON public.client_projects(client_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON public.audit_logs(created_at DESC);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.seo_pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.client_projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.client_milestones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.client_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.client_materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.client_updates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.client_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.client_approvals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.data_deletion_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_notifications ENABLE ROW LEVEL SECURITY;

-- Helper function to check admin role
CREATE OR REPLACE FUNCTION public.is_admin_role(allowed_roles TEXT[])
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_profiles
    WHERE auth_user_id = auth.uid()
      AND is_active = TRUE
      AND role = ANY(allowed_roles)
  );
$$;

-- Public read access for published storefront content
CREATE POLICY "Public read site_settings" ON public.site_settings FOR SELECT USING (TRUE);
CREATE POLICY "Public read site_content" ON public.site_content FOR SELECT USING (TRUE);
CREATE POLICY "Public read services" ON public.services FOR SELECT USING (TRUE);
CREATE POLICY "Public read published projects" ON public.projects FOR SELECT USING (status = 'published' OR public.is_admin_role(ARRAY['super_admin','content_manager','sales_manager']));
CREATE POLICY "Public read published blog" ON public.blog_posts FOR SELECT USING (status = 'published' OR public.is_admin_role(ARRAY['super_admin','content_manager']));
CREATE POLICY "Public read seo_pages" ON public.seo_pages FOR SELECT USING (TRUE);

-- Admin write policies
CREATE POLICY "Super admin full access settings" ON public.site_settings FOR ALL USING (public.is_admin_role(ARRAY['super_admin']));
CREATE POLICY "Content & Super admin write content" ON public.site_content FOR ALL USING (public.is_admin_role(ARRAY['super_admin','content_manager']));
CREATE POLICY "Content & Super admin write services" ON public.services FOR ALL USING (public.is_admin_role(ARRAY['super_admin','content_manager']));
CREATE POLICY "Content & Super admin write projects" ON public.projects FOR ALL USING (public.is_admin_role(ARRAY['super_admin','content_manager']));
CREATE POLICY "Content & Super admin write blog" ON public.blog_posts FOR ALL USING (public.is_admin_role(ARRAY['super_admin','content_manager']));
CREATE POLICY "Content & Super admin write media" ON public.media_assets FOR ALL USING (public.is_admin_role(ARRAY['super_admin','content_manager']));
CREATE POLICY "Content & Super admin write seo" ON public.seo_pages FOR ALL USING (public.is_admin_role(ARRAY['super_admin','content_manager']));

-- Enquiries & Chatbot leads restricted strictly to authorized admins (public inserts via server-side API route using service role)
CREATE POLICY "Sales & Super admin manage enquiries" ON public.enquiries FOR ALL USING (public.is_admin_role(ARRAY['super_admin','sales_manager']));
CREATE POLICY "Sales & Super admin manage chat_sessions" ON public.chat_sessions FOR ALL USING (public.is_admin_role(ARRAY['super_admin','sales_manager']));
CREATE POLICY "Sales & Super admin manage chat_messages" ON public.chat_messages FOR ALL USING (public.is_admin_role(ARRAY['super_admin','sales_manager']));
CREATE POLICY "Sales & Super admin manage chat_leads" ON public.chat_leads FOR ALL USING (public.is_admin_role(ARRAY['super_admin','sales_manager']));
CREATE POLICY "Super admin manage audit_logs" ON public.audit_logs FOR SELECT USING (public.is_admin_role(ARRAY['super_admin']));
CREATE POLICY "Admins read notifications" ON public.admin_notifications FOR ALL USING (public.is_admin_role(ARRAY['super_admin','sales_manager','content_manager']));

-- Client Portal strict per-client isolation
CREATE POLICY "Client views own projects" ON public.client_projects FOR SELECT USING (
  client_id IN (SELECT id FROM public.user_profiles WHERE auth_user_id = auth.uid())
  OR public.is_admin_role(ARRAY['super_admin','sales_manager'])
);
CREATE POLICY "Admin manages client projects" ON public.client_projects FOR ALL USING (public.is_admin_role(ARRAY['super_admin','sales_manager']));

CREATE POLICY "Client views own milestones" ON public.client_milestones FOR SELECT USING (
  client_project_id IN (SELECT id FROM public.client_projects WHERE client_id IN (SELECT id FROM public.user_profiles WHERE auth_user_id = auth.uid()))
  OR public.is_admin_role(ARRAY['super_admin','sales_manager'])
);
CREATE POLICY "Client views own documents" ON public.client_documents FOR SELECT USING (
  client_project_id IN (SELECT id FROM public.client_projects WHERE client_id IN (SELECT id FROM public.user_profiles WHERE auth_user_id = auth.uid()))
  OR public.is_admin_role(ARRAY['super_admin','sales_manager'])
);
CREATE POLICY "Client manages own materials" ON public.client_materials FOR ALL USING (
  client_project_id IN (SELECT id FROM public.client_projects WHERE client_id IN (SELECT id FROM public.user_profiles WHERE auth_user_id = auth.uid()))
  OR public.is_admin_role(ARRAY['super_admin','sales_manager'])
);
CREATE POLICY "Client views own updates" ON public.client_updates FOR SELECT USING (
  client_project_id IN (SELECT id FROM public.client_projects WHERE client_id IN (SELECT id FROM public.user_profiles WHERE auth_user_id = auth.uid()))
  OR public.is_admin_role(ARRAY['super_admin','sales_manager'])
);
CREATE POLICY "Client exchanges own messages" ON public.client_messages FOR ALL USING (
  client_project_id IN (SELECT id FROM public.client_projects WHERE client_id IN (SELECT id FROM public.user_profiles WHERE auth_user_id = auth.uid()))
  OR public.is_admin_role(ARRAY['super_admin','sales_manager'])
);
CREATE POLICY "Client responds to own approvals" ON public.client_approvals FOR ALL USING (
  client_project_id IN (SELECT id FROM public.client_projects WHERE client_id IN (SELECT id FROM public.user_profiles WHERE auth_user_id = auth.uid()))
  OR public.is_admin_role(ARRAY['super_admin','sales_manager'])
);
