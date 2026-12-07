import { Link } from 'react-router';
import { IconChevronBack } from '../../../utils/helpers/decorations';

/**
 * Shared page header for the Admin & Leader finance views.
 *
 * The optional back link keeps the caller on its role branch; the trailing
 * `actions` slot lets a page mount its own primary affordance without forking
 * the header. Layout stacks below `sm` so it stays usable from 360 px.
 *
 * Example:
 * <FinancePageHeader
 *   title="Ringkasan Keuangan"
 *   subtitle="Ringkasan kewajiban pembayaran jamaah dan arus kas organisasi."
 *   backTo="/admin/finance"
 * />
 */
export default function FinancePageHeader({
  title,
  subtitle,
  backTo,
  backLabel = 'Kembali',
  actions,
  className = '',
}) {
  return (
    <header
      className={`mb-4 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between ${className}`}
    >
      <div className="min-w-0 space-y-1">
        {backTo && (
          <Link
            to={backTo}
            className="inline-flex items-center gap-1 text-xs font-semibold text-sea-green-700 transition-colors hover:text-sea-green-800"
          >
            <IconChevronBack
              className="h-3.5 w-3.5 shrink-0"
              aria-hidden="true"
            />
            {backLabel}
          </Link>
        )}

        <h1 className="text-xl font-bold tracking-tight text-slate-900 md:text-2xl">
          {title}
        </h1>

        {subtitle && (
          <p className="max-w-2xl text-xs leading-relaxed text-slate-500 md:text-sm">
            {subtitle}
          </p>
        )}
      </div>

      {actions && (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {actions}
        </div>
      )}
    </header>
  );
}
