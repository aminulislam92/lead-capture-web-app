export const LEAD_STATUSES = ["new", "contacted", "closed"] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];

export type Lead = {
  id: number;
  name: string;
  email: string;
  message: string;
  status: LeadStatus;
  createdAt: string;
  updatedAt: string;
};

export type LeadInput = Pick<Lead, "name" | "email" | "message">;

export type FieldErrors = Partial<Record<keyof LeadInput | "form", string>>;
