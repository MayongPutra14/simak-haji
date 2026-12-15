import { useCallback, useRef } from 'react';
import {
  FinanceBusyState,
  FinanceEmptyState,
  FinanceErrorState,
  FinanceLoadingState,
} from '../../user/finance/FinanceState';
import FinancePagination from '../../user/finance/FinancePagination';
import Table from '../../ui/global/Table';
import { IconBulb } from '../../../utils/helpers/decorations';

/**
 * Shared list shell for the finance views (02, 03, 05).
 *
 * Renders the state surfaces in order — error, first load, empty — then the
 * desktop `Table` at `md+`, the caller's card renderer below `md`, and the
 * shared pagination footer. A refetch keeps the previous rows visible and only
 * adds the inline busy banner. `renderTable` lets a view swap the generic table
 * for its own configured table (for example `FinanceOrganizationTable`) without
 * forking the shell.
 *
 * Example:
 * <FinanceListSection
 *   columns={organizationColumns}
 *   items={items}
 *   renderTable={(rows) => <FinanceOrganizationTable items={rows} />}
 *   renderCard={(row) => <FinanceOrganizationCard row={row} />}
 *   pagination={pagination}
 *   onPageChange={setPage}
 *   isLoading={isLoading}
 *   isBusy={isBusy}
 *   error={error}
 *   onRetry={refetch}
 *   onReset={resetFilters}
 *   isFilterActive={isFilterActive}
 * />
 */
export default function FinanceListSection({
  columns = [],
  items = [],
  rowKey = 'id',
  renderTable,
  renderCard,
  pagination,
  onPageChange,
  onRowClick,
  isLoading = false,
  isBusy = false,
  error = null,
  onRetry,
  onReset,
  isFilterActive = false,
  itemLabel = 'data',
  hint,
  emptyTitle,
  emptyDescription,
  emptyIcon,
  loadingRows = 5,
  getRowKey,
  className = '',
}) {
  const sectionRef = useRef(null);

  // PAGINATION SCROLLS THE LIST TOP INTO VIEW; FILTER EDITS NEVER DO
  const handlePageChange = useCallback(
    (nextPage) => {
      onPageChange?.(nextPage);
      sectionRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    },
    [onPageChange],
  );

  if (error) {
    return (
      <div className={className}>
        <FinanceErrorState message={error} onRetry={onRetry} />
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className={className}>
        <FinanceLoadingState showCards={false} rows={loadingRows} />
      </div>
    );
  }

  const safeItems = Array.isArray(items) ? items : [];

  if (safeItems.length === 0) {
    return (
      <div className={className}>
        <FinanceEmptyState
          icon={emptyIcon}
          title={
            emptyTitle ??
            (isFilterActive
              ? 'Data Tidak Ditemukan'
              : 'Belum Ada Data Keuangan')
          }
          description={
            emptyDescription ??
            (isFilterActive
              ? 'Tidak ada data yang sesuai dengan filter. Coba ubah atau atur ulang filter.'
              : 'Data keuangan akan muncul di sini setelah tersedia.')
          }
          onReset={isFilterActive ? onReset : undefined}
        />
      </div>
    );
  }

  const resolveKey = getRowKey ?? ((item, index) => item[rowKey] ?? index);
  const currentPage = pagination?.page ?? 1;
  const itemsPerPage = pagination?.perPage ?? safeItems.length;

  return (
    <section
      ref={sectionRef}
      aria-label="Daftar data keuangan"
      aria-busy={isBusy}
      className={`scroll-mt-24 ${className}`}
    >
      {isBusy && (
        <FinanceBusyState label="Memperbarui data..." className="mb-2" />
      )}

      {hint && (
        <p className="flex gap-2 items-center mb-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[12px] leading-5 text-amber-500">
          <IconBulb />
          {hint}
        </p>
      )}

      <div className="hidden md:block">
        {typeof renderTable === 'function' ? (
          renderTable(safeItems)
        ) : (
          <Table
            columns={columns}
            data={safeItems}
            rowKey={rowKey}
            currentPage={currentPage}
            itemsPerPage={itemsPerPage}
            showNumbering={false}
            onRowClick={onRowClick}
          />
        )}
      </div>

      {renderCard && (
        <div className="space-y-2 md:hidden">
          {safeItems.map((item, index) => (
            <div key={resolveKey(item, index)}>{renderCard(item, index)}</div>
          ))}
        </div>
      )}

      <FinancePagination
        pagination={pagination}
        onPageChange={handlePageChange}
        isLoading={isBusy}
        itemLabel={itemLabel}
        className="mt-4"
      />
    </section>
  );
}
