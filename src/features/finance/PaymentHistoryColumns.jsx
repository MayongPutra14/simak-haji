import {
  CategoryBadge,
  TransactionStatusBadge,
} from '../../components/user/finance/FinanceBadges';
import { TRANSACTION_STATUS } from '../../utils/helpers/constant';
import { formatDateTimeWib } from '../../utils/helpers/dateConversion';
import { formatIDR, formatSarIdrPair } from '../../utils/helpers/finance';

// ROW ACCENTS KEEP PENDING / REJECTED VISUALLY DISTINCT FROM VERIFIED ROWS
const DATE_ACCENT_CLASS = {
  [TRANSACTION_STATUS.VERIFIED]: 'border-sea-green-500',
  [TRANSACTION_STATUS.PENDING]: 'border-galliano-400',
  [TRANSACTION_STATUS.REJECTED]: 'border-rose-400',
};

const AMOUNT_CLASS = {
  [TRANSACTION_STATUS.VERIFIED]: 'text-sea-green-700',
  [TRANSACTION_STATUS.PENDING]: 'text-galliano-700',
  [TRANSACTION_STATUS.REJECTED]: 'text-rose-600 line-through',
};

const AMOUNT_PREFIX = {
  [TRANSACTION_STATUS.VERIFIED]: '+',
};

const getFxLabel = (transaction) => {
  if (!transaction.originalCurrency) return null;

  const pair = formatSarIdrPair(
    transaction.originalAmount,
    transaction.exchangeRate,
  );

  return pair === '-' ? null : pair;
};

/**
 * Column config for the payment history table.
 * Date/time renders in WIB, money goes through finance.js, and verified rows
 * keep their "+Rp" amount while pending/rejected rows stay muted.
 * Example: getPaymentHistoryColumns()
 */
export const getPaymentHistoryColumns = () => [
  {
    key: 'paidAt',
    header: 'Tanggal & Waktu',
    className: 'whitespace-nowrap',
    render: (transaction) => (
      <span
        className={`inline-block border-l-2 pl-2.5 ${
          DATE_ACCENT_CLASS[transaction.status] ?? 'border-slate-300'
        }`}
      >
        <span className="block text-xs font-semibold text-slate-800">
          {formatDateTimeWib(transaction.paidAt)}
        </span>
      </span>
    ),
  },
  {
    key: 'referenceNo',
    header: 'No. Referensi',
    className: 'whitespace-nowrap',
    render: (transaction) => (
      <span className="font-mono text-xs font-semibold text-slate-600">
        {transaction.referenceNo || '-'}
      </span>
    ),
  },
  {
    key: 'paymentItemName',
    header: 'Item Pembayaran',
    className: 'min-w-52',
    render: (transaction) => (
      <div className="flex flex-col">
        <span className="text-sm font-semibold wrap-break-words text-slate-800">
          {transaction.paymentItemName || '-'}
        </span>

        {transaction.notes && (
          <span className="mt-0.5 text-xs text-slate-500">
            {transaction.notes}
          </span>
        )}
      </div>
    ),
  },
  {
    key: 'category',
    header: 'Kategori',
    className: 'whitespace-nowrap',
    render: (transaction) => <CategoryBadge category={transaction.category} />,
  },
  {
    key: 'method',
    header: 'Metode',
    className: 'whitespace-nowrap text-xs text-slate-600',
    render: (transaction) => transaction.method || '-',
  },
  {
    key: 'amount',
    header: 'Nominal',
    align: 'right',
    className: 'whitespace-nowrap',
    render: (transaction) => {
      const fxLabel = getFxLabel(transaction);

      return (
        <div className="flex flex-col items-end gap-0.5">
          <span
            className={`text-sm font-bold tabular-nums ${
              AMOUNT_CLASS[transaction.status] ?? 'text-slate-700'
            }`}
          >
            {AMOUNT_PREFIX[transaction.status] ?? ''}
            {formatIDR(transaction.amount)}
          </span>

          {fxLabel && (
            <span className="text-[10px] font-medium text-slate-500">
              {fxLabel}
            </span>
          )}
        </div>
      );
    },
  },
  {
    key: 'status',
    header: 'Status',
    align: 'center',
    className: 'whitespace-nowrap',
    render: (transaction) => (
      <TransactionStatusBadge status={transaction.status} />
    ),
  },
];
