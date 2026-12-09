"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  Briefcase,
  FileEdit,
  Globe,
  Image as ImageIcon,
  Inbox,
  KeyRound,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareText,
  Settings,
  Users,
  X,
} from "lucide-react";
import type { UserProfile } from "@/lib/types";
import { AdminOverviewTab } from "./AdminOverviewTab";
import { AdminEnquiriesTab } from "./AdminEnquiriesTab";
import { AdminChatbotTab } from "./AdminChatbotTab";
import { AdminProjectsTab } from "./AdminProjectsTab";
import { AdminContentTab, AdminServicesTab } from "./AdminContentServicesTab";
import { AdminBlogTab, AdminMediaTab, AdminSeoTab } from "./AdminBlogMediaSeoTab";
import {
  AdminClientsTab,
  AdminSettingsTab,
  AdminUsersTab,
} from "./AdminSettingsUsersClientsTab";

const NAV_ITEMS = [
  { key: "overview", label: "Dashboard Overview", icon: LayoutDashboard },
  { key: "enquiries", label: "Enquiries", icon: Inbox },
  { key: "chatbot", label: "Chatbot Enquiries", icon: MessageSquareText },
  { key: "projects", label: "Projects", icon: Briefcase },
  { key: "services", label: "Services", icon: Layers },
  { key: "content", label: "Website Content", icon: FileEdit },
  { key: "blog", label: "Design Journal", icon: BookOpen },
  { key: "media", label: "Media Library", icon: ImageIcon },
  { key: "seo", label: "SEO Management", icon: Globe },
  { key: "clients", label: "Client Portals", icon: KeyRound },
  { key: "settings", label: "Website Settings", icon: Settings },
  { key: "users", label: "Admin Users & Audit", icon: Users },
];

export function AdminShell({
  user,
  permissions,
  initialTab = "overview",
}: {
  user: UserProfile;
  permissions: string[];
  initialTab?: string;
}) {
  const router = useRouter();
  const allowedNav = NAV_ITEMS.filter((item) => permissions.includes(item.key));
  const [activeTab, setActiveTab] = useState(
    allowedNav.some((i) => i.key === initialTab) ? initialTab : allowedNav[0]?.key || "overview"
  );
  const [mobileMenu, setMobileMenu] = useState(false);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.refresh();
  }

  return (
    <div className="flex min-h-screen bg-ivory text-charcoal">
      {/* Desktop Obsidian Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col justify-between bg-obsidian text-ivory lg:flex">
        <div>
          <div className="flex items-center gap-3 border-b border-ivory/10 px-6 py-5">
            <div className="relative h-8 w-8 bg-ivory p-1">
              <Image
                src="/images/luxevacare-logo.png"
                alt="LuxevaCare"
                fill
                sizes="32px"
                className="object-contain p-0.5"
              />
            </div>
            <div>
              <p className="font-editorial text-lg tracking-[0.08em] uppercase">LuxevaCare</p>
              <p className="text-[9px] uppercase tracking-[0.24em] text-bronze-light">
                Studio Admin
              </p>
            </div>
          </div>

          <nav className="space-y-0.5 px-3 py-5">
            {allowedNav.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setActiveTab(item.key)}
                  className={`flex w-full items-center gap-3 px-3.5 py-2.5 text-left text-xs transition-colors ${
                    active
                      ? "bg-bronze text-ivory font-medium"
                      : "text-ivory/70 hover:bg-ivory/5 hover:text-ivory"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="border-t border-ivory/10 p-5 text-xs">
          <p className="font-medium text-ivory">{user.full_name}</p>
          <p className="mt-0.5 text-[10px] uppercase tracking-[0.18em] text-bronze-light">
            {user.role.replace("_", " ")}
          </p>
          <div className="mt-4 flex items-center justify-between gap-2">
            <Link href="/" className="text-[11px] text-ivory/65 hover:text-ivory">
              View Site →
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 text-[11px] text-ivory/75 hover:text-bronze-light"
            >
              <LogOut className="h-3.5 w-3.5" /> Logout
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col">
        {/* Mobile Admin Topbar */}
        <header className="flex items-center justify-between bg-obsidian px-5 py-4 text-ivory lg:hidden">
          <span className="font-editorial text-lg uppercase tracking-[0.08em]">
            LuxevaCare Admin
          </span>
          <button
            type="button"
            onClick={() => setMobileMenu((m) => !m)}
            aria-label="Toggle admin menu"
          >
            {mobileMenu ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </header>

        {mobileMenu && (
          <div className="border-b border-ivory/10 bg-obsidian px-4 pb-4 text-ivory lg:hidden">
            <div className="grid grid-cols-2 gap-1.5">
              {allowedNav.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.key);
                    setMobileMenu(false);
                  }}
                  className={`px-3 py-2 text-left text-xs ${
                    activeTab === item.key ? "bg-bronze text-ivory" : "bg-ivory/5 text-ivory/80"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="mt-3 text-xs text-bronze-light underline"
            >
              Sign Out ({user.email})
            </button>
          </div>
        )}

        <main className="flex-1 p-6 md:p-10">
          {activeTab === "overview" && <AdminOverviewTab onNavigate={setActiveTab} />}
          {activeTab === "enquiries" && <AdminEnquiriesTab />}
          {activeTab === "chatbot" && <AdminChatbotTab />}
          {activeTab === "projects" && <AdminProjectsTab />}
          {activeTab === "services" && <AdminServicesTab />}
          {activeTab === "content" && <AdminContentTab />}
          {activeTab === "blog" && <AdminBlogTab />}
          {activeTab === "media" && <AdminMediaTab />}
          {activeTab === "seo" && <AdminSeoTab />}
          {activeTab === "clients" && <AdminClientsTab />}
          {activeTab === "settings" && <AdminSettingsTab />}
          {activeTab === "users" && <AdminUsersTab />}
        </main>
      </div>
    </div>
  );
}
