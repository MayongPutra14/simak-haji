import FinanceAdminStatusBadge from './FinanceAdminStatusBadge';
import FinanceOrganizationTypeBadge from './FinanceOrganizationTypeBadge';
import { formatShortDate } from '../../../utils/helpers/dateConversion';
import { formatSignedIDR } from '../../../utils/helpers/finance';

/**
 * Mobile card for the "Keuangan Zona Organisasi" view (design 02).
 *
 * Carries the same fields as the desktop table — date, reference, description,
 * party, type badge, zone, signed amount, status badge — plus the optional note.
 * Tapping the card opens the read-only detail modal, mirroring the table row.
 *
 * Example:
 * <FinanceOrganizationCard row={row} onSelect={setSelectedRow} />
 */
export default function FinanceOrganizationCard({
  row = {},
  onSelect,
  className = '',
}) {
  const isOutgoing = row.direction === 'out';
  const title = row.description || 'Transaksi organisasi';

  return (
    <button
      type="button"
      onClick={() => onSelect?.(row)}
      aria-label={`Lihat detail ${title}`}
      className={`w-full cursor-pointer rounded-xl border border-slate-200 bg-white p-3.5 text-left shadow-xs transition-colors hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-sea-green-300 ${className}`}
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
            className={`text-sm font-bold tabular-nums ${
              isOutgoing ? 'text-rose-600' : 'text-sea-green-700'
            }`}
          >
            {formatSignedIDR(row.direction, row.amount)}
          </p>
          <p className="mt-1 text-[11px] text-slate-400">
            {formatShortDate(row.date || row.occurredAt)}
          </p>
        </div>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-400">
        <span className="rounded-md bg-slate-100 px-2 py-0.5 font-semibold text-slate-600">
          {row.zone ? `Zona ${row.zone}` : '-'}
        </span>
        <span className="font-mono">Ref: {row.referenceNo || '-'}</span>
      </div>

      {row.notes && (
        <p className="mt-1 text-[11px] leading-4 text-slate-400">{row.notes}</p>
      )}
    </button>
  );
}
