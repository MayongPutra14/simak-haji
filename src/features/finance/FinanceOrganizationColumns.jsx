import FinanceAdminStatusBadge from '../../components/shared/finance/FinanceAdminStatusBadge';
import FinanceOrganizationTypeBadge from '../../components/shared/finance/FinanceOrganizationTypeBadge';
import { formatShortDate } from '../../utils/helpers/dateConversion';
import { formatSignedIDR } from '../../utils/helpers/finance';

// MONEY TONE MIRRORS THE SIGN PRODUCED BY formatSignedIDR
const getAmountClass = (direction) =>
  direction === 'out' ? 'text-rose-600' : 'text-sea-green-700';

/**
 * Column config for the "Keuangan Zona Organisasi" desktop table (design 02).
 * Right-aligns the money cell and routes every amount through `formatSignedIDR`.
 * No action column: the whole row is clickable and opens the read-only modal.
 * Example: getFinanceOrganizationColumns()
 */
export const getFinanceOrganizationColumns = () => [
  {
    key: 'date',
    header: 'Tanggal',
    isSticky: true,
    className: 'whitespace-nowrap text-xs font-medium text-slate-600',
    render: (row) => formatShortDate(row.date || row.occurredAt),
  },
  {
    key: 'referenceNo',
    header: 'Referensi',
    className: 'whitespace-nowrap',
    render: (row) => (
      <span className="font-mono text-xs font-semibold text-slate-600">
        {row.referenceNo || '-'}
      </span>
    ),
  },
  {
    key: 'description',
    header: 'Deskripsi',
    className: 'min-w-56',
    render: (row) => (
      <div className="flex flex-col">
        <span className="text-sm font-semibold wrap-break-words text-slate-700">
          {row.description || '-'}
        </span>

        {row.notes && (
          <span className="mt-0.5 text-xs text-slate-400">{row.notes}</span>
        )}
      </div>
    ),
  },
  {
    key: 'party',
    header: 'Pihak',
    className: 'min-w-40 text-xs text-slate-600',
    render: (row) => row.party || '-',
  },
  {
    key: 'type',
    header: 'Tipe',
    className: 'whitespace-nowrap',
    render: (row) => <FinanceOrganizationTypeBadge type={row.type} />,
  },
  {
    key: 'zone',
    header: 'Zona',
    className: 'whitespace-nowrap',
    render: (row) => (
      <span className="inline-flex rounded-md border border-slate-200 bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700">
        {row.zone ? `Zona ${row.zone}` : '-'}
      </span>
    ),
  },
  {
    key: 'amount',
    header: 'Nominal',
    align: 'right',
    className: 'whitespace-nowrap',
    render: (row) => (
      <span
        className={`text-sm font-bold tabular-nums ${getAmountClass(row.direction)}`}
      >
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
