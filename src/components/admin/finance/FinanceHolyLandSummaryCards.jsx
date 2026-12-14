import FinanceStatCards from '../../user/finance/FinanceStatCards';
import {
  formatNumberID,
  formatPercentage,
} from '../../../utils/helpers/finance';
import {
  IconAlertCircle,
  IconBalance,
  IconCheckCircle,
  IconInsights,
} from '../../../utils/helpers/decorations';

/**
 * SUMMARY CARDS — LAPORAN HOLY LAND PAYMENT (PRD §7.7, design 02)
 *
 * Every value is read from the unfiltered server `summary` block: total
 * obligation, total paid, outstanding, and the paid percentage. Nothing is
 * recomputed from the visible rows and no filter narrows these cards. The
 * journey/turnover counts ride along as helper text so the page keeps the
 * design's five information blocks in four cards.
 *
 * Example:
 * <FinanceHolyLandSummaryCards summary={data.summary} />
 */
export default function FinanceHolyLandSummaryCards({
  summary,
  className = '',
}) {
  const source = summary && typeof summary === 'object' ? summary : {};

  const cards = [
    {
      key: 'totalObligation',
      label: 'Total Kewajiban',
      value: source.totalObligation,
      format: 'idr',
      tone: 'blue',
      icon: IconBalance,
      helper: 'Kewajiban Holy Land',
    },
    {
      key: 'totalPaid',
      label: 'Total Terbayar',
      value: source.totalPaid,
      format: 'idr',
      tone: 'emerald',
      icon: IconCheckCircle,
      helper: `${formatPercentage(source.paidPercentage)} telah dibayar`,
    },
    {
      key: 'totalOutstanding',
      label: 'Sisa Kewajiban',
      value: source.totalOutstanding,
      format: 'idr',
      tone: 'rose',
      icon: IconAlertCircle,
      helper: 'Belum dilunasi',
    },
    {
      key: 'paidPercentage',
      label: 'Persentase Lunas',
      value: source.paidPercentage,
      format: 'percentage',
      tone: 'orange',
      icon: IconInsights,
      helper: `${formatNumberID(source.jamaahCount)} jamaah • ${formatNumberID(source.transactionCount)} transaksi`,
    },
  ];

  return <FinanceStatCards cards={cards} className={className} />;
}
