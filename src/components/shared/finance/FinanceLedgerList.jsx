import { FinanceEmptyState } from '../../user/finance/FinanceState';
import {
  formatDayNumber,
  formatMonthShort,
} from '../../../utils/helpers/dateConversion';
import { formatSignedIDR } from '../../../utils/helpers/finance';
import { IconHistoryArrow } from '../../../utils/helpers/decorations';
import FinanceAdminStatusBadge from './FinanceAdminStatusBadge';

/**
 * Shared transaction row list for the Admin & Leader finance surface.
 *
 * Each row carries the date chip, party, description, payment item / notes,
 * zone, recorded actor, the signed amount from `formatSignedIDR`, and the
 * normalized status badge. Used by view 01 (`recentTransactions`) and reused as
 * the mobile card list by view 05 — never fork this markup. View 05 passes
 * `onRowClick` so a row opens the read-only detail modal; without it the rows
 * stay static, which is what view 01 needs.
 *
 * Example:
 * <FinanceLedgerList rows={data.recentTransactions} />
 * <FinanceLedgerList rows={[row]} label="Daftar riwayat transaksi" onRowClick={setSelectedRow} />
 */
export default function FinanceLedgerList({
  rows = [],
  onRowClick,
  label = 'Daftar transaksi terbaru',
  className = '',
}) {
  const safeRows = Array.isArray(rows) ? rows : [];
  const isInteractive = typeof onRowClick === 'function';

  if (safeRows.length === 0) {
    return (
      <FinanceEmptyState
        icon={IconHistoryArrow}
        title="Belum Ada Transaksi"
        description="Transaksi terbaru akan muncul di sini setelah tercatat."
      />
    );
  }

  return (
    <ul aria-label={label} className={`space-y-2.5 ${className}`}>
      {safeRows.map((row) => {
        const isOutgoing = row.direction === 'out';
        const dateSource = row.date || row.occurredAt;
        const title =
          row.description || row.paymentItemName || 'Transaksi keuangan';

        // KEYBOARD PARITY WITH THE DESKTOP TABLE ROW
        const handleKeyDown = (event) => {
          if (!isInteractive) return;

          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            onRowClick(row);
          }
        };

        return (
          <li
            key={row.id}
            role={isInteractive ? 'button' : undefined}
            tabIndex={isInteractive ? 0 : undefined}
            onClick={isInteractive ? () => onRowClick(row) : undefined}
            onKeyDown={handleKeyDown}
            className={`flex flex-col gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 transition-colors hover:bg-slate-100/70 md:flex-row md:items-start md:justify-between ${
              isInteractive
                ? 'cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-sea-green-300'
                : ''
            }`}
          >
            <div className="flex min-w-0 items-start gap-3.5">
              {/* DATE CHIP — MONTH ABOVE, DAY BELOW */}
              <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl bg-sea-green-900 text-white shadow-xs">
                <span className="text-[9px] font-semibold text-sea-green-200 uppercase">
                  {formatMonthShort(dateSource)}
                </span>
                <span className="mt-0.5 text-base font-bold leading-none">
                  {formatDayNumber(dateSource)}
                </span>
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="min-w-0 text-sm font-semibold wrap-break-words text-slate-800">
                    {title}
                  </p>
                  <FinanceAdminStatusBadge status={row.status} />
                </div>

                <p className="mt-0.5 text-xs font-medium text-slate-500">
                  {row.party || '-'}
                </p>

                {row.paymentItemName && row.paymentItemName !== title && (
                  <p className="mt-1 text-[12px] leading-4 text-slate-500">
                    Item: {row.paymentItemName}
                  </p>
                )}

                {row.notes && (
                  <p className="mt-0.5 text-[12px] leading-4 text-slate-400">
                    {row.notes}
                  </p>
                )}

                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-slate-400">
                  <span>Zona {row.zone || '-'}</span>
                  {row.recordedBy && <span>Oleh: {row.recordedBy}</span>}
                  {row.id && <span>Ref: {row.id}</span>}
                </div>
              </div>
            </div>

            <div className="shrink-0 border-t border-slate-200/70 pt-2.5 md:border-0 md:pt-0 md:text-right">
              <p
                className={`text-sm font-bold  md:text-base ${
                  isOutgoing ? 'text-rose-600' : 'text-sea-green-700'
                }`}
              >
                {formatSignedIDR(row.direction, row.amount)}
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
