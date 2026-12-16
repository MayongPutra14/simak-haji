import {
  FINANCE_ALL_VALUE,
  FINANCE_AUDIT_ACTION_TYPE_OPTIONS,
  FINANCE_AUDIT_ENTITY_TYPE_OPTIONS,
  FINANCE_HISTORY_STATUS_OPTIONS,
  FINANCE_HISTORY_TYPE_OPTIONS,
  FINANCE_ZONE_OPTIONS,
} from '../../../utils/helpers/constant';
import {
  IconLock,
  IconRefresh,
  IconSearch,
} from '../../../utils/helpers/decorations';
import InlineFilterBar from '../../ui/global/InlineFilterBar';

// FALLBACK OPTIONS KEEP THE BAR USABLE WHILE A PAGE FORWARDS SERVER OPTIONS
const SELECT_FIELD_CONFIG = {
  zone: { options: FINANCE_ZONE_OPTIONS },
  batch: {
    options: [{ value: FINANCE_ALL_VALUE, label: 'Semua Kloter' }],
  },
  status: { options: FINANCE_HISTORY_STATUS_OPTIONS },
  type: { options: FINANCE_HISTORY_TYPE_OPTIONS },
  entityType: { options: FINANCE_AUDIT_ENTITY_TYPE_OPTIONS },
  actionType: { options: FINANCE_AUDIT_ACTION_TYPE_OPTIONS },
  period: {
    options: [{ value: FINANCE_ALL_VALUE, label: 'Semua Periode' }],
  },
};

// OPTIONAL SECONDARY SEARCHES — APPEND-ONLY, `search` KEEPS ITS CURRENT BEHAVIOR
const ADDITIONAL_SEARCH_FIELDS = [
  {
    key: 'searchJamaah',
    label: 'Cari Jamaah',
    placeholder: 'Cari nama jamaah...',
  },
  {
    key: 'searchItem',
    label: 'Cari Item Pembayaran',
    placeholder: 'Cari nama item pembayaran...',
  },
];

// LOCKED FIELDS RENDER AS READ-ONLY SCOPE CHIPS (LEADER), NEVER AS SELECTS
const LOCKED_FIELD_CONFIG = {
  zone: { prefix: 'Zona', emptyLabel: 'Semua Zona' },
  batch: { prefix: 'Kloter', emptyLabel: 'Semua Kloter' },
};

const DATE_FIELDS = [
  { key: 'startDate', label: 'Dari Tanggal' },
  { key: 'endDate', label: 'Sampai Tanggal' },
];

// DATE INPUTS USE AN EMPTY VALUE; THE CONTRACT USES 'all' FOR "NO BOUND"
const toDateInputValue = (value) =>
  value && value !== FINANCE_ALL_VALUE ? value : '';

