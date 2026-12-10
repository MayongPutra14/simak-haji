import { useCallback, useState } from 'react';
import { useAuth } from '../../features/auth/useAuth';
import { useDebouncedValue } from '../../hooks/global/useDebouncedValue';
import { useFinanceOrganization } from '../../hooks/shared/finance/index';
import {
  FinanceDetailModal,
  FinanceFilters,
  FinanceListSection,
  FinanceOrganizationCard,
  FinanceOrganizationSummaryCards,
  FinanceOrganizationTable,
  FinancePageHeader,
  FinanceScopeBar,
} from '../../components/shared/finance/index';
import {
  FinanceErrorState,
  FinanceLoadingState,
} from '../../components/user/finance/FinanceState';
import {
  FINANCE_ALL_VALUE,
  FINANCE_DEFAULT_ORGANIZATION_FILTERS,
  FINANCE_ORG_TYPE_OPTIONS,
} from '../../utils/helpers/constant';
import {
  clampPage,
  formatFinancePeriodLabel,
  getOrganizationDetailRows,
} from '../../utils/helpers/finance';

const LEADER_LOCKED_FIELDS = ['zone'];
const SEARCH_DEBOUNCE_MS = 300;

/**
 * View 02 — Keuangan Zona Organisasi.
 *
 * Shared by Admin and Leader. Admin owns the `zone` filter; the Leader sees the
 * session zone as a locked chip and never sends it, because the server resolves
 * the scope. This view has no `batch` parameter — organization rows have no
 * kloter. `summary` ignores filters while `filteredSummary` follows them, and
 * only the filtered line is forwarded once a filter is active.
 */
export default function FinanceOrganizationPage() {
  const { user } = useAuth();
  const role = String(user?.role ?? '').toLowerCase();
  const isLeader = role === 'leader';

  const [filters, setFilters] = useState(FINANCE_DEFAULT_ORGANIZATION_FILTERS);
  const [selectedRow, setSelectedRow] = useState(null);
  const debouncedSearch = useDebouncedValue(filters.search, SEARCH_DEBOUNCE_MS);

  // AN EMPTY QUERY APPLIES INSTANTLY, SO "ATUR ULANG" FIRES A SINGLE REQUEST
  const appliedSearch = filters.search.trim() ? debouncedSearch.trim() : '';

  const {
    items,
    summary,
    filteredSummary,
    filterOptions,
    capabilities,
    scope,
    pagination,
    isLoading,
    isBusy,
    error,
    refetch,
  } = useFinanceOrganization({
    search: appliedSearch,
    type: filters.type,
    zone: isLeader ? FINANCE_ALL_VALUE : filters.zone,
    period: filters.period,
    page: filters.page,
    perPage: filters.perPage,
  });

  const handleFilterChange = useCallback(
    (field, value) => {
      // THE LOCKED LEADER ZONE IS NEVER WRITTEN OR SENT
      if (isLeader && field === 'zone') return;

      setFilters((previous) => ({ ...previous, [field]: value, page: 1 }));
    },
    [isLeader],
  );

  const handleResetFilters = useCallback(() => {
    setFilters(FINANCE_DEFAULT_ORGANIZATION_FILTERS);
  }, []);

  // PAGE CHANGES ARE CLAMPED TO THE AVAILABLE RANGE BEFORE THEY REACH THE HOOK
  const totalPages = pagination?.totalPages;
  const handlePageChange = useCallback(
    (page) => {
      setFilters((previous) => ({
        ...previous,
        page: clampPage(page, totalPages),
      }));
    },
    [totalPages],
  );

  const isFilterActive =
    Boolean(filters.search.trim()) ||
    filters.type !== FINANCE_ALL_VALUE ||
    filters.period !== FINANCE_ALL_VALUE ||
    (!isLeader && filters.zone !== FINANCE_ALL_VALUE);

  // PERIOD OPTIONS COME FROM THE RESPONSE — NEVER HARDCODED
  const periodOptions = [
    { value: FINANCE_ALL_VALUE, label: 'Semua Periode' },
    ...(Array.isArray(filterOptions?.periods) ? filterOptions.periods : []).map(
      (period) => ({
        value: period,
        label: formatFinancePeriodLabel(period),
      }),
    ),
  ];

  // LEADER CHIPS MIRROR THE SERVER SCOPE, NOT THE LOCAL FILTER STATE
  const filterValues = isLeader
    ? { ...filters, zone: scope?.zone ?? FINANCE_ALL_VALUE }
    : filters;

  const detailRows = selectedRow ? getOrganizationDetailRows(selectedRow) : [];

  return (
    <div className="w-[95%] md:w-[98%] mx-auto p-4 my-4 space-y-4 bg-white rounded-xl shadow-md border border-slate-200">
      <FinancePageHeader
        title="Keuangan Zona Organisasi"
        subtitle="Kelola dan pantau pemasukan serta pengeluaran kas organisasi di seluruh zona SIMAK."
      />

      <FinanceScopeBar capabilities={capabilities} scope={scope} />

      {/* FIRST LOAD SHOWS THE PAGE SKELETON, NEVER Rp 0 CARDS */}
      {error ? (
        <FinanceErrorState message={error} onRetry={refetch} />
      ) : isLoading ? (
        <FinanceLoadingState cardCount={4} rows={5} />
      ) : (
        <>
          <FinanceOrganizationSummaryCards
            summary={summary}
            filteredSummary={isFilterActive ? filteredSummary : undefined}
            showTransactionCount
          />

          <FinanceFilters
            fields={['search', 'type', 'zone', 'period']}
            values={filterValues}
            options={{
              type: FINANCE_ORG_TYPE_OPTIONS,
              period: periodOptions,
            }}
            lockedFields={isLeader ? LEADER_LOCKED_FIELDS : []}
            onChange={handleFilterChange}
            onReset={handleResetFilters}
            isFilterActive={isFilterActive}
            searchPlaceholder="Cari keterangan, pihak, atau referensi..."
          />

          <FinanceListSection
            items={items}
            rowKey="id"
            renderTable={(rows) => (
              <FinanceOrganizationTable
                items={rows}
                pagination={pagination}
                onRowClick={setSelectedRow}
              />
            )}
            renderCard={(row) => (
              <FinanceOrganizationCard row={row} onSelect={setSelectedRow} />
            )}
            pagination={pagination}
            onPageChange={handlePageChange}
            isLoading={false}
            isBusy={isBusy}
            error={null}
            onRetry={refetch}
            onReset={handleResetFilters}
            isFilterActive={isFilterActive}
            itemLabel="transaksi"
          />
        </>
      )}

      <FinanceDetailModal
        open={Boolean(selectedRow)}
        onClose={() => setSelectedRow(null)}
        title="Detail Transaksi Organisasi"
        subtitle={selectedRow?.referenceNo}
        sections={[{ label: 'Rincian Transaksi', rows: detailRows }]}
        footer={
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setSelectedRow(null)}
              className="cursor-pointer rounded-lg bg-sea-green-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-sea-green-800 focus:outline-none focus:ring-2 focus:ring-sea-green-300"
            >
              Tutup
            </button>
          </div>
        }
      />
    </div>
  );
}
