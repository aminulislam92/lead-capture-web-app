import type { Metadata } from "next";
import { Header } from "@/components/Header";
import "./globals.css";

export const metadata: Metadata = {
  title: "LeadDesk — Lead Capture",
  description: "Collect inquiries from a form and manage them in a simple admin table.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen font-sans">
        <Header />
        <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">{children}</main>
      </body>
    </html>
  );
}
