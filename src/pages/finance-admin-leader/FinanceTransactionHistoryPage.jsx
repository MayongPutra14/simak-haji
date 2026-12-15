import { useCallback, useState } from 'react';
import { useAuth } from '../../features/auth/useAuth';
import { useDebouncedValue } from '../../hooks/global/useDebouncedValue';
import { useSearchPage } from '../../hooks/global/useSearchPage';
import { useFinanceTransactionHistory } from '../../hooks/shared/finance/index';
import {
  FinanceDetailModal,
  FinanceFilters,
  FinanceHistorySummaryCards,
  FinanceLedgerList,
  FinanceLedgerTable,
  FinanceListSection,
  FinancePageHeader,
  FinanceScopeBar,
} from '../../components/shared/finance/index';
import {
  FinanceErrorState,
  FinanceLoadingState,
} from '../../components/user/finance/FinanceState';
import {
  FINANCE_ALL_VALUE,
  FINANCE_DEFAULT_HISTORY_FILTERS,
  FINANCE_HISTORY_STATUS_OPTIONS,
  FINANCE_HISTORY_TYPE_OPTIONS,
  FINANCE_TABLE_DETAIL_HINT,
  FINANCE_ZONE_OPTIONS,
} from '../../utils/helpers/constant';
import { clampPage, getLedgerDetailRows } from '../../utils/helpers/finance';

const LEADER_LOCKED_FIELDS = ['zone'];
const SEARCH_DEBOUNCE_MS = 300;

// THE CONTRACT USES 'all' FOR AN OPEN BOUND; ONLY BOTH BOUNDS CAN CONFLICT
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const isDateRangeInvalid = (startDate, endDate) => {
  if (
    !DATE_PATTERN.test(String(startDate)) ||
    !DATE_PATTERN.test(String(endDate))
  ) {
    return false;
  }

  // ISO YYYY-MM-DD STRINGS COMPARE CHRONOLOGICALLY WITHOUT A DATE PARSER
  return startDate > endDate;
};

/**
 * View 05 — Riwayat Transaksi.
 *
 * Shared by Admin and Leader. Every filter and the pagination are resolved by
 * the server; the search is debounced before it reaches the hook, and the date
 * inputs only move `appliedFilters` when the range is valid, so an inverted
 * range never fires a request. `totalJamaahPayment` stays in its own card and is
 * never summed with the organisation income/expense totals.
 *
 * Detail is client-side only: §7.6 rows already carry every modal field.
 */
