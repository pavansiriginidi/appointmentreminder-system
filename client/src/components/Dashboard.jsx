import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const statusColors = {
  confirmed: "#10A37F",
  pending: "#F59E0B",
  cancelled: "#EF4444",
  completed: "#0E906F",
  rescheduled: "#3B82F6",
};

const statusStyles = {
  confirmed: "bg-[#ECFDF5] text-[#0E906F]",
  pending: "bg-[#FEF3C7] text-[#B45309]",
  cancelled: "bg-[#FEE2E2] text-[#B91C1C]",
  completed: "bg-[#ECFDF5] text-[#047857]",
  rescheduled: "bg-[#DBEAFE] text-[#1D4ED8]",
};

const statusLabels = {
  confirmed: "Booked",
  pending: "Pending",
  cancelled: "Cancelled",
  completed: "Completed",
  rescheduled: "Rescheduled",
};

const formatDate = (dateString) => {
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  } catch {
    return dateString;
  }
};

const formatTime = (dateString) => {
  try {
    const date = new Date(dateString);
    return date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });
  } catch {
    return dateString;
  }
};

const getHistogram = (appointments) => {
  const nextDays = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() + index);
    const key = date.toISOString().slice(0, 10);
    return { label: date.toLocaleDateString("en-US", { weekday: "short" }), date: key, count: 0 };
  });

  appointments.forEach((appointment) => {
    const key = appointment.appointmentTime?.slice(0, 10);
    const bucket = nextDays.find((day) => day.date === key);
    if (bucket) bucket.count += 1;
  });

  return nextDays.map(({ label, count }) => ({ label, count }));
};

const getStatusDistribution = (appointments) => {
  const counts = { confirmed: 0, pending: 0, cancelled: 0, completed: 0, rescheduled: 0 };
  appointments.forEach((appointment) => {
    counts[appointment.status] = (counts[appointment.status] || 0) + 1;
  });
  return Object.entries(counts).map(([name, value]) => ({ name, value }));
};

