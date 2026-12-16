import { formatDateTimeWib } from '../../../utils/helpers/dateConversion';
import {
  getFinanceAuditActionMeta,
  getFinanceAuditEntityMeta,
} from '../../../utils/helpers/finance';

/**
 * MOBILE CARD — LOG AUDIT KEUANGAN (design 03)
 *
 * Mirrors the desktop row: WIB time, actor + role, action badge, entity label +
 * source id, reference, zone, and note. The whole card opens the read-only
 * before/after diff modal; no edit/delete control exists.
 *
 * Example:
 * <FinanceAuditLogCard row={row} onDetail={openDiff} />
 */
export default function FinanceAuditLogCard({
  row = {},
  onDetail,
  className = '',
}) {
  const actionMeta = getFinanceAuditActionMeta(row.actionType);
  const entityLabel =
    row.entityLabel || getFinanceAuditEntityMeta(row.entityType).label;
  const actorName = row.actor?.fullName || `ID ${row.actor?.userId ?? '-'}`;

  return (
    <article
      className={`rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs ${className}`}
    >
      <button
        type="button"
        onClick={() => onDetail?.(row)}
        aria-label={`Lihat detail audit ${row.referenceNo || entityLabel}`}
        className="w-full cursor-pointer text-left focus:outline-none focus:ring-2 focus:ring-sea-green-300"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <p className="text-[11px] text-slate-400">
              {formatDateTimeWib(row.occurredAt)} • WIB
            </p>
            <p className="text-sm font-semibold wrap-break-words text-slate-800">
              {actorName}
            </p>
            <p className="text-[11px] capitalize text-slate-500">
              {row.actor?.role || '-'}
            </p>
          </div>

          <span
            className={`shrink-0 rounded-full px-2.5 py-1 text-[12px] font-semibold leading-4 ${actionMeta.toneClass}`}
          >
            {row.actionLabel || actionMeta.label}
          </span>
        </div>

        <p className="mt-2 text-xs leading-5 text-slate-600">
          {entityLabel} • ID {row.entityId || '-'}
        </p>

        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-slate-500">
          <span className="font-mono">{row.referenceNo || '-'}</span>
          <span aria-hidden="true">•</span>
          <span>{row.zoneLabel || '-'}</span>
        </div>

        <p className="mt-2 line-clamp-2 text-xs leading-5 text-slate-600">
          {row.note || 'Tanpa catatan'}
        </p>
      </button>

      <div className="mt-3 flex items-center justify-end border-t border-slate-100 pt-2.5">
        <button
          type="button"
          onClick={() => onDetail?.(row)}
          className="inline-flex shrink-0 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-600 transition-colors hover:bg-slate-50 focus:ring-2 focus:ring-slate-300 focus:outline-none"
        >
          Lihat Detail
        </button>
      </div>
    </article>
  );
}
