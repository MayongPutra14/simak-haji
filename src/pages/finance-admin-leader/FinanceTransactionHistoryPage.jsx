import { FinancePagePlaceholder } from '../../components/shared/finance/index';

const DESCRIPTION =
  'Riwayat seluruh transaksi pembayaran jamaah dan keuangan organisasi.';

export default function FinanceTransactionHistoryPage() {
  return (
    <FinancePagePlaceholder
      title="Riwayat Transaksi"
      description={DESCRIPTION}
    />
  );
}
