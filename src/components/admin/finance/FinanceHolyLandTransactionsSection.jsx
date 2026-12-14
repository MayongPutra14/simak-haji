import { useMemo } from 'react';
import FinanceListSection from '../../shared/finance/FinanceListSection';
import Table from '../../ui/global/Table';
import { ObligationStatusBadge } from '../../user/finance/FinanceBadges';
import FinanceAdminStatusBadge from '../../shared/finance/FinanceAdminStatusBadge';
import { getFinanceHolyLandTransactionColumns } from '../../../features/finance/FinanceHolyLandTransactionColumns';
import { FINANCE_PER_PAGE_OPTIONS } from '../../../utils/helpers/constant';
import { formatShortDate } from '../../../utils/helpers/dateConversion';
import {
  formatIDR,
  formatNumberID,
  formatSarIdrPair,
} from '../../../utils/helpers/finance';

// PAGE SIZE CHOICES COME FROM THE CONSTANT; THE ACTIVE VALUE IS ALWAYS KEPT
const buildPerPageOptions = (value, options) => {
  const source = Array.isArray(options) ? options : FINANCE_PER_PAGE_OPTIONS;

  return [...new Set([...source, value])]
    .filter((option) => Number.isFinite(Number(option)) && Number(option) > 0)
    .sort((left, right) => left - right);
};

function FinanceHolyLandPerPageSelect({
  id,
  value,
  options,
  onChange,
  className = '',
}) {
  const values = buildPerPageOptions(value, options);

  return (
    <label
      htmlFor={id}
      className={`inline-flex shrink-0 items-center gap-2 text-[12px] font-semibold text-slate-500 ${className}`}
    >
      Tampilkan
      <select
        id={id}
        value={value}
        onChange={(event) => onChange?.(Number(event.target.value))}
        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 shadow-sm transition-colors focus:border-sea-green-500 focus:ring-2 focus:ring-sea-green-500/20 focus:outline-none"
      >
        {values.map((option) => (
          <option key={option} value={option}>
            {option} / halaman
          </option>
        ))}
      </select>
    </label>
  );
}

/**
 * Mobile card for one Holy Land payment transaction (design 02).
 *
 * Mirrors the desktop row: date + reference, jamaah + zone, item, IDR credit,
 * the frozen SAR/IDR pair when the row carried a foreign amount, and both
 * status badges. Harmless to the data model: no amount is recomputed and the
 * whole card opens the read-only detail modal.
 */
function FinanceHolyLandTransactionCard({ row, onDetail }) {
  const title = row.jamaah?.fullName || `ID ${row.jamaah?.userId ?? '-'}`;

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-xs">
      <button
        type="button"
        onClick={() => onDetail?.(row)}
        aria-label={`Lihat detail transaksi ${row.referenceNo || title}`}
        className="w-full cursor-pointer text-left focus:outline-none focus:ring-2 focus:ring-sea-green-300"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <p className="font-mono text-[11px] text-slate-400">
              {row.referenceNo || '-'} • {formatShortDate(row.date)}
            </p>
            <p className="text-sm font-semibold wrap-break-words text-slate-800">
              {title}
            </p>
            <p className="text-[11px] text-slate-500">
              {row.zone ? `Zona ${row.zone}` : 'Tanpa zona'} •{' '}
              {row.method || 'Metode belum diisi'}
            </p>
          </div>

          <p className="shrink-0 text-right text-sm font-bold text-slate-800 tabular-nums">
            {formatIDR(row.amount)}
          </p>
        </div>

        <p className="mt-2 text-xs leading-5 text-slate-600">
          {row.paymentItemName || '-'}
        </p>

        {row.originalCurrency && (
          <p className="mt-1 text-[12px] font-semibold text-slate-700 tabular-nums">
            {formatSarIdrPair(row.originalAmount, row.exchangeRate)}
            <span className="ml-1 text-[11px] font-medium text-slate-400">
              Kurs {formatNumberID(row.exchangeRate)} •{' '}
              {formatShortDate(row.exchangeRateDate)}
            </span>
          </p>
        )}

        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <ObligationStatusBadge status={row.status} />
          <FinanceAdminStatusBadge status={row.paymentStatus} />
        </div>
      </button>

      <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5">
        <span className="min-w-0 truncate text-[11px] text-slate-400">
          Dicatat oleh {row.recordedBy || '-'}
        </span>

        <button
          type="button"
          onClick={() => onDetail?.(row)}
          className="inline-flex shrink-0 cursor-pointer items-center justify-center rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-600 transition-colors hover:bg-slate-50 focus:ring-2 focus:ring-slate-300 focus:outline-none"
        >
          Detail
        </button>
      </div>
    </article>
  );
}

