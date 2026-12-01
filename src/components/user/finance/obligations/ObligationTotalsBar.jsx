import { formatNumberID, formatIDR } from '../../../../utils/helpers/finance';

/**
 * Footer totals for the obligations list. Values come from `filteredSummary`
 * (contract §5.2), so they follow the active filter; the component hides
 * itself when the filter matches no row.
 * Example: <ObligationTotalsBar filteredSummary={filteredSummary} />
 */
export default function ObligationTotalsBar({
  filteredSummary,
  className = '',
}) {
  const summary = filteredSummary ?? {};

  if (!summary.itemCount) return null;

  const totals = [
    {
      key: 'totalObligation',
      label: 'Total Kewajiban',
      value: summary.totalObligation,
      valueClass: 'text-slate-900',
    },
    {
      key: 'totalPaid',
      label: 'Telah Dibayar',
      value: summary.totalPaid,
      valueClass: 'text-sea-green-700',
    },
    {
      key: 'totalOutstanding',
      label: 'Sisa Tagihan',
      value: summary.totalOutstanding,
      valueClass: 'text-rose-600',
    },
  ];

  return (
    <div
      aria-label="Total keseluruhan sesuai filter"
      className={`mt-3 flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 lg:flex-row lg:items-center lg:justify-between ${className}`}
    >
      <div className="min-w-0">
        <p className="text-sm font-bold text-slate-800">Total Keseluruhan</p>
        <p className="text-[11px] leading-4 text-slate-500">
          Menjumlahkan {formatNumberID(summary.itemCount)} item sesuai filter
          yang aktif.
        </p>
      </div>

      <dl className="grid grid-cols-3 gap-3 sm:gap-5">
        {totals.map((total) => (
          <div key={total.key} className="min-w-0 text-left lg:text-right">
            <dt className="text-[10px] font-semibold uppercase text-slate-400">
              {total.label}
            </dt>
            <dd
              className={`mt-0.5 text-xs font-bold tabular-nums sm:text-sm ${total.valueClass}`}
            >
              {formatIDR(total.value)}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
