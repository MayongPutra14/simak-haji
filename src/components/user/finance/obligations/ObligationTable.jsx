import Table from '../../../ui/global/Table';
import { getPaymentObligationColumns } from '../../../../features/finance/PaymentObligationColumns';

/**
 * Desktop (md+) obligations table. Mobile falls back to `ObligationCard`.
 * Example: <ObligationTable items={items} currentPage={1} perPage={10} onDetail={setSelectedObligation} />
 */
export default function ObligationTable({
  items = [],
  isLoading = false,
  currentPage = 1,
  perPage = 10,
  onDetail,
}) {
  const rows = Array.isArray(items) ? items : [];
  const columns = getPaymentObligationColumns({ onDetail });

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
        emptyMessage="Tidak ada kewajiban pembayaran yang cocok dengan filter."
        onRowClick={onDetail}
      />
    </div>
  );
}
