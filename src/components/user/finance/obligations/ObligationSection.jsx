import {
  FinanceBusyState,
  FinanceEmptyState,
  FinanceErrorState,
  FinanceLoadingState,
} from '../FinanceState';
import FinancePagination from '../FinancePagination';
import ObligationCard from './ObligationCard';
import ObligationTable from './ObligationTable';
import ObligationTotalsBar from './ObligationTotalsBar';
import { IconClip } from '../../../../utils/helpers/decorations';

/**
 * Obligations list shell: desktop table (md+), mobile cards (< md), filtered
 * totals, pagination and the loading / empty / error states.
 * Filters, search and pagination are owned by the page — no fetching here.
 * Example: <ObligationSection items={items} pagination={pagination} onDetail={setSelectedObligation} />
 */
export default function ObligationSection({
  items = [],
  filteredSummary,
  pagination,
  isLoading = false,
  error,
  isFilterActive = false,
  onRetry,
  onReset,
  onPageChange,
  onDetail,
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
        icon={IconClip}
        title={
          isFilterActive
            ? 'Komponen Tidak Ditemukan'
            : 'Belum Ada Kewajiban Pembayaran'
        }
        description={
          isFilterActive
            ? 'Tidak ada kewajiban pembayaran yang cocok dengan filter yang dipilih. Coba atur ulang filter.'
            : 'Kewajiban pembayaran Anda akan muncul di sini setelah ditetapkan.'
        }
        onReset={isFilterActive ? onReset : undefined}
      />
    );
  }

  return (
    <section
      aria-label="Daftar kewajiban pembayaran"
      aria-busy={isLoading}
      className="flex flex-col gap-3"
    >
      {isLoading && (
        <FinanceBusyState label="Memperbarui daftar kewajiban..." />
      )}

      <div className="rounded-2xl border border-slate-100 bg-white p-3 shadow-sm lg:p-4">
        <div
          className={
            isLoading ? 'pointer-events-none opacity-60 transition-opacity' : ''
          }
        >
          <ObligationTable
            items={items}
            isLoading={false}
            currentPage={pagination?.page ?? 1}
            perPage={pagination?.perPage ?? 10}
            onDetail={onDetail}
          />

          <div className="flex flex-col gap-2.5 md:hidden">
            {items.map((obligation) => (
              <ObligationCard
                key={obligation.id}
                obligation={obligation}
                onDetail={onDetail}
              />
            ))}
          </div>
        </div>

        <ObligationTotalsBar filteredSummary={filteredSummary} />
      </div>

      <FinancePagination
        pagination={pagination}
        onPageChange={onPageChange}
        isLoading={isLoading}
        itemLabel="item kewajiban"
      />
    </section>
  );
}
