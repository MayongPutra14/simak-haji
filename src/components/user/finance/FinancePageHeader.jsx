import { Link } from 'react-router';
import { IconArrowLeft } from '../../../utils/helpers/decorations';

/**
 * Page heading for the three finance pages.
 * `backTo` renders a router link; omit it on the dashboard.
 * Example: <FinancePageHeader title="Kewajiban Pembayaran" subtitle="…" backTo="/user/finance" />
 */
export default function FinancePageHeader({
  title,
  subtitle,
  backTo,
  backLabel = 'Kembali',
  className = '',
}) {
  return (
    <header className={`mb-4 sm:mb-6 ${className}`}>
      {backTo && (
        <Link
          to={backTo}
          className="mb-2 inline-flex items-center gap-1.5 rounded-lg text-xs font-semibold text-sea-green-700 transition-colors hover:text-sea-green-800 focus:outline-none focus:ring-2 focus:ring-sea-green-300"
        >
          <IconArrowLeft className="h-4 w-4" aria-hidden="true" />
          {backLabel}
        </Link>
      )}

      <h1 className="text-xl font-bold tracking-tight text-slate-800 md:text-2xl">
        {title}
      </h1>

      {subtitle && (
        <p className="mt-1 max-w-2xl text-xs leading-5 text-slate-500 md:text-sm">
          {subtitle}
        </p>
      )}
    </header>
  );
}
