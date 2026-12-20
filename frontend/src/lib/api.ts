import type { FieldErrors, Lead, LeadInput, LeadStatus } from "./types";

const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000").replace(/\/$/, "");

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public details?: FieldErrors,
  ) {
    super(message);
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      ...init,
      headers: { "Content-Type": "application/json", ...init?.headers },
      cache: "no-store",
    });
  } catch {
    throw new ApiError("Cannot reach the server. Is the API running?", 0);
  }

  if (res.status === 204) return undefined as T;

  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(body.error ?? `Request failed (${res.status})`, res.status, body.details);
  }
  return body.data as T;
}

export const api = {
  listLeads: (params: { status?: LeadStatus; search?: string } = {}) => {
    const qs = new URLSearchParams();
    if (params.status) qs.set("status", params.status);
    if (params.search) qs.set("search", params.search);
    const query = qs.toString();
    return request<Lead[]>(`/api/leads${query ? `?${query}` : ""}`);
  },
  createLead: (input: LeadInput) =>
    request<Lead>("/api/leads", { method: "POST", body: JSON.stringify(input) }),
  updateStatus: (id: number, status: LeadStatus) =>
    request<Lead>(`/api/leads/${id}`, { method: "PATCH", body: JSON.stringify({ status }) }),
  deleteLead: (id: number) => request<void>(`/api/leads/${id}`, { method: "DELETE" }),
};
