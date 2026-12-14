import FinanceStatCards from '../../user/finance/FinanceStatCards';
import {
  formatNumberID,
  formatPercentage,
} from '../../../utils/helpers/finance';
import {
  IconAlertCircle,
  IconmoneyBag,
  IconCheckCircle,
  IconInsights,
} from '../../../utils/helpers/decorations';

/**
 * SUMMARY CARDS — LAPORAN Tanah Suci PAYMENT (PRD §7.7, design 02)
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
      tone: 'emerald',
      icon: IconmoneyBag,
      helper: 'Kewajiban Tanah Suci',
    },
    {
      key: 'totalPaid',
      label: 'Total Terbayar',
      value: source.totalPaid,
      format: 'idr',
      tone: 'orange',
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
      tone: 'blue',
      icon: IconInsights,
      helper: `${formatNumberID(source.jamaahCount)} jamaah • ${formatNumberID(source.transactionCount)} transaksi`,
    },
  ];

  return <FinanceStatCards cards={cards} className={className} />;
}
