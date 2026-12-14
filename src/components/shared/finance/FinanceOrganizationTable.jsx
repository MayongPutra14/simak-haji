import { useMemo } from 'react';
import Table from '../../ui/global/Table';
import { getFinanceOrganizationColumns } from '../../../features/finance/FinanceOrganizationColumns';

/**
 * Desktop table for the "Keuangan Zona Organisasi" view (design 02).
 *
 * Thin wrapper over the global `Table` so the column config lives in
 * `src/features/finance/FinanceOrganizationColumns.jsx` and the whole row opens
 * the read-only detail modal. Mounted by `FinanceListSection` through its
 * `renderTable` slot; the mobile equivalent is `FinanceOrganizationCard`.
 *
 * Example:
 * <FinanceOrganizationTable
 *   items={items}
 *   pagination={pagination}
 *   onRowClick={setSelectedRow}
 * />
 */
export default function FinanceOrganizationTable({
  items = [],
  pagination,
  canManage = false,
  onEdit,
  onVoid,
  onRowClick,
  className = '',
}) {
  const rows = Array.isArray(items) ? items : [];
  const columns = useMemo(
    () => getFinanceOrganizationColumns({ canManage, onEdit, onVoid }),
    [canManage, onEdit, onVoid],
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
        onRowClick={onRowClick}
      />
    </div>
  );
}
