import FinanceStatCards from '../../user/finance/FinanceStatCards';
import { formatIDR, formatNumberID } from '../../../utils/helpers/finance';
import {
  IconmoneyBag,
  IconReceiptOutline,
  IconTrendingUp,
  IconTrendingDown,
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
 * Organization cash summary for the overview (and reusable by view 02).
 *
 * `balance` may be negative and is rendered as-is — never clamped to 0 — with a
 * rose tone so the deficit is visible. A secondary "Sesuai filter" segment is
 * appended only when `filteredSummary` is passed.
 *
 * Example:
 * <FinanceOrganizationSummaryCards summary={data.organizationSummary} />
 */
export default function FinanceOrganizationSummaryCards({
  summary,
  filteredSummary,
  showTransactionCount = false,
  className = '',
}) {
  const source = summary && typeof summary === 'object' ? summary : {};
  const filtered =
    filteredSummary && typeof filteredSummary === 'object'
      ? filteredSummary
      : null;
  const isDeficit = Number(source.balance) < 0;

  const cards = [
    {
      key: 'balance',
      label: 'Saldo',
      value: source.balance,
      format: 'idr',
      tone: isDeficit ? 'yellow' : 'teal',
      icon: IconmoneyBag,
      helper: withFilteredLine(
        isDeficit
          ? 'Defisit kas organisasi'
          : 'Saldo kas bersih (pemasukan - pengeluaran)',
        filtered,
        'balance',
        'idr',
      ),
    },
    {
      key: 'totalIncome',
      label: 'Pemasukan',
      value: source.totalIncome,
      format: 'idr',
      tone: 'emerald',
      icon: IconTrendingUp,
      helper: withFilteredLine(
        'Pemasukan operasional & donasi',
        filtered,
        'totalIncome',
        'idr',
      ),
    },
    {
      key: 'totalExpense',
      label: 'Pengeluaran',
      value: source.totalExpense,
      format: 'idr',
      tone: 'rose',
      icon: IconTrendingDown,
      helper: withFilteredLine(
        'Pengeluaran kegiatan & kantor',
        filtered,
        'totalExpense',
        'idr',
      ),
    },
  ];

  // VIEW 02 APPENDS THE TRANSACTION COUNT TO THE SAME COMPONENT
  if (showTransactionCount) {
    cards.push({
      key: 'transactionCount',
      label: 'Jumlah Transaksi',
      value: source.transactionCount,
      format: 'number',
      tone: 'blue',
      icon: IconReceiptOutline,
      helper: withFilteredLine(
        'Transaksi pada cakupan ini',
        filtered,
        'transactionCount',
        'number',
      ),
    });
  }

  return <FinanceStatCards cards={cards} className={className} />;
}
