import BookingWizard from "../components/BookingWizard";

export default function BookingPage() {
  return (
    <section className="grid gap-8">
      <div className="rounded-[2rem] border border-[#E5E7EB] bg-white/90 p-8 shadow-soft dark:border-[#333] dark:bg-[#202123]/95">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.28em] text-[#10A37F]">Smart booking</p>
            <h1 className="mt-2 text-3xl font-semibold text-[#111827] dark:text-white">Premium appointment booking</h1>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-[#6B7280] dark:text-slate-400">
              A modern booking experience designed for fast scheduling, clear availability, and polished confirmations.
            </p>
          </div>
          <div className="rounded-[1.5rem] bg-[#F7F7F8] px-5 py-4 text-sm text-[#4B5563] shadow-sm dark:bg-[#2A2B32] dark:text-slate-300">
            <p className="font-semibold">Book with confidence</p>
            <p className="mt-2">Every appointment is backed by live analytics and WhatsApp reminders.</p>
          </div>
        </div>
      </div>

      <BookingWizard />
    </section>
  );
}
