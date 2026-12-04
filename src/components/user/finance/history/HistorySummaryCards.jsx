import FinanceStatCards from '../FinanceStatCards';
import { formatDateTimeWib } from '../../../../utils/helpers/dateConversion';
import {
  IconHistoryArrow,
  IconmoneyBag,
  IconReceiptOutline,
} from '../../../../utils/helpers/decorations';

/**
 * The three history metric cards from contract §5.3:
 * verified total, verified transaction count, and the latest verified payment.
 * Every number comes from `summary` — this component never sums `items`.
 * Example: <HistorySummaryCards summary={summary} />
 */
export default function HistorySummaryCards({ summary }) {
  const source = summary ?? {};
  const lastPayment = source.lastPayment ?? null;

  const cards = [
    {
      key: 'totalPaid',
      label: 'Total Pembayaran Tercatat',
      value: source.totalPaid,
      format: 'idr',
      tone: 'emerald',
      icon: IconmoneyBag,
      helper: 'Akumulasi seluruh transaksi terverifikasi',
    },
    {
      key: 'transactionCount',
      label: 'Jumlah Transaksi',
      value: source.transactionCount ?? 0,
      format: 'number',
      tone: 'orange',
      icon: IconReceiptOutline,
      helper: 'Transaksi terverifikasi yang tercatat',
    },
    {
      key: 'lastPayment',
      label: 'Pembayaran Terakhir',
      value: lastPayment ? lastPayment.amount : 'Belum ada pembayaran',
      format: lastPayment ? 'idr' : 'text',
      tone: 'slate',
      icon: IconHistoryArrow,
      helper: lastPayment ? (
        <span className="flex flex-col gap-1">
          <span className="line-clamp-2">
            {lastPayment.paymentItemName || 'Pembayaran'}
          </span>
          <span>{formatDateTimeWib(lastPayment.paidAt)}</span>
        </span>
      ) : (
        'Riwayat pembayaran terverifikasi akan tampil di sini'
      ),
    },
  ];

  return <FinanceStatCards cards={cards} />;
}
