import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Menu, Moon, Sun, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const navItems = [
  { label: "Home", path: "/" },
  { label: "Book Appointment", path: "/book" },
  { label: "Dashboard", path: "/dashboard" },
  { label: "Support", path: "/support" },
];

const themeKey = "saas-schedule-theme";

export default function Topbar() {
  const [darkMode, setDarkMode] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, isAdmin, logout, isLoggedIn } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const storedTheme = localStorage.getItem(themeKey);
    const systemDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const initialTheme = storedTheme || (systemDark ? "dark" : "light");
    setDarkMode(initialTheme === "dark");
    document.documentElement.classList.toggle("dark", initialTheme === "dark");
  }, []);

  const toggleTheme = () => {
    const next = !darkMode;
    setDarkMode(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem(themeKey, next ? "dark" : "light");
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5E7EB] bg-white/90 backdrop-blur-xl transition dark:border-[#333] dark:bg-[#202123]/95">
      <div className="mx-auto flex max-w-[1480px] items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-3 rounded-[1.5rem] border border-transparent bg-[#F7F7F8] px-4 py-3 text-sm font-semibold text-[#111827] shadow-sm transition hover:border-[#E5E7EB] hover:bg-white dark:bg-[#2A2B32] dark:text-white dark:hover:border-[#444]">
          <span className="flex h-11 w-11 items-center justify-center rounded-[1rem] bg-[#10A37F] text-white shadow-[0_20px_50px_rgba(16,163,127,0.18)]">A</span>
          <span>Appointment Reminder</span>
        </Link>

        <div className="hidden items-center gap-3 md:flex">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                `rounded-full px-4 py-3 text-sm font-semibold transition ${
                  isActive ? "bg-[#10A37F] text-white" : "text-[#475569] hover:bg-[#F7F7F8] hover:text-[#111827] dark:text-slate-300 dark:hover:bg-[#2A2B32]"
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            className="inline-flex h-11 w-11 items-center justify-center rounded-[1rem] border border-[#E5E7EB] bg-white text-[#111827] shadow-sm transition hover:-translate-y-0.5 hover:border-[#D1D5DB] dark:border-[#333] dark:bg-[#2A2B32] dark:text-slate-100"
            aria-label="Toggle dark mode"
          >
            {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>

          {isLoggedIn() && isAdmin() && (
            <button
              onClick={handleLogout}
              className="hidden md:inline-flex items-center gap-2 rounded-full bg-[#111827] px-4 py-2 text-sm font-semibold text-white hover:opacity-95"
            >
              Logout
            </button>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((current) => !current)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-[1rem] border border-[#E5E7EB] bg-white text-[#111827] shadow-sm transition hover:-translate-y-0.5 hover:border-[#D1D5DB] md:hidden dark:border-[#333] dark:bg-[#2A2B32] dark:text-slate-100"
            aria-label="Open navigation menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <div className="border-t border-[#E5E7EB] bg-white/95 px-4 py-5 shadow-xl backdrop-blur-xl dark:border-[#333] dark:bg-[#202123]/95 md:hidden">
          <div className="space-y-2">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setMobileOpen(false)}
                className="block rounded-[1.5rem] px-4 py-3 text-sm font-semibold text-[#475569] transition hover:bg-[#F7F7F8] hover:text-[#111827] dark:text-slate-300 dark:hover:bg-[#2A2B32]"
              >
                {item.label}
              </Link>
            ))}
            {isLoggedIn() && isAdmin() && (
              <button onClick={() => { logout(); navigate('/login'); }} className="mt-2 w-full rounded-[1.5rem] bg-[#111827] px-4 py-3 text-sm font-semibold text-white">Logout</button>
            )}
          </div>
        </div>
      ) : null}
    </header>
  );
}
