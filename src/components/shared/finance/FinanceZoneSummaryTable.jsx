import Table from '../../ui/global/Table';
import { getFinanceZoneSummaryColumns } from '../../../features/finance/FinanceZoneSummaryColumns';
import { formatIDR, formatNumberID } from '../../../utils/helpers/finance';

// COLUMNS ARE STATIC — BUILD THE CONFIG ONCE PER MODULE LOAD
const ZONE_SUMMARY_COLUMNS = getFinanceZoneSummaryColumns();

/**
 * Desktop table for the "Ringkasan Keuangan Zona" view (design 04).
 *
 * Thin wrapper over the global `Table`; the column config lives in
 * `src/features/finance/FinanceZoneSummaryColumns.jsx`. There is no pagination
 * because §7.5 returns at most six rows. The total strip below the table comes
 * from `summary` — the same payload the cards use — so the footer can never
 * disagree with the totals on top.
 *
 * Example:
 * <FinanceZoneSummaryTable items={zones} summary={summary} />
 */
export default function FinanceZoneSummaryTable({
  items = [],
  summary,
  className = '',
}) {
  const rows = Array.isArray(items) ? items : [];
  const total = summary && typeof summary === 'object' ? summary : {};
  const zoneCount = Number(total.zoneCount) || rows.length;

  return (
    <div className={className}>
      <Table
        columns={ZONE_SUMMARY_COLUMNS}
        data={rows}
        rowKey="zone"
        showNumbering={false}
        stickyBgClass="bg-sea-green-500"
        headerBgClass="bg-sea-green-500 text-white"
        emptyMessage="Belum ada data keuangan zona."
      />

      {rows.length > 0 && (
        <div className="mt-2 flex flex-col gap-2 rounded-xl border border-slate-200/80 bg-slate-50 px-4 py-3 text-xs sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <span className="font-bold text-slate-600">
            Total {formatNumberID(zoneCount)} Zona
          </span>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-slate-600">
            <span>
              Pemasukan{' '}
              <strong className="font-semibold text-slate-800 tabular-nums">
                {formatIDR(total.totalIncome)}
              </strong>
            </span>

            <span>
              Pengeluaran{' '}
              <strong className="font-semibold text-slate-800 tabular-nums">
                {formatIDR(total.totalExpense)}
              </strong>
            </span>

            <span>
              Saldo{' '}
              <strong
                className={`font-bold tabular-nums ${
                  Number(total.balance) < 0
                    ? 'text-rose-600'
                    : 'text-sea-green-700'
                }`}
              >
                {formatIDR(total.balance)}
              </strong>
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
