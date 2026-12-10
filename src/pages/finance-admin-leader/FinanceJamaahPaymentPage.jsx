import { useCallback, useState } from 'react';
import { useAuth } from '../../features/auth/useAuth';
import { useDebouncedValue } from '../../hooks/global/useDebouncedValue';
import {
  useFinanceJamaahPaymentDetail,
  useFinanceJamaahPayments,
} from '../../hooks/shared/finance/index';
import {
  FinanceFilters,
  FinanceJamaahPaymentCard,
  FinanceJamaahPaymentDetailModal,
  FinanceJamaahPaymentTable,
  FinanceListSection,
  FinancePageHeader,
  FinancePilgrimSummaryCards,
  FinanceScopeBar,
} from '../../components/shared/finance/index';
import {
  FinanceErrorState,
  FinanceLoadingState,
} from '../../components/user/finance/FinanceState';
import {
  FINANCE_ALL_VALUE,
  FINANCE_DEFAULT_JAMAAH_FILTERS,
  FINANCE_JAMAAH_STATUS_OPTIONS,
} from '../../utils/helpers/constant';
import {
  clampPage,
  formatIDR,
  formatNumberID,
} from '../../utils/helpers/finance';

const LEADER_LOCKED_FIELDS = ['zone', 'batch'];
const SEARCH_DEBOUNCE_MS = 300;
const DETAIL_TRANSACTION_LIMIT = 20;

/**
 * View 03 — Pembayaran Jamaah.
 *
 * Shared by Admin and Leader. `summary` is the unfiltered role-scope summary and
 * stays constant while `filteredSummary` follows search/zone/batch/status. The
 * Leader sees the session zone and kloter as locked chips and never sends them,
 * because the server resolves the scope. Filters are server-side, so every edit
 * resets `page` to 1 and the search is debounced before it reaches the hook.
 *
 * Ordering (`unpaid` → `partial` → `paid`, then name, then userId) is produced
 * by the action, never re-sorted here.
 */
