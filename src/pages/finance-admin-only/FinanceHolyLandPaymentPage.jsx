import { useCallback, useState } from 'react';
import { useDebouncedValue } from '../../hooks/global/useDebouncedValue';
import { useFinanceHolyLandReport } from '../../hooks/shared/finance/index';
import {
  FinanceDetailModal,
  FinanceFilters,
  FinancePageHeader,
  FinanceScopeBar,
} from '../../components/shared/finance/index';
import {
  FinanceHolyLandObligationsSection,
  FinanceHolyLandStatusBreakdown,
  FinanceHolyLandSummaryCards,
  FinanceHolyLandTransactionsSection,
} from '../../components/admin/finance/index';
import {
  FinanceErrorState,
  FinanceLoadingState,
} from '../../components/user/finance/FinanceState';
import {
  FINANCE_ALL_VALUE,
  FINANCE_DEFAULT_HOLY_LAND_FILTERS,
  FINANCE_JAMAAH_STATUS_OPTIONS,
  FINANCE_ZONE_OPTIONS,
} from '../../utils/helpers/constant';
import {
  clampPage,
  getHolyLandObligationDetailRows,
  getHolyLandObligationOverrideMeta,
  getHolyLandTransactionDetailRows,
  isFinanceDateRangeValid,
} from '../../utils/helpers/finance';

const SEARCH_DEBOUNCE_MS = 300;

// DATE EDITS DO NOT RESET THE OBLIGATION PAGE — DATES DO NOT APPLY TO OBLIGATIONS
const DATE_FILTER_KEYS = ['startDate', 'endDate'];

// OBLIGATION DETAIL — THE OVERRIDE NOTE JOINS THE SHARED READ-ONLY ROWS
const buildObligationDetailSections = (row) => {
  const rows = getHolyLandObligationDetailRows(row);
  const override = getHolyLandObligationOverrideMeta(row);

  if (override.isManualOverride) {
    rows.push({
      label: 'Status Override Manual',
      value: override.statusNote ?? 'Tanpa catatan',
      badge: null,
    });
  }

  return [{ label: 'Informasi Kewajiban', rows }];
};

/**
 * ADMIN-ONLY PAGE — LAPORAN HOLY LAND PAYMENT (PRD §7.7, FR-44…FR-48)
 *
 * A read-only report over the same `payment_transactions` and
 * `user_payment_obligations` rows as Jamaah history: one action returns the
 * unfiltered summary, the obligation status breakdown, one transaction list,
 * and one obligation list. The summary cards and the breakdown always render
 * the server values — they are never recomputed from the visible rows and never
 * narrowed by the filters. Transaction and obligation pagination are separate
 * (`txPage` / `obligationPage`), so moving one page leaves the other list on its
 * page. An invalid date range is replaced with `all` before the request and
 * explained inline. No write affordance exists on this page.
 */
