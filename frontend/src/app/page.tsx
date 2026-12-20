import { LeadForm } from "@/components/LeadForm";

export default function HomePage() {
  return (
    <div className="grid items-start gap-10 lg:grid-cols-2 lg:gap-16">
      <section className="lg:pt-8">
        <p className="text-sm font-semibold uppercase tracking-wide text-indigo-600">Get in touch</p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
          Tell us what you need.
        </h1>
        <p className="mt-4 max-w-md text-lg text-slate-600">
          Send us a short message and our team will get back to you within one business day.
        </p>
        <ul className="mt-8 space-y-3 text-slate-700">
          {["Free initial consultation", "Reply within 24 hours", "Your details stay private"].map((item) => (
            <li key={item} className="flex items-center gap-3">
              <span className="grid h-6 w-6 place-items-center rounded-full bg-emerald-100 text-emerald-700">
                <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4" aria-hidden="true">
                  <path
                    fillRule="evenodd"
                    d="M16.7 5.3a1 1 0 010 1.4l-8 8a1 1 0 01-1.4 0l-4-4a1 1 0 011.4-1.4L8 12.6l7.3-7.3a1 1 0 011.4 0z"
                    clipRule="evenodd"
                  />
                </svg>
              </span>
              {item}
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <LeadForm />
      </section>
    </div>
  );
}
