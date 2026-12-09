# LUXEVACARE.COM — Architectural Interior Design Platform

Production-ready full-stack web platform for **LuxevaCare** (`https://luxevacare.com`), an interior design and turnkey execution studio serving Bengaluru. Built with Next.js (App Router), React, TypeScript, Tailwind CSS, GSAP + ScrollTrigger, Lenis smooth scroll, Framer Motion, and Supabase (PostgreSQL + Auth + Storage + RLS) with an automatic local server-side SQLite runtime for zero-friction development.

---

## Key Capabilities

- **Luxury Editorial Website**: Full-screen architectural hero with scroll-driven scale, line-by-line text mask reveals, horizontal pinned project gallery, parallax interior photography, sticky storytelling sections, animated counters, desktop custom architectural cursor, and `prefers-reduced-motion` support.
- **Complete Public Pages**:
  - `/` — Cinematic Homepage
  - `/about` — Studio Story, Philosophy, Mission/Vision, Craftsmanship, Editable Team Profiles
  - `/services` + **10 Individual Service Pages** (`/services/residential-interior-design`, `/services/living-room-interiors`, `/services/bedroom-interiors`, `/services/modular-kitchen-design`, `/services/wardrobe-design`, `/services/complete-home-interiors`, `/services/commercial-interiors`, `/services/office-interiors`, `/services/interior-renovation`, `/services/custom-furniture-and-styling`)
  - `/projects` + `/projects/[slug]` — Asymmetric portfolio with Residential/Commercial & typology filters, galleries, materials & finishes, and interactive **Before & After** slider
  - `/journal` + `/journal/[slug]` — SEO-ready Design Journal with categories, reading time, social sharing, and scheduled publishing
  - `/contact` — Validated consultation form (honeypot + rate limiting), WhatsApp enquiry link, and Google Maps embed
  - `/privacy` — Privacy notice and self-service personal data deletion request form
- **AI-Powered Interior Design Concierge & Lead System**:
  - Floating bottom-right consultation assistant grounded strictly in LuxevaCare's live database services.
  - Persistent server-side sessions (`chat_sessions`, `chat_messages`, `chat_leads`) via HttpOnly cookies (no `localStorage`).
  - Automatic lead extraction, prompt-injection protection, rate limiting, privacy consent, fallback direct consultation form (works even if AI keys are offline), and non-blocking email/WhatsApp notifications.
- **Luxury Admin Portal (`/admin`)**:
  - Role-Based Access Control: **Super Admin**, **Content Manager**, **Sales / Enquiry Manager** (no public registration).
  - Modules: Executive Overview, Enquiry CRM (search/filters/notes/assignment/history/CSV export), Chatbot Enquiries & Analytics (full transcripts + conversion metrics + 1-click convert to project enquiry), Project Management (galleries + before/after), Services & Availability, Live Website CMS, Blog Manager (Draft/Scheduled/Published), Media Library (upload/folders/alt text/replace/delete), SEO Manager, Website Settings (GA4/GSC/Maps/Logo/Contact), Client Portal Manager, Admin Users & Audit Log.
- **Separate Client Portal (`/client-portal`)**:
  - Strict per-client data isolation (`client_id` ownership verification + Supabase RLS).
  - Project progress, milestones, interactive pending approvals, material selections, presentations/files, studio updates, and private messaging.
- **Full Technical & Local SEO**:
  - Server-side rendering, dynamic `/sitemap.xml`, `/robots.txt`, canonical URLs, Open Graph & Twitter metadata, breadcrumbs, and JSON-LD (`Organization`, `LocalBusiness`, `WebSite`, `Service`, `CreativeWork`, `Article`, `BreadcrumbList`, `ImageObject`).

---

## 1. Installation Instructions

**Prerequisites**: Node.js `>= 22.0.0` and npm `>= 10`.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

---

## 2. Environment Variables (`.env.local`)

| Variable | Required | Description |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Recommended | Canonical production domain (`https://luxevacare.com`) |
| `NEXT_PUBLIC_SUPABASE_URL` | Production | Supabase project URL (`https://xxxx.supabase.co`) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Production | Supabase publishable/anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Production | Server-only service role key (never prefix with `NEXT_PUBLIC_`) |
| `AUTH_SESSION_SECRET` | Production | 64-char random hex secret (`openssl rand -hex 32`) |
| `GEMINI_API_KEY` | Optional | Google Gemini API key for live AI Concierge responses (server-only) |
| `OPENAI_API_KEY` | Optional | Alternative OpenAI API key for AI Concierge (server-only) |
| `RESEND_API_KEY` | Optional | Resend API key for instant email notifications on new leads |
| `BUSINESS_NOTIFICATION_EMAIL` | Optional | Email receiving enquiry & chatbot lead alerts |
| `WHATSAPP_WEBHOOK_URL` / `WHATSAPP_API_TOKEN` | Optional | Approved WhatsApp Business API webhook endpoint & token |
| `NEXT_PUBLIC_GA_MEASUREMENT_ID` | Optional | Google Analytics 4 Measurement ID (also editable in Admin Settings) |
| `NEXT_PUBLIC_GSC_VERIFICATION` | Optional | Google Search Console verification code (also editable in Admin Settings) |

