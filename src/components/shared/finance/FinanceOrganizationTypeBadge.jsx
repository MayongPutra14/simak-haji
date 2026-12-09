import { getOrganizationTypeMeta } from '../../../utils/helpers/finance';

const BASE_BADGE_CLASS =
  'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-semibold leading-4';

/**
 * Organization transaction type badge (Pemasukan / Pengeluaran).
 * Thin wrapper over `getOrganizationTypeMeta` so the label and tone stay in
 * finance.js and the shared table/card render the same chip.
 * Example: <FinanceOrganizationTypeBadge type="expense" />
 */
export default function FinanceOrganizationTypeBadge({ type, className = '' }) {
  const meta = getOrganizationTypeMeta(type);

  return (
    <span
      className={`${BASE_BADGE_CLASS} ${meta.toneClass} ${className}`}
      title={meta.label}
    >
      <span
        className="h-1.5 w-1.5 shrink-0 rounded-full bg-current"
        aria-hidden="true"
      />
      {meta.label}
    </span>
  );
}
