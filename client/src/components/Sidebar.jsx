import { NavLink } from "react-router-dom";
import { CalendarDays, Gauge, Home, Sparkles, LifeBuoy } from "lucide-react";

const navItems = [
  { label: "Home", path: "/", icon: Home },
  { label: "Book Appointment", path: "/book", icon: CalendarDays },
  { label: "Dashboard", path: "/dashboard", icon: Gauge },
  { label: "Support", path: "/support", icon: LifeBuoy },
];

export default function Sidebar() {
  return (
    <aside className="hidden min-h-screen w-[320px] flex-col border-r border-[#E5E7EB] bg-white/85 px-6 py-8 backdrop-blur-xl dark:border-[#333] dark:bg-[#202123]/95 md:flex">
      <div className="mb-12 flex items-center gap-3">
        <div className="flex h-14 w-14 items-center justify-center rounded-[1.25rem] bg-[#10A37F] text-white shadow-[0_20px_60px_rgba(16,163,127,0.18)]">
          <Sparkles className="h-6 w-6" />
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-[#6B7280]">Appointment platform</p>
          <h1 className="text-2xl font-semibold text-[#111827] dark:text-white">Appointment Reminder</h1>
        </div>
      </div>

      <nav className="space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                `group flex items-center gap-3 rounded-[1.5rem] px-4 py-3 text-sm font-semibold transition-all duration-300 ${
                  isActive
                    ? "border border-[#10A37F] bg-[#ECFDF5] text-[#0E906F] shadow-[0_12px_30px_rgba(16,163,127,0.16)]"
                    : "border border-transparent text-[#374151] hover:border-[#E5E7EB] hover:bg-[#F7F7F8] dark:text-slate-300 dark:hover:border-[#333] dark:hover:bg-[#2A2B32]"
                }`
              }
            >
              <Icon className="h-5 w-5" />
              {item.label}
            </NavLink>
          );
        })}
      </nav>

      <div className="mt-auto rounded-[2rem] border border-[#E5E7EB] bg-[#F7F7F8] p-5 text-sm text-[#4B5563] shadow-sm dark:border-[#333] dark:bg-[#2A2B32] dark:text-slate-300">
        <p className="font-semibold text-[#111827] dark:text-white">Designed for teams</p>
        <p className="mt-2 leading-6">A modern appointment hub with smart reminders, booking controls, and polished analytics.</p>
      </div>
    </aside>
  );
}