> **Zero-Config Local Development Mode**: When `NEXT_PUBLIC_SUPABASE_URL` is left empty, the server automatically runs on a real server-side SQLite database (`data/luxevacare.db`) with signed HttpOnly cookie authentication and disk uploads (`public/uploads/`). When Supabase variables are set, all queries, auth, RLS, and file uploads automatically run on Supabase.

---

## 3. Database Setup (Supabase PostgreSQL)

1. Create a new Supabase project in `ap-south-1` (Mumbai) for lowest latency to Bengaluru.
2. Open **Supabase Dashboard → SQL Editor** and execute the complete migration file:
   ```
   supabase/migrations/001_initial_schema.sql
   ```
   This creates all tables (`user_profiles`, `site_settings`, `site_content`, `services`, `projects`, `blog_posts`, `enquiries`, `media_assets`, `seo_pages`, `audit_logs`, `client_projects`, `client_milestones`, `client_documents`, `client_materials`, `client_updates`, `client_messages`, `client_approvals`, `chat_sessions`, `chat_messages`, `chat_leads`, `data_deletion_requests`, `admin_notifications`), indexes, and strict Row Level Security (RLS) policies.
3. In **Supabase Storage**, create a public bucket named `luxevacare-media` for media library uploads.

---

## 4. Authentication & Admin Creation Instructions

### Local Development Seeded Accounts
On first boot in local mode, four role-based accounts are provisioned (passwords can be overridden via `SEED_ADMIN_PASSWORD`, `SEED_CONTENT_PASSWORD`, `SEED_SALES_PASSWORD`, `SEED_CLIENT_PASSWORD` before first boot):

| Role | Portal URL | Default Dev Email | Default Dev Password |
| --- | --- | --- | --- |
| **Super Admin** | `/admin` | `admin@luxevacare.com` | `LuxevaAdmin!2026` |
| **Content Manager** | `/admin` | `content@luxevacare.com` | `LuxevaContent!2026` |
| **Sales Manager** | `/admin` | `sales@luxevacare.com` | `LuxevaSales!2026` |
| **Demo Client** | `/client-portal` | `client@luxevacare.com` | `LuxevaClient!2026` |

> **IMPORTANT**: Before production launch, immediately rotate all passwords via **Admin → Admin Users & Audit** (or create fresh production users in Supabase Auth).

### Provisioning Production Super Admin in Supabase
1. In **Supabase → Authentication → Users**, click **Add user** and create your Super Admin email & strong password.
2. Insert the matching profile row into `public.user_profiles`:
   ```sql
   INSERT INTO public.user_profiles (auth_user_id, email, full_name, role, is_active)
   VALUES ('<AUTH_USER_UUID>', 'admin@luxevacare.com', 'Studio Director', 'super_admin', TRUE);
   ```
3. Additional Content Managers, Sales Managers, and Client Portal accounts can then be provisioned directly inside `/admin`.

---

## 5. Replacing Placeholder Content Before Launch

Per studio integrity standards, no fabricated client testimonials, awards, or metrics are claimed as real. Before public launch, sign in to `/admin` and update:
1. **Website Settings**: Verified Bengaluru street address, phone number, WhatsApp number, Google Maps embed, GA4 ID, and Search Console verification.
2. **Website Content**: Replace placeholder client testimonials, team member bios, and studio figures with verified LuxevaCare records.
3. **Projects**: Replace studio concept showcases with photographed completed LuxevaCare client commissions.

---

## 6. Deployment Instructions (Vercel)

1. Push the repository to GitHub/GitLab.
2. Import the project in **Vercel** (Framework Preset: Next.js, Node.js `22.x`).
3. Add all production environment variables from `.env.example` under **Project Settings → Environment Variables**.
4. Deploy. Verify `/sitemap.xml`, `/robots.txt`, `/admin`, `/client-portal`, and all service/project pages.

---

## 7. Domain Connection (`luxevacare.com`)

1. In **Vercel → Domains**, add `luxevacare.com` and `www.luxevacare.com`.
2. At your DNS registrar:
   - Point `@` (`A` record) to `76.76.21.21`
   - Point `www` (`CNAME` record) to `cname.vercel-dns.com`
3. Enable automatic HTTPS/SSL and set `NEXT_PUBLIC_SITE_URL=https://luxevacare.com`.
4. Submit `https://luxevacare.com/sitemap.xml` inside **Google Search Console**.

---

## 8. Backup & Maintenance

- **Database Backups**: Enable daily automated Point-in-Time Recovery (PITR) or scheduled backups in Supabase Dashboard (`Database → Backups`).
- **CSV Exports**: Regularly export Enquiries (`/admin → Enquiries → Export CSV`) and Chatbot Leads (`/admin → Chatbot Enquiries → Export Chatbot Leads`) for offline archiving.
- **Security Maintenance**: Review **Admin → Admin Users & Audit** monthly, rotate API keys annually, and keep Next.js and dependencies updated (`npm audit`).
