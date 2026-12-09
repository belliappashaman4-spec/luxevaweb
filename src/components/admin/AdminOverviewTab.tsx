"use client";

import { useEffect, useState } from "react";
import { Activity, Bell, CheckCheck, Database, Globe, Sparkles } from "lucide-react";
import type { AdminNotification, AuditLog, ChatbotAnalytics } from "@/lib/types";

interface OverviewData {
  totalEnquiries: number;
  newEnquiries: number;
  contactedLeads: number;
  qualifiedLeads: number;
  convertedClients: number;
  totalProjects: number;
  publishedProjects: number;
  totalBlogPosts: number;
  publishedBlogPosts: number;
  totalChatLeads: number;
  newChatLeads: number;
  analyticsConnected: boolean;
  gaMeasurementId: string;
  chatAnalytics: ChatbotAnalytics;
  notifications: AdminNotification[];
  recentActivities: AuditLog[];
  databaseMode: string;
}

export function AdminOverviewTab({ onNavigate }: { onNavigate: (tab: string) => void }) {
  const [data, setData] = useState<OverviewData | null>(null);

  async function load() {
    const res = await fetch("/api/admin/overview");
    if (res.ok) setData(await res.json());
  }

  useEffect(() => {
    void load();
  }, []);

  async function markRead() {
    await fetch("/api/admin/overview", { method: "POST" });
    await load();
  }

  if (!data) {
    return <div className="py-16 text-sm text-muted">Loading studio intelligence...</div>;
  }

  const kpis = [
    { label: "Total Enquiries", value: data.totalEnquiries, sub: `${data.newEnquiries} new awaiting review`, tab: "enquiries" },
    { label: "Contacted Leads", value: data.contactedLeads, sub: "Active studio outreach", tab: "enquiries" },
    { label: "Qualified Leads", value: data.qualifiedLeads, sub: "Ready for consultation / proposal", tab: "enquiries" },
    { label: "Converted Clients", value: data.convertedClients, sub: "Active residential & commercial", tab: "clients" },
    { label: "Portfolio Projects", value: `${data.publishedProjects} / ${data.totalProjects}`, sub: "Published vs total archive", tab: "projects" },
    { label: "AI Chatbot Leads", value: data.totalChatLeads, sub: `${data.chatAnalytics.leadConversionRate}% chat conversion`, tab: "chatbot" },
  ];

  const unreadCount = data.notifications.filter((n) => !n.is_read).length;

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 border-b border-charcoal/12 pb-6 md:flex-row md:items-end">
        <div>
          <p className="eyebrow">Executive Summary</p>
          <h1 className="font-editorial mt-1 text-3xl font-light md:text-4xl">
            LuxevaCare Studio Overview
          </h1>
        </div>
        <div className="inline-flex items-center gap-2 border border-charcoal/12 bg-white px-4 py-2 text-xs text-muted">
          <Database className="h-3.5 w-3.5 text-bronze" />
          <span>{data.databaseMode}</span>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {kpis.map((k) => (
          <button
            key={k.label}
            type="button"
            onClick={() => onNavigate(k.tab)}
            className="border border-charcoal/12 bg-white p-6 text-left transition-colors hover:border-bronze"
          >
            <p className="text-[10px] uppercase tracking-[0.2em] text-bronze">{k.label}</p>
            <p className="font-editorial mt-2 text-4xl font-light text-charcoal">{k.value}</p>
            <p className="mt-2 text-xs text-muted">{k.sub}</p>
          </button>
        ))}
      </div>

      {/* Traffic & Notifications */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Notifications */}
        <div className="border border-charcoal/12 bg-white p-6 lg:col-span-6">
          <div className="flex items-center justify-between border-b border-charcoal/10 pb-4">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-bronze" />
              <h2 className="font-editorial text-2xl font-light">
                Live Alerts {unreadCount > 0 && <span className="text-bronze">({unreadCount})</span>}
              </h2>
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markRead}
                className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.18em] text-muted hover:text-charcoal"
              >
                <CheckCheck className="h-3.5 w-3.5" /> Mark Read
              </button>
            )}
          </div>
          <div className="mt-4 max-h-72 divide-y divide-charcoal/10 overflow-y-auto">
            {data.notifications.length === 0 ? (
              <p className="py-8 text-xs text-muted">No notifications yet.</p>
            ) : (
              data.notifications.map((n) => (
                <div
                  key={n.id}
                  className={`py-3.5 text-xs ${n.is_read ? "opacity-65" : "font-medium"}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-charcoal">{n.title}</span>
                    <span className="text-[10px] text-muted">{n.created_at.slice(0, 10)}</span>
                  </div>
                  <p className="mt-1 font-normal text-muted">{n.message}</p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Analytics Connection + Recent Activity */}
        <div className="space-y-6 lg:col-span-6">
          <div className="border border-charcoal/12 bg-white p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Globe className="h-4 w-4 text-bronze" />
                <h2 className="font-editorial text-2xl font-light">Website Traffic Overview</h2>
              </div>
              <span
                className={`px-2.5 py-1 text-[10px] uppercase tracking-[0.18em] ${
                  data.analyticsConnected
                    ? "bg-emerald-900/10 text-emerald-900"
                    : "bg-stone-warm text-muted"
                }`}
              >
                {data.analyticsConnected ? "GA4 Connected" : "Awaiting GA4 ID"}
              </span>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-muted">
              {data.analyticsConnected
                ? `Google Analytics (${data.gaMeasurementId}) is actively tracking visitor sessions, consultation funnels, and portfolio engagement.`
                : "Connect your Google Analytics Measurement ID (G-XXXXXXXXXX) in Website Settings to activate real-time traffic tracking without touching source code."}
            </p>
            <div className="mt-4 flex items-center gap-4 border-t border-charcoal/10 pt-4 text-xs">
              <span className="inline-flex items-center gap-1.5 text-bronze">
                <Sparkles className="h-3.5 w-3.5" />
                {data.chatAnalytics.totalConversations} AI Concierge Sessions Logged
              </span>
              <span className="text-muted">·</span>
              <span className="text-muted">
                {data.publishedBlogPosts} Published Journal Essays
              </span>
            </div>
          </div>

          <div className="border border-charcoal/12 bg-white p-6">
            <div className="flex items-center gap-2 border-b border-charcoal/10 pb-3">
              <Activity className="h-4 w-4 text-bronze" />
              <h2 className="font-editorial text-2xl font-light">Recent Studio Activity</h2>
            </div>
            <div className="mt-3 max-h-52 divide-y divide-charcoal/10 overflow-y-auto text-xs">
              {data.recentActivities.length === 0 ? (
                <p className="py-6 text-muted">Recent admin actions will appear here.</p>
              ) : (
                data.recentActivities.map((log) => (
                  <div key={log.id} className="flex items-center justify-between gap-4 py-2.5">
                    <div>
                      <span className="font-medium text-charcoal">{log.action}</span>
                      <span className="ml-2 text-muted">({log.resource_type})</span>
                      <p className="text-[11px] text-muted">{log.actor_email}</p>
                    </div>
                    <span className="shrink-0 text-[10px] text-muted">
                      {log.created_at.slice(0, 16).replace("T", " ")}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
