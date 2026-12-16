import { CategoryBadge } from '../../user/finance/FinanceBadges';
import FinancePaymentItemStatusBadge from './FinancePaymentItemStatusBadge';
import { formatShortDate } from '../../../utils/helpers/dateConversion';
import { formatIDR } from '../../../utils/helpers/finance';

const ACTION_BUTTON_CLASS =
  'inline-flex flex-1 cursor-pointer items-center justify-center rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition-colors focus:outline-none focus:ring-2';

/**
 * Mobile card for "Manajemen Item Pembayaran" (design 01).
 *
 * Carries the same fields and badges as the desktop table — name, description,
 * category, status, amount, and created date. The summary area opens the
 * read-only detail modal; edit and deactivate/reactivate render only when
 * `canManage` is true.
 *
 * Example:
 * <FinancePaymentItemCard
 *   row={row}
 *   canManage={canManage}
 *   onDetail={openDetail}
 *   onEdit={openEdit}
 *   onToggleActive={openToggle}
 * />
 */
export default function FinancePaymentItemCard({
  row = {},
  canManage = false,
  onDetail,
  onEdit,
  onToggleActive,
  className = '',
}) {
  const title = row.name || 'Item pembayaran';

  return (
    <article
      className={`rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs ${className}`}
    >
      <button
        type="button"
        onClick={() => onDetail?.(row)}
        aria-label={`Lihat detail ${title}`}
        className="w-full cursor-pointer text-left focus:outline-none focus:ring-2 focus:ring-sea-green-300"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <CategoryBadge category={row.category} />
              <FinancePaymentItemStatusBadge isActive={row.isActive} />
            </div>

            <p className="text-sm font-semibold wrap-break-words text-slate-800">
              {title}
            </p>

            {row.description && (
              <p className="text-xs leading-4 text-slate-500">
                {row.description}
              </p>
            )}
          </div>

          <div className="shrink-0 text-right">
            <p className="text-sm font-bold text-slate-800">
              {formatIDR(row.amount)}
            </p>
            <p className="mt-1 text-[12px] text-slate-400">
              {formatShortDate(row.createdAt)}
            </p>
          </div>
        </div>
      </button>

      <div className="mt-3 flex items-center gap-2 border-t border-slate-100 pt-2.5">
        <button
          type="button"
          onClick={() => onDetail?.(row)}
          className={`${ACTION_BUTTON_CLASS} border-slate-200 bg-white text-slate-600 hover:bg-slate-50 focus:ring-slate-300`}
        >
          Lihat Detail
        </button>

        {canManage && (
          <>
            <button
              type="button"
              onClick={() => onEdit?.(row)}
              className={`${ACTION_BUTTON_CLASS} border-sea-green-200 bg-sea-green-50 text-sea-green-700 hover:bg-sea-green-100 focus:ring-sea-green-300`}
            >
              Edit
            </button>

            <button
              type="button"
              onClick={() => onToggleActive?.(row)}
              className={`${ACTION_BUTTON_CLASS} ${
                row.isActive
                  ? 'border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100 focus:ring-rose-300'
                  : 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 focus:ring-emerald-300'
              }`}
            >
              {row.isActive ? 'Nonaktifkan' : 'Aktifkan'}
            </button>
          </>
        )}
      </div>
    </article>
  );
}
