import { useState } from "react";
import toast from "react-hot-toast";

const WEB3FORMS_ACCESS_KEY = "36dda3d6-db3e-4a12-9947-b1492b18153f";
const WEB3FORMS_ENDPOINT = "https://api.web3forms.com/submit";

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function CustomerSupport() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validate = () => {
    const nextErrors = {};

    if (!name.trim()) {
      nextErrors.name = "Name is required.";
    }

    if (!email.trim()) {
      nextErrors.email = "Email is required.";
    } else if (!emailRegex.test(email.trim())) {
      nextErrors.email = "Enter a valid email address.";
    }

    if (!message.trim()) {
      nextErrors.message = "Message is required.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const resetForm = () => {
    setName("");
    setEmail("");
    setMessage("");
    setErrors({});
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    setLoading(true);

    try {
      const response = await fetch(WEB3FORMS_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          access_key: WEB3FORMS_ACCESS_KEY,
          subject: "Customer Support Request",
          from_name: "Appointment Management System",
          name: name.trim(),
          email: email.trim(),
          message: message.trim(),
        }),
      });

      const data = await response.json();
      if (!response.ok || data.success === false) {
        throw new Error(data.message || "Failed to send message. Please try again.");
      }

      toast.success("Message sent successfully.");
      resetForm();
    } catch (error) {
      toast.error("Failed to send message. Please try again.");
      console.error("Web3Forms error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl rounded-2xl border bg-white p-6 shadow-sm dark:bg-[#151617] dark:border-[#252627]">
      <h2 className="text-lg font-semibold">Customer Support</h2>
      <p className="mt-2 text-sm text-[#6B7280]">
        We're here to help — send a message and we'll get back to you as soon as possible.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 grid gap-4">
        <label className="flex flex-col gap-2">
          <span className="text-sm font-semibold text-[#111827] dark:text-white">Name</span>
          <input
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setErrors((prev) => ({ ...prev, name: "" }));
            }}
            placeholder="Jane Doe"
            className={`mt-2 h-12 rounded-2xl border px-4 text-sm outline-none transition focus:border-[#10A37F] focus:ring-4 focus:ring-[#10A37F]/10 dark:bg-[#0F1315] dark:border-[#202426] dark:text-white ${
              errors.name ? "border-[#EF4444]" : "border-[#E5E7EB]"
            }`}
          />
          {errors.name && <span className="text-sm text-[#EF4444]">{errors.name}</span>}
        </label>

        <label className="flex flex-col gap-2">
          <span className="text-sm font-semibold text-[#111827] dark:text-white">Email</span>
          <input
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setErrors((prev) => ({ ...prev, email: "" }));
            }}
            placeholder="you@example.com"
            className={`mt-2 h-12 rounded-2xl border px-4 text-sm outline-none transition focus:border-[#10A37F] focus:ring-4 focus:ring-[#10A37F]/10 dark:bg-[#0F1315] dark:border-[#202426] dark:text-white ${
              errors.email ? "border-[#EF4444]" : "border-[#E5E7EB]"
            }`}
          />
          {errors.email && <span className="text-sm text-[#EF4444]">{errors.email}</span>}
        </label>

        <label className="flex flex-col gap-2">
          <span className="text-sm font-semibold text-[#111827] dark:text-white">Message</span>
          <textarea
            rows={6}
            value={message}
            onChange={(e) => {
              setMessage(e.target.value);
              setErrors((prev) => ({ ...prev, message: "" }));
            }}
            placeholder="Describe your issue or question..."
            className={`mt-2 w-full rounded-[1.25rem] border px-4 py-3 text-sm outline-none transition focus:border-[#10A37F] focus:ring-4 focus:ring-[#10A37F]/10 dark:bg-[#0F1315] dark:border-[#202426] dark:text-white ${
              errors.message ? "border-[#EF4444]" : "border-[#E5E7EB]"
            }`}
          />
          {errors.message && <span className="text-sm text-[#EF4444]">{errors.message}</span>}
        </label>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex h-12 items-center justify-center rounded-2xl bg-[#0EA37F] px-6 text-sm font-semibold text-white transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Sending..." : "Send Message"}
          </button>
          <button
            type="button"
            onClick={resetForm}
            className="inline-flex h-12 items-center justify-center rounded-2xl border border-[#E5E7EB] bg-white px-6 text-sm font-semibold text-[#111827] transition hover:bg-[#F3F4F6] disabled:cursor-not-allowed dark:border-[#202426] dark:bg-[#111316] dark:text-white dark:hover:bg-[#1B1E24]"
            disabled={loading}
          >
            Clear
          </button>
        </div>
      </form>
    </div>
  );
}
