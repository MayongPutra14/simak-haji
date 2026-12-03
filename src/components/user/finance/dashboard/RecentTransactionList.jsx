import { TransactionStatusBadge } from '../FinanceBadges';
import { FinanceEmptyState } from '../FinanceState';
import Button from '../../../ui/global/Button';
import { formatIDR } from '../../../../utils/helpers/finance';
import {
  IconArrowRight,
  IconHistory,
  IconHistoryArrow,
} from '../../../../utils/helpers/decorations';
import {
  formatDayNumber,
  formatMonthShort,
} from '../../../../utils/helpers/dateConversion';

/**
 * Recent transaction ledger for the dashboard (contract §5.1 `recentTransactions`).
 * Pending / rejected rows render with their own badge and never look verified.
 * Example: <RecentTransactionList transactions={summary.recentTransactions} />
 */
export default function RecentTransactionList({ transactions = [] }) {
  const rows = Array.isArray(transactions) ? transactions : [];

  return (
    <section
      aria-label="Riwayat pembayaran terbaru"
      className="mb-4 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm lg:p-5"
    >
      <header className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sea-green-50 text-sea-green-700">
            <IconHistoryArrow className="h-5 w-5" aria-hidden="true" />
          </span>

          <div className="min-w-0">
            <h2 className="text-base font-bold leading-tight text-slate-700 lg:text-lg">
              Riwayat Pembayaran Terbaru
            </h2>
            <p className="text-xs text-slate-400">
              Transaksi setoran yang telah dicatat Bendahara SIMAK.
            </p>
          </div>
        </div>

        <Button
          to="/user/finance/history"
          variant="outline"
          className="inline-flex w-fit items-center gap-1.5 rounded-xl bg-sea-green-50 px-4 py-2 text-sm text-sea-green-700 transition-colors hover:bg-sea-green-600 hover:text-white focus:outline-none focus:ring-2 focus:ring-sea-green-300"
        >
          Lihat Semua Riwayat Pembayaran
          <IconArrowRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </header>

      {rows.length === 0 ? (
        <FinanceEmptyState
          icon={IconHistory}
          title="Belum Ada Riwayat Pembayaran"
          description="Transaksi pembayaran Anda akan muncul di sini setelah tercatat."
        />
      ) : (
        <ul className="flex flex-col gap-2.5">
          {rows.map((transaction) => (
            <li
              key={transaction.id}
              className="flex flex-col gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 transition-colors hover:bg-slate-100/70 md:flex-row md:items-center md:justify-between"
            >
              <div className="flex min-w-0 items-start gap-3.5">
                {/* CALENDAR DAY CHIP — MONTH ABOVE, DAY BELOW */}
                <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl bg-sea-green-900 text-white shadow-xs">
                  <span className="text-[9px] font-semibold tracking-widest text-sea-green-200 uppercase">
                    {formatMonthShort(transaction.paidAt)}
                  </span>
                  <span className="mt-0.5 text-base font-bold leading-none tabular-nums">
                    {formatDayNumber(transaction.paidAt)}
                  </span>
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="min-w-0 text-sm font-semibold wrap-break-words text-slate-700">
                      {transaction.paymentItemName || 'Pembayaran'}
                    </p>

                    <TransactionStatusBadge status={transaction.status} />
                  </div>

                  {transaction.notes && (
                    <p className="mt-1 text-xs leading-5 text-slate-400">
                      {transaction.notes}
                    </p>
                  )}

                  <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-400">
                    {transaction.method && <span>{transaction.method}</span>}

                    <span>Ref: {transaction.referenceNo || '-'}</span>

                    {transaction.recordedBy && (
                      <span className="font-medium text-sea-green-700">
                        Oleh: {transaction.recordedBy}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="shrink-0 border-t border-slate-200/70 pt-2.5 md:border-0 md:pt-0">
                <p className="text-sm font-semibold text-sea-green-600 md:text-base">
                  +{formatIDR(transaction.amount)}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
