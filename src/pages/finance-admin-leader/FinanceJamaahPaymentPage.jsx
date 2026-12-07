import { FinancePagePlaceholder } from '../../components/shared/finance/index';

const DESCRIPTION =
  'Daftar progres pembayaran jamaah beserta rincian kewajiban dan riwayat transaksinya.';

export default function FinanceJamaahPaymentPage() {
  return (
    <FinancePagePlaceholder
      title="Pembayaran Jamaah"
      description={DESCRIPTION}
    />
  );
}
