import {
  IconAlertCircle,
  IconCancelCircle,
  IconCategory,
  IconCheckCircleFill,
  IconClock,
  IconMecah,
  IconTimeLapes,
} from '../../../utils/helpers/decorations';
import { FINANCE_CATEGORY } from '../../../utils/helpers/constant';
import {
  getCategoryMeta,
  getObligationStatusMeta,
  getTransactionStatusMeta,
} from '../../../utils/helpers/finance';

// ICON KEYS COME FROM finance.js META (check / half / clock / alert / close)
const STATUS_ICONS = {
  check: IconCheckCircleFill,
  half: IconTimeLapes,
  clock: IconClock,
  alert: IconAlertCircle,
  close: IconCancelCircle,
};

const BASE_BADGE_CLASS =
  'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold leading-4';

function FinanceBadge({ meta, icon: Icon, className = '' }) {
  return (
    <span
      className={`${BASE_BADGE_CLASS} ${meta.toneClass} ${className}`}
      title={meta.label}
    >
      {Icon && <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
      {meta.label}
    </span>
  );
}

/**
 * Category badge (Pembayaran Jamaah / Pembayaran Tanah Suci).
 * Example: <CategoryBadge category="holy_land_payment" />
 */
export function CategoryBadge({ category, className = '' }) {
  const meta = getCategoryMeta(category);
  const Icon =
    category === FINANCE_CATEGORY.HOLY_LAND_PAYMENT ? IconMecah : IconCategory;

  return <FinanceBadge meta={meta} icon={Icon} className={className} />;
}

/**
 * Obligation status badge (Lunas / Dibayar Sebagian / Belum Lunas).
 * Example: <ObligationStatusBadge status="partial" />
 */
export function ObligationStatusBadge({ status, className = '' }) {
  const meta = getObligationStatusMeta(status);
  const Icon = STATUS_ICONS[meta.iconKey] ?? IconAlertCircle;

  return <FinanceBadge meta={meta} icon={Icon} className={className} />;
}

/**
 * Transaction status badge (Terverifikasi / Menunggu Verifikasi / Ditolak).
 * Example: <TransactionStatusBadge status="verified" />
 */
export function TransactionStatusBadge({ status, className = '' }) {
  const meta = getTransactionStatusMeta(status);
  const Icon = STATUS_ICONS[meta.iconKey] ?? IconClock;

  return <FinanceBadge meta={meta} icon={Icon} className={className} />;
}
