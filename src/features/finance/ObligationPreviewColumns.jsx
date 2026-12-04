import {
  CategoryBadge,
  ObligationStatusBadge,
} from '../../components/user/finance/FinanceBadges';
import { formatIDR } from '../../utils/helpers/finance';

/**
 * Column config for the dashboard obligation preview table.
 * Money is rendered through finance.js; no component formats amounts itself.
 */
export const OBLIGATION_PREVIEW_COLUMNS = [
  {
    key: 'name',
    header: 'Komponen',
    isSticky: true,
    className: 'min-w-56',
    render: (obligation) => (
      <div className="flex flex-col">
        <span className="text-sm font-semibold wrap-break-words text-slate-700">
          {obligation.name || '-'}
        </span>

        {obligation.description && (
          <span className="mt-0.5 text-xs text-slate-400">
            {obligation.description}
          </span>
        )}
      </div>
    ),
  },
  {
    key: 'category',
    header: 'Kategori',
    className: 'whitespace-nowrap',
    render: (obligation) => <CategoryBadge category={obligation.category} />,
  },
  {
    key: 'amount',
    header: 'Total',
    align: 'left',
    className: 'whitespace-nowrap font-semibold text-slate-700',
    render: (obligation) => formatIDR(obligation.amount),
  },
  {
    key: 'paidAmount',
    header: 'Dibayar',
    align: 'left',
    className: 'whitespace-nowrap font-semibold text-sea-green-600',
    render: (obligation) => formatIDR(obligation.paidAmount),
  },
  {
    key: 'remainingAmount',
    header: 'Sisa',
    align: 'left',
    className: 'whitespace-nowrap font-semibold',
    render: (obligation) => (
      <span
        className={
          obligation.remainingAmount > 0 ? 'text-rose-600' : 'text-slate-500'
        }
      >
        {formatIDR(obligation.remainingAmount)}
      </span>
    ),
  },
  {
    key: 'status',
    header: 'Status',
    align: 'center',
    className: 'whitespace-nowrap',
    render: (obligation) => (
      <ObligationStatusBadge status={obligation.status} />
    ),
  },
];
