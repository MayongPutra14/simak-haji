import FinanceStatCards from '../../user/finance/FinanceStatCards';
import { formatIDR, formatNumberID } from '../../../utils/helpers/finance';
import {
  IconmoneyBag,
  IconReceiptOutline,
  IconTrendingDown,
  IconTrendingUp,
} from '../../../utils/helpers/decorations';

// SECONDARY LINE ONLY APPEARS WHEN A FILTERED SUMMARY IS FORWARDED
const withFilteredLine = (baseHelper, filteredSummary, key, format) => {
  if (!filteredSummary || typeof filteredSummary !== 'object') {
    return baseHelper;
  }

  const formatter = format === 'number' ? formatNumberID : formatIDR;

  return `${baseHelper} • Sesuai filter: ${formatter(filteredSummary[key])}`;
};

/**
 * History summary cards for design 05.
 *
 * `totalIncome` / `totalExpense` are organisation cash, while
 * `totalJamaahPayment` is pilgrim money — they are rendered as separate cards
 * and never added together. A secondary "Sesuai filter" segment is appended only
 * when the page forwards `filteredSummary`, so the unfiltered totals stay
 * readable until a filter is actually active.
 *
 * Example:
 * <FinanceHistorySummaryCards summary={summary} filteredSummary={filteredSummary} />
 */
export default function FinanceHistorySummaryCards({
  summary,
  filteredSummary,
  className = '',
}) {
  const source = summary && typeof summary === 'object' ? summary : {};
  const filtered =
    filteredSummary && typeof filteredSummary === 'object'
      ? filteredSummary
      : null;

  const cards = [
    {
      key: 'totalJamaahPayment',
      label: 'Total Pembayaran Jamaah',
      value: source.totalJamaahPayment,
      format: 'idr',
      tone: 'teal',
      icon: IconmoneyBag,
      helper: withFilteredLine(
        'Pembayaran jamaah (terpisah dari kas organisasi)',
        filtered,
        'totalJamaahPayment',
        'idr',
      ),
    },
    {
      key: 'totalIncome',
      label: 'Total Pemasukan',
      value: source.totalIncome,
      format: 'idr',
      tone: 'emerald',
      icon: IconTrendingUp,
      helper: withFilteredLine(
        'Pemasukan kas organisasi',
        filtered,
        'totalIncome',
        'idr',
      ),
    },
    {
      key: 'totalExpense',
      label: 'Total Pengeluaran',
      value: source.totalExpense,
      format: 'idr',
      tone: 'rose',
      icon: IconTrendingDown,
      helper: withFilteredLine(
        'Pengeluaran kas organisasi',
        filtered,
        'totalExpense',
        'idr',
      ),
    },
    {
      key: 'totalTransactions',
      label: 'Total Transaksi',
      value: source.totalTransactions,
      format: 'number',
      tone: 'blue',
      icon: IconReceiptOutline,
      helper: withFilteredLine(
        'Transaksi tercatat pada cakupan ini',
        filtered,
        'totalTransactions',
        'number',
      ),
    },
  ];

  return <FinanceStatCards cards={cards} className={className} />;
}
