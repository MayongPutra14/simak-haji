import { useCallback, useMemo, useState } from 'react';
import { useDebouncedValue } from '../../hooks/global/useDebouncedValue';
import {
  useFinanceAdminOnlyApi,
  useFinanceMutations,
  useFinancePaymentItems,
} from '../../hooks/shared/finance/index';
import {
  FinanceConfirmModal,
  FinanceDetailModal,
  FinanceFilters,
  FinanceListSection,
  FinancePageHeader,
  FinanceScopeBar,
} from '../../components/shared/finance/index';
import {
  FinancePaymentItemCard,
  FinancePaymentItemFormModal,
  FinancePaymentItemSummaryCards,
  FinancePaymentItemTable,
} from '../../components/admin/finance/index';
import {
  FinanceErrorState,
  FinanceLoadingState,
} from '../../components/user/finance/FinanceState';
import {
  FINANCE_ALL_VALUE,
  FINANCE_CATEGORY_OPTIONS,
  FINANCE_DEFAULT_PAYMENT_ITEM_FILTERS,
  FINANCE_PAYMENT_ITEM_STATUS_OPTIONS,
} from '../../utils/helpers/constant';
import {
  clampPage,
  formatNumberID,
  getCategoryMeta,
  getFinancePaymentItemStatusMeta,
  getPaymentItemDetailRows,
} from '../../utils/helpers/finance';
import {
  IconAdd,
  IconCheckCircleFill,
  IconClose,
} from '../../utils/helpers/decorations';

const SEARCH_DEBOUNCE_MS = 300;

/**
 * ADMIN-ONLY PAGE — MANAJEMEN ITEM PEMBAYARAN (PRD §7.1, FR-01…FR-09)
 *
 * Server-side list: search, category, status, page, and per-page are sent as-is
 * and the previous rows stay visible during a refetch. Summary counters always
 * come from the response and are never recomputed here. Every write affordance
 * is gated on `capabilities` and goes through `useFinanceMutations`, which maps
 * `400` field errors and keeps `401` / `500` messages verbatim. IDR amounts stay
 * raw integers in payloads and are formatted only at render time.
 */
