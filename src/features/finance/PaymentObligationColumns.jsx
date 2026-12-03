import {
  CategoryBadge,
  ObligationStatusBadge,
} from '../../components/user/finance/FinanceBadges';
import { IconEye } from '../../utils/helpers/decorations';
import { formatIDR } from '../../utils/helpers/finance';

/**
 * Column config for the obligations table.
 * Right-aligns money cells and renders every amount through finance.js.
 * `onDetail` is optional so the table stays usable without a modal.
 * Example: getPaymentObligationColumns({ onDetail: setSelectedObligation })
 */
export const getPaymentObligationColumns = ({ onDetail } = {}) => {
  const columns = [
    {
      key: 'name',
      header: 'Nama Item',
      isSticky: true,
      className: 'min-w-56',
      render: (obligation) => (
        <div className="flex flex-col">
          <span className="text-sm font-semibold wrap-break-words text-slate-800">
            {obligation.name || '-'}
          </span>

          {obligation.description && (
            <span className="mt-0.5 text-xs text-slate-500">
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
      header: 'Total Kewajiban',
      align: 'right',
      className: 'whitespace-nowrap font-semibold text-slate-800',
      render: (obligation) => formatIDR(obligation.amount),
    },
    {
      key: 'paidAmount',
      header: 'Telah Dibayar',
      align: 'right',
      className: 'whitespace-nowrap font-semibold text-sea-green-500',
      render: (obligation) => formatIDR(obligation.paidAmount),
    },
    {
      key: 'remainingAmount',
      header: 'Sisa Tagihan',
      align: 'right',
      className: 'whitespace-nowrap font-bold',
      render: (obligation) => (
        <span
          className={
            obligation.remainingAmount > 0 ? 'text-rose-600' : 'text-slate-400'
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

  if (onDetail) {
    columns.push({
      key: 'action',
      header: 'Aksi',
      align: 'center',
      className: 'whitespace-nowrap',
      render: (obligation) => (
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onDetail(obligation);
          }}
          aria-label={`Lihat detail ${obligation.name || 'kewajiban'}`}
          className="inline-flex gap-1.5 cursor-pointer items-center rounded-lg bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-600 hover:text-white"
        >
          <IconEye className="w-3 h-3" />
          Detail
        </button>
      ),
    });
  }

  return columns;
};
