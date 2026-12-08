import {
  formatIDR,
  formatNumberID,
  formatPercentage,
} from '../../../utils/helpers/finance';

// VALUE FORMATTERS DELEGATE TO finance.js — THIS FILE NEVER FORMATS NUMBERS ITSELF
const VALUE_FORMATTERS = {
  idr: formatIDR,
  number: formatNumberID,
  percentage: formatPercentage,
};

// CARD TONES (emerald / orange / rose / slate) — TOKENS COME FROM src/index.css
const TONE_CLASS = {
  emerald: {
    card: 'border-transparent bg-emerald-300 border-emerald-200 hover:shadow-sea-green-600/40',
    label: 'text-white/90',
    value: 'text-white',
    helper: 'text-white/80',
    iconWrap: 'border-white/20 bg-white/15 backdrop-blur-xs text-white',
  },
  orange: {
    card: 'border-transparent bg-gradient-to-br from-orange-400 to-amber-500 border-transparent hover:shadow-orange-600/40',
    label: 'text-white/90',
    value: 'text-white',
    helper: 'text-white/80',
    iconWrap: 'border-white/20 bg-white/15 backdrop-blur-xs text-white',
  },
  yellow: {
    card: 'border-transparent bg-gradient-to-br from-yellow-400 to-amber-500 border-transparent hover:shadow-yellow-600/40',
    label: 'text-white/90',
    value: 'text-white',
    helper: 'text-white/80',
    iconWrap: 'border-white/20 bg-white/15 backdrop-blur-xs text-white',
  },
  rose: {
    card: 'border-transparent bg-gradient-to-br from-pink-500 to-rose-600 border-transparent hover:shadow-pink-600/40',
    label: 'text-white/90',
    value: 'text-white',
    helper: 'text-white/80',
    iconWrap: 'border-white/20 bg-white/15 backdrop-blur-xs text-white',
  },
  blue: {
    card: 'border-transparent bg-gradient-to-br from-blue-500 to-sky-600 border-transparent hover:shadow-blue-600/40',
    label: 'text-white/90',
    value: 'text-white',
    helper: 'text-white/80',
    iconWrap: 'border-white/20 bg-white/15 backdrop-blur-xs text-white',
  },
  teal: {
    card: 'border-transparent bg-gradient-to-br from-teal-500 to-emerald-600 border-transparent hover:shadow-teal-600/40',
    label: 'text-white/90',
    value: 'text-white',
    helper: 'text-white/80',
    iconWrap: 'border-white/20 bg-white/15 backdrop-blur-xs text-white',
  },
  slate: {
    card: 'border-transparent bg-gradient-to-br from-slate-500 to-slate-600 border-transparent hover:shadow-slate-600/40',
    label: 'text-white/90',
    value: 'text-white',
    helper: 'text-white/80',
    iconWrap: 'border-white/20 bg-white/15 backdrop-blur-xs text-white',
  },
};

// 1 / 3 / 4 CARD LAYOUTS FROM THE MOCKUPS
const GRID_CLASS = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 sm:grid-cols-2',
  3: 'grid-cols-1 sm:grid-cols-3',
  4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
};

const isEmptyValue = (value) =>
  value === null || value === undefined || value === '';

/**
 * Config-driven finance metric cards. The caller owns the data; this component
 * only maps a card config to a formatted value through finance.js.
 *
 * Example card:
 * { key: 'outstanding', label: 'Sisa Kewajiban', value: 16500000, format: 'idr', tone: 'rose', helper: 'Perlu pelunasan', icon: IconAlertCircle }
 */
export default function FinanceStatCards({ cards = [], className = '' }) {
  const safeCards = Array.isArray(cards) ? cards.filter(Boolean) : [];
  if (safeCards.length === 0) return null;

  const gridClass = GRID_CLASS[safeCards.length] ?? GRID_CLASS[1];

  return (
    <section
      aria-label="Ringkasan keuangan"
      className={`mb-4 grid gap-3 sm:gap-2 ${gridClass} ${className}`}
    >
      {safeCards.map((card, index) => {
        const {
          key = index,
          label,
          value,
          format = 'text',
          helper,
          icon: Icon,
          tone = 'emerald',
        } = card;

        const style = TONE_CLASS[tone] ?? TONE_CLASS.emerald;
        const formatter = VALUE_FORMATTERS[format];
        const displayValue = formatter
          ? formatter(value)
          : isEmptyValue(value)
            ? '-'
            : String(value);

        return (
          <article
            key={key}
            aria-label={label}
            className={`flex flex-col justify-between rounded-2xl border p-4 shadow-md transition-shadow duration-300  hover:shadow-xl md:p-5 ${style.card}`}
          >
            <div className="mb-3 flex items-center justify-between gap-2">
              <p className={`text-xs font-semibold md:text-sm ${style.label}`}>
                {label}
              </p>

              {Icon && (
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border md:h-10 md:w-10 ${style.iconWrap}`}
                >
                  <Icon className="h-4 w-4 md:h-5 md:w-5" aria-hidden="true" />
                </span>
              )}
            </div>

            <data
              value={isEmptyValue(value) ? '' : String(value)}
              aria-label={`${label}: ${displayValue}`}
              className={`text-xl font-bold tracking-tight md:text-2xl ${style.value}`}
            >
              {displayValue}
            </data>

            {helper && (
              <p
                className={`mt-1.5 text-[11px] leading-4 md:text-xs ${style.helper}`}
              >
                {helper}
              </p>
            )}
          </article>
        );
      })}
    </section>
  );
}
