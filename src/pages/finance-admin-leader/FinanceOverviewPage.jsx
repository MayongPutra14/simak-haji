import { useCallback, useState } from 'react';
import { Link } from 'react-router';
import { useAuth } from '../../features/auth/useAuth';
import { useFinanceOverview } from '../../hooks/shared/finance/index';
import {
  FinanceBusyState,
  FinanceErrorState,
  FinanceLoadingState,
} from '../../components/user/finance/FinanceState';
import {
  FinanceFilters,
  FinanceLedgerList,
  FinanceMonthlyActivityChart,
  FinanceOrganizationSummaryCards,
  FinancePageHeader,
  FinancePilgrimSummaryCards,
  FinanceScopeBar,
} from '../../components/shared/finance/index';
import { FINANCE_ALL_VALUE } from '../../utils/helpers/constant';
import { IconArrowRight } from '../../utils/helpers/decorations';

const DEFAULT_FILTERS = {
  zone: FINANCE_ALL_VALUE,
  batch: FINANCE_ALL_VALUE,
};

const LEADER_LOCKED_FIELDS = ['zone', 'batch'];
const RECENT_LIMIT = 5;

function OverviewSectionHeading({ id, title, description }) {
  return (
    <div className="mb-3">
      <h2 id={id} className="text-base font-bold text-slate-800 md:text-lg">
        {title}
      </h2>
      {description && (
        <p className="mt-0.5 text-xs leading-5 text-slate-500">{description}</p>
      )}
    </div>
  );
}

/**
 * View 01 — Ringkasan Keuangan.
 *
 * Shared by Admin and Leader. Admin owns the `zone` / `batch` filters; the
 * Leader receives the same fields as locked chips and never sends them, because
 * the server resolves the session scope. `batch` only narrows `pilgrimSummary`
 * server-side — organization cards and the chart are never filtered here.
 */
export default function FinanceOverviewPage() {
  const { user } = useAuth();
  const role = String(user?.role ?? '').toLowerCase();
  const isLeader = role === 'leader';
  const historyPath = `/${isLeader ? 'leader' : 'admin'}/finance/history`;

  const [filters, setFilters] = useState(DEFAULT_FILTERS);

  const { data, isLoading, isBusy, error, refetch } = useFinanceOverview({
    zone: isLeader ? FINANCE_ALL_VALUE : filters.zone,
    batch: isLeader ? FINANCE_ALL_VALUE : filters.batch,
    recentLimit: RECENT_LIMIT,
  });

  const supportsFilters = !isLeader;

  const handleFilterChange = useCallback(
    (field, value) => {
      if (isLeader) return;

      setFilters((previous) => ({ ...previous, [field]: value }));
    },
    [isLeader],
  );

  const handleResetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
  }, []);

  const isFilterActive =
    supportsFilters &&
    (filters.zone !== FINANCE_ALL_VALUE || filters.batch !== FINANCE_ALL_VALUE);

  // LEADER CHIPS MIRROR THE SERVER SCOPE, NOT THE LOCAL FILTER STATE
  const leaderFilterValues = {
    zone: data?.scope?.zone ?? FINANCE_ALL_VALUE,
    batch: data?.scope?.batch ?? FINANCE_ALL_VALUE,
  };
  const filterValues = isLeader ? leaderFilterValues : filters;

  return (
    <div className="space-y-5">
      <FinancePageHeader
        title="Ringkasan Keuangan"
        subtitle="Ringkasan kewajiban pembayaran jamaah dan arus kas organisasi dalam satu tampilan."
      />

      <FinanceScopeBar capabilities={data?.capabilities} scope={data?.scope} />

      <FinanceFilters
        fields={['zone', 'batch']}
        values={filterValues}
        lockedFields={isLeader ? LEADER_LOCKED_FIELDS : []}
        onChange={handleFilterChange}
        onReset={supportsFilters ? handleResetFilters : undefined}
        isFilterActive={isFilterActive}
      />

      {error && <FinanceErrorState message={error} onRetry={refetch} />}

      {!error && isLoading && !data && (
        <FinanceLoadingState cardCount={4} rows={4} />
      )}

      {!error && data && (
        <>
          {isBusy && (
            <FinanceBusyState label="Memperbarui ringkasan keuangan..." />
          )}

          <section aria-labelledby="finance-pilgrim-summary-title">
            <OverviewSectionHeading
              id="finance-pilgrim-summary-title"
              title="Ringkasan Pembayaran Jamaah"
              description="Ringkasan kewajiban dan pembayaran jamaah (terpisah dari kas organisasi)."
            />
            <FinancePilgrimSummaryCards summary={data.pilgrimSummary} />
          </section>

          <section aria-labelledby="finance-organization-summary-title">
            <OverviewSectionHeading
              id="finance-organization-summary-title"
              title="Ringkasan Keuangan Organisasi"
              description="Ringkasan kas operasional & donasi organisasi (tidak termasuk pembayaran jamaah)."
            />
            <FinanceOrganizationSummaryCards
              summary={data.organizationSummary}
            />
          </section>

          <FinanceMonthlyActivityChart monthlyActivity={data.monthlyActivity} />

          <section
            aria-labelledby="finance-recent-transactions-title"
            className="rounded-2xl border border-slate-200/80 bg-white shadow-sm"
          >
            <header className="flex flex-col gap-2 p-4 sm:flex-row sm:items-center sm:justify-between md:p-5">
              <div className="min-w-0">
                <h2
                  id="finance-recent-transactions-title"
                  className="text-base font-bold text-slate-800 md:text-lg"
                >
                  Transaksi Terbaru
                </h2>
                <p className="mt-0.5 text-xs leading-5 text-slate-500">
                  Catatan transaksi terbaru lintas domain keuangan.
                </p>
              </div>

              <Link
                to={historyPath}
                className="inline-flex w-fit shrink-0 items-center gap-1 text-xs font-semibold text-sea-green-700 transition-colors hover:text-sea-green-800 hover:underline"
              >
                Lihat Semua Riwayat
                <IconArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </header>

            <div className="px-4 pb-4 md:px-5 md:pb-5">
              <FinanceLedgerList rows={data.recentTransactions} />
            </div>
          </section>
        </>
      )}
    </div>
  );
}
