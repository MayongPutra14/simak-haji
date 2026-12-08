import FinanceStatCards from '../../user/finance/FinanceStatCards';
import { formatNumberID } from '../../../utils/helpers/finance';
import {
  IconAlertCircle,
  IconCheckCircle,
  IconWallet,
  IconmoneyBag,
} from '../../../utils/helpers/decorations';

/**
 * Jamaah payment summary for the "Ringkasan Keuangan" view.
 *
 * Four cards on top of the shared `FinanceStatCards`: total obligation, total
 * paid, remaining obligation and the paid percentage. The helper text always
 * carries the jamaah counts (total / paid / partial / unpaid) so the status
 * breakdown stays visible without a second component.
 *
 * Example:
 * <FinancePilgrimSummaryCards summary={data.pilgrimSummary} />
 */
export default function FinancePilgrimSummaryCards({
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
      helper: `Kewajiban ${formatNumberID(source.totalJamaah)} jamaah terdaftar`,
    },
    {
      key: 'totalPaid',
      label: 'Total Dibayar',
      value: source.totalPaid,
      format: 'idr',
      tone: 'slate',
      icon: IconWallet,
      helper: `${formatNumberID(source.paidJamaah)} jamaah lunas`,
    },
    {
      key: 'totalOutstanding',
      label: 'Sisa Kewajiban',
      value: source.totalOutstanding,
      format: 'idr',
      tone: 'orange',
      icon: IconAlertCircle,
      helper: `${formatNumberID(source.partialJamaah)} jamaah dibayar sebagian`,
    },
    {
      key: 'paidPercentage',
      label: 'Persentase Lunas',
      value: source.paidPercentage,
      format: 'percentage',
      tone: 'emerald',
      icon: IconCheckCircle,
      helper: `${formatNumberID(source.unpaidJamaah)} jamaah belum lunas`,
    },
  ];

  return <FinanceStatCards cards={cards} className={className} />;
}
