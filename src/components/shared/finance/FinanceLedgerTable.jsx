import Table from '../../ui/global/Table';
import { getFinanceLedgerColumns } from '../../../features/finance/FinanceLedgerColumns';

// COLUMNS ARE STATIC — BUILD THE CONFIG ONCE PER MODULE LOAD
const LEDGER_COLUMNS = getFinanceLedgerColumns();

/**
 * Desktop table for the "Riwayat Transaksi" view (design 05).
 *
 * Thin wrapper over the global `Table`; the column config lives in
 * `src/features/finance/FinanceLedgerColumns.jsx`. Clicking a row opens the
 * read-only detail modal — §7.6 has no detail action, so there is no per-row
 * fetch and no action column. Mounted through `FinanceListSection`'s
 * `renderTable` slot; the mobile equivalent is the shared `FinanceLedgerList`.
 *
 * Example:
 * <FinanceLedgerTable
 *   items={items}
 *   pagination={pagination}
 *   onRowClick={setSelectedRow}
 * />
 */
export default function FinanceLedgerTable({
  items = [],
  pagination,
  onRowClick,
  className = '',
}) {
  const rows = Array.isArray(items) ? items : [];

  return (
    <div className={className}>
      <Table
        columns={LEDGER_COLUMNS}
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
