import {
  IconAlertCircle,
  IconCheckCircleFill,
  IconInsights,
  IconTimeLapes,
} from '../../../../utils/helpers/decorations';
import { formatNumberID } from '../../../../utils/helpers/finance';

const TILE_TONES = {
  paid: {
    tile: 'border-sea-green-100 bg-sea-green-50/70',
    icon: 'bg-sea-green-600 text-white',
    count: 'text-sea-green-700',
    label: 'text-sea-green-800',
  },
  partial: {
    tile: 'border-galliano-100 bg-galliano-50/70',
    icon: 'bg-galliano-400 text-galliano-900',
    count: 'text-galliano-700',
    label: 'text-galliano-800',
  },
  unpaid: {
    tile: 'border-rose-100 bg-rose-50/70',
    icon: 'bg-rose-500 text-white',
    count: 'text-rose-700',
    label: 'text-rose-800',
  },
};

const STATUS_TILES = [
  { key: 'paidItems', label: 'Lunas', tone: 'paid', icon: IconCheckCircleFill },
  {
    key: 'partialItems',
    label: 'Dibayar Sebagian',
    tone: 'partial',
    icon: IconTimeLapes,
  },
  {
    key: 'unpaidItems',
    label: 'Belum Lunas',
    tone: 'unpaid',
    icon: IconAlertCircle,
  },
];

/**
 * Three status tiles with the obligation counts and a total-item chip.
 * Reads only the unfiltered `totals` object (contract §7 rule 5).
 * Example: <PaymentStatusBreakdown totals={summary.totals} />
 */
export default function PaymentStatusBreakdown({ totals }) {
  const counts = totals ?? {};
  const totalItems =
    counts.totalItems ??
    STATUS_TILES.reduce((sum, tile) => sum + (counts[tile.key] ?? 0), 0);

  return (
    <section
      aria-label="Status pembayaran komponen"
      className="mb-4 flex flex-col gap-3 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm lg:p-5"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sea-green-50 text-sea-green-700">
            <IconInsights className="h-5 w-5" aria-hidden="true" />
          </span>

          <div className="min-w-0">
            <h2 className="text-base font-bold leading-tight text-slate-800 lg:text-lg">
              Status Pembayaran Komponen
            </h2>
            <p className="text-xs text-slate-500">
              Distribusi kepatuhan pos tagihan pembiayaan Anda.
            </p>
          </div>
        </div>

        <span className="inline-flex w-fit items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
          Total: {formatNumberID(totalItems)} Pos Tagihan
        </span>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {STATUS_TILES.map((tile) => {
          const style = TILE_TONES[tile.tone];
          const Icon = tile.icon;
          const count = counts[tile.key] ?? 0;

          return (
            <div
              key={tile.key}
              className={`flex items-center gap-3 rounded-xl border p-3.5 ${style.tile}`}
            >
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${style.icon}`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>

              <div className="flex min-w-0 flex-col">
                <data
                  value={count}
                  aria-label={`${tile.label}: ${count} komponen`}
                  className={`text-lg font-bold leading-tight ${style.count}`}
                >
                  {formatNumberID(count)} Komponen
                </data>
                <span className={`text-xs font-medium ${style.label}`}>
                  {tile.label}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
