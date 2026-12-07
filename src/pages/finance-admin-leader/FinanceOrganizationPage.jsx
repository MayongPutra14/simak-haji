import { FinancePagePlaceholder } from '../../components/shared/finance/index';

const DESCRIPTION =
  'Daftar pemasukan dan pengeluaran organisasi pada setiap zona beserta saldonya.';

export default function FinanceOrganizationPage() {
  return (
    <FinancePagePlaceholder
      title="Keuangan Zona Organisasi"
      description={DESCRIPTION}
    />
  );
}
