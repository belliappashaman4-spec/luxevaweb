"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Clock,
  FileText,
  Layers,
  LogOut,
  MessageSquare,
  Send,
  Sparkles,
} from "lucide-react";
import type { ClientProjectBundle, UserProfile } from "@/lib/types";

export function ClientPortalApp({
  client,
  initialBundles,
}: {
  client: UserProfile;
  initialBundles: ClientProjectBundle[];
}) {
  const router = useRouter();
  const [bundles, setBundles] = useState<ClientProjectBundle[]>(initialBundles);
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [activeTab, setActiveTab] = useState<
    "overview" | "approvals" | "materials" | "documents" | "messages"
  >("overview");
  const [messageText, setMessageText] = useState("");
  const [approvalComments, setApprovalComments] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  const active = bundles[selectedIdx];

  async function refreshPortal() {
    const res = await fetch("/api/client-portal");
    if (res.ok) {
      const data = await res.json();
      setBundles(data.projects || []);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.refresh();
  }

  async function sendClientMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!active || !messageText.trim() || busy) return;
    setBusy(true);
    try {
      const res = await fetch("/api/client-portal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId: active.project.id,
          action: "send_message",
          message: messageText.trim(),
        }),
      });
      if (res.ok) {
        setMessageText("");
        await refreshPortal();
      }
    } finally {
      setBusy(false);
    }
  }

  async function respondApproval(approvalId: string, status: "Approved" | "Changes Requested") {
    if (!active || busy) return;
    setBusy(true);
    setNotice("");
    try {
      const res = await fetch("/api/client-portal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId: active.project.id,
          action: "respond_approval",
          approvalId,
          status,
          comment: approvalComments[approvalId] || "",
        }),
      });
      if (res.ok) {
        setNotice(`Approval updated to "${status}". Your design team has been notified.`);
        await refreshPortal();
      }
    } finally {
      setBusy(false);
    }
  }

  async function respondMaterial(materialId: string, status: "Approved" | "Revision Requested") {
    if (!active || busy) return;
    setBusy(true);
    try {
      const res = await fetch("/api/client-portal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId: active.project.id,
          action: "respond_material",
          materialId,
          status,
        }),
      });
      if (res.ok) {
        setNotice(`Material selection marked as "${status}".`);
        await refreshPortal();
      }
    } finally {
      setBusy(false);
    }
  }

  const pendingApprovalCount = active
    ? active.approvals.filter((a) => a.status === "Pending").length
    : 0;

  return (
    <div className="min-h-screen bg-ivory text-charcoal">
      {/* Top Luxury Studio Bar */}
      <header className="border-b border-charcoal/10 bg-obsidian text-ivory">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-6 py-4 md:px-12">
          <div className="flex items-center gap-3.5">
            <div className="relative h-9 w-9 bg-ivory p-1">
              <Image
                src="/images/luxevacare-logo.png"
                alt="LuxevaCare"
                fill
                sizes="36px"
                className="object-contain p-0.5"
              />
            </div>
            <div>
              <p className="font-editorial text-xl tracking-[0.06em] uppercase">LuxevaCare</p>
              <p className="text-[10px] uppercase tracking-[0.22em] text-bronze-light">
                Private Client Portal
              </p>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="hidden text-right sm:block">
              <p className="text-xs font-medium text-ivory">{client.full_name}</p>
              <p className="text-[11px] text-ivory/55">{client.email}</p>
            </div>
            <Link
              href="/"
              className="hidden text-[11px] uppercase tracking-[0.18em] text-ivory/70 hover:text-ivory md:inline"
            >
              Website
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 border border-ivory/25 px-3.5 py-2 text-[10px] uppercase tracking-[0.2em] text-ivory hover:border-bronze hover:text-bronze-light"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1440px] px-6 py-10 md:px-12">
        {!active ? (
          <div className="border border-charcoal/12 bg-white p-14 text-center">
            <p className="eyebrow">Welcome, {client.full_name}</p>
            <h1 className="font-editorial mt-3 text-3xl font-light">
              Your studio project workspace is being prepared.
            </h1>
            <p className="mt-3 text-sm text-muted">
              Once your project lead publishes your residence details, milestones and presentations
              will appear here.
            </p>
          </div>
        ) : (
          <>
            {/* Multi-project switcher if client has >1 project */}
            {bundles.length > 1 && (
              <div className="mb-6 flex flex-wrap gap-2">
                {bundles.map((b, i) => (
                  <button
                    key={b.project.id}
                    type="button"
                    onClick={() => setSelectedIdx(i)}
                    className={`px-4 py-2 text-xs uppercase tracking-[0.16em] ${
                      i === selectedIdx
                        ? "bg-charcoal text-ivory"
                        : "border border-charcoal/15 bg-white text-charcoal"
                    }`}
                  >
                    {b.project.project_code} · {b.project.title}
                  </button>
                ))}
              </div>
            )}

            {/* Project Header Banner */}
            <div className="border border-charcoal/12 bg-white p-8 md:p-10">
              <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
                <div>
                  <p className="eyebrow">
                    {active.project.project_code} · {active.project.location}
                  </p>
                  <h1 className="font-editorial mt-2 text-3xl font-light md:text-5xl">
                    {active.project.title}
                  </h1>
                  <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
                    {active.project.overview}
                  </p>
                </div>

                <div className="min-w-[260px] border-t border-charcoal/10 pt-5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
                  <div className="flex items-center justify-between text-xs">
                    <span className="uppercase tracking-[0.18em] text-bronze">
                      {active.project.status}
                    </span>
                    <span className="font-editorial text-2xl">
                      {active.project.progress_percent}%
                    </span>
                  </div>
                  <div className="mt-2 h-1.5 w-full bg-stone-warm">
                    <div
                      className="h-full bg-bronze transition-all duration-500"
                      style={{ width: `${active.project.progress_percent}%` }}
                    />
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-4 text-[11px] text-muted">
                    <div>
                      <span className="block uppercase tracking-[0.16em]">Lead Designer</span>
                      <span className="text-charcoal">{active.project.lead_designer}</span>
                    </div>
                    <div>
                      <span className="block uppercase tracking-[0.16em]">Est. Handover</span>
                      <span className="text-charcoal">
                        {active.project.estimated_handover || "TBC"}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Navigation Tabs */}
              <div className="mt-8 flex flex-wrap gap-2 border-t border-charcoal/10 pt-6">
                {[
                  { key: "overview", label: "Overview & Milestones", icon: Clock },
                  {
                    key: "approvals",
                    label: `Pending Approvals (${pendingApprovalCount})`,
                    icon: CheckCircle2,
                  },
                  { key: "materials", label: "Material Selections", icon: Layers },
                  { key: "documents", label: "Presentations & Files", icon: FileText },
                  { key: "messages", label: "Studio Messages", icon: MessageSquare },
                ].map((t) => {
                  const Icon = t.icon;
                  return (
                    <button
                      key={t.key}
                      type="button"
                      onClick={() => setActiveTab(t.key as typeof activeTab)}
                      className={`inline-flex items-center gap-2 px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.18em] transition-colors ${
                        activeTab === t.key
                          ? "bg-charcoal text-ivory"
                          : "border border-charcoal/12 bg-ivory/60 text-charcoal hover:border-bronze"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {t.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {notice && (
              <div className="mt-6 flex items-center gap-2 border border-emerald-900/20 bg-emerald-50 px-5 py-3 text-xs text-emerald-950">
                <Sparkles className="h-4 w-4 text-emerald-700" />
                <span>{notice}</span>
              </div>
            )}

            {/* TAB: OVERVIEW & MILESTONES */}
            {activeTab === "overview" && (
              <div className="mt-8 grid gap-8 lg:grid-cols-12">
                <div className="border border-charcoal/12 bg-white p-8 lg:col-span-7">
                  <p className="eyebrow">Schedule</p>
                  <h2 className="font-editorial mt-2 text-2xl font-light">Project Milestones</h2>
                  <div className="mt-6 divide-y divide-charcoal/10">
                    {active.milestones.map((m) => (
                      <div key={m.id} className="flex items-start justify-between gap-4 py-5">
                        <div>
                          <p className="font-medium text-charcoal">{m.title}</p>
                          <p className="mt-1 text-xs leading-relaxed text-muted">{m.description}</p>
                        </div>
                        <div className="shrink-0 text-right">
                          <span
                            className={`inline-block px-2.5 py-1 text-[10px] uppercase tracking-[0.18em] ${
                              m.status === "Completed"
                                ? "bg-emerald-900/10 text-emerald-900"
                                : m.status === "In Progress"
                                ? "bg-bronze/15 text-bronze-dark"
                                : "bg-stone-warm text-muted"
                            }`}
                          >
                            {m.status}
                          </span>
                          {m.due_date && (
                            <p className="mt-1 text-[11px] text-muted">{m.due_date}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border border-charcoal/12 bg-white p-8 lg:col-span-5">
                  <p className="eyebrow">Site & Studio Log</p>
                  <h2 className="font-editorial mt-2 text-2xl font-light">Important Updates</h2>
                  <div className="mt-6 space-y-6">
                    {active.updates.map((u) => (
                      <div key={u.id} className="border-l-2 border-bronze pl-4">
                        <p className="text-sm font-medium text-charcoal">{u.title}</p>
                        <p className="mt-1.5 text-xs leading-relaxed text-muted">{u.body}</p>
                        <p className="mt-2 text-[10px] uppercase tracking-[0.18em] text-bronze">
                          {u.author_name} · {u.created_at.slice(0, 10)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB: PENDING APPROVALS */}
            {activeTab === "approvals" && (
              <div className="mt-8 grid gap-6 md:grid-cols-2">
                {active.approvals.map((app) => (
                  <div
                    key={app.id}
                    className="flex flex-col justify-between border border-charcoal/12 bg-white p-7"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] uppercase tracking-[0.2em] text-bronze">
                          Client Sign-Off
                        </span>
                        <span
                          className={`px-2.5 py-1 text-[10px] uppercase tracking-[0.18em] ${
                            app.status === "Approved"
                              ? "bg-emerald-900/10 text-emerald-900"
                              : app.status === "Changes Requested"
                              ? "bg-amber-900/10 text-amber-900"
                              : "bg-charcoal text-ivory"
                          }`}
                        >
                          {app.status}
                        </span>
                      </div>
                      <h3 className="font-editorial mt-3 text-2xl font-light">{app.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-muted">{app.description}</p>
                      {app.document_url && (
                        <div className="relative mt-4 aspect-[16/9] overflow-hidden bg-stone-warm">
                          <Image
                            src={app.document_url}
                            alt={app.title}
                            fill
                            sizes="50vw"
                            className="object-cover"
                          />
                        </div>
                      )}
                      {app.client_comment && (
                        <p className="mt-3 bg-ivory p-3 text-xs text-charcoal">
                          Your note: “{app.client_comment}”
                        </p>
                      )}
                    </div>

                    <div className="mt-6 space-y-3 border-t border-charcoal/10 pt-5">
                      <input
                        type="text"
                        placeholder="Optional comment for your designer..."
                        value={approvalComments[app.id] || ""}
                        onChange={(e) =>
                          setApprovalComments({ ...approvalComments, [app.id]: e.target.value })
                        }
                        className="w-full border border-charcoal/15 px-3 py-2 text-xs outline-none focus:border-bronze"
                      />
                      <div className="flex gap-3">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => respondApproval(app.id, "Approved")}
                          className="flex-1 bg-charcoal py-2.5 text-[11px] uppercase tracking-[0.18em] text-ivory hover:bg-bronze disabled:opacity-50"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => respondApproval(app.id, "Changes Requested")}
                          className="flex-1 border border-charcoal/25 py-2.5 text-[11px] uppercase tracking-[0.18em] text-charcoal hover:border-bronze"
                        >
                          Request Changes
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* TAB: MATERIAL SELECTIONS */}
            {activeTab === "materials" && (
              <div className="mt-8 grid gap-6 md:grid-cols-3">
                {active.materials.map((mat) => (
                  <div key={mat.id} className="border border-charcoal/12 bg-white p-6">
                    {mat.image_url && (
                      <div className="relative mb-4 aspect-[4/3] overflow-hidden bg-stone-warm">
                        <Image
                          src={mat.image_url}
                          alt={mat.material_name}
                          fill
                          sizes="33vw"
                          className="object-cover"
                        />
                      </div>
                    )}
                    <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.18em]">
                      <span className="text-bronze">
                        {mat.room} · {mat.category}
                      </span>
                      <span className="text-muted">{mat.status}</span>
                    </div>
                    <h3 className="font-editorial mt-2 text-2xl font-light">{mat.material_name}</h3>
                    <p className="mt-1 text-xs text-muted">
                      Finish: {mat.finish} · {mat.supplier}
                    </p>
                    <div className="mt-5 flex gap-2">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => respondMaterial(mat.id, "Approved")}
                        className="flex-1 bg-charcoal py-2 text-[10px] uppercase tracking-[0.18em] text-ivory hover:bg-bronze"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => respondMaterial(mat.id, "Revision Requested")}
                        className="flex-1 border border-charcoal/20 py-2 text-[10px] uppercase tracking-[0.18em] text-charcoal hover:border-bronze"
                      >
                        Revise
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* TAB: DOCUMENTS & PRESENTATIONS */}
            {activeTab === "documents" && (
              <div className="mt-8 grid gap-6 md:grid-cols-3">
                {active.documents.map((doc) => (
                  <div key={doc.id} className="border border-charcoal/12 bg-white p-6">
                    <span className="text-[10px] uppercase tracking-[0.2em] text-bronze">
                      {doc.doc_type}
                    </span>
                    <h3 className="font-editorial mt-2 text-2xl font-light">{doc.title}</h3>
                    <p className="mt-2 text-xs leading-relaxed text-muted">{doc.notes}</p>
                    <a
                      href={doc.file_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-5 inline-flex items-center gap-2 border-b border-charcoal pb-1 text-[11px] uppercase tracking-[0.2em] hover:border-bronze hover:text-bronze"
                    >
                      Open / Download File →
                    </a>
                  </div>
                ))}
              </div>
            )}

            {/* TAB: PRIVATE STUDIO MESSAGES */}
            {activeTab === "messages" && (
              <div className="mt-8 border border-charcoal/12 bg-white p-8">
                <p className="eyebrow">Direct Communication</p>
                <h2 className="font-editorial mt-1 text-2xl font-light">
                  Messages With Your Design Team
                </h2>
                <div className="mt-6 max-h-[420px] space-y-4 overflow-y-auto border-y border-charcoal/10 py-6">
                  {active.messages.map((m) => (
                    <div
                      key={m.id}
                      className={`flex ${m.sender_role === "client" ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-lg px-5 py-3.5 text-sm ${
                          m.sender_role === "client"
                            ? "bg-charcoal text-ivory"
                            : "border border-charcoal/12 bg-ivory text-charcoal"
                        }`}
                      >
                        <p className="mb-1 text-[10px] uppercase tracking-[0.16em] opacity-65">
                          {m.sender_name}
                        </p>
                        <p className="leading-relaxed">{m.message}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <form onSubmit={sendClientMessage} className="mt-6 flex gap-3">
                  <input
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    placeholder="Write a message to your project architect..."
                    className="flex-1 border border-charcoal/15 px-4 py-3 text-sm outline-none focus:border-bronze"
                  />
                  <button
                    type="submit"
                    disabled={busy || !messageText.trim()}
                    className="inline-flex items-center gap-2 bg-charcoal px-6 py-3 text-[11px] uppercase tracking-[0.2em] text-ivory hover:bg-bronze disabled:opacity-50"
                  >
                    Send <Send className="h-3.5 w-3.5" />
                  </button>
                </form>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
