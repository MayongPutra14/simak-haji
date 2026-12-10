import FinanceStatCards from '../../user/finance/FinanceStatCards';
import {
  IconLandmark,
  IconmoneyBag,
  IconTrendingDown,
  IconTrendingUp,
} from '../../../utils/helpers/decorations';

/**
 * Zone cash summary for design 04.
 *
 * Every number comes from the §7.5 `summary`, which is the sum of the returned
 * `zones` rows. This is organisation cash only — jamaah payments are never
 * mixed in here, so the helper copy repeats "kas organisasi". A negative
 * `balance` renders as-is with a warning tone instead of being clamped.
 *
 * Example:
 * <FinanceZoneSummaryCards summary={summary} />
 */
export default function FinanceZoneSummaryCards({ summary, className = '' }) {
  const source = summary && typeof summary === 'object' ? summary : {};
  const isDeficit = Number(source.balance) < 0;

  const cards = [
    {
      key: 'balance',
      label: 'Saldo',
      value: source.balance,
      format: 'idr',
      tone: isDeficit ? 'yellow' : 'teal',
      icon: IconmoneyBag,
      helper: isDeficit
        ? 'Defisit kas organisasi'
        : 'Selisih pemasukan dan pengeluaran',
    },
    {
      key: 'totalIncome',
      label: 'Total Pemasukan',
      value: source.totalIncome,
      format: 'idr',
      tone: 'emerald',
      icon: IconTrendingUp,
      helper:
        'Akumulasi pemasukan kas organisasi (tidak termasuk pembayaran jamaah)',
    },
    {
      key: 'totalExpense',
      label: 'Total Pengeluaran',
      value: source.totalExpense,
      format: 'idr',
      tone: 'rose',
      icon: IconTrendingDown,
      helper:
        'Akumulasi pengeluaran kas organisasi (tidak termasuk pembayaran jamaah)',
    },

    {
      key: 'zoneCount',
      label: 'Jumlah Zona',
      value: source.zoneCount,
      format: 'number',
      tone: 'blue',
      icon: IconLandmark,
      helper: 'Zona pada cakupan filter aktif',
    },
  ];

  return <FinanceStatCards cards={cards} className={className} />;
}
