import { useState } from 'react';
import { usePaymentObligations } from '../../hooks/user/usePaymentObligations';
import {
  FinancePageHeader,
  FinanceStatCards,
  ObligationDetailModal,
  ObligationFilters,
  ObligationSection,
} from '../../components/user/finance/index';
import {
  IconBalance,
  IconCheckCircleFill,
  IconWallet,
} from '../../utils/helpers/decorations';
import {
  FINANCE_ALL_VALUE,
  FINANCE_PER_PAGE,
} from '../../utils/helpers/constant';
import { formatNumberID } from '../../utils/helpers/finance';

const DEFAULT_FILTERS = {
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
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [selectedObligation, setSelectedObligation] = useState(null);

  const {
    items,
    summary,
    filteredSummary,
    pagination,
    isLoading,
    error,
    refetch,
  } = usePaymentObligations(filters);

  const summarySource = summary ?? {};

  const cards = [
    {
      key: 'totalObligation',
      label: 'Total Kewajiban',
      value: summarySource.totalObligation,
      format: 'idr',
      tone: 'emerald',
      icon: IconBalance,
      helper: `${formatNumberID(summarySource.totalItems ?? 0)} pos tagihan`,
    },
    {
      key: 'totalPaid',
      label: 'Telah Dibayar',
      value: summarySource.totalPaid,
      format: 'idr',
      tone: 'orange',
      icon: IconCheckCircleFill,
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
    filters.search !== DEFAULT_FILTERS.search ||
    filters.category !== DEFAULT_FILTERS.category ||
    filters.status !== DEFAULT_FILTERS.status;

  // ANY FILTER CHANGE RETURNS TO THE FIRST PAGE
  const handleFilterChange = (key, value) =>
    setFilters((previous) => ({ ...previous, [key]: value, page: 1 }));

  const handleResetFilters = () => setFilters(DEFAULT_FILTERS);

  return (
    <div className="min-h-screen bg-slate-50 pb-8">
      <main className="mx-auto w-[95%] pb-6 pt-4 md:w-[98%] md:pt-6">
        <FinancePageHeader
          title="Kewajiban Pembayaran"
          subtitle="Daftar komponen pembiayaan dan status pelunasan Anda."
          backTo="/user/finance"
        />

        {summary && <FinanceStatCards cards={cards} />}

        <ObligationFilters
          filters={filters}
          onChange={handleFilterChange}
          onReset={handleResetFilters}
          isFilterActive={isFilterActive}
          isLoading={isLoading}
        />

        <ObligationSection
          items={items}
          filteredSummary={filteredSummary}
          pagination={pagination}
          isLoading={isLoading}
          error={error}
          isFilterActive={isFilterActive}
          onRetry={refetch}
          onReset={handleResetFilters}
          onPageChange={(page) =>
            setFilters((previous) => ({ ...previous, page }))
          }
          onDetail={setSelectedObligation}
        />

        <ObligationDetailModal
          isOpen={Boolean(selectedObligation)}
          obligation={selectedObligation}
          onClose={() => setSelectedObligation(null)}
        />
      </main>
    </div>
  );
}
