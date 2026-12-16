import { useCallback, useMemo, useState } from 'react';
import { useDebouncedValue } from '../../hooks/global/useDebouncedValue';
import { useSearchPage } from '../../hooks/global/useSearchPage';
import { useFinanceAuditLogs } from '../../hooks/shared/finance/index';
import {
  FinanceAuditDiffModal,
  FinanceAuditLogCard,
  FinanceAuditLogTable,
  FinanceAuditSummaryCards,
  FinanceFilters,
  FinanceListSection,
  FinancePageHeader,
  FinanceScopeBar,
} from '../../components/shared/finance/index';
import {
  FinanceErrorState,
  FinanceLoadingState,
} from '../../components/user/finance/FinanceState';
import {
  FINANCE_ADMIN_ONLY_AUDIT_PER_PAGE,
  FINANCE_ALL_VALUE,
  FINANCE_AUDIT_ACTION_TYPE_OPTIONS,
  FINANCE_AUDIT_ENTITY_TYPE_OPTIONS,
  FINANCE_AUDIT_GLOBAL_ZONE,
  FINANCE_AUDIT_ZONE_OPTIONS,
  FINANCE_DEFAULT_AUDIT_FILTERS,
  FINANCE_TABLE_DETAIL_HINT,
} from '../../utils/helpers/constant';
import {
  clampPage,
  getFinanceAuditActionMeta,
  getFinanceAuditEntityMeta,
  isFinanceDateRangeValid,
} from '../../utils/helpers/finance';

const SEARCH_DEBOUNCE_MS = 300;

// ADMIN RECEIVES `global` + A–F; A LEADER RECEIVES ONLY THE SESSION ZONE
const buildZoneOptions = (zones) => {
  if (!Array.isArray(zones) || zones.length === 0) {
    return FINANCE_AUDIT_ZONE_OPTIONS;
  }

  return [
    { value: FINANCE_ALL_VALUE, label: 'Semua Zona' },
    ...zones.map((zone) => {
      const value = String(zone);
      const normalized = value.toLowerCase();

      return normalized === FINANCE_AUDIT_GLOBAL_ZONE
        ? { value: normalized, label: 'Global' }
        : { value, label: `Zona ${value}` };
    }),
  ];
};

const buildEntityOptions = (entityTypes) => {
  if (!Array.isArray(entityTypes) || entityTypes.length === 0) {
    return FINANCE_AUDIT_ENTITY_TYPE_OPTIONS;
  }

  return [
    { value: FINANCE_ALL_VALUE, label: 'Semua Entitas' },
    ...entityTypes.map((value) => ({
      value,
      label: getFinanceAuditEntityMeta(value).label,
    })),
  ];
};

const buildActionOptions = (actionTypes) => {
  if (!Array.isArray(actionTypes) || actionTypes.length === 0) {
    return FINANCE_AUDIT_ACTION_TYPE_OPTIONS;
  }

  return [
    { value: FINANCE_ALL_VALUE, label: 'Semua Aksi' },
    ...actionTypes.map((value) => ({
      value,
      label: getFinanceAuditActionMeta(value).label,
    })),
  ];
};

/**
 * SHARED PAGE — LOG AUDIT KEUANGAN (PRD §7.9, FR-57…FR-62)
 *
 * One implementation mounted by both `/admin/finance/audit-log` and
 * `/leader/finance/audit-log`. Visibility is driven by the response, never the
 * URL: an Admin sees all zones plus Global rows and may filter by zone, while a
 * Leader receives only the session zone (rendered as a locked chip) and never
 * sends `zone` in the request — the hook omits it. Pagination is fixed at 10
 * rows per page with no selector. Rows are append-only server state: they are
 * rendered in the server order and never re-sorted, mutated, or cached across a
 * role change. A row opens the read-only before/after diff modal.
 */
