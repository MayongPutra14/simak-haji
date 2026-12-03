import { useAuth } from '../../features/auth/useAuth';
import { useFinanceSummary } from '../../hooks/user/useFinanceSummary';
import BackButton from '../../components/ui/global/BackButton';
import {
  FinanceErrorState,
  FinanceLoadingState,
  FinanceSummaryCards,
  ObligationPreviewCard,
  ObligationPreviewTable,
  PaymentStatusBreakdown,
  RecentTransactionList,
} from '../../components/user/finance/index';

/**
 * Jamaah financial dashboard (contract §5.1).
 * Renders the four dashboard sections from one summary payload; the preview and
 * recent-transaction sections own their links to the two list pages.
 * Example: <Route path="finance" element={<FinanceDashboardPage />} />
 */
export default function FinanceDashboardPage() {
  const { user } = useAuth();
  const { summary, isLoading, error, refetch } = useFinanceSummary(user?.id);

  if (!user) return null;

  return (
    <div className="min-h-screen ">
      <main className="mx-auto w-[95%] p-4 mt-4 md:w-[98%]  rounded-xl shadow-md bg-white">
        <BackButton />
        {isLoading && !summary ? (
          <FinanceLoadingState cardCount={4} rows={4} />
        ) : error ? (
          <FinanceErrorState message={error} onRetry={refetch} />
        ) : summary ? (
          <div className="flex flex-col gap-4">
            <FinanceSummaryCards summary={summary} />
            <PaymentStatusBreakdown totals={summary.totals} />
            <ObligationPreviewTable obligations={summary.previewObligations} />
            <ObligationPreviewCard obligations={summary.previewObligations} />
            <RecentTransactionList transactions={summary.recentTransactions} />
          </div>
        ) : null}
      </main>
    </div>
  );
}
