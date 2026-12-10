import { FINANCE_ALL_VALUE } from '../../../utils/helpers/constant';
import {
  IconLock,
  IconPerson,
  IconQuestion,
} from '../../../utils/helpers/decorations';

const CHIP_CLASS =
  'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[12px] font-semibold leading-4';

const buildScopeLabel = (value, prefix, emptyLabel) =>
  value && value !== FINANCE_ALL_VALUE ? `${prefix} ${value}` : emptyLabel;

/**
 * Effective scope + capability strip shared by every Admin & Leader finance view.
 *
 * `scope` is the server-resolved scope (§6.2) and `capabilities` the role flags
 * (§6.1). Admin-only `actions` stay hidden unless the role can manage and write
 * actions are enabled, so Phase 1 never renders a write affordance.
 *
 * Example:
 * <FinanceScopeBar capabilities={capabilities} scope={scope} />
 */
export default function FinanceScopeBar({
  capabilities,
  scope,
  actions,
  className = '',
}) {
  const capabilitySource = capabilities ?? {};
  const scopeSource = scope ?? {};
  const role = String(capabilitySource.role ?? '').trim();
  const zoneLabel = buildScopeLabel(scopeSource.zone, 'Zona', 'Semua Zona');
  const batchLabel = buildScopeLabel(
    scopeSource.batch,
    'Kloter',
    'Semua Kloter',
  );
  const canShowAdminActions = Boolean(
    capabilitySource.canManage && capabilitySource.writeActionsEnabled,
  );

  return (
    <section
      aria-label="Cakupan dan hak akses keuangan"
      className={`mb-4 flex flex-col gap-2 rounded-2xl border border-slate-200/80 bg-white px-3 py-2.5 shadow-xs sm:flex-row sm:flex-wrap sm:items-center ${className}`}
    >
      {role && (
        <span
          className={`${CHIP_CLASS} border-sea-green-200 bg-sea-green-50 text-sea-green-700`}
        >
          <IconPerson className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="capitalize">{role}</span>
        </span>
      )}

      <span
        className={`${CHIP_CLASS} border-slate-200 bg-slate-50 text-slate-700`}
      >
        {zoneLabel}
        {scopeSource.zoneLocked && (
          <span className="inline-flex items-center gap-1 border-l border-slate-300 pl-1.5 text-[10px] font-bold text-slate-500">
            <IconLock className="h-3 w-3 shrink-0" aria-hidden="true" />
            Terkunci
          </span>
        )}
      </span>

      <span
        className={`${CHIP_CLASS} border-slate-200 bg-slate-50 text-slate-700`}
      >
        {batchLabel}
        {scopeSource.batchLocked && (
          <span className="inline-flex items-center gap-1 border-l border-slate-300 pl-1.5 text-[10px] font-bold text-slate-500">
            <IconLock className="h-3 w-3 shrink-0" aria-hidden="true" />
            Terkunci
          </span>
        )}
      </span>

      <p className="flex items-center gap-1.5 text-[12px] leading-4 text-slate-500 sm:ml-auto">
        <IconQuestion className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        Aksi tulis dinonaktifkan pada Phase 1.
      </p>

      {actions && canShowAdminActions && (
        <div className="flex flex-wrap items-center gap-2">{actions}</div>
      )}
    </section>
  );
}
