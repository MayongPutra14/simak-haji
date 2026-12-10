import { FinancePageHeader } from '../../components/shared/finance/index';

/**
 * SHARED PAGE — LOG AUDIT KEUANGAN
 *
 * One implementation mounted by both the Admin and the Leader branch, exactly
 * like the other shared finance pages. Sub-phase 1.1 registers the route and
 * renders a neutral shell only; Phase 2 fills in the summary cards, filters,
 * table, and before/after diff modal.
 */
export default function FinanceAuditLogPage() {
  return (
    <div className="mx-auto my-4 w-[95%] space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-md md:w-[98%]">
      <FinancePageHeader
        title="Log Audit Keuangan"
        subtitle="Telusuri riwayat perubahan data keuangan beserta pelaku dan waktunya."
      />

      <section className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-4 py-10 text-center">
        <p className="text-sm font-semibold text-slate-600">
          Halaman sedang disiapkan
        </p>
        <p className="mt-1 text-xs leading-relaxed text-slate-400">
          Daftar aktivitas keuangan akan tersedia pada tahap berikutnya.
        </p>
      </section>
    </div>
  );
}
