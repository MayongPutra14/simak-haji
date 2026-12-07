import { FinancePagePlaceholder } from '../../components/shared/finance/index';

const DESCRIPTION =
  'Ringkasan pemasukan, pengeluaran, dan saldo keuangan pada setiap zona.';

export default function FinanceZoneSummaryPage() {
  return (
    <FinancePagePlaceholder
      title="Ringkasan Keuangan Zona"
      description={DESCRIPTION}
    />
  );
}
