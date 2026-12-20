"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { api, ApiError } from "@/lib/api";
import { LEAD_STATUSES, type Lead, type LeadStatus } from "@/lib/types";

const STATUS_STYLES: Record<LeadStatus, string> = {
  new: "bg-blue-50 text-blue-700 ring-blue-600/20",
  contacted: "bg-amber-50 text-amber-800 ring-amber-600/20",
  closed: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
};

const label = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const dateFmt = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

type Filter = LeadStatus | "all";

export function LeadsTable() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setLeads(await api.listLeads());
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to load leads");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const counts = useMemo(() => {
    const c: Record<Filter, number> = { all: leads.length, new: 0, contacted: 0, closed: 0 };
    for (const l of leads) c[l.status]++;
    return c;
  }, [leads]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    return leads.filter(
      (l) =>
        (filter === "all" || l.status === filter) &&
        (!q || [l.name, l.email, l.message].some((v) => v.toLowerCase().includes(q))),
    );
  }, [leads, filter, search]);

  async function changeStatus(lead: Lead, status: LeadStatus) {
    const previous = lead.status;
    setBusyId(lead.id);
    setLeads((ls) => ls.map((l) => (l.id === lead.id ? { ...l, status } : l))); // optimistic
    try {
      const updated = await api.updateStatus(lead.id, status);
      setLeads((ls) => ls.map((l) => (l.id === lead.id ? updated : l)));
    } catch (err) {
      setLeads((ls) => ls.map((l) => (l.id === lead.id ? { ...l, status: previous } : l)));
      setError(err instanceof ApiError ? err.message : "Failed to update status");
    } finally {
      setBusyId(null);
    }
  }

  async function remove(lead: Lead) {
    if (!window.confirm(`Delete the inquiry from ${lead.name}? This cannot be undone.`)) return;
    setBusyId(lead.id);
    try {
      await api.deleteLead(lead.id);
      setLeads((ls) => ls.filter((l) => l.id !== lead.id));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to delete lead");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {(["all", ...LEAD_STATUSES] as Filter[]).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilter(key)}
            className={`rounded-xl border bg-white p-4 text-left shadow-sm transition hover:border-indigo-300 ${
              filter === key ? "border-indigo-500 ring-2 ring-indigo-100" : "border-slate-200"
            }`}
          >
            <p className="text-sm text-slate-500">{key === "all" ? "Total leads" : label(key)}</p>
            <p className="mt-1 text-2xl font-semibold">{counts[key]}</p>
          </button>
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name, email or message..."
          className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm shadow-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 sm:max-w-xs"
          aria-label="Search leads"
        />
        <button
          type="button"
          onClick={load}
          disabled={loading}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-60"
        >
          {loading ? "Loading..." : "Refresh"}
        </button>
      </div>

      {error && (
        <div role="alert" className="flex items-center justify-between rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{error}</span>
          <button type="button" onClick={() => setError(null)} className="font-medium hover:underline">
            Dismiss
          </button>
        </div>
      )}

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Contact</th>
                <th className="px-4 py-3">Message</th>
                <th className="px-4 py-3">Received</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading && leads.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center text-slate-500">
                    Loading leads...
                  </td>
                </tr>
              ) : visible.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-12 text-center text-slate-500">
                    {leads.length === 0 ? "No leads yet. Submissions from the contact form will appear here." : "No leads match your filters."}
                  </td>
                </tr>
              ) : (
                visible.map((lead) => (
                  <tr key={lead.id} className={`align-top ${busyId === lead.id ? "opacity-60" : ""}`}>
                    <td className="whitespace-nowrap px-4 py-4">
                      <p className="font-medium text-slate-900">{lead.name}</p>
                      <a href={`mailto:${lead.email}`} className="text-indigo-600 hover:underline">
                        {lead.email}
                      </a>
                    </td>
                    <td className="max-w-md px-4 py-4 text-slate-600">
                      <p className="line-clamp-3 whitespace-pre-line" title={lead.message}>
                        {lead.message}
                      </p>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-slate-500">{dateFmt.format(new Date(lead.createdAt))}</td>
                    <td className="whitespace-nowrap px-4 py-4">
                      <select
                        value={lead.status}
                        disabled={busyId === lead.id}
                        onChange={(e) => changeStatus(lead, e.target.value as LeadStatus)}
                        className={`cursor-pointer rounded-full border-0 py-1 pl-3 pr-8 text-xs font-semibold ring-1 ring-inset focus:ring-2 focus:ring-indigo-500 ${STATUS_STYLES[lead.status]}`}
                        aria-label={`Status for ${lead.name}`}
                      >
                        {LEAD_STATUSES.map((s) => (
                          <option key={s} value={s}>
                            {label(s)}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => remove(lead)}
                        disabled={busyId === lead.id}
                        className="rounded-md px-2.5 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
