import {
  IconAlertCircle,
  IconRefresh,
  IconWallet,
} from '../../../utils/helpers/decorations';

// FEATURE-SCOPED SKELETON ATOM — MIRRORS THE SHARED CARD / LIST LAYOUT
function FinanceSkeletonBlock({ className = '' }) {
  return (
    <div className={`animate-pulse rounded-xl bg-slate-200/70 ${className}`} />
  );
}

const SKELETON_GRID_CLASS = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 sm:grid-cols-2',
  3: 'grid-cols-1 sm:grid-cols-3',
  4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
};

/**
 * First-load placeholder: stat cards on top, list rows below.
 * Example: <FinanceLoadingState cardCount={3} rows={5} />
 */
export function FinanceLoadingState({
  cardCount = 3,
  rows = 4,
  showCards = true,
}) {
  const gridClass = SKELETON_GRID_CLASS[cardCount] ?? SKELETON_GRID_CLASS[3];

  return (
    <div role="status" aria-live="polite" className="space-y-3 sm:space-y-4">
      {showCards && (
        <div className={`grid gap-3 sm:gap-4 ${gridClass}`}>
          {Array.from({ length: cardCount }).map((_, index) => (
            <FinanceSkeletonBlock key={index} className="h-28 rounded-2xl" />
          ))}
        </div>
      )}

      <FinanceSkeletonBlock className="h-14 rounded-2xl" />

      <div className="space-y-2">
        {Array.from({ length: rows }).map((_, index) => (
          <FinanceSkeletonBlock key={index} className="h-20 rounded-2xl" />
        ))}
      </div>

      <span className="sr-only">Memuat data keuangan...</span>
    </div>
  );
}

/**
 * Inline busy banner for a refetch / pagination while the previous rows stay visible.
 * Example: <FinanceBusyState label="Memperbarui daftar kewajiban..." />
 */
export function FinanceBusyState({
  label = 'Memperbarui data...',
  className = '',
}) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`flex items-center gap-2 rounded-xl border border-sea-green-200/70 bg-sea-green-50/70 px-3 py-2 text-xs font-medium text-sea-green-700 ${className}`}
    >
      <span
        className="h-3.5 w-3.5 shrink-0 animate-spin rounded-full border-2 border-sea-green-600 border-t-transparent"
        aria-hidden="true"
      />
      {label}
    </div>
  );
}

/**
 * Empty result for a list page. The reset action only renders when the caller
 * passes `onReset`, so the button never does nothing.
 * Example: <FinanceEmptyState onReset={resetFilters} isFilterActive />
 */
export function FinanceEmptyState({
  icon: Icon = IconWallet,
  title = 'Belum Ada Data Keuangan',
  description = 'Data keuangan Anda akan muncul di sini setelah tersedia.',
  onReset,
  resetLabel = 'Atur Ulang Filter',
}) {
  return (
    <div
      role="status"
      className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 px-4 py-12 text-center"
    >
      <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-sea-green-100/70 text-sea-green-600">
        <Icon className="h-8 w-8" aria-hidden="true" />
      </div>

      <h3 className="text-sm font-bold text-slate-700">{title}</h3>

      <p className="mt-1 max-w-xs text-xs leading-5 text-slate-500">
        {description}
      </p>

      {onReset && (
        <button
          type="button"
          onClick={onReset}
          className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-full bg-sea-green-700 px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-sea-green-800 focus:outline-none focus:ring-2 focus:ring-sea-green-300"
        >
          <IconRefresh className="h-4 w-4" aria-hidden="true" />
          {resetLabel}
        </button>
      )}
    </div>
  );
}

/**
 * Error surface that keeps the backend message verbatim and offers a retry.
 * Example: <FinanceErrorState message={error} onRetry={refetch} />
 */
export function FinanceErrorState({
  message,
  onRetry,
  title = 'Gagal Memuat Data Keuangan',
  retryLabel = 'Coba Lagi',
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-2xl border border-rose-200/70 bg-rose-50/60 px-4 py-12 text-center"
    >
      <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-rose-100 text-rose-500">
        <IconAlertCircle className="h-8 w-8" aria-hidden="true" />
      </div>

      <h3 className="text-sm font-bold text-rose-800">{title}</h3>

      <p className="mt-1 max-w-xs text-xs leading-5 text-rose-700/80">
        {message || 'Terjadi kesalahan saat mengambil data keuangan Anda.'}
      </p>

      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-full bg-rose-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-300"
        >
          <IconRefresh className="h-4 w-4" aria-hidden="true" />
          {retryLabel}
        </button>
      )}
    </div>
  );
}
