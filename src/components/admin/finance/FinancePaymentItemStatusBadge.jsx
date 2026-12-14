import {
  IconCancelCircle,
  IconCheckCircle,
} from '../../../utils/helpers/decorations';
import { getFinancePaymentItemStatusMeta } from '../../../utils/helpers/finance';

// ICON KEYS COME FROM finance.js META (check / close)
const STATUS_ICONS = {
  check: IconCheckCircle,
  close: IconCancelCircle,
};

const BASE_BADGE_CLASS =
  'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-semibold leading-4';

/**
 * Payment item status badge (Aktif / Tidak Aktif).
 * Thin wrapper over `getFinancePaymentItemStatusMeta` so the shared
 * `FinanceBadges.jsx` stays untouched.
 * Example: <FinancePaymentItemStatusBadge isActive={false} />
 */
export default function FinancePaymentItemStatusBadge({
  isActive,
  className = '',
}) {
  const meta = getFinancePaymentItemStatusMeta(isActive);
  const Icon = STATUS_ICONS[meta.iconKey] ?? IconCancelCircle;

  return (
    <span
      className={`${BASE_BADGE_CLASS} ${meta.toneClass} ${className}`}
      title={meta.label}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      {meta.label}
    </span>
  );
}
