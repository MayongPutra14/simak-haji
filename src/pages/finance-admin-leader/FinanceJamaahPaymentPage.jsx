import { useCallback, useState } from 'react';
import { useAuth } from '../../features/auth/useAuth';
import { useDebouncedValue } from '../../hooks/global/useDebouncedValue';
import {
  useFinanceAdminOnlyApi,
  useFinanceJamaahPaymentDetail,
  useFinanceJamaahPayments,
  useFinanceMutations,
} from '../../hooks/shared/finance/index';
import {
  FinanceConfirmModal,
  FinanceFilters,
  FinanceJamaahPaymentCard,
  FinanceJamaahPaymentCorrectModal,
  FinanceJamaahPaymentDetailModal,
  FinanceJamaahPaymentOverrideModal,
  FinanceJamaahPaymentRecordModal,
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
  formatSarIdrPair,
} from '../../utils/helpers/finance';
import {
  IconCheckCircleFill,
  IconClose,
} from '../../utils/helpers/decorations';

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
  const [actionState, setActionState] = useState(null);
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

  // WRITES GO THROUGH THE SHARED ACTION SET (MOCK-AWARE WHILE THE FLAG IS ON)
  const { actions } = useFinanceAdminOnlyApi();
  const {
    runMutation,
    isSubmitting,
    error: mutationError,
    fieldErrors,
    clearErrors,
  } = useFinanceMutations();

  const writeEnabled = Boolean(capabilities?.writeActionsEnabled);
  const canRecord = writeEnabled && Boolean(capabilities?.canRecordPayments);
  const canOverride =
    writeEnabled && Boolean(capabilities?.canOverrideObligationStatus);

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

  const openAction = useCallback(
    (nextAction) => {
      clearErrors();
      setFeedback(null);
      setActionState(nextAction);
    },
    [clearErrors],
  );

  const closeAction = useCallback(() => {
    if (isSubmitting) return;

    setActionState(null);
    clearErrors();
  }, [clearErrors, isSubmitting]);

  // SERVER VALUES ARE APPLIED THROUGH A REFETCH; NOTHING IS RECOMPUTED HERE
  const handleMutationSuccess = useCallback(
    (result, response) => {
      setActionState(null);

      const frozenFx = result?.transaction?.originalCurrency
        ? ` Kurs ${formatSarIdrPair(
            result.transaction.originalAmount,
            result.transaction.exchangeRate,
          )} (${result.transaction.exchangeRateDate ?? '-'}).`
        : '';

      setFeedback({
        tone: 'success',
        message: `${response?.message ?? 'Aksi pembayaran berhasil diproses.'}${frozenFx}`,
      });
      refetch();
      refetchDetail();
    },
    [refetch, refetchDetail],
  );

  const handleRecordSubmit = useCallback(
    (values) => {
      runMutation({
        action: 'record_jamaah_payment',
        request: () => actions.recordJamaahPayment(values),
        onSuccess: handleMutationSuccess,
      });
    },
    [actions, handleMutationSuccess, runMutation],
  );

  const handleCorrectSubmit = useCallback(
    (values) => {
      runMutation({
        action: 'update_jamaah_payment',
        request: () => actions.updateJamaahPayment(values),
        onSuccess: handleMutationSuccess,
      });
    },
    [actions, handleMutationSuccess, runMutation],
  );

  const handleOverrideSubmit = useCallback(
    (values) => {
      runMutation({
        action: 'override_obligation_status',
        request: () => actions.overrideObligationStatus(values),
        onSuccess: handleMutationSuccess,
      });
    },
    [actions, handleMutationSuccess, runMutation],
  );

  const handleVerifyConfirm = useCallback(
    (note) => {
      if (!actionState?.transaction) return;

      runMutation({
        action: 'verify_jamaah_payment',
        request: () =>
          actions.verifyJamaahPayment({
            transactionId: actionState.transaction.id,
            ...(note ? { note } : {}),
          }),
        onSuccess: handleMutationSuccess,
      });
    },
    [actionState, actions, handleMutationSuccess, runMutation],
  );

  const handleRejectConfirm = useCallback(
    (note) => {
      if (!actionState?.transaction) return;

      runMutation({
        action: 'reject_jamaah_payment',
        request: () =>
          actions.rejectJamaahPayment({
            transactionId: actionState.transaction.id,
            note,
          }),
        onSuccess: handleMutationSuccess,
      });
    },
    [actionState, actions, handleMutationSuccess, runMutation],
  );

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
                onManage={handleOpenDetail}
                canWrite={canRecord || canOverride}
                onRowClick={handleOpenDetail}
              />
            )}
            renderCard={(row) => (
              <FinanceJamaahPaymentCard
                row={row}
                onDetail={handleOpenDetail}
                onManage={handleOpenDetail}
                canWrite={canRecord || canOverride}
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
        capabilities={capabilities}
        onRecordPayment={(obligation) =>
          openAction({ type: 'record', obligation })
        }
        onCorrectPayment={(transaction) =>
          openAction({ type: 'correct', transaction })
        }
        onVerifyPayment={(transaction) =>
          openAction({ type: 'verify', transaction })
        }
        onRejectPayment={(transaction) =>
          openAction({ type: 'reject', transaction })
        }
        onOverrideStatus={(obligation) =>
          openAction({ type: 'override', obligation })
        }
      />

      {actionState?.type === 'record' && (
        <FinanceJamaahPaymentRecordModal
          key={`record-${actionState.obligation?.id}`}
          open
          jamaah={detail?.jamaah ?? selectedJamaah}
          obligation={actionState.obligation}
          onClose={closeAction}
          onSubmit={handleRecordSubmit}
          isSubmitting={isSubmitting}
          error={mutationError}
          fieldErrors={fieldErrors}
        />
      )}

      {actionState?.type === 'correct' && (
        <FinanceJamaahPaymentCorrectModal
          key={`correct-${actionState.transaction?.id}`}
          open
          transaction={actionState.transaction}
          onClose={closeAction}
          onSubmit={handleCorrectSubmit}
          isSubmitting={isSubmitting}
          error={mutationError}
          fieldErrors={fieldErrors}
        />
      )}

      {actionState?.type === 'override' && (
        <FinanceJamaahPaymentOverrideModal
          key={`override-${actionState.obligation?.id}`}
          open
          obligation={actionState.obligation}
          onClose={closeAction}
          onSubmit={handleOverrideSubmit}
          isSubmitting={isSubmitting}
          error={mutationError}
          fieldErrors={fieldErrors}
        />
      )}

      {actionState?.type === 'verify' && (
        <FinanceConfirmModal
          open
          onClose={closeAction}
          title="Verifikasi Pembayaran?"
          description="Verifikasi membuat nominal pembayaran dihitung ke kewajiban jamaah. Sebelum diverifikasi, transaksi berstatus menunggu dan belum mengurangi sisa."
          confirmLabel="Ya, Verifikasi"
          pendingLabel="Memverifikasi..."
          tone="primary"
          noteRequired={false}
          onConfirm={handleVerifyConfirm}
          isSubmitting={isSubmitting}
          error={mutationError}
          fieldErrors={fieldErrors}
        />
      )}

      {actionState?.type === 'reject' && (
        <FinanceConfirmModal
          open
          onClose={closeAction}
          title="Tolak Pembayaran?"
          description="Transaksi tetap tampil di riwayat sebagai dibatalkan dan tidak pernah dihitung ke kewajiban. Tuliskan alasan penolakan."
          confirmLabel="Ya, Tolak"
          pendingLabel="Menolak..."
          tone="danger"
          noteRequired
          noteLabel="Alasan Penolakan (wajib)"
          onConfirm={handleRejectConfirm}
          isSubmitting={isSubmitting}
          error={mutationError}
          fieldErrors={fieldErrors}
        />
      )}
    </div>
  );
}
