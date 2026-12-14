import Table from '../../ui/global/Table';
import { getFinanceJamaahPaymentColumns } from '../../../features/finance/FinanceJamaahPaymentColumns';

/**
 * Desktop table for the "Pembayaran Jamaah" view (design 03).
 *
 * Thin wrapper over the global `Table`: the column config lives in
 * `src/features/finance/FinanceJamaahPaymentColumns.jsx`, and both the row and
 * the `Detail` button open the read-only drill-down. Mounted through
 * `FinanceListSection`'s `renderTable` slot; the mobile equivalent is
 * `FinanceJamaahPaymentCard`.
 *
 * Example:
 * <FinanceJamaahPaymentTable
 *   items={items}
 *   pagination={pagination}
 *   onDetail={openDetail}
 *   onRowClick={openDetail}
 * />
 */
export default function FinanceJamaahPaymentTable({
  items = [],
  pagination,
  onDetail,
  onManage,
  canWrite = false,
  onRowClick,
  className = '',
}) {
  const rows = Array.isArray(items) ? items : [];
  const columns = getFinanceJamaahPaymentColumns({
    onDetail,
    onManage,
    canWrite,
  });

  return (
    <div className={className}>
      <Table
        columns={columns}
        data={rows}
        rowKey="userId"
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
