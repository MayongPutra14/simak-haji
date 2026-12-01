import FinanceStatCards from '../FinanceStatCards';
import {
  IconBalance,
  IconCheckCircleFill,
  IconTrendingUp,
  IconWallet,
} from '../../../../utils/helpers/decorations';
import { formatShortDate } from '../../../../utils/helpers/dateConversion';
import {
  formatIDR,
  formatNumberID,
  formatPercentage,
  pickNextDueDateLabel,
} from '../../../../utils/helpers/finance';

/**
 * Build the SAR rate card. A missing rate must degrade to a neutral label —
 * never `Rp 0` and never a fabricated value (contract §5.4, FR-56).
 */
const buildRateCard = (exchangeRate) => {
  if (!exchangeRate) {
    return {
      key: 'exchangeRate',
      label: 'Kurs Referensi (SAR)',
      value: 'Kurs belum tersedia',
      format: 'text',
      tone: 'slate',
      icon: IconTrendingUp,
      helper: 'Nilai tukar SAR ke IDR belum dapat dimuat saat ini.',
    };
  }

  const rateDateLabel = exchangeRate.rateDate
    ? `Acuan ${formatShortDate(exchangeRate.rateDate)}`
    : 'Tanggal acuan belum tersedia';

  return {
    key: 'exchangeRate',
    label: 'Kurs Referensi (SAR)',
    value: `1 SAR ≈ ${formatIDR(exchangeRate.rate)}`,
    format: 'text',
    tone: 'slate',
    icon: IconTrendingUp,
    helper: (
      <span className="flex flex-col gap-1">
        <span>{rateDateLabel}</span>
        <span className="flex flex-wrap items-center gap-1.5">
          <span>
            {exchangeRate.source
              ? `Sumber: ${exchangeRate.source}`
              : 'Sumber kurs belum tersedia'}
          </span>

          {exchangeRate.isStale && (
            <span className="inline-flex items-center rounded-full bg-galliano-300/90 px-2 py-0.5 text-[10px] font-bold text-galliano-900">
              Kurs terakhir
            </span>
          )}
        </span>
      </span>
    ),
  };
};

/**
 * The four dashboard metric cards from contract §8: outstanding, obligation,
 * paid and the SAR reference rate. Data comes from `normalizeSummary`.
 * Example: <FinanceSummaryCards summary={summary} />
 */
export default function FinanceSummaryCards({ summary }) {
  const totals = summary?.totals ?? {};

  const cards = [
    {
      key: 'totalOutstanding',
      label: 'Sisa Kewajiban',
      value: totals.totalOutstanding ?? 0,
      format: 'idr',
      tone: 'rose',
      icon: IconWallet,
      helper: totals.nextDueDate
        ? `Batas: ${pickNextDueDateLabel(totals.nextDueDate)}`
        : 'Tidak ada jatuh tempo aktif',
    },
    {
      key: 'totalObligation',
      label: 'Total Kewajiban',
      value: totals.totalObligation ?? 0,
      format: 'idr',
      tone: 'emerald',
      icon: IconBalance,
      helper: `${formatNumberID(totals.totalItems ?? 0)} pos tagihan`,
    },
    {
      key: 'totalPaid',
      label: 'Total Dibayar',
      value: totals.totalPaid ?? 0,
      format: 'idr',
      tone: 'orange',
      icon: IconCheckCircleFill,
      helper: `${formatPercentage(totals.paidPercentage ?? 0)} dari total kewajiban`,
    },
    buildRateCard(summary?.exchangeRate ?? null),
  ];

  return <FinanceStatCards cards={cards} />;
}
