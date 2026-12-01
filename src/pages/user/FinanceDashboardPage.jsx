import { useAuth } from '../../features/auth/useAuth';
import { useFinanceSummary } from '../../hooks/user/useFinanceSummary';
import {
  FinanceErrorState,
  FinanceLoadingState,
  FinancePageHeader,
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
    <div className="min-h-screen bg-slate-50 pb-8">
      <main className="mx-auto w-[95%] pb-6 pt-4 md:w-[98%] md:pt-6">
        <FinancePageHeader
          title="Dashboard Keuangan"
          subtitle="Ringkasan kewajiban, status pembayaran, dan riwayat setoran Anda."
        />

        {isLoading && !summary ? (
          <FinanceLoadingState cardCount={4} rows={4} />
        ) : error ? (
          <FinanceErrorState message={error} onRetry={refetch} />
        ) : summary ? (
          <>
            <FinanceSummaryCards summary={summary} />
            <PaymentStatusBreakdown totals={summary.totals} />
            <ObligationPreviewTable obligations={summary.previewObligations} />
            <ObligationPreviewCard obligations={summary.previewObligations} />
            <RecentTransactionList transactions={summary.recentTransactions} />
          </>
        ) : null}
      </main>
    </div>
  );
}
