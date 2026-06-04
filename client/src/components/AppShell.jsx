import { Outlet, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import Footer from "./Footer";

export default function AppShell() {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-[#F7F7F8] text-[#111827] dark:bg-[#202123] dark:text-white">
      <div className="relative flex min-h-screen flex-col">
        <div className="flex flex-1">
          <Sidebar />

          <div className="flex-1">
            <Topbar />

            <main className="mx-auto max-w-[1480px] px-4 pb-10 pt-6 sm:px-6 lg:px-8">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={location.pathname}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.36, ease: "easeOut" }}
                >
                  <Outlet />
                </motion.div>
              </AnimatePresence>
            </main>
          </div>
        </div>
        
        <Footer />
      </div>
    </div>
  );
}