/**
 * TRANSACTIONS SECTION — LAPORAN HOLY LAND PAYMENT (PRD §7.7, FR-44…FR-48)
 *
 * Own list shell and own pagination: the transaction page never shares state
 * with the obligation page. The section is read-only, keeps the server order,
 * and shows an empty state scoped to transactions only.
 *
 * Example:
 * <FinanceHolyLandTransactionsSection
 *   transactions={data.transactions}
 *   pagination={data.pagination}
 *   perPage={filters.perPage}
 *   onPerPageChange={handleTxPerPageChange}
 *   onPageChange={handleTxPageChange}
 *   onDetail={openTransactionDetail}
 *   isFilterActive={isFilterActive}
 *   onReset={resetFilters}
 *   isBusy={isBusy}
 * />
 */
export default function FinanceHolyLandTransactionsSection({
  transactions = [],
  pagination,
  perPage,
  perPageOptions = FINANCE_PER_PAGE_OPTIONS,
  onPerPageChange,
  onPageChange,
  onDetail,
  isFilterActive = false,
  onReset,
  isBusy = false,
  className = '',
}) {
  const rows = Array.isArray(transactions) ? transactions : [];
  const columns = useMemo(() => getFinanceHolyLandTransactionColumns(), []);

  return (
    <section
      aria-labelledby="finance-holy-land-transactions-title"
      className={`mb-6 ${className}`}
    >
      <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0 space-y-1">
          <h2
            id="finance-holy-land-transactions-title"
            className="text-base font-bold tracking-tight text-slate-900"
          >
            Riwayat Transaksi Holy Land Payment
          </h2>
          <p className="text-xs leading-relaxed text-slate-500">
            Setiap cicilan tampil sebagai satu transaksi dari catatan Pembayaran
            Jamaah (IDR maupun SAR).
          </p>
        </div>

        <FinanceHolyLandPerPageSelect
          id="finance-holy-land-tx-per-page"
          value={perPage}
          options={perPageOptions}
          onChange={onPerPageChange}
        />
      </div>

      <FinanceListSection
        items={rows}
        rowKey="id"
        renderTable={(sectionRows) => (
          <Table
            columns={columns}
            data={sectionRows}
            rowKey="id"
            currentPage={pagination?.page ?? 1}
            itemsPerPage={pagination?.perPage ?? sectionRows.length}
            showNumbering={false}
            stickyBgClass="bg-sea-green-500"
            headerBgClass="bg-sea-green-500 text-white"
            onRowClick={onDetail}
          />
        )}
        renderCard={(row) => (
          <FinanceHolyLandTransactionCard row={row} onDetail={onDetail} />
        )}
        pagination={pagination}
        onPageChange={onPageChange}
        isLoading={false}
        isBusy={isBusy}
        error={null}
        onReset={onReset}
        isFilterActive={isFilterActive}
        itemLabel="transaksi"
        emptyTitle={
          isFilterActive
            ? 'Transaksi Holy Land Tidak Ditemukan'
            : 'Belum Ada Transaksi Holy Land'
        }
        emptyDescription={
          isFilterActive
            ? 'Tidak ada transaksi yang sesuai dengan filter. Coba ubah atau atur ulang filter.'
            : 'Transaksi pembayaran Holy Land akan muncul di sini setelah dicatat pada menu Pembayaran Jamaah.'
        }
      />
    </section>
  );
}

export { FinanceHolyLandPerPageSelect };
