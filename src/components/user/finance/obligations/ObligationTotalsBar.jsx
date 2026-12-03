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
      cardClass: 'border-slate-200/80 bg-white',
      labelClass: 'text-slate-500',
      valueClass: 'text-slate-700',
    },
    {
      key: 'totalPaid',
      label: 'Telah Dibayar',
      value: summary.totalPaid,
      cardClass: 'border-sea-green-200/70 bg-sea-green-50/60',
      labelClass: 'text-sea-green-700',
      valueClass: 'text-sea-green-600',
    },
    {
      key: 'totalOutstanding',
      label: 'Sisa Tagihan',
      value: summary.totalOutstanding,
      cardClass: 'border-rose-200/70 bg-rose-50/60',
      labelClass: 'text-rose-700',
      valueClass: 'text-rose-600',
    },
  ];

  return (
    <div
      aria-label="Total keseluruhan sesuai filter"
      className={`mt-4 flex flex-col gap-4 rounded-2xl border border-slate-200/90 bg-slate-50/70 p-4 lg:flex-row lg:items-center lg:justify-between ${className}`}
    >
      {/* Info Summary Left */}
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <p className="text-sm font-bold text-slate-700">Total Keseluruhan</p>
        </div>
        <p className="mt-0.5 text-xs text-slate-400">
          Rekapitulasi dari{' '}
          <span className="font-semibold text-slate-600">
            {formatNumberID(summary.itemCount)} item
          </span>{' '}
          sesuai filter aktif
        </p>
      </div>

      {/* Metric Three Cards */}
      <dl className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 lg:w-auto lg:min-w-130">
        {totals.map((total) => (
          <div
            key={total.key}
            className={`rounded-xl border px-3.5 py-2.5 shadow-2xs transition-colors ${total.cardClass}`}
          >
            <dt className={`text-[11px] font-medium ${total.labelClass}`}>
              {total.label}
            </dt>
            <dd
              className={`mt-1 text-sm font-extrabold tracking-tight tabular-nums sm:text-base ${total.valueClass}`}
            >
              {formatIDR(total.value)}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
