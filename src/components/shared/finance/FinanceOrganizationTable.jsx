import Table from '../../ui/global/Table';
import { getFinanceOrganizationColumns } from '../../../features/finance/FinanceOrganizationColumns';

// COLUMNS ARE STATIC — BUILD THE CONFIG ONCE PER MODULE LOAD
const ORGANIZATION_COLUMNS = getFinanceOrganizationColumns();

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
  onRowClick,
  className = '',
}) {
  const rows = Array.isArray(items) ? items : [];

  return (
    <div className={className}>
      <Table
        columns={ORGANIZATION_COLUMNS}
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
