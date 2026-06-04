import { Link, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, CheckCircle2 } from "lucide-react";

const getQuery = (search, key) => new URLSearchParams(search).get(key);

export default function SuccessPage() {
  const { search } = useLocation();
  const name = getQuery(search, "name") || "Guest";
  const date = getQuery(search, "date") || "Not specified";
  const time = getQuery(search, "time") || "Not specified";

  return (
    <AnimatePresence mode="wait">
      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -18 }} transition={{ duration: 0.45 }} className="grid gap-8 rounded-[2rem] border border-[#E5E7EB] bg-white p-8 shadow-soft dark:border-[#333] dark:bg-[#202123]/95">
        <div className="mx-auto flex max-w-3xl flex-col items-center gap-6 rounded-[1.75rem] border border-[#D1FAE5] bg-[#ECFDF5] p-10 text-center shadow-sm dark:border-[#0E906F] dark:bg-[#134E40]/80">
          <div className="flex h-24 w-24 items-center justify-center rounded-full bg-[#10A37F] text-white shadow-[0_20px_50px_rgba(16,163,127,0.24)]">
            <CheckCircle2 className="h-12 w-12" />
          </div>
          <h1 className="text-4xl font-semibold text-[#111827] dark:text-white">Appointment Confirmed</h1>
          <p className="max-w-xl text-sm leading-7 text-[#374151] dark:text-slate-300">Your appointment is scheduled. A confirmation message will be sent shortly, and a reminder will also be delivered automatically via WhatsApp.</p>

          <div className="grid w-full gap-4 rounded-[1.75rem] border border-[#E5E7EB] bg-white p-6 text-left dark:border-[#333] dark:bg-[#202123]/95">
            {[
              { label: "Customer", value: name },
              { label: "Date", value: date },
              { label: "Time", value: time },
              { label: "Status", value: "Confirmed" },
            ].map((item) => (
              <div key={item.label} className="grid gap-1">
                <span className="text-xs uppercase tracking-[0.32em] text-[#6B7280] dark:text-slate-400">{item.label}</span>
                <p className="text-lg font-semibold text-[#111827] dark:text-white">{item.value}</p>
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link to="/dashboard" className="inline-flex h-14 items-center justify-center rounded-[1.5rem] bg-[#10A37F] px-8 text-sm font-semibold text-white transition hover:bg-[#0E906F]">
              View Dashboard
            </Link>
            <Link to="/book" className="inline-flex h-14 items-center justify-center rounded-[1.5rem] border border-[#E5E7EB] bg-white px-8 text-sm font-semibold text-[#111827] transition hover:border-[#10A37F] hover:text-[#0E906F] dark:border-[#333] dark:bg-[#2A2B32] dark:text-slate-100">
              Book Another
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
