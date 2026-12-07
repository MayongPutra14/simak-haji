import { FinancePagePlaceholder } from '../../components/shared/finance/index';

const DESCRIPTION =
  'Ringkasan kewajiban pembayaran jamaah dan arus kas organisasi dalam satu tampilan.';

export default function FinanceOverviewPage() {
  return (
    <FinancePagePlaceholder
      title="Ringkasan Keuangan"
      description={DESCRIPTION}
    />
  );
}
