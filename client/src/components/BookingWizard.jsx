import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { toast } from "react-hot-toast";
import { CalendarDays, CheckCircle2, Clock3, Loader2, Mail, UserPlus } from "lucide-react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const steps = [
  { id: 1, title: "Select Date", icon: CalendarDays },
  { id: 2, title: "Select Slot", icon: Clock3 },
  { id: 3, title: "Enter Details", icon: UserPlus },
  { id: 4, title: "Review", icon: CheckCircle2 },
  { id: 5, title: "Confirm", icon: CheckCircle2 },
];

const workingSlots = ["09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00"];

const formatLocalDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
};

const formatSlot = (slot) => {
  const [hour, minute] = slot.split(":");
  const date = new Date();
  date.setHours(Number(hour), Number(minute), 0, 0);
  return date.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
};

const sanitizePhone = (value) => value.replace(/[^0-9+]/g, "").replace(/\s+/g, "");

const normalizePhone = (value) => {
  const cleaned = sanitizePhone(value);
  if (/^[6-9]\d{9}$/.test(cleaned)) return `+91${cleaned}`;
  if (/^91[6-9]\d{9}$/.test(cleaned)) return `+${cleaned}`;
  return cleaned;
};

export default function BookingWizard() {
  const navigate = useNavigate();
  const today = new Date();
  const initialDate = today.toISOString().slice(0, 10);
  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5001/api";

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [selectedDate, setSelectedDate] = useState(initialDate);
  const [selectedSlot, setSelectedSlot] = useState("");
  const [form, setForm] = useState({ name: "", phone: "", notes: "" });
  const [errors, setErrors] = useState({});
  const [slotLoading, setSlotLoading] = useState(false);
  const [slotError, setSlotError] = useState("");
  const [bookedSlots, setBookedSlots] = useState([]);
  const [availableSlotValues, setAvailableSlotValues] = useState([]);

  useEffect(() => {
    const fetchAvailability = async () => {
      setSlotLoading(true);
      setSlotError("");
      try {
        const response = await axios.get(`${API_URL}/appointments/availability`, {
          params: { date: selectedDate },
        });
        const booked = response.data.bookedSlots || [];
        const available = response.data.availableSlots?.map((slot) => slot.value) || [];
        setBookedSlots(booked);
        setAvailableSlotValues(available);
        if (!available.includes(selectedSlot)) {
          setSelectedSlot("");
        }
      } catch (error) {
        setSlotError(error.response?.data?.message || "Unable to load available slots. Please try again.");
      } finally {
        setSlotLoading(false);
      }
    };

    fetchAvailability();
  }, [selectedDate, API_URL]);

  useEffect(() => {
    if (step === 2 && !selectedSlot && availableSlotValues.length > 0) {
      setSelectedSlot(availableSlotValues[0]);
    }
  }, [step, selectedSlot, availableSlotValues]);

  const selectedDateLabel = useMemo(() => formatLocalDate(selectedDate), [selectedDate]);

  const isToday = useMemo(() => new Date(selectedDate).toDateString() === new Date().toDateString(), [selectedDate]);

  const availableSlots = useMemo(() => {
    const date = new Date(`${selectedDate}T00:00:00`);
    const now = new Date();

    return workingSlots.map((slot) => {
      const [hour, minute] = slot.split(":").map(Number);
      const slotDate = new Date(date);
      slotDate.setHours(hour, minute, 0, 0);
      const isPast = isToday && slotDate <= now;
      const isBooked = bookedSlots.includes(slot);
      const status = isBooked ? "booked" : isPast ? "expired" : "available";
      return {
        label: formatSlot(slot),
        value: slot,
        disabled: isBooked || isPast,
        status,
      };
    });
  }, [selectedDate, bookedSlots, isToday]);

  const validationRules = {
    name: (value) => {
      if (!value.trim()) return "Full name is required.";
      if (value.trim().length < 2) return "Please enter at least 2 characters.";
      return "";
    },
    phone: (value) => {
      const cleaned = sanitizePhone(value);
      if (!cleaned) return "Phone number is required.";
      if (!/^[+]?\d{10,13}$/.test(cleaned)) return "Please enter a valid phone number.";
      return "";
    },
  };

  const validateStep = () => {
    const currentErrors = {};
    if (step === 1 && !selectedDate) {
      currentErrors.selectedDate = "Choose a date to continue.";
    }
    if (step === 2 && !selectedSlot) {
      currentErrors.selectedSlot = "Choose a time slot.";
    }
    if (step >= 3) {
      ["name", "phone"].forEach((field) => {
        const message = validationRules[field](form[field]);
        if (message) currentErrors[field] = message;
      });
    }
    setErrors(currentErrors);
    return Object.keys(currentErrors).length === 0;
  };

  const handleNext = () => {
    if (!validateStep()) return;
    setStep((current) => Math.min(current + 1, steps.length));
  };

  const handleBack = () => {
    setStep((current) => Math.max(current - 1, 1));
  };

  const handleSubmit = async () => {
    if (!validateStep()) return;
    setLoading(true);
    try {
      const appointmentDate = new Date(`${selectedDate}T${selectedSlot}`);
      const payload = {
        name: form.name.trim(),
        phone: normalizePhone(form.phone),
        notes: form.notes.trim(),
        appointmentTime: appointmentDate.toISOString(),
      };
      await axios.post(`${API_URL}/appointments`, payload);
      toast.success("✓ Appointment booked successfully");
      navigate(`/success?name=${encodeURIComponent(payload.name)}&date=${encodeURIComponent(selectedDate)}&time=${encodeURIComponent(formatSlot(selectedSlot))}`);
    } catch (error) {
      const message = error.response?.data?.message || "Unable to book the appointment. Please try again.";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const stepContent = () => {
    switch (step) {
      case 1:
        return (
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="grid gap-4">
            <label className="flex flex-col gap-3">
              <span className="text-sm font-semibold text-[#111827] dark:text-white">Appointment Date</span>
              <input
                type="date"
                value={selectedDate}
                min={initialDate}
                onChange={(event) => {
                  setSelectedDate(event.target.value);
                  setErrors((prev) => ({ ...prev, selectedDate: "" }));
                }}
                className="h-14 rounded-[1rem] border border-[#E5E7EB] bg-white px-4 text-sm text-[#111827] shadow-sm outline-none transition focus:border-[#10A37F] focus:ring-4 focus:ring-[#10A37F]/10 dark:border-[#333] dark:bg-[#2A2B32] dark:text-white"
              />
            </label>
            {errors.selectedDate && <p className="text-sm text-[#EF4444]">{errors.selectedDate}</p>}
            <div className="rounded-[1.5rem] border border-[#E5E7EB] bg-[#F7F7F8] p-5 text-sm leading-6 text-[#4B5563] dark:border-[#333] dark:bg-[#2A2B32] dark:text-slate-300">
              <p className="font-semibold text-[#111827] dark:text-white">Need a polished schedule?</p>
              <p className="mt-2">Choose a date that fits your workflow, then confirm the best time for your client.</p>
            </div>
          </motion.div>
        );
      case 2:
        return (
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="grid gap-4">
            <div className="rounded-[1.5rem] border border-[#E5E7EB] bg-[#F7F7F8] p-5 dark:border-[#333] dark:bg-[#2A2B32]">
              <p className="text-sm font-semibold text-[#111827] dark:text-white">Available times for {selectedDateLabel}</p>
              <p className="mt-2 text-sm text-[#6B7280] dark:text-slate-400">Select a slot that works best, then continue to client details.</p>
            </div>

            {slotError ? (
              <div className="rounded-[1.5rem] border border-[#FECACA] bg-[#FEF2F2] p-4 text-sm text-[#B91C1C] dark:border-[#7F1D1D] dark:bg-[#4B1212]">
                {slotError}
              </div>
            ) : null}

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {availableSlots.map((slot) => {
                const isSelected = selectedSlot === slot.value;
                const isBooked = slot.status === "booked";
                const isExpired = slot.status === "expired";

                return (
                  <motion.button
                    key={slot.value}
                    type="button"
                    whileHover={!slot.disabled ? { scale: 1.02 } : undefined}
                    whileTap={!slot.disabled ? { scale: 0.98 } : undefined}
                    disabled={slot.disabled}
                    onClick={() => {
                      if (slot.disabled) return;
                      setSelectedSlot(slot.value);
                      setErrors((prev) => ({ ...prev, selectedSlot: "" }));
                    }}
                    className={`rounded-[1.5rem] border px-4 py-5 text-left text-sm font-semibold transition-all ${
                      isBooked
                        ? "cursor-not-allowed border-[#D1D5DB] bg-[#F3F4F6] text-[#9CA3AF] dark:border-[#333] dark:bg-[#18191F] dark:text-[#6B7280]"
                        : isExpired
                        ? "cursor-not-allowed border-[#E5E7EB] bg-[#F8FAFC] text-[#6B7280] dark:border-[#333] dark:bg-[#171A1F] dark:text-[#6B7280]"
                        : isSelected
                        ? "border-[#10A37F] bg-[#ECFDF5] text-[#0E906F] shadow-[0_18px_40px_rgba(16,163,127,0.16)]"
                        : "border-[#E5E7EB] bg-white text-[#111827] hover:border-[#10A37F] hover:bg-[#F7FEF8] dark:border-[#333] dark:bg-[#1F2128] dark:text-white dark:hover:border-[#10A37F] dark:hover:bg-[#17312c]"
                    } ${isSelected ? "scale-[1.01] shadow-[0_16px_30px_rgba(16,163,127,0.14)]" : ""}`}
                  >
                    <div className="flex items-center justify-between gap-4">
                      <span className="text-base">{slot.label}</span>
                      <span className={`rounded-full px-2 py-1 text-[0.7rem] font-semibold ${
                        isBooked
                          ? "bg-[#FEE2E2] text-[#B91C1C]"
                          : isExpired
                          ? "bg-[#E5E7EB] text-[#6B7280]"
                          : "bg-[#D1FAE5] text-[#047857]"
                      }`}>
                        {isBooked ? "Booked" : isExpired ? "Expired" : "Available"}
                      </span>
                    </div>
                    <p className="mt-2 text-xs font-medium text-[#6B7280] dark:text-slate-400">
                      {isBooked ? "This time slot is already booked." : isExpired ? "This time slot has already passed." : "Click to select this slot."}
                    </p>
                  </motion.button>
                );
              })}
            </div>

            {!slotLoading && availableSlots.every((slot) => slot.disabled) ? (
              <p className="text-sm text-[#6B7280]">No appointments available for this date. Please choose another day.</p>
            ) : null}

            {errors.selectedSlot && <p className="text-sm text-[#EF4444]">{errors.selectedSlot}</p>}
          </motion.div>
        );
      case 3:
        return (
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="grid gap-6">
            {[
              { name: "name", label: "Full Name", type: "text", icon: UserPlus },
              { name: "phone", label: "Phone Number", type: "tel", icon: Clock3 },
            ].map(({ name, label, type, icon: Icon }) => (
              <div key={name} className="grid gap-2">
                <label className="flex items-center gap-3 text-sm font-semibold text-[#111827] dark:text-white">
                  <Icon className="h-5 w-5 text-[#10A37F]" />
                  {label}
                </label>
                <div className="relative">
                  <Icon className="pointer-events-none absolute left-4 top-4 h-5 w-5 text-[#10A37F]" />
                  <input
                    type={type}
                    value={form[name]}
                    onChange={(event) => {
                      setForm((current) => ({ ...current, [name]: event.target.value }));
                      setErrors((current) => ({ ...current, [name]: "" }));
                    }}
                    className="h-14 w-full rounded-[1rem] border border-[#E5E7EB] bg-white pl-12 pr-4 text-sm text-[#111827] outline-none transition focus:border-[#10A37F] focus:ring-4 focus:ring-[#10A37F]/10 dark:border-[#333] dark:bg-[#2A2B32] dark:text-white"
                  />
                </div>
                {errors[name] && <p className="text-sm text-[#EF4444]">{errors[name]}</p>}
              </div>
            ))}
            <label className="relative block">
              <span className="mb-2 block text-sm font-semibold text-[#111827] dark:text-white">Notes</span>
              <textarea
                value={form.notes}
                onChange={(event) => setForm((current) => ({ ...current, notes: event.target.value }))}
                rows={4}
                className="w-full rounded-[1rem] border border-[#E5E7EB] bg-white px-4 py-3 text-sm text-[#111827] outline-none transition focus:border-[#10A37F] focus:ring-4 focus:ring-[#10A37F]/10 dark:border-[#333] dark:bg-[#2A2B32] dark:text-white"
              />
            </label>
          </motion.div>
        );
      case 4:
        return (
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="grid gap-6">
            <div className="rounded-[1.5rem] border border-[#E5E7EB] bg-[#F7F7F8] p-6 dark:border-[#333] dark:bg-[#2A2B32]/80">
              <p className="text-sm font-semibold text-[#111827] dark:text-white">Review your appointment</p>
              <p className="mt-2 text-sm text-[#6B7280] dark:text-slate-400">Confirm your date, slot, and customer details before the final booking step.</p>
            </div>
            <div className="grid gap-4 rounded-[1.5rem] border border-[#E5E7EB] bg-white p-6 shadow-sm dark:border-[#333] dark:bg-[#202123]">
              {[
                { label: "Date", value: selectedDateLabel },
                { label: "Time", value: formatSlot(selectedSlot) },
                { label: "Full Name", value: form.name || "—" },
                { label: "Phone", value: normalizePhone(form.phone) || "—" },
                { label: "Notes", value: form.notes || "No additional notes" },
              ].map((item) => (
                <div key={item.label} className="grid gap-1 rounded-[1.25rem] bg-[#F7F7F8] p-4 dark:bg-[#22232d]">
                  <p className="text-xs uppercase tracking-[0.32em] text-[#6B7280] dark:text-slate-500">{item.label}</p>
                  <p className="text-sm font-semibold text-[#111827] dark:text-white">{item.value}</p>
                </div>
              ))}
            </div>
          </motion.div>
        );
      case 5:
        return (
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="grid gap-6">
            <div className="rounded-[1.5rem] border border-[#10A37F] bg-[#ECFDF5] p-6 dark:border-[#0E906F] dark:bg-[#134E40]/95">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-3xl bg-[#10A37F] text-white">
                  <CheckCircle2 className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#0E906F]">Ready to confirm</p>
                  <p className="mt-1 text-sm text-[#065F46] dark:text-[#D1FAE5]">Reviewed and approved. Submit the appointment to complete the booking.</p>
                </div>
              </div>
            </div>
            <div className="rounded-[1.5rem] border border-[#E5E7EB] bg-white p-6 dark:border-[#333] dark:bg-[#202123]">
              <p className="text-sm font-semibold text-[#111827] dark:text-white">Booking details</p>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <div className="rounded-[1.25rem] bg-[#F7F7F8] p-4 dark:bg-[#22232d]">
                  <p className="text-xs uppercase tracking-[0.32em] text-[#6B7280] dark:text-slate-500">Date</p>
                  <p className="mt-2 text-sm font-semibold text-[#111827] dark:text-white">{selectedDateLabel}</p>
                </div>
                <div className="rounded-[1.25rem] bg-[#F7F7F8] p-4 dark:bg-[#22232d]">
                  <p className="text-xs uppercase tracking-[0.32em] text-[#6B7280] dark:text-slate-500">Time</p>
                  <p className="mt-2 text-sm font-semibold text-[#111827] dark:text-white">{formatSlot(selectedSlot)}</p>
                </div>
                <div className="rounded-[1.25rem] bg-[#F7F7F8] p-4 dark:bg-[#22232d]">
                  <p className="text-xs uppercase tracking-[0.32em] text-[#6B7280] dark:text-slate-500">Customer</p>
                  <p className="mt-2 text-sm font-semibold text-[#111827] dark:text-white">{form.name}</p>
                </div>
                <div className="rounded-[1.25rem] bg-[#F7F7F8] p-4 dark:bg-[#22232d]">
                  <p className="text-xs uppercase tracking-[0.32em] text-[#6B7280] dark:text-slate-500">Confirmation</p>
                  <p className="mt-2 text-sm font-semibold text-[#111827] dark:text-white">WhatsApp reminder enabled</p>
                </div>
              </div>
            </div>
          </motion.div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="grid gap-6 rounded-[2rem] border border-[#E5E7EB] bg-white p-6 shadow-soft dark:border-[#333] dark:bg-[#202123]/95">
      <div className="grid gap-6 rounded-[1.75rem] border border-[#E5E7EB] bg-[#F7F7F8] p-6 dark:border-[#333] dark:bg-[#2A2B32]/80">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.28em] text-[#10A37F]">Booking wizard</p>
            <h1 className="mt-3 text-3xl font-semibold text-[#111827] dark:text-white">Schedule an appointment with modern clarity.</h1>
          </div>
          <div className="rounded-[1.5rem] bg-white px-4 py-3 text-sm text-[#475569] shadow-sm dark:bg-[#202123] dark:text-slate-300">
            Step {step} of {steps.length}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-5">
          {steps.map((item) => (
            <div key={item.id} className={`rounded-[1.5rem] border px-4 py-3 text-center text-[0.82rem] font-semibold transition ${
              item.id === step ? "border-[#10A37F] bg-[#ECFDF5] text-[#0E906F] shadow-[0_14px_40px_rgba(16,163,127,0.12)]" : "border-[#E5E7EB] bg-white text-[#6B7280] dark:border-[#333] dark:bg-[#1F2128] dark:text-slate-400"
            }`}>
              <span className="block text-xs uppercase tracking-[0.28em]">Step {item.id}</span>
              <span className="mt-2 block leading-tight">{item.title}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-[1.75rem] border border-[#E5E7EB] bg-white p-6 shadow-sm dark:border-[#333] dark:bg-[#18191F]">
        {stepContent()}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-[#111827] dark:text-white">{step === 5 ? "Confirm and submit" : "Next step"}</p>
          <p className="text-sm text-[#6B7280] dark:text-slate-400">
            {step === 5 ? "Review the final booking details and submit the appointment." : "Use the buttons to move through the booking flow."}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          {step > 1 ? (
            <button
              type="button"
              onClick={handleBack}
              className="inline-flex h-14 items-center justify-center rounded-[1rem] border border-[#E5E7EB] bg-white px-6 text-sm font-semibold text-[#111827] transition hover:border-[#10A37F] hover:text-[#0E906F] dark:border-[#333] dark:bg-[#2A2B32] dark:text-slate-100"
            >
              Back
            </button>
          ) : null}

          {step < steps.length ? (
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex h-14 items-center justify-center rounded-[1rem] bg-[#10A37F] px-6 text-sm font-semibold text-white shadow-[0_18px_45px_rgba(16,163,127,0.22)] transition hover:bg-[#0E906F]"
            >
              Continue
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={loading}
              className="inline-flex h-14 items-center justify-center rounded-[1rem] bg-[#10A37F] px-6 text-sm font-semibold text-white shadow-[0_18px_45px_rgba(16,163,127,0.22)] transition hover:bg-[#0E906F] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Confirm Booking
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
