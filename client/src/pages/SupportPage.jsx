import CustomerSupport from "../components/CustomerSupport";

export default function SupportPage() {
  return (
    <div className="mx-auto max-w-6xl p-6">
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <h1 className="text-2xl font-bold">Customer Care</h1>
          <p className="mt-3 text-sm text-[#6B7280]">Need help with bookings, reminders, or account settings? Use the form to reach our support team.</p>

          <section className="mt-6 space-y-6">
            <div className="rounded-2xl border bg-white p-6 shadow-sm dark:bg-[#0F1315] dark:border-[#202426]">
              <h3 className="font-semibold">Frequently Asked Questions</h3>
              <ul className="mt-3 space-y-2 text-sm text-[#374151] dark:text-slate-300">
                <li>
                  <strong>How long before an appointment do you send reminders?</strong>
                  <div className="mt-1 text-sm text-[#6B7280]">We send confirmation immediately and SMS reminders 24 hours before the appointment unless otherwise configured.</div>
                </li>
                <li>
                  <strong>Can I change or cancel a booking?</strong>
                  <div className="mt-1 text-sm text-[#6B7280]">Yes — open your booking in the dashboard and choose Cancel or Reschedule.</div>
                </li>
              </ul>
            </div>

            <CustomerSupport />
          </section>
        </div>

        <aside>
          <div className="rounded-2xl border bg-white p-6 shadow-sm dark:bg-[#0F1315] dark:border-[#202426]">
            <h4 className="font-semibold">Quick Contact</h4>
            <p className="mt-2 text-sm text-[#6B7280]">Phone: +1 555 555 5555</p>
            <p className="mt-1 text-sm text-[#6B7280]">Email: support@example.com</p>
            <p className="mt-4 text-sm text-[#6B7280]">Support hours: Mon–Fri, 9am–5pm</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
