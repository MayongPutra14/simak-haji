import { formatIDR, formatNumberID } from '../../utils/helpers/finance';

// MONEY TONE MIRRORS THE SIGN OF `balance` — DEFICIT IS NEVER CLAMPED TO 0
const getBalanceClass = (balance) =>
  Number(balance) < 0 ? 'text-rose-600' : 'text-sea-green-700';

/**
 * Column config for the "Ringkasan Keuangan Zona" desktop table (design 04).
 *
 * The row set is the §7.5 `zones` array; the server already aggregates it, so
 * nothing is recomputed here. Zero-filled zones render `Rp 0` through
 * `formatIDR`, never a blank cell. Money columns are right-aligned and use
 * tabular numbers so the zones line up.
 *
 * Example: getFinanceZoneSummaryColumns()
 */
export const getFinanceZoneSummaryColumns = () => [
  {
    key: 'zone',
    header: 'Zona',
    isSticky: true,
    className: 'whitespace-nowrap',
    render: (row) => (
      <span className="inline-flex rounded-md bg-slate-100 px-2.5 py-1 text-[12px] font-semibold text-slate-700">
        {row.zone ? `Zona ${row.zone}` : '-'}
      </span>
    ),
  },
  {
    key: 'totalIncome',
    header: 'Pemasukan',
    align: 'right',
    className:
      'whitespace-nowrap text-sm font-semibold text-slate-700 tabular-nums',
    render: (row) => formatIDR(row.totalIncome),
  },
  {
    key: 'totalExpense',
    header: 'Pengeluaran',
    align: 'right',
    className:
      'whitespace-nowrap text-sm font-semibold text-slate-700 tabular-nums',
    render: (row) => formatIDR(row.totalExpense),
  },
  {
    key: 'balance',
    header: 'Saldo',
    align: 'right',
    className: 'whitespace-nowrap text-sm font-bold tabular-nums',
    render: (row) => (
      <span className={getBalanceClass(row.balance)}>
        {formatIDR(row.balance)}
      </span>
    ),
  },
  {
    key: 'transactionCount',
    header: 'Jumlah Transaksi',
    align: 'right',
    className: 'whitespace-nowrap text-sm text-slate-600 tabular-nums',
    render: (row) => formatNumberID(row.transactionCount),
  },
];
