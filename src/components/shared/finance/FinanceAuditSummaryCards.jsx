import FinanceStatCards from '../../user/finance/FinanceStatCards';
import {
  IconCalendar,
  IconCategory,
  IconHistoryArrow,
  IconTrendingUp,
} from '../../../utils/helpers/decorations';

/**
 * SUMMARY CARDS — LOG AUDIT KEUANGAN (PRD §7.9, design 03)
 *
 * Every number comes from the filtered server `summary` block (contract §11.1):
 * the cards follow the active filters exactly like the design, so nothing is
 * recomputed from the visible page of rows. Only labels and helper text are
 * client-side; the counts stay raw server values.
 *
 * Example:
 * <FinanceAuditSummaryCards summary={data.summary} />
 */
export default function FinanceAuditSummaryCards({ summary, className = '' }) {
  const source = summary && typeof summary === 'object' ? summary : {};

  const cards = [
    {
      key: 'totalActivities',
      label: 'Total Aktivitas',
      value: source.totalActivities,
      format: 'number',
      tone: 'blue',
      icon: IconHistoryArrow,
      helper: 'Catatan audit sesuai filter',
    },
    {
      key: 'todayActivities',
      label: 'Aktivitas Hari Ini',
      value: source.todayActivities,
      format: 'number',
      tone: 'emerald',
      icon: IconCalendar,
      helper: 'Tercatat hari ini (WIB)',
    },
    {
      key: 'changeActivities',
      label: 'Aktivitas Perubahan',
      value: source.changeActivities,
      format: 'number',
      tone: 'orange',
      icon: IconTrendingUp,
      helper: 'Pembaruan, status & override',
    },
    {
      key: 'entityTypeCount',
      label: 'Jumlah Jenis Entitas',
      value: source.entityTypeCount,
      format: 'number',
      tone: 'rose',
      icon: IconCategory,
      helper: 'Kategori entitas terdampak',
    },
  ];

  return <FinanceStatCards cards={cards} className={className} />;
}
