import {
  IconAdjust,
  IconCancelCircle,
  IconCheckCircle,
  IconClock,
} from '../../../utils/helpers/decorations';
import { getAdminTransactionStatusMeta } from '../../../utils/helpers/finance';

// ICON KEYS COME FROM finance.js META (check / clock / edit / close)
const STATUS_ICONS = {
  check: IconCheckCircle,
  clock: IconClock,
  edit: IconAdjust,
  close: IconCancelCircle,
};

const BASE_BADGE_CLASS =
  'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-semibold leading-4';

/**
 * Admin/Leader transaction status badge (Berhasil / Menunggu / Dikoreksi / Dibatalkan).
 * Thin wrapper over `getAdminTransactionStatusMeta` so `FinanceBadges.jsx` stays untouched.
 * Example: <FinanceAdminStatusBadge status="cancelled" />
 */
export default function FinanceAdminStatusBadge({ status, className = '' }) {
  const meta = getAdminTransactionStatusMeta(status);
  const Icon = STATUS_ICONS[meta.iconKey] ?? IconClock;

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
