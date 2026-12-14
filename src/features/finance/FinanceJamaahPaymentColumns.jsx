import FinanceJamaahStatusBadge from '../../components/shared/finance/FinanceJamaahStatusBadge';
import FinanceJamaahProgress from '../../components/shared/finance/FinanceJamaahProgress';
import { formatShortDate } from '../../utils/helpers/dateConversion';
import { formatIDR } from '../../utils/helpers/finance';
import { IconEye } from '../../utils/helpers/decorations';

// OUTSTANDING MONEY IS ROSE ONLY WHEN SOMETHING IS ACTUALLY LEFT TO PAY
const getOutstandingClass = (row) =>
  Number(row.totalOutstanding) > 0 ? 'text-rose-600' : 'text-slate-400';

/**
 * Column config for the "Pembayaran Jamaah" desktop table (design 03).
 * Money cells are right-aligned and formatted through `finance.js`; the last
 * payment sits under the name so the contract column set stays unchanged.
 * Example: getFinanceJamaahPaymentColumns({ onDetail: openDetail })
 */
export const getFinanceJamaahPaymentColumns = ({
  onDetail,
  onManage,
  canWrite = false,
} = {}) => [
  {
    key: 'fullName',
    header: 'Nama',
    isSticky: true,
    className: 'min-w-48 whitespace-nowrap',
    render: (row) => (
      <div className="flex flex-col">
        <span className="text-sm font-semibold text-slate-700">
          {row.fullName || '-'}
        </span>
        <span className="mt-0.5 text-[12px] text-slate-400">
          Terakhir: {formatShortDate(row.lastPaymentAt)}
        </span>
      </div>
    ),
  },
  {
    key: 'nomorPorsi',
    header: 'No. Porsi',
    className: 'whitespace-nowrap',
    render: (row) => (
      <span className="font-mono font-semibold text-slate-700">
        {row.nomorPorsi || '-'}
      </span>
    ),
  },
  {
    key: 'zone',
    header: 'Zona',
    className: 'whitespace-nowrap',
    render: (row) => (
      <span className="inline-flex rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
        {row.zone ? `Zona ${row.zone}` : '-'}
      </span>
    ),
  },
  {
    key: 'batch',
    header: 'Kloter',
    className: 'whitespace-nowrap',
    render: (row) => (
      <span className="font-medium text-slate-600">{row.batch || '-'}</span>
    ),
  },
  {
    key: 'totalObligation',
    header: 'Total Kewajiban',
    align: 'left',
    className: 'whitespace-nowrap',
    render: (row) => (
      <span className=" font-semibold  text-slate-700">
        {formatIDR(row.totalObligation)}
      </span>
    ),
  },
  {
    key: 'totalPaid',
    header: 'Dibayar',
    align: 'left',
    className: 'whitespace-nowrap',
    render: (row) => (
      <span className="font-semibold  text-sea-green-700">
        {formatIDR(row.totalPaid)}
      </span>
    ),
  },
  {
    key: 'totalOutstanding',
    header: 'Sisa',
    align: 'left',
    className: 'whitespace-nowrap',
    render: (row) => (
      <span className={` font-semibold  ${getOutstandingClass(row)}`}>
        {formatIDR(row.totalOutstanding)}
      </span>
    ),
  },
  {
    key: 'paidPercentage',
    header: 'Progres',
    className: 'min-w-36',
    render: (row) => <FinanceJamaahProgress percentage={row.paidPercentage} />,
  },
  {
    key: 'status',
    header: 'Status',
    className: 'whitespace-nowrap',
    render: (row) => <FinanceJamaahStatusBadge status={row.status} />,
  },
  {
    key: 'action',
    header: 'Aksi',
    align: 'center',
    className: 'whitespace-nowrap',
    render: (row) => (
      <div className="flex items-center justify-center gap-1">
        <button
          type="button"
          onClick={(event) => {
            // THE ROW ITSELF ALSO OPENS THE MODAL — NEVER FIRE TWICE
            event.stopPropagation();
            onDetail?.(row);
          }}
          aria-label={`Lihat detail ${row.fullName || 'jamaah'}`}
          className="inline-flex gap-2 cursor-pointer items-center rounded-lg px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-300"
        >
          <IconEye className="w-4 h-4" />
          Detail
        </button>

        {canWrite && (
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onManage?.(row);
            }}
            aria-label={`Kelola pembayaran ${row.fullName || 'jamaah'}`}
            className="inline-flex cursor-pointer items-center rounded-lg bg-sea-green-700 px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-sea-green-800 focus:outline-none focus:ring-2 focus:ring-sea-green-300"
          >
            Kelola
          </button>
        )}
      </div>
    ),
  },
];
