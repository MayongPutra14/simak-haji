import FinanceAdminStatusBadge from '../../components/shared/finance/FinanceAdminStatusBadge';
import { formatShortDate } from '../../utils/helpers/dateConversion';
import {
  formatSignedIDR,
  getLedgerTypeMeta,
} from '../../utils/helpers/finance';

// MONEY TONE MIRRORS THE DIRECTION USED BY formatSignedIDR
const getAmountClass = (direction) =>
  direction === 'out' ? 'text-rose-600' : 'text-sea-green-700';

/**
 * Column config for the "Riwayat Transaksi" desktop table (design 05).
 *
 * Covers all three `type` values from §7.6, so the type chip comes from
 * `getLedgerTypeMeta` instead of the organization-only badge. No action column:
 * the whole row is clickable and opens the read-only modal, and every field it
 * shows already exists on the row.
 *
 * Example: getFinanceLedgerColumns()
 */
export const getFinanceLedgerColumns = () => [
  {
    key: 'date',
    header: 'Tanggal',
    isSticky: true,
    className: 'whitespace-nowrap text-xs font-medium text-slate-600',
    render: (row) => formatShortDate(row.date || row.occurredAt),
  },
  {
    key: 'id',
    header: 'Referensi',
    className: 'whitespace-nowrap',
    render: (row) => (
      <span className="font-mono text-xs font-semibold text-slate-600">
        {row.id || '-'}
      </span>
    ),
  },
  {
    key: 'party',
    header: 'Pihak',
    className: 'min-w-40 text-xs text-slate-600',
    render: (row) => row.party || row.jamaah?.fullName || '-',
  },
  {
    key: 'description',
    header: 'Deskripsi',
    className: 'min-w-56',
    render: (row) => (
      <div className="flex flex-col">
        <span className="text-sm font-semibold wrap-break-words text-slate-700">
          {row.description || row.paymentItemName || '-'}
        </span>

        {row.paymentItemName && row.paymentItemName !== row.description && (
          <span className="mt-0.5 text-xs text-slate-400">
            {row.paymentItemName}
          </span>
        )}
      </div>
    ),
  },
  {
    key: 'type',
    header: 'Jenis',
    className: 'whitespace-nowrap',
    render: (row) => {
      const meta = getLedgerTypeMeta(row.type);

      return (
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-semibold leading-4 ${meta.toneClass}`}
          title={meta.label}
        >
          <span
            className="h-1.5 w-1.5 shrink-0 rounded-full bg-current"
            aria-hidden="true"
          />
          {meta.label}
        </span>
      );
    },
  },
  {
    key: 'zone',
    header: 'Zona',
    className: 'whitespace-nowrap',
    render: (row) => (
      <span className="inline-flex rounded-md bg-slate-100 px-2.5 py-1 text-[12px] font-semibold text-slate-700">
        {row.zone ? `Zona ${row.zone}` : '-'}
      </span>
    ),
  },
  {
    key: 'amount',
    header: 'Nominal',
    align: 'left',
    className: 'whitespace-nowrap text-sm font-semibold ',
    render: (row) => (
      <span className={getAmountClass(row.direction)}>
        {formatSignedIDR(row.direction, row.amount)}
      </span>
    ),
  },
  {
    key: 'status',
    header: 'Status',
    align: 'center',
    className: 'whitespace-nowrap',
    render: (row) => <FinanceAdminStatusBadge status={row.status} />,
  },
];
