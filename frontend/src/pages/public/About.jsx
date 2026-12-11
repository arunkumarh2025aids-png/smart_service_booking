import { Bot, CheckCircle2, Shield } from 'lucide-react';

export default function About() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-12">
      <h1 className="text-3xl font-bold tracking-tight">About Smart Service Booking</h1>
      <p className="mt-3 text-base text-slate-600 dark:text-slate-300">
        Smart Service Booking connects homeowners and businesses with trusted technicians
        for plumbing, electrical, AC servicing, cleaning, appliance maintenance, IT
        repair, and more.
      </p>

      <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <Bot className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
          <h2 className="mt-3 text-base font-semibold">AI-Guided Triage</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Natural-language classification identifies the right category and recommends
            real catalog services without guessing prices.
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <CheckCircle2 className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
          <h2 className="mt-3 text-base font-semibold">Full Lifecycle Tracking</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Every booking maintains a timestamped timeline from submission to completion.
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <Shield className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
          <h2 className="mt-3 text-base font-semibold">Role-Based Security</h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Dedicated portals for Customers, Service Providers, and Administrators with
            strict authorization checks.
          </p>
        </div>
      </div>
    </div>
  );
}

