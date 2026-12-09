import { formatPercentage } from '../../../utils/helpers/finance';

// PROGRESS IS CLAMPED FOR THE BAR ONLY; THE LABEL KEEPS THE CONTRACT VALUE
const clampPercentage = (value) => {
  const number = Number(value);

  if (!Number.isFinite(number)) return 0;

  return Math.min(Math.max(number, 0), 100);
};

/**
 * Progress cell shared by the desktop table and the mobile card: a filled bar
 * plus the contract `paidPercentage` through `formatPercentage`.
 * Example: <FinanceJamaahProgress percentage={63.6} />
 */
export default function FinanceJamaahProgress({ percentage, className = '' }) {
  const barWidth = clampPercentage(percentage);

  return (
    <div
      className={`flex min-w-28 items-center gap-2 ${className}`}
      aria-label={`Progres pembayaran ${formatPercentage(percentage)}`}
    >
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
        <div
          className="h-full rounded-full bg-sea-green-500 transition-all"
          style={{ width: `${barWidth}%` }}
        />
      </div>
      <span className="shrink-0 text-[11px] font-semibold tabular-nums text-slate-600">
        {formatPercentage(percentage)}
      </span>
    </div>
  );
}