export default function FinanceJamaahPaymentPage() {
  const { user } = useAuth();
  const role = String(user?.role ?? '').toLowerCase();
  const isLeader = role === 'leader';

  const [filters, setFilters] = useState(FINANCE_DEFAULT_JAMAAH_FILTERS);
  const [selectedJamaah, setSelectedJamaah] = useState(null);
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
  } = useFinanceJamaahPayments({
    search: appliedSearch,
    zone: isLeader ? FINANCE_ALL_VALUE : filters.zone,
    batch: isLeader ? FINANCE_ALL_VALUE : filters.batch,
    status: filters.status,
    page: filters.page,
    perPage: filters.perPage,
  });

  // LAZY DRILL-DOWN — THE REQUEST FIRES ONLY WHILE A JAMAHA IS OPENED
  const {
    detail,
    isLoading: isDetailLoading,
    error: detailError,
    refetch: refetchDetail,
  } = useFinanceJamaahPaymentDetail({
    userId: selectedJamaah?.userId,
    transactionLimit: DETAIL_TRANSACTION_LIMIT,
    enabled: Boolean(selectedJamaah),
  });

  const handleFilterChange = useCallback(
    (field, value) => {
      // THE LOCKED LEADER SCOPE IS NEVER WRITTEN OR SENT
      if (isLeader && LEADER_LOCKED_FIELDS.includes(field)) return;

      setFilters((previous) => ({ ...previous, [field]: value, page: 1 }));
    },
    [isLeader],
  );

  const handleResetFilters = useCallback(() => {
    setFilters(FINANCE_DEFAULT_JAMAAH_FILTERS);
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

  const handleOpenDetail = useCallback((row) => {
    setSelectedJamaah(row);
  }, []);

  const handleCloseDetail = useCallback(() => {
    setSelectedJamaah(null);
  }, []);

  const isFilterActive =
    Boolean(filters.search.trim()) ||
    filters.status !== FINANCE_ALL_VALUE ||
    (!isLeader &&
      (filters.zone !== FINANCE_ALL_VALUE ||
        filters.batch !== FINANCE_ALL_VALUE));

  // KLOTER OPTIONS COME FROM THE RESPONSE, NEVER HARDCODED
  const batchOptions = [
    { value: FINANCE_ALL_VALUE, label: 'Semua Kloter' },
    ...(Array.isArray(filterOptions?.batches) ? filterOptions.batches : []).map(
      (batch) => ({
        value: String(batch),
        label: `Kloter ${batch}`,
      }),
    ),
  ];

  // LEADER CHIPS MIRROR THE SERVER SCOPE, NOT THE LOCAL FILTER STATE
  let filterValues = filters;

  if (isLeader) {
    filterValues = {
      ...filters,
      zone: scope?.zone ?? FINANCE_ALL_VALUE,
      batch: scope?.batch ?? FINANCE_ALL_VALUE,
    };
  }

  return (
    <div className="w-[95%] md:w-[98%] mx-auto p-4 my-4 space-y-6 bg-white rounded-xl shadow-md border border-slate-200">
      <FinancePageHeader
        title="Pembayaran Jamaah"
        subtitle="Pantau kewajiban, pembayaran, dan sisa tagihan setiap jamaah."
      />

      <FinanceScopeBar capabilities={capabilities} scope={scope} />

      {/* FIRST LOAD SHOWS THE PAGE SKELETON, NEVER Rp 0 CARDS */}
      {error ? (
        <FinanceErrorState message={error} onRetry={refetch} />
      ) : isLoading ? (
        <FinanceLoadingState cardCount={4} rows={5} />
      ) : (
        <>
          <div className="space-y-2">
            {/* `summary` IGNORES FILTERS; ONLY `filteredSummary` MOVES */}
            <FinancePilgrimSummaryCards summary={summary} />

            {isFilterActive && (
              <p className="text-[12px] leading-4 text-slate-500">
                Sesuai filter:{' '}
                <strong className="font-semibold text-slate-700">
                  {formatNumberID(filteredSummary?.totalJamaah)}
                </strong>{' '}
                jamaah · Kewajiban{' '}
                <strong className="font-semibold text-slate-700">
                  {formatIDR(filteredSummary?.totalObligation)}
                </strong>{' '}
                · Dibayar{' '}
                <strong className="font-semibold text-slate-700">
                  {formatIDR(filteredSummary?.totalPaid)}
                </strong>
              </p>
            )}
          </div>

          <FinanceFilters
            fields={['search', 'zone', 'batch', 'status']}
            values={filterValues}
            options={{
              batch: batchOptions,
              status: FINANCE_JAMAAH_STATUS_OPTIONS,
            }}
            lockedFields={isLeader ? LEADER_LOCKED_FIELDS : []}
            onChange={handleFilterChange}
            onReset={handleResetFilters}
            isFilterActive={isFilterActive}
            searchPlaceholder="Cari nama atau nomor porsi jamaah..."
          />

          <FinanceListSection
            items={items}
            rowKey="userId"
            renderTable={(rows) => (
              <FinanceJamaahPaymentTable
                items={rows}
                pagination={pagination}
                onDetail={handleOpenDetail}
                onRowClick={handleOpenDetail}
              />
            )}
            renderCard={(row) => (
              <FinanceJamaahPaymentCard row={row} onDetail={handleOpenDetail} />
            )}
            pagination={pagination}
            onPageChange={handlePageChange}
            isLoading={false}
            isBusy={isBusy}
            error={null}
            onRetry={refetch}
            onReset={handleResetFilters}
            isFilterActive={isFilterActive}
            itemLabel="jamaah"
          />
        </>
      )}

      <FinanceJamaahPaymentDetailModal
        open={Boolean(selectedJamaah)}
        onClose={handleCloseDetail}
        jamaah={selectedJamaah}
        detail={detail}
        isLoading={isDetailLoading}
        error={detailError}
        onRetry={refetchDetail}
      />
    </div>
  );
}
