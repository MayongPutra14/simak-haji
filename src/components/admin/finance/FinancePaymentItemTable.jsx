import { useMemo } from 'react';
import Table from '../../ui/global/Table';
import { getFinancePaymentItemColumns } from '../../../features/finance/FinancePaymentItemColumns';

/**
 * Desktop table for "Manajemen Item Pembayaran" (design 01).
 *
 * Thin wrapper over the global `Table`: the column config lives in
 * `src/features/finance/FinancePaymentItemColumns.jsx`, the whole row opens the
 * read-only detail modal, and the row actions are capability-gated by
 * `canManage`. The mobile equivalent is `FinancePaymentItemCard`.
 *
 * Example:
 * <FinancePaymentItemTable
 *   items={items}
 *   pagination={pagination}
 *   canManage={capabilities.canManagePaymentItems}
 *   onDetail={openDetail}
 *   onEdit={openEdit}
 *   onToggleActive={openToggle}
 * />
 */
export default function FinancePaymentItemTable({
  items = [],
  pagination,
  canManage = false,
  onDetail,
  onEdit,
  onToggleActive,
  onRowClick,
  className = '',
}) {
  const rows = Array.isArray(items) ? items : [];

  const columns = useMemo(
    () =>
      getFinancePaymentItemColumns({
        canManage,
        onDetail,
        onEdit,
        onToggleActive,
      }),
    [canManage, onDetail, onEdit, onToggleActive],
  );

  return (
    <div className={className}>
      <Table
        columns={columns}
        data={rows}
        rowKey="id"
        currentPage={pagination?.page ?? 1}
        itemsPerPage={pagination?.perPage ?? rows.length}
        showNumbering={false}
        stickyBgClass="bg-sea-green-500"
        headerBgClass="bg-sea-green-500 text-white"
        onRowClick={onRowClick ?? onDetail}
      />
    </div>
  );
}
