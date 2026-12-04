import Table from '../../../ui/global/Table';
import { getPaymentHistoryColumns } from '../../../../features/finance/PaymentHistoryColumns';

/**
 * Desktop (md+) payment history table. Mobile falls back to `HistoryCard`.
 * Example: <HistoryTable items={items} currentPage={1} perPage={10} />
 */
export default function HistoryTable({
  items = [],
  isLoading = false,
  currentPage = 1,
  perPage = 10,
}) {
  const rows = Array.isArray(items) ? items : [];
  const columns = getPaymentHistoryColumns();

  return (
    <div className="hidden md:block">
      <Table
        columns={columns}
        data={rows}
        rowKey="id"
        currentPage={currentPage}
        itemsPerPage={perPage}
        isLoading={isLoading}
        stickyBgClass="bg-sea-green-500"
        headerBgClass="bg-sea-green-500 text-white"
        emptyMessage="Tidak ada transaksi yang cocok dengan filter."
      />
    </div>
  );
}
