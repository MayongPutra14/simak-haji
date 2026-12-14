import { useMemo } from 'react';
import Table from '../../ui/global/Table';
import { getFinanceAuditLogColumns } from '../../../features/finance/FinanceAuditLogColumns';

/**
 * DESKTOP TABLE — LOG AUDIT KEUANGAN (design 03)
 *
 * Thin wrapper over the global `Table`: the column config lives in
 * `src/features/finance/FinanceAuditLogColumns.jsx`. The whole row opens the
 * read-only before/after diff modal and there is no edit/delete affordance
 * anywhere. The mobile equivalent is `FinanceAuditLogCard`.
 *
 * Example:
 * <FinanceAuditLogTable items={items} pagination={pagination} onDetail={openDiff} />
 */
export default function FinanceAuditLogTable({
  items = [],
  pagination,
  onDetail,
  className = '',
}) {
  const rows = Array.isArray(items) ? items : [];

  const columns = useMemo(
    () => getFinanceAuditLogColumns({ onDetail }),
    [onDetail],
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
        onRowClick={onDetail}
      />
    </div>
  );
}
