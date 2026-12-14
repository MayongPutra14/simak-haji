import FinanceAdminStatusBadge from './FinanceAdminStatusBadge';
import FinanceOrganizationTypeBadge from './FinanceOrganizationTypeBadge';
import { formatShortDate } from '../../../utils/helpers/dateConversion';
import { formatSignedIDR } from '../../../utils/helpers/finance';

const ACTION_BUTTON_CLASS =
  'inline-flex flex-1 cursor-pointer items-center justify-center rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition-colors focus:outline-none focus:ring-2';

/**
 * Mobile card for the "Keuangan Zona Organisasi" view (design 02).
 *
 * Carries the same fields as the desktop table — date, reference, description,
 * party, type badge, zone, signed amount, status badge — plus the optional note.
 * The summary area opens the detail modal; edit/void render only when
 * `canManage` is true, and a cancelled row explains why it is immutable.
 *
 * Example:
 * <FinanceOrganizationCard
 *   row={row}
 *   canManage={canManage}
 *   onSelect={setSelectedRow}
 *   onEdit={openEdit}
 *   onVoid={openVoid}
 * />
 */
export default function FinanceOrganizationCard({
  row = {},
  canManage = false,
  onSelect,
  onEdit,
  onVoid,
  className = '',
}) {
  const isOutgoing = row.direction === 'out';
  const isCancelled = row.status === 'cancelled';
  const title = row.description || 'Transaksi organisasi';

  return (
    <article
      className={`rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs ${className}`}
    >
      <button
        type="button"
        onClick={() => onSelect?.(row)}
        aria-label={`Lihat detail ${title}`}
        className="w-full cursor-pointer text-left focus:outline-none focus:ring-2 focus:ring-sea-green-300"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <FinanceOrganizationTypeBadge type={row.type} />
              <FinanceAdminStatusBadge status={row.status} />
            </div>

            <p className="text-sm font-semibold wrap-break-words text-slate-800">
              {title}
            </p>

            <p className="text-xs font-medium text-slate-500">
              {row.party || '-'}
            </p>
          </div>

          <div className="shrink-0 text-right">
            <p
              className={`text-sm font-bold  ${
                isOutgoing ? 'text-rose-600' : 'text-sea-green-700'
              }`}
            >
              {formatSignedIDR(row.direction, row.amount)}
            </p>
            <p className="mt-1 text-[12px] text-slate-400">
              {formatShortDate(row.date || row.occurredAt)}
            </p>
          </div>
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-slate-400">
          <span className="rounded-md bg-slate-100 px-2 py-0.5 font-semibold text-slate-600">
            {row.zone ? `Zona ${row.zone}` : '-'}
          </span>
          <span className="font-mono">Ref: {row.referenceNo || '-'}</span>
        </div>

        {row.notes && (
          <p className="mt-1 text-[12px] leading-4 text-slate-400">
            {row.notes}
          </p>
        )}
      </button>

      {canManage && (
        <div className="mt-3 flex items-center gap-2 border-t border-slate-100 pt-2.5">
          {isCancelled ? (
            <p className="text-[11px] font-medium leading-4 text-slate-400">
              Transaksi dibatalkan — tetap tersimpan di riwayat dan audit, tidak
              dapat diubah.
            </p>
          ) : (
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
                onClick={() => onVoid?.(row)}
                className={`${ACTION_BUTTON_CLASS} border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100 focus:ring-rose-300`}
              >
                Batalkan
              </button>
            </>
          )}
        </div>
      )}
    </article>
  );
}