export default function FinanceTransactionHistoryPage() {
  const { user } = useAuth();
  const role = String(user?.role ?? '').toLowerCase();
  const isLeader = role === 'leader';

  const [page, setPage] = useSearchPage('page');
  const [filters, setFilters] = useState(FINANCE_DEFAULT_HISTORY_FILTERS);
  // THE LAST VALID FILTER SET THAT WAS ACTUALLY SENT TO THE ACTION
  const [appliedFilters, setAppliedFilters] = useState(
    FINANCE_DEFAULT_HISTORY_FILTERS,
  );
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
  } = useFinanceTransactionHistory({
    search: appliedSearch,
    type: appliedFilters.type,
    zone: isLeader ? FINANCE_ALL_VALUE : appliedFilters.zone,
    status: appliedFilters.status,
    startDate: appliedFilters.startDate,
    endDate: appliedFilters.endDate,
    page,
    perPage: appliedFilters.perPage,
  });

  const handleFilterChange = useCallback(
    (field, value) => {
      // THE LOCKED LEADER ZONE IS NEVER WRITTEN OR SENT
      if (isLeader && LEADER_LOCKED_FIELDS.includes(field)) return;

      const next = { ...filters, [field]: value, page: 1 };
      setFilters(next);
      setPage(1);

      // AN INVALID RANGE BLOCKS ONLY THE DATE EDIT — THE LAST VALID RANGE STAYS APPLIED
      if (isDateRangeInvalid(next.startDate, next.endDate)) {
        if (field !== 'startDate' && field !== 'endDate') {
          setAppliedFilters((previous) => ({
            ...previous,
            [field]: value,
            page: 1,
          }));
        }

        return;
      }

      setAppliedFilters(next);
    },
    [filters, isLeader, setPage],
  );

  const handleResetFilters = useCallback(() => {
    setFilters(FINANCE_DEFAULT_HISTORY_FILTERS);
    setAppliedFilters(FINANCE_DEFAULT_HISTORY_FILTERS);
    setPage(1);
  }, [setPage]);

  // PAGE CHANGES ARE CLAMPED TO THE AVAILABLE RANGE BEFORE THEY REACH THE HOOK
  const totalPages = pagination?.totalPages;
  const handlePageChange = useCallback(
    (nextPage) => {
      setPage(clampPage(nextPage, totalPages));
    },
    [setPage, totalPages],
  );

  const isDateRangeError = isDateRangeInvalid(
    filters.startDate,
    filters.endDate,
  );

  const isFilterActive =
    Boolean(filters.search.trim()) ||
    filters.type !== FINANCE_ALL_VALUE ||
    filters.status !== FINANCE_ALL_VALUE ||
    filters.startDate !== FINANCE_ALL_VALUE ||
    filters.endDate !== FINANCE_ALL_VALUE ||
    (!isLeader && filters.zone !== FINANCE_ALL_VALUE);

  // ZONE OPTIONS COME FROM THE RESPONSE; THE CONSTANT IS ONLY THE BOOT FALLBACK
  const serverZones = Array.isArray(filterOptions?.zones)
    ? filterOptions.zones
    : [];
  const zoneOptions =
    serverZones.length > 0
      ? [
          { value: FINANCE_ALL_VALUE, label: 'Semua Zona' },
          ...serverZones.map((zone) => ({
            value: String(zone),
            label: `Zona ${zone}`,
          })),
        ]
      : FINANCE_ZONE_OPTIONS;

  // LEADER CHIPS MIRROR THE SERVER SCOPE, NOT THE LOCAL FILTER STATE
  const filterValues = isLeader
    ? { ...filters, zone: scope?.zone ?? FINANCE_ALL_VALUE }
    : filters;

  const detailRows = selectedRow ? getLedgerDetailRows(selectedRow) : [];

  return (
    <div className="w-[95%] md:w-[98%] mx-auto p-4 my-4 space-y-6 bg-white rounded-xl shadow-md border border-slate-200">
      <FinancePageHeader
        title="Riwayat Transaksi"
        subtitle="Telusuri transaksi organisasi dan pembayaran jamaah dalam satu riwayat."
      />

      <FinanceScopeBar capabilities={capabilities} scope={scope} />

      {/* FIRST LOAD SHOWS THE PAGE SKELETON, NEVER Rp 0 CARDS */}
      {error ? (
        <FinanceErrorState message={error} onRetry={refetch} />
      ) : isLoading ? (
        <FinanceLoadingState cardCount={4} rows={5} />
      ) : (
        <>
          <FinanceHistorySummaryCards
            summary={summary}
            filteredSummary={isFilterActive ? filteredSummary : undefined}
          />

          <FinanceFilters
            fields={[
              'search',
              'type',
              'zone',
              'status',
              'startDate',
              'endDate',
            ]}
            values={filterValues}
            options={{
              type: FINANCE_HISTORY_TYPE_OPTIONS,
              status: FINANCE_HISTORY_STATUS_OPTIONS,
              zone: zoneOptions,
            }}
            lockedFields={isLeader ? LEADER_LOCKED_FIELDS : []}
            onChange={handleFilterChange}
            onReset={handleResetFilters}
            isFilterActive={isFilterActive}
            searchPlaceholder="Cari referensi, keterangan, atau pihak..."
          />

          {isDateRangeError && (
            <p role="alert" className="text-xs font-semibold text-rose-600">
              Tanggal mulai tidak boleh melebihi tanggal akhir. Rentang tanggal
              belum diterapkan.
            </p>
          )}

          <FinanceListSection
            items={items}
            rowKey="id"
            renderTable={(rows) => (
              <FinanceLedgerTable
                items={rows}
                pagination={pagination}
                onRowClick={setSelectedRow}
              />
            )}
            renderCard={(row) => (
              <FinanceLedgerList
                rows={[row]}
                label="Daftar riwayat transaksi"
                onRowClick={setSelectedRow}
              />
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
            hint={FINANCE_TABLE_DETAIL_HINT}
          />
        </>
      )}

      <FinanceDetailModal
        open={Boolean(selectedRow)}
        onClose={() => setSelectedRow(null)}
        title="Detail Transaksi"
        subtitle={selectedRow?.id}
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
