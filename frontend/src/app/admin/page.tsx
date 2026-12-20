import type { Metadata } from "next";
import { LeadsTable } from "@/components/LeadsTable";

export const metadata: Metadata = {
  title: "Admin — LeadDesk",
};

export default function AdminPage() {
  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Leads</h1>
        <p className="mt-1 text-slate-600">All inquiries submitted through the contact form.</p>
      </div>
      <LeadsTable />
    </div>
  );
}
