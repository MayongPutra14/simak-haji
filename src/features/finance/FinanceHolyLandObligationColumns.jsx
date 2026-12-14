import { ObligationStatusBadge } from '../../components/user/finance/FinanceBadges';
import {
  formatDateTimeWib,
  formatShortDate,
} from '../../utils/helpers/dateConversion';
import {
  formatIDR,
  getHolyLandObligationOverrideMeta,
} from '../../utils/helpers/finance';
import { IconAdjust } from '../../utils/helpers/decorations';

const PRIMARY_TEXT_CLASS =
  'text-sm font-semibold wrap-break-words text-slate-700';
const SECONDARY_TEXT_CLASS = 'mt-0.5 text-[11px] leading-4 text-slate-400';
const MONEY_CLASS =
  'whitespace-nowrap text-sm font-semibold text-slate-700 tabular-nums';

/**
 * COLUMN CONFIG — RINCIAN KEWAJIBAN HOLY LAND PAYMENT (design 02)
 *
 * Obligations keep every Holy Land item, including the ones whose payment item
 * was deactivated (BR-09); nothing is filtered out client-side. Amounts are the
 * server values rendered through `formatIDR` — the remaining balance is never
 * recalculated here. A manual status override adds its badge and note so the
 * row explains why the status may differ from the paid amount.
 *
 * Example:
 * getFinanceHolyLandObligationColumns()
 */
export const getFinanceHolyLandObligationColumns = () => [
  {
    key: 'jamaah',
    header: 'Jamaah',
    isSticky: true,
    className: 'min-w-48',
    render: (row) => (
      <span className={PRIMARY_TEXT_CLASS}>
        {row.jamaah?.fullName || `ID ${row.jamaah?.userId ?? '-'}`}
      </span>
    ),
  },
  {
    key: 'zone',
    header: 'Zona',
    className: 'whitespace-nowrap text-xs text-slate-600',
    render: (row) => (row.zone ? `Zona ${row.zone}` : '-'),
  },
  {
    key: 'batch',
    header: 'Kloter',
    className: 'whitespace-nowrap text-xs text-slate-600',
    render: (row) => row.batch || '-',
  },
  {
    key: 'paymentItemName',
    header: 'Item Pembayaran',
    className: 'min-w-52',
    render: (row) => (
      <span className={`${PRIMARY_TEXT_CLASS} font-medium`}>
        {row.paymentItemName || '-'}
      </span>
    ),
  },
  {
    key: 'amount',
    header: 'Total Kewajiban',
    align: 'right',
    className: MONEY_CLASS,
    render: (row) => formatIDR(row.amount),
  },
  {
    key: 'paidAmount',
    header: 'Terbayar',
    align: 'right',
    className: `${MONEY_CLASS} text-emerald-700`,
    render: (row) => formatIDR(row.paidAmount),
  },
  {
    key: 'remainingAmount',
    header: 'Sisa',
    align: 'right',
    className: MONEY_CLASS,
    render: (row) => (
      <span
        className={
          Number(row.remainingAmount) > 0 ? 'text-rose-600' : 'text-slate-500'
        }
      >
        {formatIDR(row.remainingAmount)}
      </span>
    ),
  },
  {
    key: 'status',
    header: 'Status',
    align: 'center',
    className: 'min-w-40',
    render: (row) => {
      const override = getHolyLandObligationOverrideMeta(row);

      return (
        <div className="flex flex-col items-center gap-1">
          <ObligationStatusBadge status={row.status} />

          {override.isManualOverride && (
            <>
              <span
                title="Status ditetapkan manual oleh admin"
                className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700"
              >
                <IconAdjust className="h-3 w-3 shrink-0" aria-hidden="true" />
                Override Manual
              </span>

              {override.statusNote && (
                <span className="line-clamp-2 max-w-44 text-[11px] leading-4 text-amber-700">
                  {override.statusNote}
                </span>
              )}
            </>
          )}
        </div>
      );
    },
  },
  {
    key: 'dueDate',
    header: 'Jatuh Tempo',
    className: 'whitespace-nowrap text-xs text-slate-600',
    render: (row) => formatShortDate(row.dueDate),
  },
  {
    key: 'lastPaymentAt',
    header: 'Pembayaran Terakhir',
    className: 'whitespace-nowrap text-xs text-slate-600',
    render: (row) => (
      <span className="flex flex-col">
        <span>{formatDateTimeWib(row.lastPaymentAt)}</span>
        {row.lastPaymentAt && (
          <span className={SECONDARY_TEXT_CLASS}>Waktu Indonesia Barat</span>
        )}
      </span>
    ),
  },
];
