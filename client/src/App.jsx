import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "./context/AuthContext";
import { ProtectedRoute } from "./components/ProtectedRoute";
import AppShell from "./components/AppShell";
import Home from "./pages/Home";
import BookingPage from "./pages/BookingPage";
import DashboardPage from "./pages/DashboardPage";
import LoginPage from "./pages/LoginPage";
import MyAppointmentsPage from "./pages/MyAppointmentsPage";
import SuccessPage from "./pages/SuccessPage";
import SupportPage from "./pages/SupportPage";

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="min-h-screen bg-[#F7F7F8] text-[#111827] dark:bg-[#202123] dark:text-white">
          <Toaster
            position="top-right"
            toastOptions={{
              style: {
                borderRadius: 24,
                background: "#111827",
                color: "#F9FAFB",
                fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
              },
            }}
          />

          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/success" element={<SuccessPage />} />

            {/* Protected Routes */}
            <Route element={<AppShell />}>
              <Route index element={<Home />} />
              <Route path="/book" element={<BookingPage />} />
              <Route path="/my-appointments" element={<MyAppointmentsPage />} />
              <Route path="/support" element={<SupportPage />} />
              
              {/* Admin Routes */}
              <Route path="/dashboard" element={
                <ProtectedRoute requiredRole="admin">
                  <DashboardPage />
                </ProtectedRoute>
              } />
              <Route path="/admin/dashboard" element={
                <ProtectedRoute requiredRole="admin">
                  <DashboardPage />
                </ProtectedRoute>
              } />
            </Route>
          </Routes>
        </div>
      </AuthProvider>
    </Router>
  );
}
