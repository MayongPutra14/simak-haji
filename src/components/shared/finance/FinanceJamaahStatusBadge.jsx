import {
  IconAlertCircle,
  IconCheckCircle,
  IconClock,
  IconTimeLapes,
} from '../../../utils/helpers/decorations';
import { getObligationStatusMeta } from '../../../utils/helpers/finance';

// ICON KEYS COME FROM finance.js META (check / half / clock / alert / close)
const STATUS_ICONS = {
  check: IconCheckCircle,
  half: IconTimeLapes,
  clock: IconClock,
  alert: IconAlertCircle,
};

const BASE_BADGE_CLASS =
  'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold leading-4';

/**
 * Aggregate jamaah payment status badge (Lunas / Dibayar Sebagian / Belum Lunas).
 * Thin wrapper over `getObligationStatusMeta` so `FinanceBadges.jsx` stays untouched.
 * Example: <FinanceJamaahStatusBadge status="partial" />
 */
export default function FinanceJamaahStatusBadge({ status, className = '' }) {
  const meta = getObligationStatusMeta(status);
  const Icon = STATUS_ICONS[meta.iconKey] ?? IconAlertCircle;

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
