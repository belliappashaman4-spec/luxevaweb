"use client";

import { useEffect, useState } from "react";
import { Plus, Send, Shield } from "lucide-react";
import type {
  AuditLog,
  ClientProject,
  ClientProjectBundle,
  SiteSettings,
  UserProfile,
  UserRole,
} from "@/lib/types";

// ============================================================================
// WEBSITE SETTINGS (Super Admin Only)
// ============================================================================
export function AdminSettingsTab() {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setSettings(d.settings));
  }, []);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    setNotice("");
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      if (res.ok) setNotice("Website settings updated across live site.");
    } finally {
      setSaving(false);
    }
  }

  if (!settings) return <p className="py-12 text-xs text-muted">Loading settings...</p>;

  const fields: { key: keyof SiteSettings; label: string }[] = [
    { key: "brand_name", label: "Brand Name" },
    { key: "tagline", label: "Brand Tagline" },
    { key: "logo_url", label: "Logo URL" },
    { key: "favicon_url", label: "Favicon URL" },
    { key: "phone", label: "Phone Number" },
    { key: "email", label: "Business Email" },
    { key: "whatsapp_number", label: "WhatsApp Number (digits with country code)" },
    { key: "address", label: "Studio Address" },
    { key: "city", label: "City" },
    { key: "state", label: "State" },
    { key: "postal_code", label: "Postal Code" },
    { key: "google_maps_embed_url", label: "Google Maps Embed URL" },
    { key: "google_maps_link", label: "Google Maps Direct Link" },
    { key: "instagram_url", label: "Instagram URL" },
    { key: "facebook_url", label: "Facebook URL" },
    { key: "linkedin_url", label: "LinkedIn URL" },
    { key: "ga_measurement_id", label: "Google Analytics Measurement ID (G-...)" },
    { key: "gsc_verification", label: "Google Search Console Verification Token" },
  ];

  return (
    <form onSubmit={save} className="space-y-6">
      <div className="flex items-end justify-between border-b border-charcoal/12 pb-6">
        <div>
          <p className="eyebrow">Global Configuration</p>
          <h1 className="font-editorial mt-1 text-3xl font-light md:text-4xl">Website Settings</h1>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="bg-charcoal px-6 py-3 text-[11px] uppercase tracking-[0.2em] text-ivory hover:bg-bronze"
        >
          {saving ? "Saving..." : "Save All Settings"}
        </button>
      </div>

      {notice && <p className="bg-emerald-50 px-4 py-2.5 text-xs text-emerald-950">{notice}</p>}

      <div className="grid gap-5 border border-charcoal/12 bg-white p-6 text-xs md:grid-cols-2">
        {fields.map((f) => (
          <div key={f.key}>
            <label className="mb-1.5 block text-[10px] uppercase tracking-[0.18em] text-muted">
              {f.label}
            </label>
            <input
              value={String(settings[f.key] || "")}
              onChange={(e) => setSettings({ ...settings, [f.key]: e.target.value })}
              className="w-full border border-charcoal/15 px-3 py-2 outline-none focus:border-bronze"
            />
          </div>
        ))}
      </div>
    </form>
  );
}

