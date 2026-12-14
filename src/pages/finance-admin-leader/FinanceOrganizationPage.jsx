import { useCallback, useState } from 'react';
import { useAuth } from '../../features/auth/useAuth';
import { useDebouncedValue } from '../../hooks/global/useDebouncedValue';
import {
  useFinanceAdminOnlyApi,
  useFinanceMutations,
  useFinanceOrganization,
} from '../../hooks/shared/finance/index';
import {
  FinanceConfirmModal,
  FinanceDetailModal,
  FinanceFilters,
  FinanceListSection,
  FinanceOrganizationCard,
  FinanceOrganizationSummaryCards,
  FinanceOrganizationTable,
  FinanceOrganizationTransactionFormModal,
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
import {
  IconAdd,
  IconCheckCircleFill,
  IconClose,
} from '../../utils/helpers/decorations';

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
  const [formState, setFormState] = useState(null);
  const [voidTarget, setVoidTarget] = useState(null);
  const [feedback, setFeedback] = useState(null);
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

  // WRITES GO THROUGH THE SHARED ACTION SET (MOCK-AWARE WHILE THE FLAG IS ON)
  const { actions } = useFinanceAdminOnlyApi();
  const {
    runMutation,
    isSubmitting,
    error: mutationError,
    fieldErrors,
    clearErrors,
  } = useFinanceMutations();

  const canManage = Boolean(
    capabilities?.canManageOrganizationFinance &&
    capabilities?.writeActionsEnabled,
  );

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

  const openCreate = useCallback(() => {
    clearErrors();
    setFeedback(null);
    setFormState({ mode: 'create', row: null });
  }, [clearErrors]);

  const openEdit = useCallback(
    (row) => {
      clearErrors();
      setFeedback(null);
      setFormState({ mode: 'edit', row });
    },
    [clearErrors],
  );

  const openVoid = useCallback(
    (row) => {
      clearErrors();
      setFeedback(null);
      setVoidTarget(row);
    },
    [clearErrors],
  );

  const closeForm = useCallback(() => {
    if (isSubmitting) return;

    setFormState(null);
    clearErrors();
  }, [clearErrors, isSubmitting]);

  const closeVoid = useCallback(() => {
    if (isSubmitting) return;

    setVoidTarget(null);
    clearErrors();
  }, [clearErrors, isSubmitting]);

  // SERVER VALUES ARE APPLIED THROUGH A REFETCH; NO BALANCE IS ADJUSTED HERE
  const handleMutationSuccess = useCallback(
    (_result, response) => {
      setFormState(null);
      setVoidTarget(null);
      setSelectedRow(null);
      setFeedback({
        tone: 'success',
        message:
          response?.message ??
          'Transaksi keuangan organisasi berhasil disimpan.',
      });
      refetch();
    },
    [refetch],
  );

  const handleFormSubmit = useCallback(
    (values) => {
      const isEdit = formState?.mode === 'edit';

      runMutation({
        action: isEdit
          ? 'update_organization_transaction'
          : 'record_organization_transaction',
        request: () =>
          isEdit
            ? actions.updateOrganizationTransaction({
                transactionId: formState.row.id,
                ...values,
              })
            : actions.recordOrganizationTransaction(values),
        onSuccess: handleMutationSuccess,
      });
    },
    [actions, formState, handleMutationSuccess, runMutation],
  );

  const handleVoidConfirm = useCallback(
    (note) => {
      if (!voidTarget) return;

      runMutation({
        action: 'void_organization_transaction',
        request: () =>
          actions.voidOrganizationTransaction({
            transactionId: voidTarget.id,
            note,
          }),
        onSuccess: handleMutationSuccess,
      });
    },
    [actions, handleMutationSuccess, runMutation, voidTarget],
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
        actions={
          canManage ? (
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-sea-green-700 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition-colors hover:bg-sea-green-800 focus:outline-none focus:ring-2 focus:ring-sea-green-300"
            >
              <IconAdd className="h-4 w-4" aria-hidden="true" />
              Catat Transaksi
            </button>
          ) : null
        }
      />

      <FinanceScopeBar capabilities={capabilities} scope={scope} />

      {feedback && (
        <div
          role="status"
          className="flex items-start justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800"
        >
          <span className="flex items-start gap-2">
            <IconCheckCircleFill
              className="mt-0.5 h-4 w-4 shrink-0"
              aria-hidden="true"
            />
            <span className="leading-relaxed">{feedback.message}</span>
          </span>

          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Tutup notifikasi"
            className="shrink-0 cursor-pointer rounded-full p-0.5 text-emerald-700 transition-colors hover:text-emerald-900 focus:outline-none focus:ring-2 focus:ring-emerald-300"
          >
            <IconClose className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      )}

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
                canManage={canManage}
                onEdit={openEdit}
                onVoid={openVoid}
                onRowClick={setSelectedRow}
              />
            )}
            renderCard={(row) => (
              <FinanceOrganizationCard
                row={row}
                canManage={canManage}
                onSelect={setSelectedRow}
                onEdit={openEdit}
                onVoid={openVoid}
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
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            {canManage && selectedRow?.status === 'cancelled' ? (
              <p className="text-[12px] leading-4 text-slate-400">
                Transaksi dibatalkan — tetap tersimpan di riwayat dan audit,
                tidak dapat diubah.
              </p>
            ) : (
              <span />
            )}

            <div className="flex flex-wrap items-center justify-end gap-2">
              {canManage && selectedRow?.status !== 'cancelled' && (
                <>
                  <button
                    type="button"
                    onClick={() => openEdit(selectedRow)}
                    className="cursor-pointer rounded-lg border border-sea-green-200 bg-sea-green-50 px-3 py-1.5 text-xs font-semibold text-sea-green-700 transition-colors hover:bg-sea-green-100 focus:outline-none focus:ring-2 focus:ring-sea-green-300"
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => openVoid(selectedRow)}
                    className="cursor-pointer rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-100 focus:outline-none focus:ring-2 focus:ring-rose-300"
                  >
                    Batalkan
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={() => setSelectedRow(null)}
                className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-300"
              >
                Tutup
              </button>
            </div>
          </div>
        }
      />

      {formState && (
        <FinanceOrganizationTransactionFormModal
          key={`${formState.mode}-${formState.row?.id ?? 'new'}`}
          open
          mode={formState.mode}
          row={formState.row}
          isLeader={isLeader}
          lockedZone={scope?.zone ?? FINANCE_ALL_VALUE}
          onClose={closeForm}
          onSubmit={handleFormSubmit}
          isSubmitting={isSubmitting}
          error={mutationError}
          fieldErrors={fieldErrors}
        />
      )}

      {voidTarget && (
        <FinanceConfirmModal
          open
          onClose={closeVoid}
          title="Batalkan Transaksi?"
          description={`Transaksi "${voidTarget.description || voidTarget.referenceNo || '-'}" tetap tersimpan di riwayat dan log audit sebagai dibatalkan (cancelled), tetapi dikeluarkan dari total pemasukan, pengeluaran, dan saldo. Tindakan ini tidak menghapus data.`}
          confirmLabel="Ya, Batalkan"
          pendingLabel="Membatalkan..."
          tone="danger"
          noteRequired
          noteLabel="Alasan Pembatalan (wajib)"
          onConfirm={handleVoidConfirm}
          isSubmitting={isSubmitting}
          error={mutationError}
          fieldErrors={fieldErrors}
        />
      )}
    </div>
  );
}
