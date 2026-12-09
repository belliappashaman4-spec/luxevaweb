export type UserRole = "super_admin" | "content_manager" | "sales_manager" | "client";

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  phone: string;
  title: string;
  bio: string;
  avatar_url: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface SiteSettings {
  id: string;
  brand_name: string;
  tagline: string;
  logo_url: string;
  favicon_url: string;
  phone: string;
  email: string;
  whatsapp_number: string;
  address: string;
  city: string;
  state: string;
  postal_code: string;
  country: string;
  google_maps_embed_url: string;
  google_maps_link: string;
  instagram_url: string;
  facebook_url: string;
  linkedin_url: string;
  pinterest_url: string;
  ga_measurement_id: string;
  gsc_verification: string;
  updated_at: string;
}

export interface HomepageHeroContent {
  eyebrow: string;
  headline: string;
  subheading: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
  heroImage: string;
  heroImageAlt: string;
}

export interface HomepageIntroContent {
  eyebrow: string;
  headline: string;
  paragraphs: string[];
  featuredImage: string;
  featuredImageAlt: string;
  caption: string;
}

export interface PhilosophyPillar {
  number: string;
  title: string;
  description: string;
}

export interface HomepagePhilosophyContent {
  eyebrow: string;
  headline: string;
  intro: string;
  image: string;
  imageAlt: string;
  pillars: PhilosophyPillar[];
}

export interface WhyChooseItem {
  title: string;
  description: string;
}

export interface ProcessStep {
  step: string;
  title: string;
  durationNote: string;
  description: string;
}

export interface StatItem {
  value: number;
  suffix: string;
  label: string;
  note: string;
}

export interface TestimonialItem {
  id: string;
  quote: string;
  author: string;
  location: string;
  projectType: string;
  isPlaceholder: boolean;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  bio: string;
  image: string;
  isPlaceholder: boolean;
}

export interface AboutContent {
  eyebrow: string;
  headline: string;
  lead: string;
  storyParagraphs: string[];
  missionTitle: string;
  missionBody: string;
  visionTitle: string;
  visionBody: string;
  approachTitle: string;
  approachSteps: { title: string; detail: string }[];
  craftsmanshipTitle: string;
  craftsmanshipBody: string;
  studioImage: string;
  studioImageAlt: string;
}

export interface NavItem {
  label: string;
  href: string;
}

export interface FooterContent {
  statement: string;
  copyright: string;
  studioHours: string;
  serviceAreas: string;
}

export interface CtaContent {
  eyebrow: string;
  headline: string;
  description: string;
  buttonLabel: string;
  buttonHref: string;
}

export interface SiteContentBundle {
  homepage_hero: HomepageHeroContent;
  homepage_intro: HomepageIntroContent;
  homepage_philosophy: HomepagePhilosophyContent;
  homepage_why_choose: { eyebrow: string; headline: string; items: WhyChooseItem[] };
  homepage_process: { eyebrow: string; headline: string; steps: ProcessStep[] };
  homepage_stats: { note: string; items: StatItem[] };
  homepage_cta: CtaContent;
  about_content: AboutContent;
  testimonials: { note: string; items: TestimonialItem[] };
  team_members: { note: string; items: TeamMember[] };
  navigation: { items: NavItem[] };
  footer: FooterContent;
}

export interface ServiceItem {
  id: string;
  slug: string;
  name: string;
  short_title: string;
  category: "Residential" | "Commercial" | "Bespoke";
  tagline: string;
  summary: string;
  description: string;
  deliverables: string[];
  process_notes: string;
  hero_image: string;
  gallery_images: string[];
  is_available: boolean;
  is_featured: boolean;
  sort_order: number;
  seo_title: string;
  seo_description: string;
  canonical_url: string;
  og_image: string;
  image_alt: string;
  robots_index: boolean;
  created_at: string;
  updated_at: string;
}

export interface GalleryImage {
  url: string;
  alt: string;
  caption?: string;
}

export interface ProjectItem {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  category: "Residential" | "Commercial";
  project_type: string;
  location: string;
  area_sqft: string;
  year: string;
  summary: string;
  description: string;
  design_concept: string;
  materials_finishes: string[];
  cover_image: string;
  cover_image_alt: string;
  gallery_images: GalleryImage[];
  before_image: string;
  after_image: string;
  is_featured: boolean;
  status: "draft" | "published";
  sort_order: number;
  seo_title: string;
  seo_description: string;
  canonical_url: string;
  og_image: string;
  robots_index: boolean;
  created_at: string;
  updated_at: string;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  author_name: string;
  author_role: string;
  featured_image: string;
  featured_image_alt: string;
  reading_time_minutes: number;
  status: "draft" | "scheduled" | "published";
  published_at: string | null;
  scheduled_for: string | null;
  seo_title: string;
  seo_description: string;
  canonical_url: string;
  og_image: string;
  robots_index: boolean;
  created_at: string;
  updated_at: string;
}

