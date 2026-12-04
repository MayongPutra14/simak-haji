import { useRef, useState } from 'react';
import { useDebouncedValue } from '../../hooks/global/useDebouncedValue';
import { usePaymentObligations } from '../../hooks/user/usePaymentObligations';
import {
  FinanceLoadingState,
  FinanceStatCards,
  ObligationDetailModal,
  ObligationFilters,
  ObligationSection,
} from '../../components/user/finance/index';
import {
  IconmoneyBag,
  IconCheckCircle,
  IconWallet,
} from '../../utils/helpers/decorations';
import {
  FINANCE_ALL_VALUE,
  FINANCE_PER_PAGE,
} from '../../utils/helpers/constant';
import { clampPage, formatNumberID } from '../../utils/helpers/finance';
import BackButton from '../../components/ui/global/BackButton';

const DEFAULT_FINANCE_FILTERS = {
  search: '',
  category: FINANCE_ALL_VALUE,
  status: FINANCE_ALL_VALUE,
  page: 1,
  perPage: FINANCE_PER_PAGE,
};

/**
 * "Kewajiban Pembayaran" page (contract §5.2).
 * The page owns filter and page state; the hook owns fetching and server-side
 * filtering. Stat cards read the unfiltered `summary`, never the visible rows.
 * Example: <Route path="finance/obligations" element={<PaymentObligationsPage />} />
 */
export default function PaymentObligationsPage() {
  const [filters, setFilters] = useState(DEFAULT_FINANCE_FILTERS);
  const [selectedObligation, setSelectedObligation] = useState(null);
  const listTopRef = useRef(null);
  const debouncedSearch = useDebouncedValue(filters.search);

  // AN EMPTY SEARCH COMMITS IMMEDIATELY SO "ATUR ULANG" ISSUES ONE REQUEST
  const effectiveSearch = filters.search.trim() ? debouncedSearch.trim() : '';

  const {
    items,
    summary,
    filteredSummary,
    pagination,
    isLoading,
    error,
    refetch,
  } = usePaymentObligations({ ...filters, search: effectiveSearch });

  const summarySource = summary ?? {};

  const cards = [
    {
      key: 'totalObligation',
      label: 'Total Kewajiban',
      value: summarySource.totalObligation,
      format: 'idr',
      tone: 'emerald',
      icon: IconmoneyBag,
      helper: `${formatNumberID(summarySource.totalItems ?? 0)} pos tagihan`,
    },
    {
      key: 'totalPaid',
      label: 'Telah Dibayar',
      value: summarySource.totalPaid,
      format: 'idr',
      tone: 'orange',
      icon: IconCheckCircle,
      helper: `${formatNumberID(summarySource.paidItems ?? 0)} pos lunas`,
    },
    {
      key: 'totalOutstanding',
      label: 'Sisa Kewajiban',
      value: summarySource.totalOutstanding,
      format: 'idr',
      tone: 'rose',
      icon: IconWallet,
      helper: `${formatNumberID(summarySource.unpaidItems ?? 0)} pos belum lunas`,
    },
  ];

  const isFilterActive =
    filters.search !== DEFAULT_FINANCE_FILTERS.search ||
    filters.category !== DEFAULT_FINANCE_FILTERS.category ||
    filters.status !== DEFAULT_FINANCE_FILTERS.status;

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
            {summary && <FinanceStatCards cards={cards} />}

            <ObligationFilters
              filters={filters}
              onChange={handleFilterChange}
              onReset={handleResetFilters}
              isFilterActive={isFilterActive}
              isLoading={isLoading}
            />

            <div ref={listTopRef} className="scroll-mt-24">
              <ObligationSection
                items={items}
                filteredSummary={filteredSummary}
                pagination={pagination}
                isLoading={isLoading}
                error={error}
                isFilterActive={isFilterActive}
                onRetry={refetch}
                onReset={handleResetFilters}
                onPageChange={handlePageChange}
                onDetail={setSelectedObligation}
              />
            </div>

            <ObligationDetailModal
              isOpen={Boolean(selectedObligation)}
              obligation={selectedObligation}
              onClose={() => setSelectedObligation(null)}
            />
          </>
        )}
      </main>
    </div>
  );
}
