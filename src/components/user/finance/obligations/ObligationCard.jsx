import { CategoryBadge, ObligationStatusBadge } from '../FinanceBadges';
import { IconEye } from '../../../../utils/helpers/decorations';
import { formatIDR } from '../../../../utils/helpers/finance';

/**
 * Mobile (< md) obligation card — same fields as the desktop table plus the
 * "Detail" trigger that opens the read-only modal.
 * Example: <ObligationCard obligation={item} onDetail={setSelectedObligation} />
 */
export default function ObligationCard({ obligation, onDetail }) {
  if (!obligation) return null;

  return (
    <article className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition-colors hover:border-sea-green-200">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="text-sm font-semibold leading-5 wrap-break-words text-slate-800">
            {obligation.name || '-'}
          </h3>

          {obligation.description && (
            <p className="mt-1 text-xs leading-5 text-slate-500">
              {obligation.description}
            </p>
          )}
        </div>

        <ObligationStatusBadge
          status={obligation.status}
          className="shrink-0"
        />
      </div>

      <div className="mt-2">
        <CategoryBadge category={obligation.category} />
      </div>

      <dl className="mt-3 grid grid-cols-3 gap-2 border-t border-slate-100 pt-2.5">
        <div className="min-w-0">
          <dt className="text-[10px] font-semibold uppercase text-slate-400">
            Total
          </dt>
          <dd className="mt-0.5 text-xs font-semibold tabular-nums text-slate-800">
            {formatIDR(obligation.amount)}
          </dd>
        </div>

        <div className="min-w-0">
          <dt className="text-[10px] font-semibold uppercase text-slate-400">
            Dibayar
          </dt>
          <dd className="mt-0.5 text-xs font-semibold tabular-nums text-sea-green-700">
            {formatIDR(obligation.paidAmount)}
          </dd>
        </div>

        <div className="min-w-0">
          <dt className="text-[10px] font-semibold uppercase text-slate-400">
            Sisa
          </dt>
          <dd
            className={`mt-0.5 text-xs font-bold tabular-nums ${
              obligation.remainingAmount > 0
                ? 'text-rose-600'
                : 'text-slate-400'
            }`}
          >
            {formatIDR(obligation.remainingAmount)}
          </dd>
        </div>
      </dl>

      {onDetail && (
        <button
          type="button"
          onClick={() => onDetail(obligation)}
          aria-label={`Lihat detail ${obligation.name || 'kewajiban'}`}
          className="mt-3 inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-sea-green-50 px-3 py-2 text-xs font-semibold text-sea-green-700 transition-colors hover:bg-sea-green-600 hover:text-white focus:outline-none focus:ring-2 focus:ring-sea-green-300"
        >
          <IconEye className="h-4 w-4" aria-hidden="true" />
          Detail
        </button>
      )}
    </article>
  );
}
