import { useMemo } from 'react';
import FinanceListSection from '../../shared/finance/FinanceListSection';
import Table from '../../ui/global/Table';
import { ObligationStatusBadge } from '../../user/finance/FinanceBadges';
import { getFinanceHolyLandObligationColumns } from '../../../features/finance/FinanceHolyLandObligationColumns';
import {
  formatDateTimeWib,
  formatShortDate,
} from '../../../utils/helpers/dateConversion';
import {
  formatIDR,
  getHolyLandObligationOverrideMeta,
} from '../../../utils/helpers/finance';
import { IconAdjust } from '../../../utils/helpers/decorations';
import { FINANCE_TABLE_DETAIL_HINT } from '../../../utils/helpers/constant';

/**
 * Mobile card for one Tanah Suci obligation (design 02).
 *
 * Shows the four money columns, the status badge, the due date, and the last
 * payment. Inactive payment items stay visible (BR-09) and a manual status
 * override adds its badge and note. Tapping the card opens the read-only
 * detail modal.
 */
function FinanceHolyLandObligationCard({ row, onDetail }) {
  const title = row.jamaah?.fullName || `ID ${row.jamaah?.userId ?? '-'}`;
  const override = getHolyLandObligationOverrideMeta(row);
  const hasRemaining = Number(row.remainingAmount) > 0;

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs">
      <button
        type="button"
        onClick={() => onDetail?.(row)}
        aria-label={`Lihat detail kewajiban ${title}`}
        className="w-full cursor-pointer text-left focus:outline-none focus:ring-2 focus:ring-sea-green-300"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <p className="text-sm font-semibold wrap-break-words text-slate-800">
              {title}
            </p>
            <p className="text-[11px] text-slate-500">
              {row.zone ? `Zona ${row.zone}` : 'Tanpa zona'} • Kloter{' '}
              {row.batch || '-'}
            </p>
          </div>

          <div className="shrink-0 text-right">
            <p className="text-[11px] text-slate-400">Sisa</p>
            <p
              className={`text-sm font-bold  ${
                hasRemaining ? 'text-rose-600' : 'text-slate-500'
              }`}
            >
              {formatIDR(row.remainingAmount)}
            </p>
          </div>
        </div>

        <p className="mt-2 text-xs leading-5 text-slate-600">
          {row.paymentItemName || '-'}
        </p>

        <dl className="mt-2 grid grid-cols-3 gap-2 rounded-xl border border-slate-100 bg-slate-50/60 p-2.5 text-center">
          <div>
            <dt className="text-[10px] text-slate-400">Kewajiban</dt>
            <dd className="text-[12px] font-semibold text-slate-700 ">
              {formatIDR(row.amount)}
            </dd>
          </div>
          <div>
            <dt className="text-[10px] text-slate-400">Terbayar</dt>
            <dd className="text-[12px] font-semibold text-emerald-600 ">
              {formatIDR(row.paidAmount)}
            </dd>
          </div>
          <div>
            <dt className="text-[10px] text-slate-400">Jatuh Tempo</dt>
            <dd className="text-[12px] font-semibold text-slate-700">
              {formatShortDate(row.dueDate)}
            </dd>
          </div>
        </dl>

        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <ObligationStatusBadge status={row.status} />

          {override.isManualOverride && (
            <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700">
              <IconAdjust className="h-3 w-3 shrink-0" aria-hidden="true" />
              Override Manual
            </span>
          )}
        </div>

        {override.isManualOverride && override.statusNote && (
          <p className="mt-1.5 text-[11px] leading-4 text-amber-700">
            {override.statusNote}
          </p>
        )}
      </button>

      <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
        <span className="min-w-0 truncate text-[11px] text-slate-400">
          Pembayaran terakhir {formatDateTimeWib(row.lastPaymentAt)}
        </span>

        <button
          type="button"
          onClick={() => onDetail?.(row)}
          className="inline-flex shrink-0 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-600 transition-colors hover:bg-slate-50 focus:ring-2 focus:ring-slate-300 focus:outline-none"
        >
          Lihat Detail
        </button>
      </div>
    </article>
  );
}

/**
 * OBLIGATIONS SECTION — LAPORAN Tanah Suci PAYMENT (PRD §7.7, FR-44…FR-48)
 *
 * Independent pagination (`obligationPage` / `obligationPerPage`) and no date
 * filter: the date range only narrows the transaction list. Obligations keep
 * every Tanah Suci item, including the ones whose item was deactivated, and the
 * whole section is read-only.
 *
 * Example:
 * <FinanceHolyLandObligationsSection
 *   obligations={data.obligations}
 *   pagination={data.obligationPagination}
 *   onPageChange={handleObligationPageChange}
 *   onDetail={openObligationDetail}
 *   isFilterActive={isFilterActive}
 *   onReset={resetFilters}
 *   isBusy={isBusy}
 * />
 */
export default function FinanceHolyLandObligationsSection({
  obligations = [],
  pagination,
  onPageChange,
  onDetail,
  isFilterActive = false,
  onReset,
  isBusy = false,
  className = '',
}) {
  const rows = Array.isArray(obligations) ? obligations : [];
  const columns = useMemo(() => getFinanceHolyLandObligationColumns(), []);

  return (
    <section
      aria-labelledby="finance-holy-land-obligations-title"
      className={className}
    >
      <div className="mb-3 min-w-0 space-y-1">
        <h2
          id="finance-holy-land-obligations-title"
          className="text-base font-bold tracking-tight text-slate-900"
        >
          Rincian Kewajiban Pembayaran Tanah Suci
        </h2>
        <p className="text-xs leading-relaxed text-slate-500">
          Rincian kewajiban per jamaah dan item pembayaran untuk memantau sisa
          tagihan. Filter tanggal hanya berlaku pada riwayat transaksi.
        </p>
      </div>

      <FinanceListSection
        items={rows}
        rowKey="obligationId"
        renderTable={(sectionRows) => (
          <Table
            columns={columns}
            data={sectionRows}
            rowKey="obligationId"
            currentPage={pagination?.page ?? 1}
            itemsPerPage={pagination?.perPage ?? sectionRows.length}
            showNumbering={false}
            stickyBgClass="bg-sea-green-500"
            headerBgClass="bg-sea-green-500 text-white"
            onRowClick={onDetail}
          />
        )}
        renderCard={(row) => (
          <FinanceHolyLandObligationCard row={row} onDetail={onDetail} />
        )}
        pagination={pagination}
        onPageChange={onPageChange}
        isLoading={false}
        isBusy={isBusy}
        error={null}
        onReset={onReset}
        isFilterActive={isFilterActive}
        itemLabel="jamaah yang wajib membayar"
        hint={FINANCE_TABLE_DETAIL_HINT}
        emptyTitle={
          isFilterActive
            ? 'Kewajiban Tanah Suci Tidak Ditemukan'
            : 'Belum Ada Kewajiban Tanah Suci'
        }
        emptyDescription={
          isFilterActive
            ? 'Tidak ada kewajiban yang sesuai dengan filter. Coba ubah atau atur ulang filter.'
            : 'Kewajiban Tanah Suci akan muncul di sini setelah item pembayaran Tanah Suci ditambahkan.'
        }
      />
    </section>
  );
}
