import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { Calendar, Clock, Phone, User, AlertCircle, RefreshCw } from 'lucide-react';
import { motion } from 'framer-motion';

/**
 * MyAppointments Page - Display and manage user's own appointments
 */
function MyAppointmentsPage() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');
  const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5001/api');

  // Fetch user's appointments
  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${API_URL}/appointments/my-appointments`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to load appointments');
      }

      setAppointments(data.appointments || []);
    } catch (err) {
      setError(err.message || 'Unable to load appointments');
      toast.error(err.message || 'Failed to load appointments');
    } finally {
      setLoading(false);
    }
  };

  // Filter appointments
  const filteredAppointments = appointments.filter(apt => {
    if (filter === 'all') return true;
    return apt.status === filter;
  });

  // Group appointments by status
  const stats = {
    total: appointments.length,
    confirmed: appointments.filter(a => a.status === 'confirmed').length,
    completed: appointments.filter(a => a.status === 'completed').length,
    cancelled: appointments.filter(a => a.status === 'cancelled').length,
    rescheduled: appointments.filter(a => a.status === 'rescheduled').length,
  };

  const getStatusColor = (status) => {
    const colors = {
      confirmed: 'bg-[#D1FAE5] text-[#047857]',
      completed: 'bg-[#DBEAFE] text-[#0369A1]',
      cancelled: 'bg-[#FEE2E2] text-[#B91C1C]',
      rescheduled: 'bg-[#FEF3C7] text-[#92400E]',
    };
    return colors[status] || 'bg-[#F3F4F6] text-[#6B7280]';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen bg-[#F7F7F8] p-4 dark:bg-[#202123] md:p-8"
    >
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-[#111827] dark:text-white">Appointments</h1>
            <p className="mt-2 text-[#6B7280]">View all appointment bookings without cancellation access.</p>
          </div>
          <div className={`rounded-full px-3 py-1 text-sm font-semibold ${user?.role === 'admin' ? 'bg-[#FEF3C7] text-[#92400E]' : 'bg-[#E5F3FF] text-[#0369A1]'}`}>
            {user?.role === 'admin' ? 'ADMIN' : 'VIEW ONLY'}
          </div>
        </div>

        {/* User Info */}
        <div className="mb-8 rounded-[1.5rem] border border-[#E5E7EB] bg-white p-6 dark:border-[#333] dark:bg-[#2A2B32]">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#E5F3FF]">
              <User className="h-6 w-6 text-[#10A37F]" />
            </div>
            <div>
              <p className="text-sm text-[#6B7280]">Logged in as</p>
              <p className="text-lg font-semibold text-[#111827] dark:text-white">{user?.email || 'Guest User'}</p>
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-5">
          {[
            { label: 'Total', value: stats.total, color: 'bg-[#E5F3FF]', textColor: 'text-[#0369A1]' },
            { label: 'Confirmed', value: stats.confirmed, color: 'bg-[#D1FAE5]', textColor: 'text-[#047857]' },
            { label: 'Completed', value: stats.completed, color: 'bg-[#DBEAFE]', textColor: 'text-[#0369A1]' },
            { label: 'Cancelled', value: stats.cancelled, color: 'bg-[#FEE2E2]', textColor: 'text-[#B91C1C]' },
            { label: 'Rescheduled', value: stats.rescheduled, color: 'bg-[#FEF3C7]', textColor: 'text-[#92400E]' },
          ].map((stat) => (
            <div
              key={stat.label}
              className={`rounded-lg ${stat.color} p-4 text-center`}
            >
              <p className="text-xs text-[#6B7280]">{stat.label}</p>
              <p className={`text-2xl font-bold ${stat.textColor}`}>{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Filter Buttons */}
        <div className="mb-6 flex flex-wrap gap-2">
          {['all', 'confirmed', 'completed', 'cancelled', 'rescheduled'].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition-all ${
                filter === status
                  ? 'bg-[#10A37F] text-white'
                  : 'border border-[#E5E7EB] bg-white text-[#111827] hover:border-[#10A37F] dark:border-[#333] dark:bg-[#2A2B32] dark:text-white'
              }`}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>

        {/* Appointments List */}
        {loading ? (
          <div className="flex h-64 items-center justify-center">
            <div className="text-center">
              <div className="mb-4 animate-spin">
                <div className="h-8 w-8 rounded-full border-4 border-[#E5E7EB] border-t-[#10A37F]"></div>
              </div>
              <p className="text-[#6B7280]">Loading your appointments...</p>
            </div>
          </div>
        ) : error ? (
          <div className="rounded-[1.5rem] border border-[#FECACA] bg-[#FEF2F2] p-6 text-center dark:border-[#7F1D1D] dark:bg-[#4B1212]">
            <AlertCircle className="mx-auto h-8 w-8 text-[#B91C1C]" />
            <p className="mt-2 text-[#B91C1C]">{error}</p>
            <button
              onClick={fetchAppointments}
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#B91C1C] px-4 py-2 text-sm font-semibold text-white hover:bg-[#A41C1C]"
            >
              <RefreshCw className="h-4 w-4" />
              Retry
            </button>
          </div>
        ) : filteredAppointments.length === 0 ? (
          <div className="rounded-[1.5rem] border border-[#E5E7EB] bg-white p-12 text-center dark:border-[#333] dark:bg-[#2A2B32]">
            <Calendar className="mx-auto h-12 w-12 text-[#9CA3AF]" />
            <p className="mt-4 text-[#6B7280]">
              {filter === 'all' ? 'No appointments yet.' : `No ${filter} appointments.`}
            </p>
            <a href="/book" className="mt-4 inline-block rounded-lg bg-[#10A37F] px-6 py-2 font-semibold text-white hover:bg-[#0E906F]">
              Book an Appointment
            </a>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredAppointments.map((appointment) => (
              <motion.div
                key={appointment.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-[1.5rem] border border-[#E5E7EB] bg-white p-6 dark:border-[#333] dark:bg-[#2A2B32]"
              >
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  {/* Appointment Details */}
                  <div className="flex-1 space-y-3">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-5 w-5 text-[#10A37F]" />
                      <span className="font-semibold text-[#111827] dark:text-white">
                        {new Date(appointment.appointmentDate || appointment.date).toLocaleDateString('en-US', {
                          weekday: 'long',
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-5 w-5 text-[#10A37F]" />
                      <span className="font-semibold text-[#111827] dark:text-white">{appointment.time || (new Date(appointment.appointmentTime).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }))}</span>
                    </div>
                  </div>

                  {/* Status Badge */}
                  <div className="flex items-center gap-4">
                    <span className={`rounded-full px-3 py-1 text-sm font-semibold ${getStatusColor(appointment.status)}`}>
                      {appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1)}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}

export default MyAppointmentsPage;
