import FinanceStatCards from '../../user/finance/FinanceStatCards';
import { formatNumberID } from '../../../utils/helpers/finance';
import {
  IconCancelCircle,
  IconCategory,
  IconCheckCircle,
  IconReceiptOutline,
} from '../../../utils/helpers/decorations';

/**
 * Summary cards for "Manajemen Item Pembayaran" (design 01).
 *
 * Four cards on top of the shared `FinanceStatCards`: total items, active items,
 * inactive items, and the category split. Every number comes from the server
 * `summary` block — nothing is counted in the browser.
 *
 * Example:
 * <FinancePaymentItemSummaryCards summary={data.summary} />
 */
export default function FinancePaymentItemSummaryCards({
  summary,
  className = '',
}) {
  const source = summary && typeof summary === 'object' ? summary : {};
  const counts =
    source.categoryCounts && typeof source.categoryCounts === 'object'
      ? source.categoryCounts
      : {};
  const pilgrimCount = Number(counts.pilgrimPayment) || 0;
  const holyLandCount = Number(counts.holyLandPayment) || 0;
  const categoryCount =
    (pilgrimCount > 0 ? 1 : 0) + (holyLandCount > 0 ? 1 : 0);

  const cards = [
    {
      key: 'totalItems',
      label: 'Total Item Pembayaran',
      value: source.totalItems,
      format: 'number',
      tone: 'blue',
      icon: IconReceiptOutline,
      helper: 'Komponen kewajiban terdaftar',
    },
    {
      key: 'activeItems',
      label: 'Item Aktif',
      value: source.activeItems,
      format: 'number',
      tone: 'emerald',
      icon: IconCheckCircle,
      helper: 'Berlaku untuk seluruh jamaah',
    },
    {
      key: 'inactiveItems',
      label: 'Item Tidak Aktif',
      value: source.inactiveItems,
      format: 'number',
      tone: 'rose',
      icon: IconCancelCircle,
      helper: 'Riwayat kewajiban tetap terjaga',
    },
    {
      key: 'categoryCounts',
      label: 'Kategori Pembayaran',
      value: `${formatNumberID(categoryCount)} Kategori`,
      format: 'text',
      tone: 'orange',
      icon: IconCategory,
      helper: `${formatNumberID(pilgrimCount)} Jamaah • ${formatNumberID(holyLandCount)} Tanah Suci`,
    },
  ];

  return <FinanceStatCards cards={cards} className={className} />;
}
