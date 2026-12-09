import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { FinanceEmptyState } from '../../user/finance/FinanceState';
import { MONTH_LABELS } from '../../../utils/helpers/constant';
import { formatIDR } from '../../../utils/helpers/finance';
import { formatMonthShort } from '../../../utils/helpers/dateConversion';
import { IconInsights } from '../../../utils/helpers/decorations';

// DESIGN 01 PALETTE — INCOME BLUE, EXPENSE AMBER
const INCOME_COLOR = '#0d9488';
const EXPENSE_COLOR = '#e11d48';

const LEGEND_ITEMS = [
  { key: 'income', label: 'Pemasukan', color: INCOME_COLOR },
  { key: 'expense', label: 'Pengeluaran', color: EXPENSE_COLOR },
];

function ActivityTooltip({ active, payload }) {
  if (!active || !Array.isArray(payload) || payload.length === 0) return null;

  const row = payload[0]?.payload;
  if (!row) return null;

  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs shadow-lg">
      <p className="mb-1 font-bold text-slate-700">{row.fullLabel}</p>

      <p className="flex items-center justify-between gap-4 text-slate-600">
        <span className="flex items-center gap-1.5">
          <span
            className="h-2 w-2 rounded-sm"
            style={{ backgroundColor: INCOME_COLOR }}
          />
          Pemasukan
        </span>
        <span className="font-semibold text-slate-800">
          {formatIDR(row.income)}
        </span>
      </p>

      <p className="mt-0.5 flex items-center justify-between gap-4 text-slate-600">
        <span className="flex items-center gap-1.5">
          <span
            className="h-2 w-2 rounded-sm"
            style={{ backgroundColor: EXPENSE_COLOR }}
          />
          Pengeluaran
        </span>
        <span className="font-semibold text-slate-800">
          {formatIDR(row.expense)}
        </span>
      </p>
    </div>
  );
}

/**
 * Six-month organization activity chart (design 01).
 *
 * The series is the server-provided `monthlyActivity` window — never
 * re-aggregated on the client. Income and expense render as a grouped bar with
 * Indonesian month labels and a screen-reader summary of every month.
 *
 * Example:
 * <FinanceMonthlyActivityChart monthlyActivity={data.monthlyActivity} />
 */
export default function FinanceMonthlyActivityChart({
  monthlyActivity = [],
  className = '',
}) {
  const rows = Array.isArray(monthlyActivity) ? monthlyActivity : [];
  const hasActivity = rows.some(
    (row) => Number(row?.income) > 0 || Number(row?.expense) > 0,
  );

  const chartData = rows.map((row) => {
    const monthKey = String(row.month ?? '');
    const monthIndex = Number(monthKey.slice(5, 7)) - 1;
    const year = monthKey.slice(0, 4);

    return {
      ...row,
      monthLabel: formatMonthShort(`${monthKey}-01`),
      fullLabel: `${MONTH_LABELS[monthIndex] ?? monthKey} ${year}`,
    };
  });

  const rangeLabel =
    chartData.length > 0
      ? `${chartData[0].fullLabel} – ${chartData[chartData.length - 1].fullLabel}`
      : '';

  const screenReaderSummary = chartData
    .map(
      (row) =>
        `${row.fullLabel}: pemasukan ${formatIDR(row.income)}, pengeluaran ${formatIDR(row.expense)}`,
    )
    .join('. ');

  return (
    <section
      aria-labelledby="finance-monthly-activity-title"
      className={`rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm md:p-5 ${className}`}
    >
      <header className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h2
            id="finance-monthly-activity-title"
            className="text-base font-bold text-slate-700 md:text-lg"
          >
            Ringkasan Aktivitas Keuangan
          </h2>
          <p className="mt-0.5 text-xs leading-5 text-slate-400">
            {rangeLabel
              ? `Perbandingan pemasukan vs. pengeluaran organisasi (${rangeLabel})`
              : 'Perbandingan pemasukan vs. pengeluaran organisasi'}
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-4">
          {LEGEND_ITEMS.map((item) => (
            <span
              key={item.key}
              className="flex items-center gap-1.5 text-[12px] font-semibold text-slate-600"
            >
              <span
                className="h-2.5 w-2.5 rounded-sm"
                style={{ backgroundColor: item.color }}
                aria-hidden="true"
              />
              {item.label}
            </span>
          ))}
        </div>
      </header>

      {!hasActivity ? (
        <FinanceEmptyState
          icon={IconInsights}
          title="Belum Ada Aktivitas Keuangan"
          description="Pemasukan dan pengeluaran organisasi akan tampil di sini setelah transaksi tercatat."
        />
      ) : (
        <>
          <p className="sr-only">
            Grafik aktivitas keuangan organisasi enam bulan terakhir.{' '}
            {screenReaderSummary}.
          </p>

          <div aria-hidden="true" className="h-64 w-full sm:h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                barGap={4}
              >
                <CartesianGrid
                  vertical={false}
                  stroke="#e2e8f0"
                  strokeDasharray="3 3"
                />
                <XAxis
                  dataKey="monthLabel"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: '#64748b', fontSize: 11 }}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  width={96}
                  tickCount={4}
                  tick={{ fill: '#94a3b8', fontSize: 10 }}
                  tickFormatter={(value) => formatIDR(value)}
                />
                <Tooltip
                  content={<ActivityTooltip />}
                  cursor={{ fill: '#f8fafc' }}
                />
                <Bar
                  dataKey="income"
                  name="Pemasukan"
                  fill={INCOME_COLOR}
                  radius={[4, 4, 0, 0]}
                  maxBarSize={22}
                />
                <Bar
                  dataKey="expense"
                  name="Pengeluaran"
                  fill={EXPENSE_COLOR}
                  radius={[4, 4, 0, 0]}
                  maxBarSize={22}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
    </section>
  );
}
