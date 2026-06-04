import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { CalendarDays, ShieldCheck, Sparkles, Zap } from "lucide-react";

const features = [
  {
    title: "Automated WhatsApp reminders",
    description: "Send smart appointment confirmations and notifications automatically.",
    icon: ShieldCheck,
  },
  {
    title: "Clean booking flow",
    description: "Beautiful step-by-step scheduling that feels premium and intuitive.",
    icon: CalendarDays,
  },
  {
    title: "Live analytics",
    description: "Monitor bookings, reminders, and appointment status in one polished dashboard.",
    icon: Zap,
  },
];

export default function Home() {
  return (
    <div className="min-h-[calc(100vh-96px)] overflow-hidden rounded-[2rem] border border-[#E5E7EB] bg-white/85 p-6 shadow-soft dark:border-[#333] dark:bg-[#202123]/95 sm:p-8 lg:p-12">
      <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[1.2fr_0.9fr] lg:items-center">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="space-y-8">
          <div className="inline-flex items-center gap-3 rounded-full bg-[#ECFDF5] px-4 py-2 text-sm font-semibold text-[#0E906F] shadow-sm">
            <Sparkles className="h-4 w-4" />
            Premium appointment software
          </div>

          <div className="space-y-6">
            <h1 className="max-w-3xl text-5xl font-semibold tracking-[-0.04em] text-[#111827] dark:text-white sm:text-6xl">
              Smart Appointment Scheduling
            </h1>
            <p className="max-w-2xl text-lg leading-8 text-[#4B5563] dark:text-slate-300">
              Book, manage and track appointments with automated WhatsApp notifications and a modern SaaS-grade experience.
            </p>
          </div>

          <div className="flex flex-wrap gap-4">
            <Link to="/book" className="inline-flex h-14 items-center justify-center rounded-[1.5rem] bg-[#10A37F] px-8 text-sm font-semibold text-white shadow-[0_15px_40px_rgba(16,163,127,0.2)] transition hover:bg-[#0E906F] focus:outline-none focus:ring-4 focus:ring-[#10A37F]/20">
              Book Appointment
            </Link>
            <Link to="/dashboard" className="inline-flex h-14 items-center justify-center rounded-[1.5rem] border border-[#E5E7EB] bg-white px-8 text-sm font-semibold text-[#111827] transition hover:border-[#10A37F] hover:text-[#0E906F] dark:border-[#333] dark:bg-[#2A2B32] dark:text-slate-100">
              View Dashboard
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;
              return (
                <div key={feature.title} className="rounded-[1.75rem] border border-[#E5E7EB] bg-[#F7F7F8] p-6 shadow-sm dark:border-[#333] dark:bg-[#2A2B32]/80">
                  <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-[1.25rem] bg-[#10A37F]/10 text-[#10A37F]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h2 className="text-lg font-semibold text-[#111827] dark:text-white">{feature.title}</h2>
                  <p className="mt-3 text-sm leading-6 text-[#6B7280] dark:text-slate-400">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }} className="relative overflow-hidden rounded-[2rem] border border-[#E5E7EB] bg-[#F7F7F8] p-8 shadow-glow dark:border-[#333] dark:bg-[#2A2B32]/80">
          <div className="absolute left-5 top-5 h-24 w-24 rounded-full bg-[#10A37F]/10 blur-3xl" />
          <div className="space-y-6">
            <div className="rounded-[1.75rem] bg-white p-6 shadow-sm dark:bg-[#202123]/90">
              <p className="text-sm uppercase tracking-[0.35em] text-[#6B7280] dark:text-slate-400">Live booking preview</p>
              <h2 className="mt-4 text-2xl font-semibold text-[#111827] dark:text-white">Effortless scheduling with polished interactions.</h2>
            </div>

            <div className="grid gap-4">
              <div className="rounded-[1.75rem] border border-[#E5E7EB] bg-white p-5 shadow-sm dark:border-[#2A2B32] dark:bg-[#202123]">
                <p className="text-xs uppercase tracking-[0.3em] text-[#6B7280] dark:text-slate-400">Next appointment</p>
                <p className="mt-3 text-lg font-semibold text-[#111827] dark:text-white">Monday, 10:00 AM</p>
                <p className="mt-2 text-sm text-[#6B7280] dark:text-slate-400">Confirmed with WhatsApp reminder and follow-up note.</p>
              </div>
              <div className="rounded-[1.75rem] border border-[#E5E7EB] bg-white p-5 shadow-sm dark:border-[#2A2B32] dark:bg-[#202123]">
                <p className="text-xs uppercase tracking-[0.3em] text-[#6B7280] dark:text-slate-400">Client reminder</p>
                <p className="mt-3 text-lg font-semibold text-[#111827] dark:text-white">WhatsApp notification sent</p>
                <p className="mt-2 text-sm text-[#6B7280] dark:text-slate-400">Automated follow-ups keep every appointment on schedule.</p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
