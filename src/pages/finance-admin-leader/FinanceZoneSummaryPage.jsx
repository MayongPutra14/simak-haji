import { useCallback, useState } from 'react';
import { useAuth } from '../../features/auth/useAuth';
import { useFinanceZoneSummary } from '../../hooks/shared/finance/index';
import {
  FinanceBusyState,
  FinanceEmptyState,
  FinanceErrorState,
  FinanceLoadingState,
} from '../../components/user/finance/FinanceState';
import {
  FinanceFilters,
  FinancePageHeader,
  FinanceScopeBar,
  FinanceZoneComparisonChart,
  FinanceZoneSummaryCards,
  FinanceZoneSummaryTable,
} from '../../components/shared/finance/index';
import {
  FINANCE_ALL_VALUE,
  FINANCE_DEFAULT_ZONE_SUMMARY_FILTERS,
  FINANCE_TABLE_DETAIL_HINT,
} from '../../utils/helpers/constant';
import {
  buildFinancePeriodOptions,
  formatFinancePeriodLabel,
} from '../../utils/helpers/finance';
import { IconReceiptOutline } from '../../utils/helpers/decorations';

const LEADER_LOCKED_FIELDS = ['zone'];

// §7.5 RETURNS NO `filterOptions`, SO THE WINDOW IS GENERATED ONCE PER LOAD
const PERIOD_FILTER_OPTIONS = [
  { value: FINANCE_ALL_VALUE, label: 'Semua Periode' },
  ...buildFinancePeriodOptions().map((period) => ({
    value: period,
    label: formatFinancePeriodLabel(period),
  })),
];

/**
 * View 04 — Ringkasan Keuangan Zona.
 *
 * Shared by Admin and Leader. §7.5 returns one row per zone with `zone: "all"`
 * and a single session-zone row for the Leader, so the table and the chart read
 * the same `zones` array instead of re-aggregating on the client. Admin owns the
 * `zone` filter; the Leader sees the server scope as a locked chip and never
 * sends it. `period` stays editable for both roles.
 *
 * Every total is organisation cash — jamaah payments are never included here.
 */
export default function FinanceZoneSummaryPage() {
  const { user } = useAuth();
  const role = String(user?.role ?? '').toLowerCase();
  const isLeader = role === 'leader';

  const [filters, setFilters] = useState(FINANCE_DEFAULT_ZONE_SUMMARY_FILTERS);

  const {
    zones,
    summary,
    capabilities,
    scope,
    isLoading,
    isBusy,
    error,
    refetch,
  } = useFinanceZoneSummary({
    zone: isLeader ? FINANCE_ALL_VALUE : filters.zone,
    period: filters.period,
  });

  const handleFilterChange = useCallback(
    (field, value) => {
      // THE LOCKED LEADER ZONE IS NEVER WRITTEN OR SENT
      if (isLeader && LEADER_LOCKED_FIELDS.includes(field)) return;

      setFilters((previous) => ({ ...previous, [field]: value }));
    },
    [isLeader],
  );

  const handleResetFilters = useCallback(() => {
    setFilters(FINANCE_DEFAULT_ZONE_SUMMARY_FILTERS);
  }, []);

  const isFilterActive =
    filters.period !== FINANCE_ALL_VALUE ||
    (!isLeader && filters.zone !== FINANCE_ALL_VALUE);

  // LEADER CHIPS MIRROR THE SERVER SCOPE, NOT THE LOCAL FILTER STATE
  const filterValues = isLeader
    ? { ...filters, zone: scope?.zone ?? FINANCE_ALL_VALUE }
    : filters;

  const hasZones = Array.isArray(zones) && zones.length > 0;

  return (
    <div className="w-[95%] md:w-[98%] mx-auto p-4 my-4 space-y-6 bg-white rounded-xl shadow-md border border-slate-200">
      <FinancePageHeader
        title="Ringkasan Keuangan Zona"
        subtitle="Pantau pemasukan, pengeluaran, dan saldo kas organisasi berdasarkan zona."
      />

      <FinanceScopeBar capabilities={capabilities} scope={scope} />

      {error ? (
        <FinanceErrorState message={error} onRetry={refetch} />
      ) : isLoading ? (
        <FinanceLoadingState cardCount={4} rows={4} />
      ) : (
        <>
          <FinanceZoneSummaryCards summary={summary} />

          <FinanceFilters
            fields={['zone', 'period']}
            values={filterValues}
            options={{ period: PERIOD_FILTER_OPTIONS }}
            lockedFields={isLeader ? LEADER_LOCKED_FIELDS : []}
            onChange={handleFilterChange}
            onReset={handleResetFilters}
            isFilterActive={isFilterActive}
          />

          {isBusy && (
            <FinanceBusyState label="Memperbarui ringkasan keuangan zona..." />
          )}

          <FinanceZoneComparisonChart zones={zones} />

          <section
            aria-labelledby="finance-zone-table-title"
            className="space-y-2"
          >
            <h2
              id="finance-zone-table-title"
              className="text-base font-bold text-slate-700 md:text-lg"
            >
              Rincian Keuangan per Zona
            </h2>

            {hasZones ? (
              <>
                <p className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-[12px] leading-5 text-slate-500">
                  {FINANCE_TABLE_DETAIL_HINT}
                </p>
                <FinanceZoneSummaryTable items={zones} summary={summary} />
              </>
            ) : (
              <FinanceEmptyState
                icon={IconReceiptOutline}
                title="Belum Ada Data Keuangan Zona"
                description={
                  isFilterActive
                    ? 'Tidak ada transaksi organisasi pada zona dan periode yang dipilih.'
                    : 'Transaksi organisasi per zona akan tampil di sini setelah tercatat.'
                }
                onReset={isFilterActive ? handleResetFilters : undefined}
              />
            )}
          </section>
        </>
      )}
    </div>
  );
}
