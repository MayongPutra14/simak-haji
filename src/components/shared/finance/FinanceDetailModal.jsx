import { useEffect, useId } from 'react';
import { createPortal } from 'react-dom';
import { IconClose } from '../../../utils/helpers/decorations';

// EMPTY-SAFE ROW VALUE: '-' FOR NULL / '' SO THE MODAL NEVER RENDERS 'undefined'
const renderValue = (value) =>
  value === null || value === undefined || value === '' ? '-' : value;

/**
 * Generic read-only detail modal for the finance views.
 *
 * `sections` is a declarative `[{ label, rows: [{ label, value, badge }] }]`
 * list, so each view maps its contract fields once and this component owns the
 * presentation. There is no form and no submit. The panel portals to
 * `document.body` because the global `Modal` is alert-only.
 *
 * Example:
 * <FinanceDetailModal
 *   open={isOpen}
 *   onClose={close}
 *   title="Detail Transaksi"
 *   subtitle="ORG-20250514-0001"
 *   sections={[{ label: 'Ringkasan', rows: [{ label: 'Nominal', value: 'Rp 25.000.000' }] }]}
 * />
 */
export default function FinanceDetailModal({
  open = false,
  onClose,
  title,
  subtitle,
  sections = [],
  footer,
}) {
  const titleId = useId();

  // ESCAPE / BODY SCROLL LOCK ONLY WHILE THE MODAL IS MOUNTED
  useEffect(() => {
    if (!open) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose?.();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  const safeSections = Array.isArray(sections) ? sections : [];
  const visibleSections = safeSections.filter(
    (section) => section && Array.isArray(section.rows),
  );

  return createPortal(
    <div
      className="fixed inset-0 z-9999 flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose?.();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="flex max-h-[90vh] my-auto w-[98%] max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl sm:rounded-2xl"
      >
        <header className="flex items-start justify-between gap-3 border-b border-slate-100 px-4 py-3 sm:px-5">
          <div className="min-w-0 space-y-0.5">
            <h2
              id={titleId}
              className="text-base font-bold tracking-tight text-slate-900"
            >
              {title}
            </h2>
            {subtitle && (
              <p className="truncate text-xs text-slate-500">{subtitle}</p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail"
            autoFocus
            className="inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus:ring-2 focus:ring-sea-green-300"
          >
            <IconClose className="h-4 w-4" aria-hidden="true" />
          </button>
        </header>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4 sm:px-5">
          {visibleSections.length === 0 ? (
            <p className="py-6 text-center text-xs text-slate-500">
              Tidak ada detail yang dapat ditampilkan.
            </p>
          ) : (
            visibleSections.map((section, sectionIndex) => (
              <section
                key={section.label ?? sectionIndex}
                aria-label={section.label}
                className="space-y-1"
              >
                {section.label && (
                  <h3 className="text-[12px] font-bold tracking-wide text-slate-400 uppercase">
                    {section.label}
                  </h3>
                )}

                <dl className="divide-y divide-slate-100 rounded-xl border border-slate-100 bg-slate-50/50 px-3">
                  {section.rows.map((row, rowIndex) => (
                    <div
                      key={row.label ?? rowIndex}
                      className="flex flex-col gap-1 py-2 sm:flex-row sm:items-start sm:justify-between sm:gap-3"
                    >
                      <dt className="text-xs font-medium text-slate-500">
                        {row.label}
                      </dt>
                      <dd className="flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-800 sm:justify-end sm:text-right">
                        <span>{renderValue(row.value)}</span>
                        {row.badge && (
                          <span className="shrink-0">{row.badge}</span>
                        )}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
            ))
          )}
        </div>

        {footer && (
          <footer className="border-t border-slate-100 px-4 py-3 sm:px-5">
            {footer}
          </footer>
        )}
      </div>
    </div>,
    document.body,
  );
}
