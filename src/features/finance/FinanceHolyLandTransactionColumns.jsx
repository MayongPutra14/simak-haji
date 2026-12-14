import FinanceAdminStatusBadge from '../../components/shared/finance/FinanceAdminStatusBadge';
import FinanceJamaahStatusBadge from '../../components/shared/finance/FinanceJamaahStatusBadge';
import { formatShortDate } from '../../utils/helpers/dateConversion';
import {
  formatIDR,
  formatNumberID,
  formatSarIdrPair,
} from '../../utils/helpers/finance';

const PRIMARY_TEXT_CLASS =
  'text-sm font-semibold wrap-break-words text-slate-700';
const SECONDARY_TEXT_CLASS = 'mt-0.5 text-[11px] leading-4 text-slate-400';

/**
 * COLUMN CONFIG — RIWAYAT TRANSAKSI Tanah Suci PAYMENT (design 02)
 *
 * One row per `payment_transactions` entry: the Tanah Suci report is a filtered
 * read of the pilgrim ledger, never a second transaction list. Money is
 * formatted once through `formatIDR`; the frozen FX pair only renders when the
 * row actually carried a SAR original amount, and the rate + rate date stay
 * visible as metadata. A row opens the read-only detail modal, so there is no
 * action column.
 *
 * Example:
 * getFinanceHolyLandTransactionColumns()
 */
export const getFinanceHolyLandTransactionColumns = () => [
  {
    key: 'date',
    header: 'Tanggal',
    isSticky: true,
    className: 'min-w-28 whitespace-nowrap text-xs text-slate-700',
    render: (row) => formatShortDate(row.date),
  },
  {
    key: 'referenceNo',
    header: 'Referensi',
    className: 'whitespace-nowrap font-mono text-[12px] text-slate-600',
    render: (row) => row.referenceNo || '-',
  },
  {
    key: 'jamaah',
    header: 'Jamaah',
    className: 'min-w-48',
    render: (row) => (
      <div className="flex flex-col">
        <span className={PRIMARY_TEXT_CLASS}>
          {row.jamaah?.fullName || `ID ${row.jamaah?.userId ?? '-'}`}
        </span>
        <span className={SECONDARY_TEXT_CLASS}>
          {row.zone ? `Zona ${row.zone}` : 'Tanpa zona'}
        </span>
      </div>
    ),
  },
  {
    key: 'paymentItemName',
    header: 'Item Pembayaran',
    className: 'min-w-52',
    render: (row) => (
      <span className={`${PRIMARY_TEXT_CLASS} font-medium`}>
        {row.paymentItemName || '-'}
      </span>
    ),
  },
  {
    key: 'amount',
    header: 'Nominal IDR',
    align: 'left',
    className: 'whitespace-nowrap text-sm font-bold text-slate-700 ',
    render: (row) => formatIDR(row.amount),
  },
  {
    key: 'exchangeRate',
    header: 'Kurs',
    align: 'center',
    className: 'min-w-44 whitespace-nowrap',
    render: (row) => {
      // IDR-ONLY ROWS HAVE NO FROZEN FX SNAPSHOT TO DISPLAY
      if (!row.originalCurrency) {
        return <span className="text-[11px] text-slate-400">IDR saja</span>;
      }

      return (
        <div className="flex flex-col items-center">
          <span className="text-[12px] font-semibold text-slate-700 ">
            {formatSarIdrPair(row.originalAmount, row.exchangeRate)}
          </span>
          <span className={SECONDARY_TEXT_CLASS}>
            Kurs {formatNumberID(row.exchangeRate)} •{' '}
            {formatShortDate(row.exchangeRateDate)}
          </span>
        </div>
      );
    },
  },
  {
    key: 'method',
    header: 'Metode',
    className: 'whitespace-nowrap text-xs text-slate-600',
    render: (row) => row.method || '-',
  },
  {
    key: 'paymentStatus',
    header: 'Status Transaksi',
    align: 'center',
    className: 'whitespace-nowrap',
    render: (row) => <FinanceAdminStatusBadge status={row.paymentStatus} />,
  },
  {
    key: 'status',
    header: 'Status Kewajiban',
    align: 'center',
    className: 'whitespace-nowrap',
    render: (row) => <FinanceJamaahStatusBadge status={row.status} />,
  },
  {
    key: 'recordedBy',
    header: 'Dicatat Oleh',
    className: 'whitespace-nowrap text-xs text-slate-600',
    render: (row) => row.recordedBy || '-',
  },
];
