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
 * The optional action column is capability-gated; a cancelled row shows why it
 * is immutable instead of edit/void buttons.
 * Example: getFinanceOrganizationColumns({ canManage: true, onEdit, onVoid })
 */
export const getFinanceOrganizationColumns = ({
  canManage = false,
  onEdit,
  onVoid,
} = {}) => [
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
      <span className="inline-flex rounded-md bg-slate-100 px-2.5 py-1 text-[12px] font-semibold text-slate-700">
        {row.zone ? `Zona ${row.zone}` : '-'}
      </span>
    ),
  },
  {
    key: 'amount',
    header: 'Nominal',
    align: 'left',
    className: 'whitespace-nowrap',
    render: (row) => (
      <span
        className={`text-sm font-semibold  ${getAmountClass(row.direction)}`}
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
  ...(canManage
    ? [
      {
        key: 'actions',
        header: 'Aksi',
        align: 'center',
        className: 'whitespace-nowrap',
        render: (row) =>
          row.status === 'cancelled' ? (
            <span className="text-[12px] font-medium text-slate-400">
              Dibatalkan — tidak dapat diubah
            </span>
          ) : (
            <div
              className="flex items-center justify-center gap-1.5"
              onClick={(event) => event.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => onEdit?.(row)}
                className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-sea-green-200 bg-sea-green-50 px-2.5 py-1.5 text-xs font-semibold text-sea-green-700 transition-colors hover:bg-sea-green-100 focus:outline-none focus:ring-2 focus:ring-sea-green-300"
              >
                Edit
              </button>

              <button
                type="button"
                onClick={() => onVoid?.(row)}
                className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-100 focus:outline-none focus:ring-2 focus:ring-rose-300"
              >
                Batalkan
              </button>
            </div>
          ),
      },
    ]
    : []),
];
