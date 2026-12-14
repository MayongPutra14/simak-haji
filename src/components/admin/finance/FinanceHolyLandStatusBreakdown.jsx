import {
  formatNumberID,
  formatPercentage,
} from '../../../utils/helpers/finance';

// SERVER BUCKET ORDER AND TONES — COUNTS AND PERCENTAGES COME FROM THE API
const BUCKETS = [
  {
    key: 'paid',
    label: 'Lunas',
    englishLabel: 'Paid',
    description: 'Kewajiban lunas penuh',
    dotClass: 'bg-emerald-600',
    barClass: 'bg-emerald-600',
    borderClass: 'border-emerald-200',
    countClass: 'text-emerald-800',
    percentageClass: 'text-emerald-700',
  },
  {
    key: 'partial',
    label: 'Dibayar Sebagian',
    englishLabel: 'Partially Paid',
    description: 'Pembayaran bertahap / cicilan',
    dotClass: 'bg-amber-500',
    barClass: 'bg-amber-500',
    borderClass: 'border-amber-200',
    countClass: 'text-amber-800',
    percentageClass: 'text-amber-700',
  },
  {
    key: 'unpaid',
    label: 'Belum Lunas',
    englishLabel: 'Unpaid',
    description: 'Belum ada pembayaran',
    dotClass: 'bg-rose-600',
    barClass: 'bg-rose-600',
    borderClass: 'border-rose-200',
    countClass: 'text-rose-800',
    percentageClass: 'text-rose-700',
  },
];

/**
 * STATUS BREAKDOWN — LAPORAN HOLY LAND PAYMENT (design 02)
 *
 * One labelled row per obligation status plus a segmented progress bar. The
 * `count` and `percentage` are rendered exactly as the server sends them; the
 * bar widths reuse the server percentage and never aggregate the rows.
 *
 * Example:
 * <FinanceHolyLandStatusBreakdown
 *   statusBreakdown={data.statusBreakdown}
 * />
 */
export default function FinanceHolyLandStatusBreakdown({
  statusBreakdown,
  className = '',
}) {
  const source =
    statusBreakdown && typeof statusBreakdown === 'object'
      ? statusBreakdown
      : {};

  const buckets = BUCKETS.map((bucket) => {
    const value =
      source[bucket.key] && typeof source[bucket.key] === 'object'
        ? source[bucket.key]
        : {};

    return { ...bucket, count: value.count, percentage: value.percentage };
  });

  return (
    <section
      aria-labelledby="finance-holy-land-status-title"
      className={`mb-4 space-y-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 md:p-5 ${className}`}
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 space-y-1">
          <h2
            id="finance-holy-land-status-title"
            className="text-sm font-bold tracking-tight text-slate-800"
          >
            Status Pembayaran
          </h2>
          <p className="text-xs leading-relaxed text-slate-500">
            Distribusi dihitung dari status kewajiban Holy Land Payment, bukan
            dari jumlah transaksi cicilan.
          </p>
        </div>

        <span className="shrink-0 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[12px] font-semibold text-slate-700 tabular-nums">
          Total: {formatNumberID(source.totalObligations)} Kewajiban
        </span>
      </div>

      <div
        aria-hidden="true"
        className="flex h-3.5 w-full overflow-hidden rounded-full bg-slate-200"
      >
        {buckets.map((bucket) => (
          <div
            key={bucket.key}
            className={`${bucket.barClass} h-full`}
            style={{ width: `${Number(bucket.percentage) || 0}%` }}
          />
        ))}
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {buckets.map((bucket) => (
          <article
            key={bucket.key}
            aria-label={bucket.englishLabel}
            className={`flex items-center justify-between gap-3 rounded-xl border bg-white p-3.5 ${bucket.borderClass}`}
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <span
                aria-hidden="true"
                className={`h-3 w-3 shrink-0 rounded-full ${bucket.dotClass}`}
              />

              <div className="min-w-0">
                <p className="text-[13px] font-bold text-slate-800">
                  {bucket.englishLabel}
                  <span className="ml-1 text-[11px] font-medium text-slate-400">
                    {bucket.label}
                  </span>
                </p>
                <p className="text-[11px] leading-4 text-slate-500">
                  {bucket.description}
                </p>
              </div>
            </div>

            <div className="shrink-0 text-right tabular-nums">
              <p className={`text-[13px] font-bold ${bucket.countClass}`}>
                {formatNumberID(bucket.count)}
              </p>
              <p
                className={`text-[11px] font-semibold ${bucket.percentageClass}`}
              >
                {formatPercentage(bucket.percentage)}
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