export default function FinanceAuditLogPage() {
  const [page, setPage] = useSearchPage('page');
  const [filters, setFilters] = useState({ ...FINANCE_DEFAULT_AUDIT_FILTERS });
  const [detailRow, setDetailRow] = useState(null);

  const debouncedSearch = useDebouncedValue(filters.search, SEARCH_DEBOUNCE_MS);

  // AN EMPTY QUERY APPLIES INSTANTLY, SO "ATUR ULANG" FIRES A SINGLE REQUEST
  const appliedSearch = filters.search.trim() ? debouncedSearch.trim() : '';

  // AN INVALID RANGE NEVER LEAVES THE PAGE
  const isDateRangeValid = isFinanceDateRangeValid(
    filters.startDate,
    filters.endDate,
  );
  const appliedStartDate = isDateRangeValid
    ? filters.startDate
    : FINANCE_ALL_VALUE;
  const appliedEndDate = isDateRangeValid ? filters.endDate : FINANCE_ALL_VALUE;

  const { data, isLoading, isBusy, error, refetch } = useFinanceAuditLogs({
    search: appliedSearch,
    zone: filters.zone,
    entityType: filters.entityType,
    actionType: filters.actionType,
    startDate: appliedStartDate,
    endDate: appliedEndDate,
    page,
    perPage: FINANCE_ADMIN_ONLY_AUDIT_PER_PAGE,
  });

  const { items, summary, filterOptions, capabilities, scope, pagination } =
    data;

  // LEADER ZONE IS SERVER-SCOPED: LOCK THE CHIP AND HIDE THE SELECT
  const isZoneLocked = Boolean(scope?.zoneLocked);
  const lockedZone =
    scope?.zone && scope.zone !== FINANCE_ALL_VALUE
      ? scope.zone
      : (filterOptions?.zones?.[0] ?? '');

  const zoneOptions = useMemo(
    () => buildZoneOptions(filterOptions?.zones),
    [filterOptions],
  );

  const entityOptions = useMemo(
    () => buildEntityOptions(filterOptions?.entityTypes),
    [filterOptions],
  );

  const actionOptions = useMemo(
    () => buildActionOptions(filterOptions?.actionTypes),
    [filterOptions],
  );

  const handleFilterChange = useCallback(
    (field, value) => {
      setFilters((previous) => ({ ...previous, [field]: value, page: 1 }));
      setPage(1);
    },
    [setPage],
  );

  const handleResetFilters = useCallback(() => {
    setFilters({ ...FINANCE_DEFAULT_AUDIT_FILTERS });
    setPage(1);
  }, [setPage]);

  // PAGE CHANGES ARE CLAMPED TO THE AVAILABLE RANGE BEFORE THEY REACH THE HOOK
  const handlePageChange = useCallback(
    (nextPage) => {
      setPage(clampPage(nextPage, pagination?.totalPages));
    },
    [pagination?.totalPages, setPage],
  );

  const isFilterActive =
    Boolean(filters.search.trim()) ||
    (!isZoneLocked && filters.zone !== FINANCE_ALL_VALUE) ||
    filters.entityType !== FINANCE_ALL_VALUE ||
    filters.actionType !== FINANCE_ALL_VALUE ||
    filters.startDate !== FINANCE_ALL_VALUE ||
    filters.endDate !== FINANCE_ALL_VALUE;

  // THE LOCKED CHIP SHOWS THE SERVER ZONE AND IGNORES THE LOCAL FILTER VALUE
  const filterValues = isZoneLocked
    ? { ...filters, zone: lockedZone }
    : filters;

  return (
    <div className="my-4 mx-auto flex w-[95%] flex-col rounded-xl border border-slate-200 bg-white p-4 shadow-md md:w-[98%]">
      <FinancePageHeader
        title="Log Audit Keuangan"
        subtitle="Telusuri riwayat perubahan data keuangan beserta pelaku dan waktunya."
      />

      <FinanceScopeBar
        capabilities={capabilities}
        scope={scope}
        hint="Log audit bersifat arsip. Tidak ada perubahan data dari halaman ini."
      />

      {/* FIRST LOAD SHOWS THE PAGE SKELETON, NEVER EMPTY COUNTS */}
      {error ? (
        <FinanceErrorState message={error} onRetry={refetch} />
      ) : isLoading ? (
        <FinanceLoadingState cardCount={4} rows={5} />
      ) : (
        <>
          <FinanceAuditSummaryCards summary={summary} />

          <FinanceFilters
            fields={[
              'search',
              'zone',
              'entityType',
              'actionType',
              'startDate',
              'endDate',
            ]}
            values={filterValues}
            options={{
              zone: zoneOptions,
              entityType: entityOptions,
              actionType: actionOptions,
            }}
            lockedFields={isZoneLocked ? ['zone'] : []}
            onChange={handleFilterChange}
            onReset={handleResetFilters}
            isFilterActive={isFilterActive}
            searchPlaceholder="Cari nama pengguna, nomor referensi, atau entitas..."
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

          <FinanceListSection
            items={items}
            rowKey="id"
            renderTable={(rows) => (
              <FinanceAuditLogTable
                items={rows}
                pagination={pagination}
                onDetail={setDetailRow}
              />
            )}
            renderCard={(row) => (
              <FinanceAuditLogCard row={row} onDetail={setDetailRow} />
            )}
            pagination={pagination}
            onPageChange={handlePageChange}
            isLoading={false}
            isBusy={isBusy}
            error={null}
            onRetry={refetch}
            onReset={handleResetFilters}
            isFilterActive={isFilterActive}
            itemLabel="aktivitas"
            hint={FINANCE_TABLE_DETAIL_HINT}
            emptyTitle={
              isFilterActive
                ? 'Aktivitas Audit Tidak Ditemukan'
                : 'Belum Ada Aktivitas Audit'
            }
            emptyDescription={
              isFilterActive
                ? 'Tidak ada aktivitas yang sesuai dengan filter. Coba ubah atau atur ulang filter.'
                : 'Aktivitas keuangan akan muncul di sini setelah ada pembuatan atau perubahan data.'
            }
          />
        </>
      )}

      {detailRow && (
        <FinanceAuditDiffModal
          open
          row={detailRow}
          onClose={() => setDetailRow(null)}
        />
      )}
    </div>
  );
}
