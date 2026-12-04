import {
  FinanceBusyState,
  FinanceEmptyState,
  FinanceErrorState,
  FinanceLoadingState,
} from '../FinanceState';
import FinancePagination from '../FinancePagination';
import HistoryCard from './HistoryCard';
import HistoryTable from './HistoryTable';
import { IconHistory } from '../../../../utils/helpers/decorations';

/**
 * History list shell: desktop table (md+), mobile cards (< md), pagination and
 * the loading / empty / error states. Filters and pagination are page-owned.
 * `summary` is rendered by `HistorySummaryCards` and is never recomputed here.
 * Example: <HistorySection items={items} pagination={pagination} onPageChange={setPage} />
 */
export default function HistorySection({
  items = [],
  pagination,
  isLoading = false,
  error,
  isFilterActive = false,
  onRetry,
  onReset,
  onPageChange,
}) {
  if (error) {
    return <FinanceErrorState message={error} onRetry={onRetry} />;
  }

  if (isLoading && items.length === 0) {
    return <FinanceLoadingState showCards={false} rows={5} />;
  }

  if (items.length === 0) {
    return (
      <FinanceEmptyState
        icon={IconHistory}
        title={
          isFilterActive
            ? 'Riwayat Tidak Ditemukan'
            : 'Belum Ada Riwayat Pembayaran'
        }
        description={
          isFilterActive
            ? 'Tidak ada transaksi yang cocok dengan filter yang dipilih. Coba atur ulang filter.'
            : 'Transaksi pembayaran Anda akan muncul di sini setelah tercatat.'
        }
        onReset={isFilterActive ? onReset : undefined}
      />
    );
  }

  return (
    <section
      aria-label="Daftar riwayat pembayaran"
      aria-busy={isLoading}
      className="flex flex-col gap-3"
    >
      {isLoading && (
        <FinanceBusyState label="Memperbarui riwayat pembayaran..." />
      )}

      <div className="rounded-2xl border border-slate-100 bg-white p-3 shadow-sm lg:p-4">
        <div
          className={
            isLoading ? 'pointer-events-none opacity-60 transition-opacity' : ''
          }
        >
          <HistoryTable
            items={items}
            isLoading={false}
            currentPage={pagination?.page ?? 1}
            perPage={pagination?.perPage ?? 10}
          />

          <div className="flex flex-col gap-2.5 md:hidden">
            {items.map((transaction) => (
              <HistoryCard key={transaction.id} transaction={transaction} />
            ))}
          </div>
        </div>
      </div>

      <FinancePagination
        pagination={pagination}
        onPageChange={onPageChange}
        isLoading={isLoading}
        itemLabel="transaksi"
      />
    </section>
  );
}