export default function FinancePaymentItemPage() {
  const { actions } = useFinanceAdminOnlyApi();
  const [filters, setFilters] = useState({
    ...FINANCE_DEFAULT_PAYMENT_ITEM_FILTERS,
  });
  const [formState, setFormState] = useState(null);
  const [detailItem, setDetailItem] = useState(null);
  const [toggleTarget, setToggleTarget] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const debouncedSearch = useDebouncedValue(filters.search, SEARCH_DEBOUNCE_MS);

  // AN EMPTY QUERY APPLIES INSTANTLY, SO "ATUR ULANG" FIRES A SINGLE REQUEST
  const appliedSearch = filters.search.trim() ? debouncedSearch.trim() : '';

  const { data, isLoading, isBusy, error, refetch } = useFinancePaymentItems({
    search: appliedSearch,
    category: filters.category,
    status: filters.status,
    page: filters.page,
    perPage: filters.perPage,
  });

  const { items, summary, filterOptions, capabilities, scope, pagination } =
    data;

  const {
    runMutation,
    isSubmitting,
    error: mutationError,
    fieldErrors,
    clearErrors,
  } = useFinanceMutations();

  const canManage = Boolean(
    capabilities?.canManagePaymentItems && capabilities?.writeActionsEnabled,
  );

  const handleFilterChange = useCallback((field, value) => {
    setFilters((previous) => ({ ...previous, [field]: value, page: 1 }));
  }, []);

  const handleResetFilters = useCallback(() => {
    setFilters({ ...FINANCE_DEFAULT_PAYMENT_ITEM_FILTERS });
  }, []);

  // PAGE CHANGES ARE CLAMPED TO THE AVAILABLE RANGE BEFORE THEY REACH THE HOOK
  const handlePageChange = useCallback(
    (page) => {
      setFilters((previous) => ({
        ...previous,
        page: clampPage(page, pagination?.totalPages),
      }));
    },
    [pagination?.totalPages],
  );

  const openCreate = useCallback(() => {
    clearErrors();
    setFeedback(null);
    setFormState({ mode: 'create', item: null });
  }, [clearErrors]);

  const openEdit = useCallback(
    (item) => {
      clearErrors();
      setFeedback(null);
      setFormState({ mode: 'edit', item });
    },
    [clearErrors],
  );

  const openToggle = useCallback(
    (item) => {
      clearErrors();
      setFeedback(null);
      setToggleTarget(item);
    },
    [clearErrors],
  );

  const closeForm = useCallback(() => {
    if (isSubmitting) return;

    setFormState(null);
    clearErrors();
  }, [clearErrors, isSubmitting]);

  const closeToggle = useCallback(() => {
    if (isSubmitting) return;

    setToggleTarget(null);
    clearErrors();
  }, [clearErrors, isSubmitting]);

  const handleFormSubmit = useCallback(
    (values) => {
      const isEdit = formState?.mode === 'edit';

      runMutation({
        action: isEdit ? 'update_payment_item' : 'create_payment_item',
        request: () =>
          isEdit
            ? actions.updatePaymentItem({
                itemId: formState.item.id,
                ...values,
              })
            : actions.createPaymentItem(values),
        onSuccess: (result, response) => {
          setFormState(null);

          // THE SERVER REPORTS HOW MANY OBLIGATIONS THE CREATE ASSIGNED
          const assignment = result?.assignment;
          const assignmentNote =
            !isEdit &&
            assignment &&
            (assignment.assignedCount > 0 || assignment.skippedCount > 0)
              ? ` ${formatNumberID(assignment.assignedCount)} kewajiban dibuat, ${formatNumberID(assignment.skippedCount)} dilewati.`
              : '';

          setFeedback({
            tone: 'success',
            message: `${response?.message ?? 'Item pembayaran berhasil disimpan.'}${assignmentNote}`,
          });
          refetch();
        },
      });
    },
    [actions, formState, refetch, runMutation],
  );

  const handleToggleConfirm = useCallback(
    (note) => {
      if (!toggleTarget) return;

      runMutation({
        action: 'set_payment_item_active',
        request: () =>
          actions.setPaymentItemActive({
            itemId: toggleTarget.id,
            isActive: !toggleTarget.isActive,
            ...(note ? { note } : {}),
          }),
        onSuccess: (_result, response) => {
          setToggleTarget(null);
          setFeedback({
            tone: 'success',
            message:
              response?.message ??
              'Status item pembayaran berhasil diperbarui.',
          });
          refetch();
        },
      });
    },
    [actions, refetch, runMutation, toggleTarget],
  );

  // SERVER OPTIONS DRIVE THE SELECTS; THE CONSTANTS ARE ONLY A LOADING FALLBACK
  const categoryOptions = useMemo(() => {
    const serverCategories =
      Array.isArray(filterOptions?.categories) &&
      filterOptions.categories.length > 0
        ? filterOptions.categories
        : null;

    if (!serverCategories) return FINANCE_CATEGORY_OPTIONS;

    return [
      { value: FINANCE_ALL_VALUE, label: 'Semua Kategori' },
      ...serverCategories.map((value) => ({
        value,
        label: getCategoryMeta(value).label,
      })),
    ];
  }, [filterOptions]);

  const statusOptions = useMemo(() => {
    const serverStatuses =
      Array.isArray(filterOptions?.statuses) &&
      filterOptions.statuses.length > 0
        ? filterOptions.statuses
        : null;

    if (!serverStatuses) return FINANCE_PAYMENT_ITEM_STATUS_OPTIONS;

    return [
      { value: FINANCE_ALL_VALUE, label: 'Semua Status' },
      ...serverStatuses.map((value) => ({
        value,
        label: getFinancePaymentItemStatusMeta(value).label,
      })),
    ];
  }, [filterOptions]);

  const isFilterActive =
    Boolean(filters.search.trim()) ||
    filters.category !== FINANCE_ALL_VALUE ||
    filters.status !== FINANCE_ALL_VALUE;

  const detailRows = detailItem ? getPaymentItemDetailRows(detailItem) : [];
  const toggleIsDeactivate = Boolean(toggleTarget?.isActive);

  return (
    <div className="flex flex-col w-[95%] md:w-[98%] mx-auto p-4 my-4 bg-white rounded-xl shadow-md border border-slate-200">
      <FinancePageHeader
        title="Manajemen Item Pembayaran"
        subtitle="Kelola pos tagihan pembayaran jamaah dan Tanah Suci yang berlaku."
        actions={
          canManage ? (
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-sea-green-700 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition-colors hover:bg-sea-green-800 focus:outline-none focus:ring-2 focus:ring-sea-green-300"
            >
              <IconAdd className="h-4 w-4" aria-hidden="true" />
              Tambah Item Pembayaran
            </button>
          ) : null
        }
      />

      <FinanceScopeBar
        capabilities={capabilities}
        scope={scope}
        actionCapability="canManagePaymentItems"
      />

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
          <FinancePaymentItemSummaryCards summary={summary} />

          <FinanceFilters
            fields={['search', 'category', 'status']}
            values={filters}
            options={{ category: categoryOptions, status: statusOptions }}
            onChange={handleFilterChange}
            onReset={handleResetFilters}
            isFilterActive={isFilterActive}
            searchPlaceholder="Cari berdasarkan nama item pembayaran..."
          />

          <FinanceListSection
            items={items}
            rowKey="id"
            renderTable={(rows) => (
              <FinancePaymentItemTable
                items={rows}
                pagination={pagination}
                canManage={canManage}
                onDetail={setDetailItem}
                onEdit={openEdit}
                onToggleActive={openToggle}
              />
            )}
            renderCard={(row) => (
              <FinancePaymentItemCard
                row={row}
                canManage={canManage}
                onDetail={setDetailItem}
                onEdit={openEdit}
                onToggleActive={openToggle}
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
            itemLabel="item"
            emptyTitle={
              isFilterActive
                ? 'Item Pembayaran Tidak Ditemukan'
                : 'Belum Ada Item Pembayaran'
            }
            emptyDescription={
              isFilterActive
                ? 'Tidak ada item yang sesuai dengan filter. Coba ubah atau atur ulang filter.'
                : 'Item pembayaran akan muncul di sini setelah ditambahkan.'
            }
          />
        </>
      )}

      {detailItem && (
        <FinanceDetailModal
          open
          onClose={() => setDetailItem(null)}
          title="Detail Item Pembayaran"
          subtitle={detailItem.name}
          sections={[{ label: 'Informasi Item', rows: detailRows }]}
        />
      )}

      {formState && (
        <FinancePaymentItemFormModal
          open
          mode={formState.mode}
          item={formState.item}
          onClose={closeForm}
          onSubmit={handleFormSubmit}
          isSubmitting={isSubmitting}
          error={mutationError}
          fieldErrors={fieldErrors}
        />
      )}

      {toggleTarget && (
        <FinanceConfirmModal
          open
          onClose={closeToggle}
          title={
            toggleIsDeactivate
              ? 'Nonaktifkan Item Pembayaran?'
              : 'Aktifkan Item Pembayaran?'
          }
          description={
            toggleIsDeactivate
              ? `Item "${toggleTarget.name}" akan berhenti berlaku untuk kewajiban baru. Kewajiban, transaksi, dan audit yang sudah ada tetap tersimpan.`
              : `Item "${toggleTarget.name}" akan berlaku kembali untuk kewajiban baru. Pengaktifan tidak membuat kewajiban susulan bagi jamaah yang bergabung saat item nonaktif.`
          }
          confirmLabel={toggleIsDeactivate ? 'Ya, Nonaktifkan' : 'Ya, Aktifkan'}
          pendingLabel="Memproses..."
          tone={toggleIsDeactivate ? 'danger' : 'primary'}
          noteRequired={false}
          onConfirm={handleToggleConfirm}
          isSubmitting={isSubmitting}
          error={mutationError}
          fieldErrors={fieldErrors}
        />
      )}
    </div>
  );
}
