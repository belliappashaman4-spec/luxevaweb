"use client";

import { useEffect, useState } from "react";
import { ArrowRightCircle, Download, Mail, MessageCircle, Phone, Sparkles } from "lucide-react";
import type { ChatbotAnalytics, ChatLead, ChatLeadStatus } from "@/lib/types";

const CHAT_STATUSES: ChatLeadStatus[] = [
  "New",
  "Contacted",
  "Qualified",
  "Consultation Scheduled",
  "Proposal Sent",
  "Converted",
  "Lost",
];

export function AdminChatbotTab() {
  const [leads, setLeads] = useState<ChatLead[]>([]);
  const [analytics, setAnalytics] = useState<ChatbotAnalytics | null>(null);
  const [selected, setSelected] = useState<ChatLead | null>(null);
  const [notes, setNotes] = useState("");
  const [assignee, setAssignee] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  async function load() {
    const res = await fetch("/api/admin/chatbot");
    if (res.ok) {
      const data = await res.json();
      setLeads(data.leads || []);
      setAnalytics(data.analytics || null);
      if (selected) {
        const refreshed = (data.leads || []).find((l: ChatLead) => l.id === selected.id);
        if (refreshed) setSelected(refreshed);
      }
    }
  }

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function pickLead(l: ChatLead) {
    setSelected(l);
    setNotes(l.internal_notes || "");
    setAssignee(l.assigned_to || "");
    setNotice("");
  }

  async function updateLead(patch: Partial<Pick<ChatLead, "lead_status" | "assigned_to" | "internal_notes">>) {
    if (!selected) return;
    setBusy(true);
    try {
      const res = await fetch("/api/admin/chatbot", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: selected.id, ...patch }),
      });
      if (res.ok) {
        setNotice("Chatbot lead updated.");
        await load();
      }
    } finally {
      setBusy(false);
    }
  }

  async function convertToEnquiry() {
    if (!selected) return;
    setBusy(true);
    try {
      const res = await fetch("/api/admin/chatbot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "convert", leadId: selected.id }),
      });
      if (res.ok) {
        setNotice("Lead converted into a formal Project Enquiry in Enquiry Management.");
        await load();
      }
    } finally {
      setBusy(false);
    }
  }

  const maxDaily = Math.max(
    1,
    ...(analytics?.dailySeries.map((d) => Math.max(d.conversations, d.leads)) || [1])
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 border-b border-charcoal/12 pb-6 md:flex-row md:items-end">
        <div>
          <p className="eyebrow">AI Design Concierge</p>
          <h1 className="font-editorial mt-1 text-3xl font-light md:text-4xl">
            Chatbot Enquiries & Performance Analytics
          </h1>
        </div>
        <a
          href="/api/admin/chatbot?export=csv"
          className="inline-flex items-center gap-2 bg-charcoal px-5 py-2.5 text-[11px] uppercase tracking-[0.2em] text-ivory hover:bg-bronze"
        >
          <Download className="h-3.5 w-3.5" /> Export Chatbot Leads
        </a>
      </div>

      {/* Section 13I Analytics KPIs */}
      {analytics && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
            {[
              { label: "Conversations", value: analytics.totalConversations },
              { label: "Leads Generated", value: analytics.totalLeads },
              { label: "Converted Enquiries", value: analytics.convertedToEnquiries },
              { label: "Lead Conversion", value: `${analytics.leadConversionRate}%` },
              { label: "Contact Rate", value: `${analytics.contactCollectionRate}%` },
              { label: "Incomplete Chats", value: analytics.incompleteConversations },
            ].map((stat) => (
              <div key={stat.label} className="border border-charcoal/12 bg-white p-4">
                <p className="text-[10px] uppercase tracking-[0.16em] text-bronze">{stat.label}</p>
                <p className="font-editorial mt-1.5 text-3xl font-light">{stat.value}</p>
              </div>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            {/* 7-Day Activity Bar Visualization */}
            <div className="border border-charcoal/12 bg-white p-6 lg:col-span-7">
              <div className="flex items-center justify-between">
                <p className="text-[11px] uppercase tracking-[0.2em] text-bronze">
                  Daily Conversations vs Leads (Last 7 Days)
                </p>
                <div className="flex items-center gap-4 text-[10px] uppercase tracking-[0.14em] text-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 bg-charcoal" /> Sessions
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 bg-bronze" /> Leads
                  </span>
                </div>
              </div>
              <div className="mt-6 grid grid-cols-7 items-end gap-3 h-36">
                {analytics.dailySeries.map((day) => (
                  <div key={day.date} className="flex h-full flex-col items-center justify-end gap-2">
                    <div className="flex h-28 items-end gap-1">
                      <div
                        title={`${day.conversations} conversations`}
                        className="w-3 bg-charcoal/85 transition-all"
                        style={{ height: `${Math.max(4, (day.conversations / maxDaily) * 100)}%` }}
                      />
                      <div
                        title={`${day.leads} leads`}
                        className="w-3 bg-bronze transition-all"
                        style={{ height: `${Math.max(4, (day.leads / maxDaily) * 100)}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-muted">{day.date.slice(5)}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Most Requested Services */}
            <div className="border border-charcoal/12 bg-white p-6 lg:col-span-5">
              <p className="text-[11px] uppercase tracking-[0.2em] text-bronze">
                Most Requested Services
              </p>
              <div className="mt-5 space-y-3">
                {analytics.mostRequestedServices.length === 0 ? (
                  <p className="text-xs text-muted">Data populates as visitors chat with LuxevaCare.</p>
                ) : (
                  analytics.mostRequestedServices.map((s) => (
                    <div key={s.service}>
                      <div className="flex justify-between text-xs">
                        <span className="text-charcoal">{s.service}</span>
                        <span className="text-muted">{s.count}</span>
                      </div>
                      <div className="mt-1 h-1.5 w-full bg-stone-warm">
                        <div
                          className="h-full bg-bronze"
                          style={{
                            width: `${Math.min(100, (s.count / Math.max(1, analytics.totalLeads)) * 100)}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Chatbot Leads Table + Full Conversation Transcript Viewer */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="overflow-x-auto border border-charcoal/12 bg-white lg:col-span-6">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-charcoal/12 bg-ivory text-[10px] uppercase tracking-[0.18em] text-muted">
              <tr>
                <th className="px-4 py-3">Visitor / Contact</th>
                <th className="px-4 py-3">Service & Location</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Msgs</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-charcoal/10">
              {leads.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-12 text-center text-muted">
                    No chatbot conversations captured yet. Try messaging the Consult Studio widget!
                  </td>
                </tr>
              ) : (
                leads.map((l) => (
                  <tr
                    key={l.id}
                    onClick={() => pickLead(l)}
                    className={`cursor-pointer hover:bg-ivory/70 ${
                      selected?.id === l.id ? "bg-ivory-deep" : ""
                    }`}
                  >
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-charcoal">
                        {l.customer_name || "Anonymous Visitor"}
                      </p>
                      <p className="text-[11px] text-muted">{l.phone || l.email || "No contact yet"}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="text-charcoal">{l.project_type || "Exploring"}</p>
                      <p className="text-[11px] text-muted">
                        {l.location || "Bengaluru"} {l.budget ? `· ${l.budget}` : ""}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="border border-bronze/35 bg-bronze/10 px-2 py-0.5 text-[10px] uppercase tracking-[0.12em] text-bronze-dark">
                        {l.lead_status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-muted">{l.messages?.length || 0}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Selected Lead + Full Transcript */}
        <div className="border border-charcoal/12 bg-white p-6 lg:col-span-6">
          {!selected ? (
            <div className="flex h-full flex-col items-center justify-center py-16 text-center text-xs text-muted">
              <Sparkles className="mb-3 h-6 w-6 text-bronze" />
              Select a chatbot conversation to inspect customer details, full transcript, and lead actions.
            </div>
          ) : (
            <div className="space-y-5 text-xs">
              {notice && (
                <div className="border border-emerald-900/20 bg-emerald-50 px-3 py-2 text-emerald-950">
                  {notice}
                </div>
              )}

              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-charcoal/10 pb-4">
                <div>
                  <h2 className="font-editorial text-2xl font-light">
                    {selected.customer_name || "Anonymous Visitor"}
                  </h2>
                  <p className="mt-1 text-muted">
                    {selected.phone || "No phone"} · {selected.email || "No email"}
                  </p>
                </div>

                {/* Direct Reply Channels */}
                <div className="flex flex-wrap gap-2">
                  {selected.phone && (
                    <>
                      <a
                        href={`tel:${selected.phone.replace(/\s+/g, "")}`}
                        className="inline-flex items-center gap-1 border border-charcoal/20 px-2.5 py-1.5 hover:border-bronze"
                      >
                        <Phone className="h-3 w-3" /> Call
                      </a>
                      <a
                        href={`https://wa.me/${selected.phone.replace(/[^0-9]/g, "")}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 border border-charcoal/20 px-2.5 py-1.5 hover:border-bronze"
                      >
                        <MessageCircle className="h-3 w-3" /> WhatsApp
                      </a>
                    </>
                  )}
                  {selected.email && (
                    <a
                      href={`mailto:${selected.email}`}
                      className="inline-flex items-center gap-1 border border-charcoal/20 px-2.5 py-1.5 hover:border-bronze"
                    >
                      <Mail className="h-3 w-3" /> Email
                    </a>
                  )}
                </div>
              </div>

              {/* Structured Captured Metadata */}
              <div className="grid grid-cols-2 gap-3 bg-ivory p-4 sm:grid-cols-3">
                <div>
                  <span className="block text-[10px] uppercase text-muted">Service</span>
                  <span>{selected.project_type || "—"}</span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase text-muted">Location</span>
                  <span>{selected.location || "—"}</span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase text-muted">Budget</span>
                  <span>{selected.budget || "—"}</span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase text-muted">Property</span>
                  <span>
                    {selected.property_type || "—"} {selected.property_size}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase text-muted">Start Date</span>
                  <span>{selected.expected_start_date || "—"}</span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase text-muted">Captured</span>
                  <span>{selected.created_at.slice(0, 10)}</span>
                </div>
              </div>

              {/* Full Conversation Transcript */}
              <div>
                <p className="mb-2 text-[10px] uppercase tracking-[0.18em] text-bronze">
                  Complete Conversation Transcript
                </p>
                <div className="max-h-60 space-y-2.5 overflow-y-auto border border-charcoal/10 bg-ivory/40 p-4">
                  {(selected.messages || []).map((m) => (
                    <div
                      key={m.id}
                      className={`flex ${m.sender === "user" ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[85%] whitespace-pre-line px-3 py-2 text-[12px] ${
                          m.sender === "user"
                            ? "bg-charcoal text-ivory"
                            : "border border-charcoal/10 bg-white text-charcoal"
                        }`}
                      >
                        <span className="mb-0.5 block text-[9px] uppercase tracking-[0.14em] opacity-60">
                          {m.sender} · {m.created_at.slice(11, 16)}
                        </span>
                        {m.message}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Lead Status & Convert Action */}
              <div>
                <p className="mb-1.5 text-[10px] uppercase tracking-[0.18em] text-muted">
                  Lead Status
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {CHAT_STATUSES.map((st) => (
                    <button
                      key={st}
                      type="button"
                      disabled={busy}
                      onClick={() => updateLead({ lead_status: st })}
                      className={`px-2.5 py-1 text-[10px] uppercase tracking-[0.12em] ${
                        selected.lead_status === st
                          ? "bg-charcoal text-ivory"
                          : "border border-charcoal/15 text-charcoal hover:border-bronze"
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  value={assignee}
                  onChange={(e) => setAssignee(e.target.value)}
                  placeholder="Assign team member..."
                  className="border border-charcoal/15 px-3 py-2 outline-none focus:border-bronze"
                />
                <button
                  type="button"
                  disabled={busy || Boolean(selected.converted_enquiry_id)}
                  onClick={convertToEnquiry}
                  className="inline-flex items-center justify-center gap-2 border border-bronze bg-bronze/10 px-3 py-2 text-[10px] font-medium uppercase tracking-[0.16em] text-bronze-dark hover:bg-bronze hover:text-ivory disabled:opacity-50"
                >
                  <ArrowRightCircle className="h-3.5 w-3.5" />
                  {selected.converted_enquiry_id ? "Converted to Enquiry" : "Convert to Project Enquiry"}
                </button>
              </div>

              <textarea
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Internal consultant notes..."
                className="w-full border border-charcoal/15 p-3 outline-none focus:border-bronze"
              />

              <button
                type="button"
                disabled={busy}
                onClick={() => updateLead({ assigned_to: assignee, internal_notes: notes })}
                className="w-full bg-charcoal py-3 text-[11px] uppercase tracking-[0.2em] text-ivory hover:bg-bronze"
              >
                Save Notes & Assignment
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
