import {
  IconChevronBack,
  IconChevronNext,
} from '../../../utils/helpers/decorations';
import {
  formatNumberID,
  getFinancePaginationItems,
} from '../../../utils/helpers/finance';

const NAV_BUTTON_CLASS =
  'flex h-9 items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40';
const PAGE_BUTTON_CLASS =
  'flex h-9 min-w-9 items-center justify-center rounded-xl border px-2 text-xs font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-40';

/**
 * Pagination footer for the finance list pages.
 *
 * `pagination` is the normalized contract object { page, perPage, total, totalPages }.
 * Counts are rendered through finance.js so no number is formatted inline. The
 * page control is a numbered window with ellipsis markers (`1 ... 17 18`) and
 * never offers a per-page selector: every finance table is fixed at 10 rows.
 */
export default function FinancePagination({
  pagination,
  onPageChange,
  isLoading = false,
  itemLabel = 'data',
  className = '',
}) {
  if (!pagination || !pagination.total) return null;

  const page = Math.max(1, pagination.page ?? 1);
  const perPage = Math.max(1, pagination.perPage ?? 1);
  const total = Math.max(0, pagination.total ?? 0);
  const totalPages = Math.max(
    0,
    pagination.totalPages ?? Math.ceil(total / perPage),
  );

  const from = total === 0 ? 0 : (page - 1) * perPage + 1;
  const to = Math.min(page * perPage, total);

  const hasPreviousPage = page > 1;
  const hasNextPage = totalPages > 0 && page < totalPages;
  const pageItems = getFinancePaginationItems(page, Math.max(totalPages, 1));

  const goToPage = (target) => {
    if (isLoading || !onPageChange || target === page) return;

    onPageChange(target);
  };

  return (
    <nav
      aria-label="Navigasi halaman keuangan"
      className={`flex flex-col items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 py-3 sm:flex-row sm:px-6 ${className}`}
    >
      <p className="text-xs text-slate-500 sm:text-sm">
        Menampilkan{' '}
        <strong className="font-semibold text-slate-800">
          {formatNumberID(from)}–{formatNumberID(to)}
        </strong>{' '}
        dari{' '}
        <strong className="font-semibold text-slate-800">
          {formatNumberID(total)}
        </strong>{' '}
        {itemLabel}
      </p>

      <div className="flex flex-wrap items-center justify-center gap-1.5">
        <button
          type="button"
          onClick={() => goToPage(page - 1)}
          disabled={!hasPreviousPage || isLoading}
          aria-label="Halaman sebelumnya"
          title="Halaman Sebelumnya"
          className={`${NAV_BUTTON_CLASS} border-slate-200 bg-white text-slate-600 hover:bg-slate-100`}
        >
          <IconChevronBack className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Sebelumnya</span>
        </button>

        {pageItems.map((item, index) =>
          typeof item === 'number' ? (
            <button
              key={item}
              type="button"
              onClick={() => goToPage(item)}
              disabled={isLoading}
              aria-current={item === page ? 'page' : undefined}
              aria-label={`Halaman ${formatNumberID(item)}`}
              className={`${PAGE_BUTTON_CLASS} ${
                item === page
                  ? 'border-sea-green-600 bg-sea-green-600 text-white shadow-xs'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
              }`}
            >
              {formatNumberID(item)}
            </button>
          ) : (
            <span
              key={`ellipsis-${index}`}
              aria-hidden="true"
              className="px-1 text-xs font-semibold text-slate-400"
            >
              &hellip;
            </span>
          ),
        )}

        <button
          type="button"
          onClick={() => goToPage(page + 1)}
          disabled={!hasNextPage || isLoading}
          aria-label="Halaman berikutnya"
          title="Halaman Selanjutnya"
          className={`${NAV_BUTTON_CLASS} border-slate-200 bg-white text-slate-600 hover:bg-slate-100`}
        >
          <span className="hidden sm:inline">Berikutnya</span>
          <IconChevronNext className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </nav>
  );
}
