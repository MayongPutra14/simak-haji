import { TransactionStatusBadge } from '../FinanceBadges';
import { TRANSACTION_STATUS } from '../../../../utils/helpers/constant';
import {
  formatDateTimeWib,
  formatDayNumber,
  formatMonthShort,
} from '../../../../utils/helpers/dateConversion';
import { formatIDR, formatSarIdrPair } from '../../../../utils/helpers/finance';

// CARD ACCENTS KEEP PENDING / REJECTED VISUALLY DISTINCT FROM VERIFIED CARDS
const CARD_ACCENT_CLASS = {
  [TRANSACTION_STATUS.VERIFIED]: 'border-slate-200/80',
  [TRANSACTION_STATUS.PENDING]: 'border-galliano-300',
  [TRANSACTION_STATUS.REJECTED]: 'border-rose-300',
};

const CHIP_CLASS = {
  [TRANSACTION_STATUS.VERIFIED]: 'bg-sea-green-900 text-white',
  [TRANSACTION_STATUS.PENDING]: 'bg-galliano-900 text-white',
  [TRANSACTION_STATUS.REJECTED]: 'bg-rose-900 text-white',
};

const AMOUNT_CLASS = {
  [TRANSACTION_STATUS.VERIFIED]: 'text-sea-green-600',
  [TRANSACTION_STATUS.PENDING]: 'text-yellow-500',
  [TRANSACTION_STATUS.REJECTED]: 'text-rose-600 line-through',
};

const AMOUNT_PREFIX = {
  [TRANSACTION_STATUS.VERIFIED]: '+',
};

/**
 * Mobile (< md) payment history card — date chip, item, reference, method,
 * amount and status. Pending/rejected cards use their own accent.
 * Example: <HistoryCard transaction={item} />
 */
export default function HistoryCard({ transaction }) {
  if (!transaction) return null;

  const fxLabel = transaction.originalCurrency
    ? formatSarIdrPair(transaction.originalAmount, transaction.exchangeRate)
    : null;

  return (
    <article
      className={`rounded-2xl border bg-white p-4 shadow-sm transition-colors ${
        CARD_ACCENT_CLASS[transaction.status] ?? 'border-slate-200/80'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3.5">
          {/* CALENDAR DAY CHIP — DYNAMIC STATUS COLOR WITH FIRST CHIP STYLING */}
          <div
            className={`flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl shadow-xs ${
              CHIP_CLASS[transaction.status] ??
              'bg-sea-green-100/80 text-sea-green-800'
            }`}
          >
            {/* use opacity instead of fixed text color so month label adapts to dynamic chip color */}
            <span className="text-[9px] font-semibold tracking-widest uppercase opacity-80">
              {formatMonthShort(transaction.paidAt)}
            </span>
            <span className="mt-0.5 text-base font-bold leading-none tabular-nums">
              {formatDayNumber(transaction.paidAt)}
            </span>
          </div>

          <div className="min-w-0">
            <h3 className="text-sm font-semibold leading-5 wrap-break-words text-slate-700">
              {transaction.paymentItemName || '-'}
            </h3>
            <p className="mt-0.5 text-[11px] text-slate-400">
              {formatDateTimeWib(transaction.paidAt)}
            </p>
          </div>
        </div>

        <TransactionStatusBadge
          status={transaction.status}
          className="shrink-0"
        />
      </div>

      {transaction.notes && (
        <p className="mt-2 text-xs leading-5 text-slate-400">
          {transaction.notes}
        </p>
      )}

      <div className="mt-3 flex flex-col gap-2 border-t border-slate-100 pt-2.5 sm:flex-row sm:items-end sm:justify-between">
        <dl className="flex flex-col gap-1 text-[11px] text-slate-500">
          <div className="flex flex-wrap items-center gap-x-1.5">
            <dt className="font-medium text-slate-400">Ref:</dt>
            <dd className="font-semibold text-slate-600">
              {transaction.referenceNo || '-'}
            </dd>
          </div>

          <div className="flex flex-wrap items-center gap-x-1.5">
            <dt className="font-medium text-slate-400">Metode:</dt>
            <dd className="font-semibold text-slate-600">
              {transaction.method || '-'}
            </dd>
          </div>
        </dl>

        <div className="text-left sm:text-right">
          <p
            className={`text-sm font-bold tabular-nums ${
              AMOUNT_CLASS[transaction.status] ?? 'text-slate-700'
            }`}
          >
            {AMOUNT_PREFIX[transaction.status] ?? ''}
            {formatIDR(transaction.amount)}
          </p>

          {fxLabel && fxLabel !== '-' && (
            <p className="text-[10px] font-medium text-slate-400">{fxLabel}</p>
          )}
        </div>
      </div>
    </article>
  );
}