export default function FinanceFilters({
  fields = [],
  values = {},
  options = {},
  lockedFields = [],
  onChange,
  onReset,
  isFilterActive = false,
  searchPlaceholder = 'Cari data keuangan...',
  searchPlaceholders = {},
  className = '',
}) {
  const safeFields = Array.isArray(fields) ? fields : [];
  const safeValues = values ?? {};
  const safeOptions = options ?? {};
  const safePlaceholders = searchPlaceholders ?? {};
  const lockedFieldSet = new Set(
    Array.isArray(lockedFields) ? lockedFields : [],
  );
  const hasSearch = safeFields.includes('search');
  const hasReset = typeof onReset === 'function';

  const additionalSearchFields = ADDITIONAL_SEARCH_FIELDS.filter((field) =>
    safeFields.includes(field.key),
  );

  const visibleLockedFields = safeFields.filter(
    (field) => lockedFieldSet.has(field) && LOCKED_FIELD_CONFIG[field],
  );

  const batchOptions = safeOptions.batch;
  const showBatchText =
    safeFields.includes('batch') &&
    !lockedFieldSet.has('batch') &&
    !(Array.isArray(batchOptions) && batchOptions.length > 0);
  const batchValue =
    safeValues.batch && safeValues.batch !== FINANCE_ALL_VALUE
      ? safeValues.batch
      : '';

  const selectFilters = safeFields
    .filter(
      (field) =>
        SELECT_FIELD_CONFIG[field] &&
        !lockedFieldSet.has(field) &&
        !(field === 'batch' && showBatchText),
    )
    .map((field) => ({
      key: field,
      value: safeValues[field] ?? FINANCE_ALL_VALUE,
      options: safeOptions[field] ?? SELECT_FIELD_CONFIG[field].options,
      onChange: (value) => onChange?.(field, value),
    }));

  const visibleDateFields = DATE_FIELDS.filter((field) =>
    safeFields.includes(field.key),
  );

  return (
    <section
      aria-label="Filter keuangan"
      className={`mb-4 space-y-2 ${className}`}
    >
      {(hasSearch || additionalSearchFields.length > 0 || hasReset) && (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          {hasSearch && (
            <label className="relative min-w-0 flex-1">
              <span className="sr-only">Cari data keuangan</span>
              <IconSearch
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={safeValues.search ?? ''}
                onChange={(event) => onChange?.('search', event.target.value)}
                placeholder={searchPlaceholder}
                className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pr-3 pl-9 text-xs font-medium text-slate-700 shadow-sm transition-colors placeholder:text-slate-400 focus:border-sea-green-500 focus:ring-2 focus:ring-sea-green-500/20 focus:outline-none"
              />
            </label>
          )}

          {additionalSearchFields.map((field) => (
            <label key={field.key} className="relative min-w-0 flex-1">
              <span className="sr-only">{field.label}</span>
              <IconSearch
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={safeValues[field.key] ?? ''}
                onChange={(event) => onChange?.(field.key, event.target.value)}
                placeholder={safePlaceholders[field.key] ?? field.placeholder}
                className="w-full rounded-xl border border-slate-200 bg-white py-2 pr-3 pl-9 text-xs font-medium text-slate-700 shadow-sm transition-colors placeholder:text-slate-400 focus:border-sea-green-500 focus:ring-2 focus:ring-sea-green-500/20 focus:outline-none"
              />
            </label>
          ))}

          {hasReset && (
            <button
              type="button"
              onClick={onReset}
              disabled={!isFilterActive}
              className="inline-flex gap-2 shrink-0 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-bold text-rose-600 shadow-sm transition-all hover:bg-rose-100 focus:outline-none focus:ring-2 focus:ring-rose-300 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 sm:ml-auto"
            >
              <IconRefresh className="w-4 h-4 " />
              Reset Filter
            </button>
          )}
        </div>
      )}

      {visibleLockedFields.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-100 bg-slate-50/80 p-3">
          {visibleLockedFields.map((field) => {
            const config = LOCKED_FIELD_CONFIG[field];
            const value = safeValues[field];
            const label =
              value && value !== FINANCE_ALL_VALUE
                ? `${config.prefix} ${value}`
                : config.emptyLabel;

            return (
              <span
                key={field}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[12px] font-semibold leading-4 text-slate-700"
              >
                {label}
                <span className="inline-flex items-center gap-1 border-l border-slate-300 pl-1.5 text-[10px] font-bold text-slate-500">
                  <IconLock className="h-3 w-3 shrink-0" aria-hidden="true" />
                  Terkunci
                </span>
              </span>
            );
          })}

          <span className="text-[12px] leading-4 text-red-500">
            *Berdasarkan Zona Kepemimpinan Anda
          </span>
        </div>
      )}

      {showBatchText && (
        <div className="rounded-xl border border-slate-100 bg-slate-50/80 p-3">
          <label className="flex min-w-0 flex-col gap-1 text-[12px] font-semibold text-slate-500">
            Kloter
            <input
              type="text"
              value={batchValue}
              onChange={(event) => {
                const nextValue = event.target.value;
                onChange?.(
                  'batch',
                  nextValue.trim() ? nextValue : FINANCE_ALL_VALUE,
                );
              }}
              placeholder="Semua Kloter"
              maxLength={20}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 shadow-sm transition-colors placeholder:text-slate-400 focus:border-sea-green-500 focus:ring-2 focus:ring-sea-green-500/20 focus:outline-none"
            />
          </label>
        </div>
      )}

      {selectFilters.length > 0 && <InlineFilterBar filters={selectFilters} />}

      {visibleDateFields.length > 0 && (
        <div className="flex flex-col gap-2 rounded-xl border border-slate-100 bg-slate-50/80 p-3 sm:flex-row sm:items-center">
          {visibleDateFields.map(({ key, label }) => (
            <label
              key={key}
              className="flex min-w-0 flex-1 flex-col gap-1 text-[12px] font-semibold text-slate-500"
            >
              {label}
              <input
                type="date"
                value={toDateInputValue(safeValues[key])}
                onChange={(event) =>
                  onChange?.(key, event.target.value || FINANCE_ALL_VALUE)
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 shadow-sm transition-colors focus:border-sea-green-500 focus:ring-2 focus:ring-sea-green-500/20 focus:outline-none"
              />
            </label>
          ))}
        </div>
      )}
    </section>
  );
}
