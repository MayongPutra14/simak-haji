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
import { formatIDR } from '../../../utils/helpers/finance';
import { IconInsights } from '../../../utils/helpers/decorations';

// SAME PALETTE AS THE OVERVIEW CHART — INCOME TEAL, EXPENSE ROSE
const INCOME_COLOR = '#0d9488';
const EXPENSE_COLOR = '#e11d48';

const LEGEND_ITEMS = [
  { key: 'income', label: 'Pemasukan', color: INCOME_COLOR },
  { key: 'expense', label: 'Pengeluaran', color: EXPENSE_COLOR },
];

function ZoneTooltip({ active, payload }) {
  if (!active || !Array.isArray(payload) || payload.length === 0) return null;

  const row = payload[0]?.payload;
  if (!row) return null;

  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs shadow-lg">
      <p className="mb-1 font-bold text-slate-700">{row.zoneLabel}</p>

      <p className="flex items-center justify-between gap-4 text-slate-600">
        <span className="flex items-center gap-1.5">
          <span
            className="h-2 w-2 rounded-sm"
            style={{ backgroundColor: INCOME_COLOR }}
          />
          Pemasukan
        </span>
        <span className="font-semibold text-slate-800 tabular-nums">
          {formatIDR(row.totalIncome)}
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
        <span className="font-semibold text-slate-800 tabular-nums">
          {formatIDR(row.totalExpense)}
        </span>
      </p>

      <p className="mt-1 flex items-center justify-between gap-4 border-t border-slate-100 pt-1 text-slate-500">
        <span>Saldo</span>
        <span className="font-semibold text-slate-700 tabular-nums">
          {formatIDR(row.balance)}
        </span>
      </p>
    </div>
  );
}

/**
 * Grouped bar chart comparing income vs expense per zone (design 04).
 *
 * The §7.5 `zones` array _is_ the series — it is never re-aggregated on the
 * client. A Leader receives a single zone row, which renders as one bar group,
 * so the bar width is capped instead of stretched across the canvas. When every
 * zone is still zero-filled the section falls back to the shared empty state
 * rather than painting a flat, meaningless axis.
 *
 * Example:
 * <FinanceZoneComparisonChart zones={zones} />
 */
export default function FinanceZoneComparisonChart({
  zones = [],
  className = '',
}) {
  const rows = Array.isArray(zones) ? zones : [];
  const chartData = rows.map((row) => ({
    ...row,
    zoneLabel: row.zone ? `Zona ${row.zone}` : '-',
  }));

  const hasValues = chartData.some(
    (row) => Number(row.totalIncome) > 0 || Number(row.totalExpense) > 0,
  );

  // A SINGLE ZONE MUST NOT BECOME A FULL-WIDTH SLAB
  const maxBarSize = chartData.length <= 1 ? 64 : 32;

  const screenReaderSummary = chartData
    .map(
      (row) =>
        `${row.zoneLabel}: pemasukan ${formatIDR(row.totalIncome)}, pengeluaran ${formatIDR(row.totalExpense)}, saldo ${formatIDR(row.balance)}`,
    )
    .join('. ');

  return (
    <section
      aria-labelledby="finance-zone-comparison-title"
      className={`rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm md:p-5 ${className}`}
    >
      <header className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <h2
            id="finance-zone-comparison-title"
            className="text-base font-bold text-slate-700 md:text-lg"
          >
            Perbandingan Pemasukan &amp; Pengeluaran per Zona
          </h2>
          <p className="mt-0.5 text-xs leading-5 text-slate-400">
            Kas organisasi pada cakupan zona dan periode yang dipilih.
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

      {!hasValues ? (
        <FinanceEmptyState
          icon={IconInsights}
          title="Belum Ada Data Keuangan Zona"
          description={
            rows.length === 0
              ? 'Ringkasan pemasukan dan pengeluaran per zona akan tampil di sini setelah transaksi tercatat.'
              : 'Belum ada pemasukan maupun pengeluaran pada zona dan periode yang dipilih.'
          }
        />
      ) : (
        <>
          <p className="sr-only">
            Grafik perbandingan pemasukan dan pengeluaran organisasi per zona.{' '}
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
                  dataKey="zoneLabel"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: '#64748b', fontSize: 11 }}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  width={96}
                  tickCount={4}
                  allowDecimals={false}
                  tick={{ fill: '#94a3b8', fontSize: 10 }}
                  tickFormatter={(value) => formatIDR(value)}
                />
                <Tooltip
                  content={<ZoneTooltip />}
                  cursor={{ fill: '#f8fafc' }}
                />
                <Bar
                  dataKey="totalIncome"
                  name="Pemasukan"
                  fill={INCOME_COLOR}
                  radius={[4, 4, 0, 0]}
                  maxBarSize={maxBarSize}
                />
                <Bar
                  dataKey="totalExpense"
                  name="Pengeluaran"
                  fill={EXPENSE_COLOR}
                  radius={[4, 4, 0, 0]}
                  maxBarSize={maxBarSize}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </>
      )}
    </section>
  );
}
