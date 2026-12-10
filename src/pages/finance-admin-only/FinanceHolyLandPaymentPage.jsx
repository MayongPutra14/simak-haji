import { FinancePageHeader } from '../../components/shared/finance/index';

/**
 * ADMIN-ONLY PAGE — LAPORAN HOLY LAND PAYMENT
 *
 * Sub-phase 1.1 registers the route and renders a neutral shell only.
 * Phase 2 replaces the placeholder card with the summary cards, status
 * breakdown, transactions, and obligations sections. No hook, mock, or API
 * call lives here yet.
 */
export default function FinanceHolyLandPaymentPage() {
  return (
    <div className="mx-auto my-4 w-[95%] space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-md md:w-[98%]">
      <FinancePageHeader
        title="Laporan Holy Land Payment"
        subtitle="Pantau kewajiban dan pembayaran jamaah untuk pos Holy Land Payment."
      />

      <section className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-4 py-10 text-center">
        <p className="text-sm font-semibold text-slate-600">
          Halaman sedang disiapkan
        </p>
        <p className="mt-1 text-xs leading-relaxed text-slate-400">
          Ringkasan dan rincian Holy Land Payment akan tersedia pada tahap
          berikutnya.
        </p>
      </section>
    </div>
  );
}
