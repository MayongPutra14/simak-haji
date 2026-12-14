import { CategoryBadge } from '../../components/user/finance/FinanceBadges';
import FinancePaymentItemStatusBadge from '../../components/admin/finance/FinancePaymentItemStatusBadge';
import { formatShortDate } from '../../utils/helpers/dateConversion';
import { formatIDR } from '../../utils/helpers/finance';
import { IconEye } from '../../utils/helpers/decorations';

// SMALL ROW ACTIONS — THE WRAPPER STOPS THE ROW-CLICK DETAIL HANDLER
const ACTION_BUTTON_CLASS =
  'inline-flex gap-2 cursor-pointer items-center justify-center rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors focus:outline-none focus:ring-2';

/**
 * Column config for the "Manajemen Item Pembayaran" desktop table (design 01).
 *
 * Money is right-aligned and formatted once through `formatIDR`; the status
 * badge and category badge reuse the shared meta helpers. The action column is
 * capability-gated: without `canManage` only `Detail` renders, and every button
 * stops propagation so it never doubles as a row click.
 *
 * Example:
 * getFinancePaymentItemColumns({ canManage: true, onDetail, onEdit, onToggleActive })
 */
export const getFinancePaymentItemColumns = ({
  canManage = false,
  onDetail,
  onEdit,
  onToggleActive,
} = {}) => [
  {
    key: 'name',
    header: 'Nama Item',
    isSticky: true,
    className: 'min-w-56',
    render: (row) => (
      <div className="flex flex-col">
        <span className="text-sm font-semibold wrap-break-words text-slate-700">
          {row.name || '-'}
        </span>
        {row.description && (
          <span className="mt-0.5 text-xs leading-4 text-slate-400">
            {row.description}
          </span>
        )}
      </div>
    ),
  },
  {
    key: 'category',
    header: 'Kategori',
    className: 'whitespace-nowrap',
    render: (row) => <CategoryBadge category={row.category} />,
  },
  {
    key: 'amount',
    header: 'Nominal',
    align: 'left',
    className: 'whitespace-nowrap text-sm font-semibold text-slate-600 ',
    render: (row) => formatIDR(row.amount),
  },
  {
    key: 'status',
    header: 'Status',
    className: 'whitespace-nowrap',
    align: 'center',
    render: (row) => <FinancePaymentItemStatusBadge isActive={row.isActive} />,
  },
  {
    key: 'createdAt',
    header: 'Dibuat',
    className: 'whitespace-nowrap text-xs text-slate-700',
    render: (row) => formatShortDate(row.createdAt),
  },
  {
    key: 'actions',
    header: 'Aksi',
    align: 'center',
    className: 'whitespace-nowrap',
    render: (row) => (
      <div
        className="flex items-center justify-center gap-1.5"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => onDetail?.(row)}
          className={`${ACTION_BUTTON_CLASS} border-slate-100 bg-slate-50 text-slate-00 hover:bg-slate-700 hover:text-white focus:ring-slate-300`}
        >
          <IconEye className="w-4 h-4" />
          Detail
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
    ),
  },
];