// ============================================================================
// ADMIN USERS (RBAC) & AUDIT LOGS (Super Admin Only)
// ============================================================================
export function AdminUsersTab() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    role: "content_manager" as UserRole,
    password: "",
    title: "",
  });
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  async function load() {
    const res = await fetch("/api/admin/users");
    if (res.ok) {
      const data = await res.json();
      setUsers(data.users || []);
      setLogs(data.auditLogs || []);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function createUser(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setNotice("");
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Unable to create user.");
    } else {
      setNotice(`Account created for ${data.user.email} (${data.user.role}).`);
      setForm({ full_name: "", email: "", role: "content_manager", password: "", title: "" });
      await load();
    }
  }

  async function toggleActive(u: UserProfile) {
    await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: u.id, is_active: !u.is_active }),
    });
    await load();
  }

  async function updateRole(u: UserProfile, role: UserRole) {
    await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: u.id, role }),
    });
    await load();
  }

  return (
    <div className="space-y-8">
      <div className="border-b border-charcoal/12 pb-6">
        <p className="eyebrow">Access Control & Governance</p>
        <h1 className="font-editorial mt-1 text-3xl font-light md:text-4xl">
          Admin Users & Security Audit Log
        </h1>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Create New User */}
        <form
          onSubmit={createUser}
          className="space-y-4 border border-charcoal/12 bg-white p-6 text-xs lg:col-span-5"
        >
          <div className="flex items-center gap-2 border-b border-charcoal/10 pb-3">
            <Shield className="h-4 w-4 text-bronze" />
            <h2 className="font-editorial text-2xl font-light">Create Role-Based User</h2>
          </div>
          {error && <p className="bg-red-50 p-2.5 text-red-900">{error}</p>}
          {notice && <p className="bg-emerald-50 p-2.5 text-emerald-950">{notice}</p>}

          <input
            required
            placeholder="Full Name"
            value={form.full_name}
            onChange={(e) => setForm({ ...form, full_name: e.target.value })}
            className="w-full border border-charcoal/15 px-3 py-2"
          />
          <input
            required
            type="email"
            placeholder="Email Address"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full border border-charcoal/15 px-3 py-2"
          />
          <select
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value as UserRole })}
            className="w-full border border-charcoal/15 px-3 py-2"
          >
            <option value="super_admin">Super Admin (Full Access)</option>
            <option value="content_manager">Content Manager (Projects, CMS, Blog, Media, SEO)</option>
            <option value="sales_manager">Sales / Enquiry Manager (Enquiries, Chatbot, Clients)</option>
            <option value="client">Client Portal Account</option>
          </select>
          <input
            placeholder="Title (e.g., Senior Architect)"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="w-full border border-charcoal/15 px-3 py-2"
          />
          <input
            required
            type="password"
            minLength={10}
            placeholder="Initial Password (min 10 chars)"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="w-full border border-charcoal/15 px-3 py-2"
          />
          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 bg-charcoal py-3 text-[11px] uppercase tracking-[0.2em] text-ivory hover:bg-bronze"
          >
            <Plus className="h-3.5 w-3.5" /> Provision Account
          </button>
        </form>

        {/* User List */}
        <div className="overflow-x-auto border border-charcoal/12 bg-white lg:col-span-7">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-charcoal/12 bg-ivory text-[10px] uppercase tracking-[0.18em] text-muted">
              <tr>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-charcoal/10">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-3">
                    <p className="font-medium text-charcoal">{u.full_name}</p>
                    <p className="text-[11px] text-muted">{u.email}</p>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={u.role}
                      onChange={(e) => void updateRole(u, e.target.value as UserRole)}
                      className="border border-charcoal/15 px-2 py-1 text-[11px]"
                    >
                      <option value="super_admin">Super Admin</option>
                      <option value="content_manager">Content Manager</option>
                      <option value="sales_manager">Sales Manager</option>
                      <option value="client">Client</option>
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => void toggleActive(u)}
                      className={`px-2.5 py-1 text-[10px] uppercase tracking-[0.16em] ${
                        u.is_active
                          ? "bg-emerald-900/10 text-emerald-900"
                          : "bg-red-900/10 text-red-900"
                      }`}
                    >
                      {u.is_active ? "Active" : "Suspended"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Audit Log */}
      <div className="border border-charcoal/12 bg-white p-6">
        <h2 className="font-editorial text-2xl font-light">Security & Operations Audit Log</h2>
        <div className="mt-4 max-h-64 divide-y divide-charcoal/10 overflow-y-auto text-xs">
          {logs.map((l) => (
            <div key={l.id} className="flex flex-wrap items-center justify-between gap-4 py-2.5">
              <div>
                <span className="font-medium text-charcoal">{l.action}</span>
                <span className="ml-2 text-bronze">{l.resource_type}</span>
                <span className="ml-2 text-muted">by {l.actor_email}</span>
              </div>
              <span className="text-[11px] text-muted">
                {l.created_at.slice(0, 19).replace("T", " ")} · {l.ip_address || "local"}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// CLIENT PORTAL ADMINISTRATION (Super Admin & Sales Manager)
// ============================================================================
export function AdminClientsTab() {
  const [projects, setProjects] = useState<ClientProject[]>([]);
  const [clients, setClients] = useState<UserProfile[]>([]);
  const [selectedBundle, setSelectedBundle] = useState<ClientProjectBundle | null>(null);
  const [inviteForm, setInviteForm] = useState({ full_name: "", email: "", phone: "", password: "" });
  const [projectForm, setProjectForm] = useState({ client_id: "", title: "", location: "Bengaluru", overview: "" });
  const [replyText, setReplyText] = useState("");
  const [updateTitle, setUpdateTitle] = useState("");
  const [updateBody, setUpdateBody] = useState("");
  const [notice, setNotice] = useState("");

  async function load() {
    const res = await fetch("/api/admin/clients");
    if (res.ok) {
      const data = await res.json();
      setProjects(data.projects || []);
      setClients(data.clients || []);
    }
  }

  async function openProject(id: string) {
    const res = await fetch(`/api/admin/clients?projectId=${encodeURIComponent(id)}`);
    if (res.ok) setSelectedBundle((await res.json()).bundle);
  }

  useEffect(() => {
    void load();
  }, []);

  async function inviteClient(e: React.FormEvent) {
    e.preventDefault();
    setNotice("");
    const res = await fetch("/api/admin/clients", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "invite_client", ...inviteForm }),
    });
    const data = await res.json();
    if (res.ok) {
      setNotice(`Client invited: ${data.client.email} can now sign in at /client-portal.`);
      setInviteForm({ full_name: "", email: "", phone: "", password: "" });
      await load();
    } else {
      setNotice(data.error || "Unable to invite client.");
    }
  }

  async function createProject(e: React.FormEvent) {
    e.preventDefault();
    if (!projectForm.client_id || !projectForm.title) return;
    const res = await fetch("/api/admin/clients", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "create_project", ...projectForm }),
    });
    if (res.ok) {
      setNotice("Client portal project created.");
      setProjectForm({ client_id: "", title: "", location: "Bengaluru", overview: "" });
      await load();
    }
  }

  async function postStudioUpdate(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedBundle || !updateTitle) return;
    await fetch("/api/admin/clients", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "add_update",
        client_project_id: selectedBundle.project.id,
        title: updateTitle,
        body: updateBody,
      }),
    });
    setUpdateTitle("");
    setUpdateBody("");
    await openProject(selectedBundle.project.id);
  }

  async function sendStudioMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedBundle || !replyText.trim()) return;
    await fetch("/api/admin/clients", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "send_message",
        client_project_id: selectedBundle.project.id,
        message: replyText.trim(),
      }),
    });
    setReplyText("");
    await openProject(selectedBundle.project.id);
  }

  return (
    <div className="space-y-8">
      <div className="border-b border-charcoal/12 pb-6">
        <p className="eyebrow">Private Client Portals</p>
        <h1 className="font-editorial mt-1 text-3xl font-light md:text-4xl">
          Client Portal Access & Project Workspace
        </h1>
      </div>

      {notice && <p className="bg-emerald-50 px-4 py-2.5 text-xs text-emerald-950">{notice}</p>}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Invite Client */}
        <form onSubmit={inviteClient} className="space-y-3 border border-charcoal/12 bg-white p-6 text-xs">
          <h2 className="font-editorial text-2xl font-light">Invite Client to Portal</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              required
              placeholder="Client Full Name"
              value={inviteForm.full_name}
              onChange={(e) => setInviteForm({ ...inviteForm, full_name: e.target.value })}
              className="border border-charcoal/15 px-3 py-2"
            />
            <input
              required
              type="email"
              placeholder="Client Email"
              value={inviteForm.email}
              onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })}
              className="border border-charcoal/15 px-3 py-2"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              placeholder="Phone"
              value={inviteForm.phone}
              onChange={(e) => setInviteForm({ ...inviteForm, phone: e.target.value })}
              className="border border-charcoal/15 px-3 py-2"
            />
            <input
              required
              type="password"
              minLength={10}
              placeholder="Initial Password (min 10 chars)"
              value={inviteForm.password}
              onChange={(e) => setInviteForm({ ...inviteForm, password: e.target.value })}
              className="border border-charcoal/15 px-3 py-2"
            />
          </div>
          <button
            type="submit"
            className="bg-charcoal px-5 py-2.5 text-[11px] uppercase tracking-[0.2em] text-ivory hover:bg-bronze"
          >
            Provision Client Portal Access
          </button>
        </form>

        {/* Assign Project to Client */}
        <form onSubmit={createProject} className="space-y-3 border border-charcoal/12 bg-white p-6 text-xs">
          <h2 className="font-editorial text-2xl font-light">Create Client Project</h2>
          <select
            required
            value={projectForm.client_id}
            onChange={(e) => setProjectForm({ ...projectForm, client_id: e.target.value })}
            className="w-full border border-charcoal/15 px-3 py-2"
          >
            <option value="">Select Client Account...</option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.full_name} ({c.email})
              </option>
            ))}
          </select>
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              required
              placeholder="Project Title"
              value={projectForm.title}
              onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })}
              className="border border-charcoal/15 px-3 py-2"
            />
            <input
              placeholder="Location"
              value={projectForm.location}
              onChange={(e) => setProjectForm({ ...projectForm, location: e.target.value })}
              className="border border-charcoal/15 px-3 py-2"
            />
          </div>
          <button
            type="submit"
            className="bg-charcoal px-5 py-2.5 text-[11px] uppercase tracking-[0.2em] text-ivory hover:bg-bronze"
          >
            Create Portal Project
          </button>
        </form>
      </div>

      {/* Active Client Projects */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-2.5 lg:col-span-5">
          {projects.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => void openProject(p.id)}
              className={`block w-full border p-4 text-left text-xs ${
                selectedBundle?.project.id === p.id
                  ? "border-bronze bg-ivory-deep"
                  : "border-charcoal/12 bg-white hover:border-charcoal/35"
              }`}
            >
              <div className="flex justify-between">
                <span className="text-[10px] uppercase tracking-[0.18em] text-bronze">
                  {p.project_code}
                </span>
                <span className="font-medium">{p.progress_percent}%</span>
              </div>
              <p className="mt-1 font-medium text-charcoal">{p.title}</p>
              <p className="text-[11px] text-muted">
                {p.client_name} · {p.status}
              </p>
            </button>
          ))}
        </div>

        <div className="border border-charcoal/12 bg-white p-6 text-xs lg:col-span-7">
          {!selectedBundle ? (
            <p className="py-12 text-center text-muted">
              Select a client project to post updates, view approvals, or message the client.
            </p>
          ) : (
            <div className="space-y-6">
              <div>
                <h2 className="font-editorial text-2xl font-light">
                  {selectedBundle.project.title}
                </h2>
                <p className="text-muted">
                  Client: {selectedBundle.project.client_name} ({selectedBundle.project.client_email})
                </p>
              </div>

              <form onSubmit={postStudioUpdate} className="space-y-2.5 border-t border-charcoal/10 pt-4">
                <p className="text-[10px] uppercase tracking-[0.18em] text-bronze">
                  Post Progress Update to Client Portal
                </p>
                <input
                  required
                  placeholder="Update headline"
                  value={updateTitle}
                  onChange={(e) => setUpdateTitle(e.target.value)}
                  className="w-full border border-charcoal/15 px-3 py-2"
                />
                <textarea
                  required
                  rows={2}
                  placeholder="Progress details..."
                  value={updateBody}
                  onChange={(e) => setUpdateBody(e.target.value)}
                  className="w-full border border-charcoal/15 p-2.5"
                />
                <button
                  type="submit"
                  className="bg-charcoal px-4 py-2 text-[10px] uppercase tracking-[0.18em] text-ivory hover:bg-bronze"
                >
                  Publish Update
                </button>
              </form>

              <div className="border-t border-charcoal/10 pt-4">
                <p className="mb-2 text-[10px] uppercase tracking-[0.18em] text-bronze">
                  Client Messages ({selectedBundle.messages.length})
                </p>
                <div className="max-h-48 space-y-2 overflow-y-auto bg-ivory/40 p-3">
                  {selectedBundle.messages.map((m) => (
                    <div key={m.id} className="border-b border-charcoal/10 pb-2">
                      <span className="font-medium text-charcoal">{m.sender_name}: </span>
                      <span className="text-muted">{m.message}</span>
                    </div>
                  ))}
                </div>
                <form onSubmit={sendStudioMessage} className="mt-3 flex gap-2">
                  <input
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Reply to client..."
                    className="flex-1 border border-charcoal/15 px-3 py-2"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 bg-charcoal px-4 py-2 text-[10px] uppercase tracking-[0.18em] text-ivory hover:bg-bronze"
                  >
                    Send <Send className="h-3 w-3" />
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
