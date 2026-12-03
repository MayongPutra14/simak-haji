import { useRef, useState } from 'react';
import { useDebouncedValue } from '../../hooks/global/useDebouncedValue';
import { usePaymentHistory } from '../../hooks/user/usePaymentHistory';
import BackButton from '../../components/ui/global/BackButton';
import {
  FinanceLoadingState,
  HistoryFilters,
  HistorySection,
  HistorySummaryCards,
} from '../../components/user/finance/index';
import {
  FINANCE_ALL_VALUE,
  FINANCE_PER_PAGE,
} from '../../utils/helpers/constant';
import { clampPage } from '../../utils/helpers/finance';

const DEFAULT_FINANCE_FILTERS = {
  search: '',
  category: FINANCE_ALL_VALUE,
  year: FINANCE_ALL_VALUE,
  page: 1,
  perPage: FINANCE_PER_PAGE,
};

/**
 * "Riwayat Pembayaran" page (contract §5.3).
 * The page owns filter and page state; `summary` powers the header cards and is
 * never recomputed from the visible rows.
 * Example: <Route path="finance/history" element={<PaymentHistoryPage />} />
 */
export default function PaymentHistoryPage() {
  const [filters, setFilters] = useState(DEFAULT_FINANCE_FILTERS);
  const listTopRef = useRef(null);
  const debouncedSearch = useDebouncedValue(filters.search);

  // AN EMPTY SEARCH COMMITS IMMEDIATELY SO "ATUR ULANG" ISSUES ONE REQUEST
  const effectiveSearch = filters.search.trim() ? debouncedSearch.trim() : '';

  const {
    items,
    summary,
    filterOptions,
    pagination,
    isLoading,
    error,
    refetch,
  } = usePaymentHistory({ ...filters, search: effectiveSearch });

  const isFilterActive =
    filters.search !== DEFAULT_FINANCE_FILTERS.search ||
    filters.category !== DEFAULT_FINANCE_FILTERS.category ||
    filters.year !== DEFAULT_FINANCE_FILTERS.year;

  // ANY FILTER CHANGE RETURNS TO THE FIRST PAGE
  const handleFilterChange = (key, value) =>
    setFilters((previous) => ({ ...previous, [key]: value, page: 1 }));

  // ONE STATE UPDATE → ONE REFETCH; THE DEBOUNCED SEARCH IS ALSO COMMITTED EMPTY
  const handleResetFilters = () => setFilters(DEFAULT_FINANCE_FILTERS);

  // SCROLL ONLY WHEN THE PAGE CHANGES, NEVER ON FILTER / SEARCH EDITS
  const handlePageChange = (nextPage) => {
    const currentPage = pagination?.page ?? filters.page;
    const targetPage = clampPage(nextPage, pagination?.totalPages);

    if (targetPage === currentPage) return;

    setFilters((previous) => ({ ...previous, page: targetPage }));

    requestAnimationFrame(() => {
      listTopRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 pb-8">
      <main className="mx-auto w-[95%] pb-6 pt-4 md:w-[98%] md:pt-6">
        <BackButton />

        {isLoading && !summary && items.length === 0 ? (
          <FinanceLoadingState cardCount={3} rows={5} />
        ) : (
          <>
            {summary && <HistorySummaryCards summary={summary} />}

            <HistoryFilters
              filters={filters}
              filterOptions={filterOptions}
              onChange={handleFilterChange}
              onReset={handleResetFilters}
              isFilterActive={isFilterActive}
              isLoading={isLoading}
            />

            <div ref={listTopRef} className="scroll-mt-24">
              <HistorySection
                items={items}
                pagination={pagination}
                isLoading={isLoading}
                error={error}
                isFilterActive={isFilterActive}
                onRetry={refetch}
                onReset={handleResetFilters}
                onPageChange={handlePageChange}
              />
            </div>
          </>
        )}
      </main>
    </div>
  );
}
