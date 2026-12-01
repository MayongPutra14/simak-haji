import { Link } from 'react-router';
import { FinanceEmptyState } from '../FinanceState';
import { CategoryBadge, ObligationStatusBadge } from '../FinanceBadges';
import {
  IconArrowRight,
  IconClip,
} from '../../../../utils/helpers/decorations';
import { formatIDR, formatNumberID } from '../../../../utils/helpers/finance';

/**
 * Mobile (< md) obligation preview cards — same fields as the desktop table.
 * Example: <ObligationPreviewCard obligations={summary.previewObligations} />
 */
export default function ObligationPreviewCard({ obligations = [] }) {
  const rows = Array.isArray(obligations) ? obligations : [];

  return (
    <section
      aria-label="Pratinjau kewajiban pembayaran (seluler)"
      className="mb-4 md:hidden"
    >
      <div className="mb-3 flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sea-green-50 text-sea-green-700">
            <IconClip className="h-5 w-5" aria-hidden="true" />
          </span>

          <div className="min-w-0">
            <h2 className="text-base font-bold leading-tight text-slate-800">
              Daftar Kewajiban Pembayaran
            </h2>
            <p className="text-xs text-slate-500">
              Rincian pembiayaan paket perjalanan Anda.
            </p>
          </div>
        </div>

        {rows.length > 0 && (
          <span className="inline-flex shrink-0 items-center rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700">
            {formatNumberID(rows.length)} Komponen
          </span>
        )}
      </div>

      {rows.length === 0 ? (
        <FinanceEmptyState
          icon={IconClip}
          title="Belum Ada Kewajiban Pembayaran"
          description="Kewajiban pembayaran Anda akan muncul di sini setelah ditetapkan."
        />
      ) : (
        <div className="flex flex-col gap-2.5">
          {rows.map((obligation) => (
            <article
              key={obligation.id}
              className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="min-w-0 text-sm font-semibold leading-5 wrap-break-words text-slate-800">
                  {obligation.name || '-'}
                </h3>

                <ObligationStatusBadge
                  status={obligation.status}
                  className="shrink-0"
                />
              </div>

              {obligation.description && (
                <p className="mt-1 text-xs leading-5 text-slate-500">
                  {obligation.description}
                </p>
              )}

              <div className="mt-2">
                <CategoryBadge category={obligation.category} />
              </div>

              <dl className="mt-3 grid grid-cols-3 gap-2 border-t border-slate-100 pt-2.5">
                <div className="min-w-0">
                  <dt className="text-[10px] font-semibold uppercase text-slate-400">
                    Total
                  </dt>
                  <dd className="mt-0.5 text-xs font-semibold text-slate-800">
                    {formatIDR(obligation.amount)}
                  </dd>
                </div>

                <div className="min-w-0">
                  <dt className="text-[10px] font-semibold uppercase text-slate-400">
                    Dibayar
                  </dt>
                  <dd className="mt-0.5 text-xs font-semibold text-sea-green-700">
                    {formatIDR(obligation.paidAmount)}
                  </dd>
                </div>

                <div className="min-w-0">
                  <dt className="text-[10px] font-semibold uppercase text-slate-400">
                    Sisa
                  </dt>
                  <dd
                    className={`mt-0.5 text-xs font-bold ${
                      obligation.remainingAmount > 0
                        ? 'text-rose-600'
                        : 'text-slate-400'
                    }`}
                  >
                    {formatIDR(obligation.remainingAmount)}
                  </dd>
                </div>
              </dl>
            </article>
          ))}
        </div>
      )}

      <Link
        to="/user/finance/obligations"
        className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-sea-green-50 px-4 py-2.5 text-sm font-semibold text-sea-green-700 transition-colors hover:bg-sea-green-600 hover:text-white focus:outline-none focus:ring-2 focus:ring-sea-green-300"
      >
        Buka Seluruh Kewajiban
        <IconArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </section>
  );
}