export default function FinanceHolyLandPaymentPage() {
  const [filters, setFilters] = useState({
    ...FINANCE_DEFAULT_HOLY_LAND_FILTERS,
  });
  const [detailTarget, setDetailTarget] = useState(null);

  const debouncedSearchJamaah = useDebouncedValue(
    filters.searchJamaah,
    SEARCH_DEBOUNCE_MS,
  );
  const debouncedSearchItem = useDebouncedValue(
    filters.searchItem,
    SEARCH_DEBOUNCE_MS,
  );

  // AN EMPTY QUERY APPLIES INSTANTLY, SO "ATUR ULANG" FIRES A SINGLE REQUEST
  const appliedSearchJamaah = filters.searchJamaah.trim()
    ? debouncedSearchJamaah.trim()
    : '';
  const appliedSearchItem = filters.searchItem.trim()
    ? debouncedSearchItem.trim()
    : '';

  // THE HOOK SENDS BOTH PAGES TOGETHER; AN INVALID RANGE NEVER LEAVES THE PAGE
  const isDateRangeValid = isFinanceDateRangeValid(
    filters.startDate,
    filters.endDate,
  );
  const appliedStartDate = isDateRangeValid
    ? filters.startDate
    : FINANCE_ALL_VALUE;
  const appliedEndDate = isDateRangeValid ? filters.endDate : FINANCE_ALL_VALUE;

  const { data, isLoading, isBusy, error, refetch } = useFinanceHolyLandReport({
    searchJamaah: appliedSearchJamaah,
    searchItem: appliedSearchItem,
    zone: filters.zone,
    status: filters.status,
    startDate: appliedStartDate,
    endDate: appliedEndDate,
    txPage: filters.page,
    perPage: filters.perPage,
    obligationPage: filters.obligationPage,
    obligationPerPage: filters.obligationPerPage,
  });

  const {
    summary,
    statusBreakdown,
    transactions,
    obligations,
    pagination,
    obligationPagination,
    capabilities,
    scope,
  } = data;

  const handleFilterChange = useCallback((field, value) => {
    setFilters((previous) => ({
      ...previous,
      [field]: value,
      page: 1,
      ...(DATE_FILTER_KEYS.includes(field) ? {} : { obligationPage: 1 }),
    }));
  }, []);

  const handleResetFilters = useCallback(() => {
    setFilters({ ...FINANCE_DEFAULT_HOLY_LAND_FILTERS });
  }, []);

  // EACH SECTION CLAMPS AGAINST ITS OWN PAGINATION META
  const handleTransactionPageChange = useCallback(
    (page) => {
      setFilters((previous) => ({
        ...previous,
        page: clampPage(page, pagination?.totalPages),
      }));
    },
    [pagination?.totalPages],
  );

  const handleObligationPageChange = useCallback(
    (page) => {
      setFilters((previous) => ({
        ...previous,
        obligationPage: clampPage(page, obligationPagination?.totalPages),
      }));
    },
    [obligationPagination?.totalPages],
  );

  const handleTransactionPerPageChange = useCallback((perPage) => {
    setFilters((previous) => ({ ...previous, perPage, page: 1 }));
  }, []);

  const handleObligationPerPageChange = useCallback((perPage) => {
    setFilters((previous) => ({
      ...previous,
      obligationPerPage: perPage,
      obligationPage: 1,
    }));
  }, []);

  const openTransactionDetail = useCallback((row) => {
    setDetailTarget({ type: 'transaction', row });
  }, []);

  const openObligationDetail = useCallback((row) => {
    setDetailTarget({ type: 'obligation', row });
  }, []);

  const isFilterActive =
    Boolean(filters.searchJamaah.trim()) ||
    Boolean(filters.searchItem.trim()) ||
    filters.zone !== FINANCE_ALL_VALUE ||
    filters.status !== FINANCE_ALL_VALUE ||
    filters.startDate !== FINANCE_ALL_VALUE ||
    filters.endDate !== FINANCE_ALL_VALUE;

  // DATES NARROW TRANSACTIONS ONLY, SO THE OBLIGATION EMPTY STATE IGNORES THEM
  const isObligationFilterActive =
    Boolean(filters.searchJamaah.trim()) ||
    Boolean(filters.searchItem.trim()) ||
    filters.zone !== FINANCE_ALL_VALUE ||
    filters.status !== FINANCE_ALL_VALUE;

  const detailSections =
    detailTarget?.type === 'transaction'
      ? [
          {
            label: 'Informasi Transaksi',
            rows: getHolyLandTransactionDetailRows(detailTarget.row),
          },
        ]
      : detailTarget?.type === 'obligation'
        ? buildObligationDetailSections(detailTarget.row)
        : [];

  return (
    <div className="my-4 mx-auto flex w-[95%] flex-col rounded-xl border border-slate-200 bg-white p-4 shadow-md md:w-[98%]">
      <FinancePageHeader
        title="Laporan Holy Land Payment"
        subtitle="Pantau kewajiban dan pembayaran jamaah untuk pos Holy Land Payment."
      />

      <FinanceScopeBar
        capabilities={capabilities}
        scope={scope}
        hint="Laporan ini hanya untuk dibaca. Pencatatan pembayaran dilakukan pada menu Pembayaran Jamaah."
      />

      {/* FIRST LOAD SHOWS THE PAGE SKELETON, NEVER Rp 0 CARDS */}
      {error ? (
        <FinanceErrorState message={error} onRetry={refetch} />
      ) : isLoading ? (
        <FinanceLoadingState cardCount={4} rows={6} />
      ) : (
        <>
          <FinanceHolyLandSummaryCards summary={summary} />

          <FinanceHolyLandStatusBreakdown statusBreakdown={statusBreakdown} />

          <FinanceFilters
            fields={[
              'searchJamaah',
              'searchItem',
              'zone',
              'status',
              'startDate',
              'endDate',
            ]}
            values={filters}
            options={{
              zone: FINANCE_ZONE_OPTIONS,
              status: FINANCE_JAMAAH_STATUS_OPTIONS,
            }}
            onChange={handleFilterChange}
            onReset={handleResetFilters}
            isFilterActive={isFilterActive}
            searchPlaceholders={{
              searchJamaah: 'Cari nama jamaah Holy Land...',
              searchItem: 'Cari nama item pembayaran...',
            }}
          />

          {!isDateRangeValid && (
            <p
              role="alert"
              className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-medium leading-relaxed text-amber-800"
            >
              Rentang tanggal tidak valid: tanggal awal tidak boleh melebihi
              tanggal akhir. Filter tanggal diabaikan sampai rentang diperbaiki.
            </p>
          )}

          <FinanceHolyLandTransactionsSection
            transactions={transactions}
            pagination={pagination}
            perPage={filters.perPage}
            onPerPageChange={handleTransactionPerPageChange}
            onPageChange={handleTransactionPageChange}
            onDetail={openTransactionDetail}
            isFilterActive={isFilterActive}
            onReset={handleResetFilters}
            isBusy={isBusy}
          />

          <FinanceHolyLandObligationsSection
            obligations={obligations}
            pagination={obligationPagination}
            perPage={filters.obligationPerPage}
            onPerPageChange={handleObligationPerPageChange}
            onPageChange={handleObligationPageChange}
            onDetail={openObligationDetail}
            isFilterActive={isObligationFilterActive}
            onReset={handleResetFilters}
            isBusy={isBusy}
          />
        </>
      )}

      {detailTarget && (
        <FinanceDetailModal
          open
          onClose={() => setDetailTarget(null)}
          title={
            detailTarget.type === 'transaction'
              ? 'Detail Transaksi Holy Land'
              : 'Detail Kewajiban Holy Land'
          }
          subtitle={
            detailTarget.type === 'transaction'
              ? detailTarget.row.referenceNo
              : detailTarget.row.jamaah?.fullName
          }
          sections={detailSections}
        />
      )}
    </div>
  );
}