function Dashboard() {
  const { getAuthToken, isAdmin } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sortBy, setSortBy] = useState("appointmentTime");
  const [order, setOrder] = useState("desc");
  const [statusFilter, setStatusFilter] = useState("all");
  const [deletingId, setDeletingId] = useState(null);

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5001/api";

  useEffect(() => {
    fetchAppointments();
    const interval = setInterval(fetchAppointments, 30000);
    return () => clearInterval(interval);
  }, [sortBy, order]);

  const fetchAppointments = async () => {
    try {
      setLoading(true);
      setError(null);
      const token = getAuthToken();
      const response = await axios.get(`${API_URL}/appointments`, {
        params: { sortBy, order },
        headers: {
          Authorization: token ? `Bearer ${token}` : undefined,
        },
      });
      setAppointments(response.data.data || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch appointments");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSort = (field) => {
    if (sortBy === field) {
      setOrder((current) => (current === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(field);
      setOrder("asc");
    }
  };

  const filteredAppointments = useMemo(() => {
    let results = [...appointments];

    if (statusFilter !== "all") {
      results = results.filter((apt) => apt.status === statusFilter);
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      results = results.filter((apt) => {
        const name = (apt.customerName || apt.name || "").toLowerCase();
        const phone = (apt.phoneNumber || apt.phone || "").toLowerCase();
        return name.includes(query) || phone.includes(query);
      });
    }

    return results.sort((a, b) => {
      if (sortBy === "appointmentTime") {
        const aTime = new Date(a.appointmentTime).getTime() || 0;
        const bTime = new Date(b.appointmentTime).getTime() || 0;
        return order === "asc" ? aTime - bTime : bTime - aTime;
      }

      const aValue = String(a[sortBy] || "").toLowerCase();
      const bValue = String(b[sortBy] || "").toLowerCase();
      if (aValue < bValue) return order === "asc" ? -1 : 1;
      if (aValue > bValue) return order === "asc" ? 1 : -1;
      return 0;
    });
  }, [appointments, searchQuery, statusFilter, sortBy, order]);

  const cancelAppointment = async (id) => {
    if (!window.confirm("Cancel this appointment?")) return;
    setDeletingId(id);
    try {
      const token = getAuthToken();
      if (!token || !isAdmin()) {
        alert('Access denied. Admins only.');
        return;
      }
      await axios.post(`${API_URL}/appointments/${id}/cancel`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAppointments((prev) => prev.map((apt) => (apt.id === id ? { ...apt, status: 'cancelled' } : apt)));
    } catch (err) {
      alert(err.response?.data?.message || "Unable to cancel appointment");
    } finally {
      setDeletingId(null);
    }
  };

  const deleteAppointment = async (id) => {
    if (!window.confirm("Delete this appointment?")) return;
    setDeletingId(id);
    try {
      const token = getAuthToken();
      if (!token || !isAdmin()) {
        alert('Access denied. Admins only.');
        return;
      }
      await axios.delete(`${API_URL}/appointments/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAppointments((prev) => prev.filter((apt) => apt.id !== id));
    } catch (err) {
      alert(err.response?.data?.message || "Unable to delete appointment");
    } finally {
      setDeletingId(null);
    }
  };

  const editAppointment = async (appointment) => {
    const newName = window.prompt('Enter updated customer name:', appointment.customerName || appointment.name || '');
    if (newName === null) return;
    const newPhone = window.prompt('Enter updated phone number:', appointment.phoneNumber || appointment.phone || '');
    if (newPhone === null) return;

    setDeletingId(appointment.id);
    try {
      const token = getAuthToken();
      if (!token || !isAdmin()) {
        alert('Access denied. Admins only.');
        return;
      }
      const response = await axios.put(
        `${API_URL}/appointments/${appointment.id}`,
        { customerName: newName.trim(), phone: newPhone.trim() },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setAppointments((prev) => prev.map((apt) => (apt.id === appointment.id ? response.data.data : apt)));
    } catch (err) {
      alert(err.response?.data?.message || 'Unable to update appointment');
    } finally {
      setDeletingId(null);
    }
  };

  const rescheduleAppointment = async (appointment) => {
    const currentDate = new Date(appointment.appointmentTime);
    const defaultValue = `${currentDate.toISOString().slice(0, 10)} ${currentDate.toTimeString().slice(0, 5)}`;
    const newValue = window.prompt('Enter new appointment date/time as YYYY-MM-DD HH:MM (top of hour):', defaultValue);
    if (!newValue) return;

    const [datePart, timePart] = newValue.trim().split(' ');
    if (!datePart || !timePart) {
      alert('Invalid format. Use YYYY-MM-DD HH:MM');
      return;
    }

    const isoString = `${datePart}T${timePart}:00`;
    const newDate = new Date(isoString);
    if (Number.isNaN(newDate.getTime())) {
      alert('Invalid date/time entered.');
      return;
    }

    setDeletingId(appointment.id);
    try {
      const token = getAuthToken();
      if (!token || !isAdmin()) {
        alert('Access denied. Admins only.');
        return;
      }
      const response = await axios.put(
        `${API_URL}/appointments/${appointment.id}`,
        { appointmentTime: newDate.toISOString() },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setAppointments((prev) => prev.map((apt) => (apt.id === appointment.id ? response.data.data : apt)));
    } catch (err) {
      alert(err.response?.data?.message || 'Unable to reschedule appointment');
    } finally {
      setDeletingId(null);
    }
  };

  const stats = {
    total: appointments.length,
    today: appointments.filter((apt) => apt.appointmentTime?.slice(0, 10) === new Date().toISOString().slice(0, 10)).length,
    upcoming: appointments.filter((apt) => new Date(apt.appointmentTime) > new Date()).length,
    completed: appointments.filter((apt) => apt.status === "completed").length,
    cancelled: appointments.filter((apt) => apt.status === "cancelled").length,
  };

  const histogramData = useMemo(() => getHistogram(appointments), [appointments]);
  const statusData = useMemo(() => getStatusDistribution(appointments), [appointments]);

  const columns = isAdmin()
    ? [
        { label: "Customer Name", field: "customerName" },
        { label: "Phone", field: "phoneNumber" },
        { label: "Date", field: "appointmentTime" },
        { label: "Time", field: "appointmentTime" },
        { label: "Status", field: "status" },
        { label: "Action", field: null },
      ]
    : [
        { label: "Customer Name", field: "customerName" },
        { label: "Date", field: "appointmentTime" },
        { label: "Time", field: "appointmentTime" },
        { label: "Status", field: "status" },
      ];

  return (
    <div className="rounded-[2rem] border border-[#E5E7EB] bg-white p-6 shadow-soft dark:border-[#333] dark:bg-[#202123]/95">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.35em] text-[#6B7280]">Appointment table</p>
          <h2 className="mt-3 text-2xl font-semibold text-[#111827] dark:text-white">Live schedule</h2>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-sm text-[#6B7280] dark:text-slate-400">Click headers to sort</div>
          <div className={`rounded-full px-3 py-1 text-sm font-semibold ${isAdmin() ? 'bg-[#FEF3C7] text-[#92400E]' : 'bg-[#E5F3FF] text-[#0369A1]'}`}>
            {isAdmin() ? 'ADMIN' : 'VIEW ONLY'}
          </div>
        </div>
      </div>

      <div className="mt-6 overflow-x-auto rounded-[1.5rem] border border-[#E5E7EB] bg-[#F7F7F8] dark:border-[#333] dark:bg-[#2A2B32]/80">
        {loading && appointments.length === 0 ? (
          <div className="space-y-4 p-6">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="h-16 rounded-[1rem] bg-[#E5E7EB] animate-pulse dark:bg-[#2A2B32]" />
            ))}
          </div>
        ) : filteredAppointments.length ? (
          <table className="min-w-full divide-y divide-[#E5E7EB] text-left text-sm text-[#475569] dark:divide-[#333] dark:text-slate-300">
            <thead className="bg-[#F7F7F8] dark:bg-[#2A2B32]/80">
              <tr>
                {columns.map((column) => (
                  <th key={column.label} className="px-6 py-4 font-medium text-[#6B7280]">
                    {column.field ? (
                      <button type="button" onClick={() => handleSort(column.field)} className="inline-flex items-center gap-2">
                        {column.label}
                        <span className="text-xs">{sortBy === column.field ? (order === "asc" ? "↑" : "↓") : "↕"}</span>
                      </button>
                    ) : (
                      column.label
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E7EB] dark:divide-[#333]">
              {filteredAppointments.slice(0, 50).map((appointment) => (
                <tr key={appointment.id} className="transition hover:bg-white dark:hover:bg-[#1f252f]">
                  <td className="px-6 py-5 font-semibold text-[#111827] dark:text-white">{appointment.customerName || appointment.name}</td>
                  {isAdmin() && <td className="px-6 py-5">{appointment.phoneNumber || appointment.phone}</td>}
                  <td className="px-6 py-5">{formatDate(appointment.appointmentTime)}</td>
                  <td className="px-6 py-5">{formatTime(appointment.appointmentTime)}</td>
                  <td className="px-6 py-5">
                    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[appointment.status] || "bg-[#E5E7EB] text-[#475569]"}`}>
                      {statusLabels[appointment.status] || appointment.status}
                    </span>
                  </td>
                  {isAdmin() && (
                    <td className="px-6 py-5 space-x-2">
                      <button
                        onClick={() => editAppointment(appointment)}
                        disabled={deletingId === appointment.id}
                        className="rounded-full bg-[#3B82F6] px-3 py-2 text-sm font-semibold text-white transition hover:bg-[#2563eb] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => rescheduleAppointment(appointment)}
                        disabled={deletingId === appointment.id}
                        className="rounded-full bg-[#F59E0B] px-3 py-2 text-sm font-semibold text-white transition hover:bg-[#d97706] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Reschedule
                      </button>
                      <button
                        onClick={() => cancelAppointment(appointment.id)}
                        disabled={deletingId === appointment.id}
                        className="rounded-full bg-[#EF4444] px-3 py-2 text-sm font-semibold text-white transition hover:bg-[#dc2626] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {deletingId === appointment.id ? "Processing..." : "Cancel"}
                      </button>
                      <button
                        onClick={() => deleteAppointment(appointment.id)}
                        disabled={deletingId === appointment.id}
                        className="rounded-full bg-[#6B7280] px-3 py-2 text-sm font-semibold text-white transition hover:bg-[#4b5563] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        Delete
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="grid gap-4 p-10 text-center">
            <div className="mx-auto h-24 w-24 rounded-full bg-[#F7F7F8] shadow-sm dark:bg-[#2A2B32]" />
            <p className="text-lg font-semibold text-[#111827] dark:text-white">No appointments found</p>
            <p className="text-sm text-[#6B7280] dark:text-slate-400">No matching appointments are available right now. Book a new appointment to populate the dashboard.</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
