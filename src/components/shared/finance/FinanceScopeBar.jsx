import {
  FINANCE_ADMIN_ONLY_USE_MOCK,
  FINANCE_ALL_VALUE,
} from '../../../utils/helpers/constant';
import { IconLock, IconPerson } from '../../../utils/helpers/decorations';

const CHIP_CLASS =
  'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[12px] font-semibold leading-4';

const buildScopeLabel = (value, prefix, emptyLabel) =>
  value && value !== FINANCE_ALL_VALUE ? `${prefix} ${value}` : emptyLabel;

/**
 * Effective scope + capability strip shared by every Admin & Leader finance view.
 *
 * `scope` is the server-resolved scope (§6.2) and `capabilities` the role flags
 * (§6.1). Write actions default to any server-granted write capability combined
 * with `writeActionsEnabled`; a page can narrow the gate to one capability with
 * `actionCapability` or override it explicitly with `canShowActions` (the write
 * flag still applies). Omitted props therefore keep every existing page unchanged.
 * While `FINANCE_ADMIN_ONLY_USE_MOCK` is on, a small simulation notice renders
 * so no one mistakes in-memory mutation results for live backend data.
 *
 * Example:
 * <FinanceScopeBar
 *   capabilities={capabilities}
 *   scope={scope}
 *   actions={actions}
 *   actionCapability="canManagePaymentItems"
 * />
 */
export default function FinanceScopeBar({
  capabilities,
  scope,
  actions,
  canShowActions,
  actionCapability,
  hint,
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

  // DEFAULT GATE: ANY SERVER-GRANTED WRITE CAPABILITY, NEVER `canManage` ALONE
  const defaultCanShowActions = Boolean(
    capabilitySource.writeActionsEnabled &&
    (capabilitySource.canManage ||
      capabilitySource.canManagePaymentItems ||
      capabilitySource.canRecordPayments ||
      capabilitySource.canManageOrganizationFinance ||
      capabilitySource.canOverrideObligationStatus),
  );

  let resolvedCanShowActions = defaultCanShowActions;

  // AN EXPLICIT OVERRIDE STILL CANNOT BYPASS `writeActionsEnabled`
  if (typeof canShowActions === 'boolean') {
    resolvedCanShowActions =
      canShowActions && Boolean(capabilitySource.writeActionsEnabled);
  } else if (actionCapability) {
    resolvedCanShowActions = Boolean(
      capabilitySource[actionCapability] &&
      capabilitySource.writeActionsEnabled,
    );
  }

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

      {hint && (
        <p className="text-[12px] leading-4 text-slate-500 sm:ml-auto">
          {hint}
        </p>
      )}

      {FINANCE_ADMIN_ONLY_USE_MOCK && (
        <p className="rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-medium leading-4 text-amber-700">
          Mode simulasi mutasi aktif (data tulis disimpan di memori sesi hingga
          tahap integrasi API penuh).
        </p>
      )}

      {actions && resolvedCanShowActions && (
        <div className="flex flex-wrap items-center gap-2">{actions}</div>
      )}
    </section>
  );
}
