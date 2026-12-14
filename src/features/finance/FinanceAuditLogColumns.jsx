import { formatDateTimeWib } from '../../utils/helpers/dateConversion';
import { IconEye } from '../../utils/helpers/decorations';
import {
  getFinanceAuditActionMeta,
  getFinanceAuditEntityMeta,
} from '../../utils/helpers/finance';

const PRIMARY_TEXT_CLASS =
  'text-sm font-semibold wrap-break-words text-slate-700';
const SECONDARY_TEXT_CLASS = 'mt-0.5 text-[11px] leading-4 text-slate-400';

// ACTION BADGE — LABEL + TONE COME FROM finance.js META (NO LOCAL ENUM COPY)
function renderAuditActionBadge({ actionType, actionLabel }) {
  const meta = getFinanceAuditActionMeta(actionType);

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[12px] font-semibold leading-4 ${meta.toneClass}`}
    >
      {actionLabel || meta.label}
    </span>
  );
}

/**
 * COLUMN CONFIG — LOG AUDIT KEUANGAN (design 03)
 *
 * One row per `finance_audit_logs` entry. The table is strictly read-only: the
 * only affordance is `Detail`, which opens the before/after diff modal. Rows
 * keep the server order (`occurredAt DESC, id DESC`) — nothing is re-sorted
 * here — and every label/timestamp is formatted through the finance helpers.
 *
 * Example:
 * getFinanceAuditLogColumns({ onDetail: openDiff })
 */
export const getFinanceAuditLogColumns = ({ onDetail } = {}) => [
  {
    key: 'occurredAt',
    header: 'Waktu (WIB)',
    isSticky: true,
    className: 'min-w-36 whitespace-nowrap text-xs text-slate-700',
    render: (row) => formatDateTimeWib(row.occurredAt),
  },
  {
    key: 'actor',
    header: 'Pengguna',
    className: 'min-w-40',
    render: (row) => (
      <div className="flex flex-col">
        <span className={PRIMARY_TEXT_CLASS}>
          {row.actor?.fullName || `ID ${row.actor?.userId ?? '-'}`}
        </span>
        <span className={`${SECONDARY_TEXT_CLASS} capitalize`}>
          {row.actor?.role || '-'}
        </span>
      </div>
    ),
  },
  {
    key: 'actionType',
    header: 'Aksi',
    className: 'whitespace-nowrap',
    render: (row) =>
      renderAuditActionBadge({
        actionType: row.actionType,
        actionLabel: row.actionLabel,
      }),
  },
  {
    key: 'entityType',
    header: 'Entitas',
    className: 'min-w-44',
    render: (row) => (
      <div className="flex flex-col">
        <span className={PRIMARY_TEXT_CLASS}>
          {row.entityLabel || getFinanceAuditEntityMeta(row.entityType).label}
        </span>
        <span className={SECONDARY_TEXT_CLASS}>
          ID Entitas {row.entityId || '-'}
        </span>
      </div>
    ),
  },
  {
    key: 'referenceNo',
    header: 'Referensi',
    className: 'whitespace-nowrap font-mono text-[12px] text-slate-600',
    render: (row) => row.referenceNo || '-',
  },
  {
    key: 'zone',
    header: 'Zona',
    className: 'whitespace-nowrap',
    render: (row) => (
      <span className="inline-flex rounded-md bg-slate-100 px-2.5 py-1 text-[12px] font-semibold text-slate-700">
        {row.zoneLabel || '-'}
      </span>
    ),
  },
  {
    key: 'note',
    header: 'Catatan',
    className: 'min-w-44 max-w-64 text-xs text-slate-600',
    render: (row) => (
      <span className="line-clamp-2" title={row.note ?? undefined}>
        {row.note || '-'}
      </span>
    ),
  },
  {
    key: 'detail',
    header: 'Aksi',
    align: 'center',
    className: 'whitespace-nowrap',
    render: (row) => (
      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          onDetail?.(row);
        }}
        className="inline-flex gap-1.5 cursor-pointer items-center rounded-lg bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-600 hover:text-white"
      >
        <IconEye className="w-4 h-4" />
        Detail
      </button>
    ),
  },
];
