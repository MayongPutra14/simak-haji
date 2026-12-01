import InlineFilterBar from '../../../ui/global/InlineFilterBar';
import {
  IconClose,
  IconRefresh,
  IconSearch,
} from '../../../../utils/helpers/decorations';
import {
  FINANCE_ALL_VALUE,
  FINANCE_CATEGORY_OPTIONS,
  FINANCE_SEARCH_MAX,
} from '../../../../utils/helpers/constant';

/**
 * Controlled search + category/year filters for the history page.
 * Year options come from `filterOptions.years` (contract §5.3) — never hardcoded.
 * Example: <HistoryFilters filters={filters} filterOptions={filterOptions} onChange={handleFilterChange} onReset={resetFilters} />
 */
export default function HistoryFilters({
  filters = {},
  filterOptions = {},
  onChange,
  onReset,
  isFilterActive = false,
  isLoading = false,
}) {
  const search = filters.search ?? '';
  const category = filters.category ?? FINANCE_ALL_VALUE;
  const year = filters.year ?? FINANCE_ALL_VALUE;

  const availableYears = Array.isArray(filterOptions.years)
    ? filterOptions.years
    : [];

  // YEAR VALUES ARE STRINGS SO THE SELECT COMPARISON STAYS STABLE
  const yearOptions = [
    { value: FINANCE_ALL_VALUE, label: 'Semua Tahun' },
    ...availableYears
      .filter((value) => value !== null && value !== undefined && value !== '')
      .map((value) => ({
        value: String(value),
        label: `Tahun ${value}`,
      })),
  ];

  const inlineFilters = [
    {
      key: 'category',
      value: category,
      options: FINANCE_CATEGORY_OPTIONS,
      onChange: (value) => onChange?.('category', value),
    },
    {
      key: 'year',
      value: year,
      options: yearOptions,
      onChange: (value) => onChange?.('year', value),
    },
  ];

  return (
    <section
      aria-label="Filter riwayat pembayaran"
      className="mb-4 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm lg:p-5"
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        {/* SEARCH INPUT — MAX LENGTH COMES FROM THE CONTRACT (100) */}
        <div className="relative min-w-0 flex-1">
          <IconSearch
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />

          <input
            type="search"
            value={search}
            maxLength={FINANCE_SEARCH_MAX}
            disabled={isLoading}
            onChange={(event) => onChange?.('search', event.target.value)}
            placeholder="Cari item, nomor referensi, atau keterangan..."
            aria-label="Cari item pembayaran, nomor referensi, atau keterangan"
            className="h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-10 text-sm text-slate-700 placeholder:text-slate-400 transition-colors focus:border-sea-green-500 focus:outline-none focus:ring-2 focus:ring-sea-green-200 disabled:cursor-not-allowed disabled:opacity-60"
          />

          {search && (
            <button
              type="button"
              onClick={() => onChange?.('search', '')}
              aria-label="Hapus pencarian"
              className="absolute right-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
            >
              <IconClose className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          {/* SELECTS COME FROM THE GLOBAL BAR; ITS OWN RESET STAYS OFF */}
          <InlineFilterBar filters={inlineFilters} />

          <button
            type="button"
            onClick={onReset}
            disabled={!isFilterActive || isLoading}
            className="inline-flex h-9 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-xs font-bold text-slate-600 transition-colors hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <IconRefresh className="h-4 w-4" aria-hidden="true" />
            Atur Ulang
          </button>
        </div>
      </div>
    </section>
  );
}
