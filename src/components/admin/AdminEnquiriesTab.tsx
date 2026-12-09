"use client";

import { useCallback, useEffect, useState } from "react";
import { Download, Search } from "lucide-react";
import type { Enquiry, EnquiryStatus } from "@/lib/types";

const STATUSES: EnquiryStatus[] = [
  "New",
  "Contacted",
  "Qualified",
  "Proposal Sent",
  "Converted",
  "Lost",
];

export function AdminEnquiriesTab() {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [selected, setSelected] = useState<Enquiry | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [projectTypeFilter, setProjectTypeFilter] = useState("All");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [notesDraft, setNotesDraft] = useState("");
  const [assigneeDraft, setAssigneeDraft] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (statusFilter !== "All") params.set("status", statusFilter);
    if (projectTypeFilter !== "All") params.set("projectType", projectTypeFilter);
    if (fromDate) params.set("fromDate", fromDate);
    if (toDate) params.set("toDate", toDate);
    const res = await fetch(`/api/admin/enquiries?${params.toString()}`);
    if (res.ok) {
      const data = await res.json();
      setEnquiries(data.enquiries || []);
    }
  }, [search, statusFilter, projectTypeFilter, fromDate, toDate]);

  useEffect(() => {
    void load();
  }, [load]);

  function openEnquiry(e: Enquiry) {
    setSelected(e);
    setNotesDraft(e.internal_notes || "");
    setAssigneeDraft(e.assigned_to || "");
  }

  async function saveUpdate(patch: Partial<Pick<Enquiry, "status" | "assigned_to" | "internal_notes">>) {
    if (!selected) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/enquiries", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: selected.id, ...patch }),
      });
      if (res.ok) {
        const data = await res.json();
        setSelected(data.enquiry);
        await load();
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-charcoal/12 pb-6 md:flex-row md:items-end">
        <div>
          <p className="eyebrow">CRM & Lead Pipeline</p>
          <h1 className="font-editorial mt-1 text-3xl font-light md:text-4xl">
            Enquiry Management ({enquiries.length})
          </h1>
        </div>
        <a
          href="/api/admin/enquiries?export=csv"
          className="inline-flex items-center gap-2 border border-charcoal bg-charcoal px-5 py-2.5 text-[11px] uppercase tracking-[0.2em] text-ivory hover:bg-bronze hover:border-bronze"
        >
          <Download className="h-3.5 w-3.5" /> Export CSV
        </a>
      </div>

      {/* Filters */}
      <div className="grid gap-3 border border-charcoal/12 bg-white p-4 md:grid-cols-5">
        <div className="relative md:col-span-2">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, phone, email, location..."
            className="w-full border border-charcoal/15 py-2 pl-9 pr-3 text-xs outline-none focus:border-bronze"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="border border-charcoal/15 px-3 py-2 text-xs outline-none focus:border-bronze"
        >
          <option value="All">All Statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <input
          type="date"
          value={fromDate}
          onChange={(e) => setFromDate(e.target.value)}
          aria-label="From date"
          className="border border-charcoal/15 px-3 py-2 text-xs outline-none focus:border-bronze"
        />
        <input
          type="date"
          value={toDate}
          onChange={(e) => setToDate(e.target.value)}
          aria-label="To date"
          className="border border-charcoal/15 px-3 py-2 text-xs outline-none focus:border-bronze"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Table */}
        <div className="overflow-x-auto border border-charcoal/12 bg-white lg:col-span-7">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-charcoal/12 bg-ivory text-[10px] uppercase tracking-[0.18em] text-muted">
              <tr>
                <th className="px-4 py-3">Client</th>
                <th className="px-4 py-3">Project & Location</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-charcoal/10">
              {enquiries.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-12 text-center text-muted">
                    No enquiries found matching filters.
                  </td>
                </tr>
              ) : (
                enquiries.map((e) => (
                  <tr
                    key={e.id}
                    onClick={() => openEnquiry(e)}
                    className={`cursor-pointer transition-colors hover:bg-ivory/70 ${
                      selected?.id === e.id ? "bg-ivory-deep" : ""
                    }`}
                  >
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-charcoal">{e.name}</p>
                      <p className="text-[11px] text-muted">{e.phone}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="text-charcoal">{e.project_type}</p>
                      <p className="text-[11px] text-muted">{e.location}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="border border-bronze/35 bg-bronze/10 px-2 py-0.5 text-[10px] uppercase tracking-[0.14em] text-bronze-dark">
                        {e.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-[11px] text-muted">
                      {e.created_at.slice(0, 10)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Detail Drawer */}
        <div className="border border-charcoal/12 bg-white p-6 lg:col-span-5">
          {!selected ? (
            <p className="py-16 text-center text-xs text-muted">
              Select an enquiry to view full details, update status, assign a team member, or review
              history.
            </p>
          ) : (
            <div className="space-y-5 text-xs">
              <div className="border-b border-charcoal/10 pb-4">
                <span className="text-[10px] uppercase tracking-[0.2em] text-bronze">
                  {selected.source} · {selected.created_at.slice(0, 10)}
                </span>
                <h2 className="font-editorial mt-1 text-2xl font-light">{selected.name}</h2>
                <p className="mt-1 text-muted">
                  {selected.email} · {selected.phone}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 bg-ivory p-4">
                <div>
                  <span className="block text-[10px] uppercase text-muted">Project Type</span>
                  <span className="font-medium text-charcoal">{selected.project_type}</span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase text-muted">Location</span>
                  <span className="font-medium text-charcoal">{selected.location}</span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase text-muted">Estimated Budget</span>
                  <span className="font-medium text-charcoal">
                    {selected.estimated_budget || "To be discussed"}
                  </span>
                </div>
                <div>
                  <span className="block text-[10px] uppercase text-muted">Project Type Filter</span>
                  <button
                    type="button"
                    onClick={() => setProjectTypeFilter(selected.project_type)}
                    className="text-bronze underline"
                  >
                    Filter similar
                  </button>
                </div>
              </div>

              <div>
                <p className="mb-1 text-[10px] uppercase tracking-[0.18em] text-muted">
                  Customer Message
                </p>
                <p className="whitespace-pre-line border border-charcoal/10 p-3 leading-relaxed text-charcoal">
                  {selected.message || "No additional brief provided."}
                </p>
              </div>

              <div>
                <label className="mb-1.5 block text-[10px] uppercase tracking-[0.18em] text-muted">
                  Lead Status
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {STATUSES.map((st) => (
                    <button
                      key={st}
                      type="button"
                      disabled={saving}
                      onClick={() => saveUpdate({ status: st })}
                      className={`px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] ${
                        selected.status === st
                          ? "bg-charcoal text-ivory"
                          : "border border-charcoal/15 text-charcoal hover:border-bronze"
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-[10px] uppercase tracking-[0.18em] text-muted">
                  Assigned Team Member
                </label>
                <input
                  value={assigneeDraft}
                  onChange={(e) => setAssigneeDraft(e.target.value)}
                  placeholder="e.g., Client Advisory Lead"
                  className="w-full border border-charcoal/15 px-3 py-2 outline-none focus:border-bronze"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[10px] uppercase tracking-[0.18em] text-muted">
                  Internal Studio Notes
                </label>
                <textarea
                  rows={3}
                  value={notesDraft}
                  onChange={(e) => setNotesDraft(e.target.value)}
                  className="w-full border border-charcoal/15 p-3 outline-none focus:border-bronze"
                />
              </div>

              <button
                type="button"
                disabled={saving}
                onClick={() =>
                  saveUpdate({ assigned_to: assigneeDraft, internal_notes: notesDraft })
                }
                className="w-full bg-charcoal py-3 text-[11px] uppercase tracking-[0.2em] text-ivory hover:bg-bronze disabled:opacity-50"
              >
                {saving ? "Saving..." : "Save Assignment & Notes"}
              </button>

              {/* History Timeline */}
              {selected.history.length > 0 && (
                <div className="border-t border-charcoal/10 pt-4">
                  <p className="mb-2 text-[10px] uppercase tracking-[0.18em] text-muted">
                    Enquiry History
                  </p>
                  <div className="max-h-36 space-y-2 overflow-y-auto">
                    {selected.history.map((h, i) => (
                      <div key={i} className="border-l border-bronze pl-3 text-[11px]">
                        <p className="text-charcoal">{h.action}</p>
                        <p className="text-muted">
                          {h.by} · {h.at.slice(0, 16).replace("T", " ")}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