export type EnquiryStatus =
  | "New"
  | "Contacted"
  | "Qualified"
  | "Proposal Sent"
  | "Converted"
  | "Lost";

export interface EnquiryHistoryItem {
  at: string;
  by: string;
  action: string;
  note?: string;
}

export interface Enquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  project_type: string;
  location: string;
  estimated_budget: string;
  message: string;
  source: string;
  status: EnquiryStatus;
  assigned_to: string;
  internal_notes: string;
  history: EnquiryHistoryItem[];
  chat_lead_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface MediaAsset {
  id: string;
  file_name: string;
  url: string;
  mime_type: string;
  file_size: number;
  folder: string;
  alt_text: string;
  caption: string;
  uploaded_by: string;
  created_at: string;
}

export interface SeoPage {
  path: string;
  page_name: string;
  seo_title: string;
  meta_description: string;
  canonical_url: string;
  og_image: string;
  image_alt: string;
  robots_index: boolean;
  structured_data_enabled: boolean;
  updated_at: string;
}

export interface AuditLog {
  id: string;
  actor_id: string;
  actor_email: string;
  action: string;
  resource_type: string;
  resource_id: string;
  details: Record<string, unknown>;
  ip_address: string;
  created_at: string;
}

export interface ClientProject {
  id: string;
  client_id: string;
  client_name?: string;
  client_email?: string;
  project_code: string;
  title: string;
  location: string;
  status: string;
  progress_percent: number;
  start_date: string;
  estimated_handover: string;
  lead_designer: string;
  overview: string;
  created_at: string;
  updated_at: string;
}

export interface ClientMilestone {
  id: string;
  client_project_id: string;
  title: string;
  description: string;
  due_date: string;
  status: "Completed" | "In Progress" | "Upcoming";
  sort_order: number;
}

export interface ClientDocument {
  id: string;
  client_project_id: string;
  title: string;
  doc_type: string;
  file_url: string;
  notes: string;
  created_at: string;
}

export interface ClientMaterial {
  id: string;
  client_project_id: string;
  room: string;
  category: string;
  material_name: string;
  finish: string;
  supplier: string;
  status: "Pending Approval" | "Approved" | "Revision Requested";
  image_url: string;
  updated_at: string;
}

export interface ClientUpdate {
  id: string;
  client_project_id: string;
  title: string;
  body: string;
  author_name: string;
  created_at: string;
}

export interface ClientMessage {
  id: string;
  client_project_id: string;
  sender_id: string;
  sender_name: string;
  sender_role: "client" | "studio";
  message: string;
  created_at: string;
}

export interface ClientApproval {
  id: string;
  client_project_id: string;
  title: string;
  description: string;
  document_url: string;
  status: "Pending" | "Approved" | "Changes Requested";
  client_comment: string;
  responded_at: string | null;
  created_at: string;
}

export interface ClientProjectBundle {
  project: ClientProject;
  milestones: ClientMilestone[];
  documents: ClientDocument[];
  materials: ClientMaterial[];
  updates: ClientUpdate[];
  messages: ClientMessage[];
  approvals: ClientApproval[];
}

export type ChatLeadStatus =
  | "New"
  | "Contacted"
  | "Qualified"
  | "Consultation Scheduled"
  | "Proposal Sent"
  | "Converted"
  | "Lost";

export interface ChatSession {
  id: string;
  customer_id: string | null;
  session_token: string;
  status: "active" | "lead_captured" | "closed";
  consent_given: boolean;
  started_at: string;
  last_message_at: string;
}

export interface ChatMessage {
  id: string;
  session_id: string;
  sender: "user" | "assistant" | "system";
  message: string;
  created_at: string;
}

export interface ChatLead {
  id: string;
  session_id: string;
  customer_name: string;
  phone: string;
  email: string;
  project_type: string;
  location: string;
  property_type: string;
  property_size: string;
  budget: string;
  expected_start_date: string;
  requirements: string;
  lead_status: ChatLeadStatus;
  assigned_to: string;
  internal_notes: string;
  converted_enquiry_id: string | null;
  notification_sent: boolean;
  created_at: string;
  updated_at: string;
  messages?: ChatMessage[];
}

export interface ChatbotAnalytics {
  totalConversations: number;
  totalLeads: number;
  convertedToEnquiries: number;
  leadConversionRate: number;
  contactCollectionRate: number;
  incompleteConversations: number;
  mostRequestedServices: { service: string; count: number }[];
  dailySeries: { date: string; conversations: number; leads: number }[];
  monthlySeries: { month: string; conversations: number; leads: number }[];
}

export interface AdminNotification {
  id: string;
  type: string;
  title: string;
  message: string;
  link: string;
  is_read: boolean;
  created_at: string;
}
