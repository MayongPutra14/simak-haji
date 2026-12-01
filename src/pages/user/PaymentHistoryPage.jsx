import { useState } from 'react';
import { usePaymentHistory } from '../../hooks/user/usePaymentHistory';
import {
  FinancePageHeader,
  HistoryFilters,
  HistorySection,
  HistorySummaryCards,
} from '../../components/user/finance/index';
import {
  FINANCE_ALL_VALUE,
  FINANCE_PER_PAGE,
} from '../../utils/helpers/constant';

const DEFAULT_FILTERS = {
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
  const [filters, setFilters] = useState(DEFAULT_FILTERS);

  const {
    items,
    summary,
    filterOptions,
    pagination,
    isLoading,
    error,
    refetch,
  } = usePaymentHistory(filters);

  const isFilterActive =
    filters.search !== DEFAULT_FILTERS.search ||
    filters.category !== DEFAULT_FILTERS.category ||
    filters.year !== DEFAULT_FILTERS.year;

  // ANY FILTER CHANGE RETURNS TO THE FIRST PAGE
  const handleFilterChange = (key, value) =>
    setFilters((previous) => ({ ...previous, [key]: value, page: 1 }));

  const handleResetFilters = () => setFilters(DEFAULT_FILTERS);

  return (
    <div className="min-h-screen bg-slate-50 pb-8">
      <main className="mx-auto w-[95%] pb-6 pt-4 md:w-[98%] md:pt-6">
        <FinancePageHeader
          title="Riwayat Pembayaran"
          subtitle="Catatan transaksi setoran yang telah diverifikasi maupun menunggu verifikasi."
          backTo="/user/finance"
        />

        {summary && <HistorySummaryCards summary={summary} />}

        <HistoryFilters
          filters={filters}
          filterOptions={filterOptions}
          onChange={handleFilterChange}
          onReset={handleResetFilters}
          isFilterActive={isFilterActive}
          isLoading={isLoading}
        />

        <HistorySection
          items={items}
          pagination={pagination}
          isLoading={isLoading}
          error={error}
          isFilterActive={isFilterActive}
          onRetry={refetch}
          onReset={handleResetFilters}
          onPageChange={(page) =>
            setFilters((previous) => ({ ...previous, page }))
          }
        />
      </main>
    </div>
  );
}
