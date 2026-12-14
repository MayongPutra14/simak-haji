import FinanceJamaahStatusBadge from './FinanceJamaahStatusBadge';
import FinanceJamaahProgress from './FinanceJamaahProgress';
import { formatShortDate } from '../../../utils/helpers/dateConversion';
import { formatIDR } from '../../../utils/helpers/finance';

// OUTSTANDING MONEY IS ROSE ONLY WHEN SOMETHING IS ACTUALLY LEFT TO PAY
const getOutstandingClass = (row) =>
  Number(row.totalOutstanding) > 0 ? 'text-rose-600' : 'text-slate-400';

/**
 * Mobile card for the "Pembayaran Jamaah" view (design 03).
 *
 * Carries the same fields as the desktop table — name, No. Porsi, zona, kloter,
 * obligation/paid/outstanding money, progress bar, aggregate status badge and
 * last payment — plus an explicit `Detail` button that opens the drill-down.
 *
 * Example:
 * <FinanceJamaahPaymentCard row={row} onDetail={openDetail} />
 */
export default function FinanceJamaahPaymentCard({
  row = {},
  onDetail,
  onManage,
  canWrite = false,
  className = '',
}) {
  return (
    <article
      className={`rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs ${className}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold wrap-break-words text-slate-800">
            {row.fullName || '-'}
          </p>
          <p className="mt-0.5 font-mono text-[12px] font-semibold text-slate-500">
            No. Porsi {row.nomorPorsi || '-'}
          </p>
        </div>

        <FinanceJamaahStatusBadge status={row.status} className="shrink-0" />
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-slate-400">
        <span className="rounded-md bg-slate-100 px-2 py-0.5 font-semibold text-slate-600">
          {row.zone ? `Zona ${row.zone}` : '-'}
        </span>
        <span className="rounded-md bg-slate-100 px-2 py-0.5 font-semibold text-slate-600">
          Kloter {row.batch || '-'}
        </span>
      </div>

      <div className="mt-3">
        <FinanceJamaahProgress percentage={row.paidPercentage} />
      </div>

      <dl className="mt-3 grid grid-cols-3 gap-2 rounded-xl border border-slate-100 bg-slate-50/60 p-2.5">
        <div>
          <dt className="text-[10px] font-semibold uppercase text-slate-400">
            Kewajiban
          </dt>
          <dd className="mt-0.5 text-xs font-medium  text-slate-700">
            {formatIDR(row.totalObligation)}
          </dd>
        </div>

        <div>
          <dt className="text-[10px] font-semibold uppercase text-slate-400">
            Dibayar
          </dt>
          <dd className="mt-0.5 text-xs font-semibold  text-sea-green-700">
            {formatIDR(row.totalPaid)}
          </dd>
        </div>

        <div>
          <dt className="text-[10px] font-semibold uppercase text-slate-400">
            Sisa
          </dt>
          <dd
            className={`mt-0.5 text-xs font-semibold  ${getOutstandingClass(row)}`}
          >
            {formatIDR(row.totalOutstanding)}
          </dd>
        </div>
      </dl>

      <div className="mt-3 flex items-center justify-between gap-3">
        <p className="text-[12px] text-slate-400">
          Terakhir: {formatShortDate(row.lastPaymentAt)}
        </p>

        <div className="flex items-center gap-2">
          {canWrite && (
            <button
              type="button"
              onClick={() => onManage?.(row)}
              aria-label={`Kelola pembayaran ${row.fullName || 'jamaah'}`}
              className="inline-flex cursor-pointer items-center rounded-lg bg-sea-green-700 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-sea-green-800 focus:outline-none focus:ring-2 focus:ring-sea-green-300"
            >
              Kelola
            </button>
          )}

          <button
            type="button"
            onClick={() => onDetail?.(row)}
            aria-label={`Lihat detail ${row.fullName || 'jamaah'}`}
            className="inline-flex cursor-pointer items-center rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-300"
          >
            Detail
          </button>
        </div>
      </div>
    </article>
  );
}
