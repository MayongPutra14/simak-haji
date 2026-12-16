import { useEffect, useId, useMemo } from 'react';
import { createPortal } from 'react-dom';
import {
  IconCheckCircle,
  IconClose,
  IconHistoryArrow,
} from '../../../utils/helpers/decorations';
import {
  buildFinanceAuditDiff,
  getAuditLogDetailRows,
  normalizeAuditLogRow,
} from '../../../utils/helpers/finance';

// PANEL TONES — BEFORE STAYS AMBER (CHANGED), AFTER STAYS EMERALD (CURRENT)
const PANEL_TONE = {
  before: {
    panel: 'border-slate-200 bg-slate-50',
    chip: 'bg-slate-200 text-slate-800',
    caption: 'text-slate-500',
    changedRow: 'border-amber-200 bg-amber-50/80',
    defaultRow: 'border-slate-200/70 bg-white',
    changedBadge: 'bg-amber-100 text-amber-800',
    changedLabel: 'Diubah',
    value: 'font-medium text-slate-800',
    Icon: IconHistoryArrow,
  },
  after: {
    panel: 'border-emerald-200 bg-emerald-50/70',
    chip: 'bg-emerald-600 text-white',
    caption: 'text-emerald-800',
    changedRow: 'border-emerald-300 bg-emerald-100/60',
    defaultRow: 'border-emerald-200/70 bg-white',
    changedBadge: 'bg-emerald-600 text-white',
    changedLabel: 'Sesudah',
    value: 'font-semibold text-slate-900',
    Icon: IconCheckCircle,
  },
};

// ONE SIDE OF THE COMPARISON — EMPTY ROWS RENDER THE EXPLANATORY COPY
function DiffPanel({ title, caption, tone, rows, emptyText }) {
  const style = PANEL_TONE[tone] ?? PANEL_TONE.before;
  const Icon = style.Icon;

  return (
    <section
      aria-label={title}
      className={`space-y-3 rounded-xl border p-3.5 ${style.panel}`}
    >
      <header className="flex items-center justify-between gap-2">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] font-semibold leading-4 ${style.chip}`}
        >
          <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {title}
        </span>
        <span className={`text-[11px] font-semibold ${style.caption}`}>
          {caption}
        </span>
      </header>

      {rows.length === 0 ? (
        <p className="rounded-lg border border-dashed border-slate-300 bg-white p-3 text-center text-xs leading-relaxed text-slate-500">
          {emptyText}
        </p>
      ) : (
        <dl className="space-y-1.5">
          {rows.map((entry) => (
            <div
              key={entry.key}
              className={`rounded-lg border p-2.5 ${
                entry.isChanged ? style.changedRow : style.defaultRow
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <dt className="text-[11px] font-medium text-slate-500">
                  {entry.label}
                </dt>
                {entry.isChanged && (
                  <span
                    className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${style.changedBadge}`}
                  >
                    {style.changedLabel}
                  </span>
                )}
              </div>
              <dd
                className={`mt-0.5 text-xs tabular-nums wrap-break-words ${style.value}`}
              >
                {entry.value}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}

/**
 * BEFORE/AFTER DIFF MODAL — LOG AUDIT KEUANGAN (PRD §7.9, FR-57…FR-62)
 *
 * Read-only portal modal for one `finance_audit_logs` row. Metadata always stays
 * visible; the two comparison panels sit side by side at `md+` and stack on
 * mobile. Only `changedKeys` are highlighted (via `buildFinanceAuditDiff`), a
 * create row (`beforeValues === null`) renders `Dibuat` instead of an empty
 * before panel, and a row with `changedKeys: []` explains that no value change
 * was recorded. Escape, backdrop click, and body scroll lock match
 * `FinanceDetailModal`.
 *
 * Example:
 * <FinanceAuditDiffModal open row={auditRow} onClose={() => setRow(null)} />
 */
export default function FinanceAuditDiffModal({
  open = false,
  onClose,
  row,
  className = '',
}) {
  const titleId = useId();
  const auditRow = useMemo(() => normalizeAuditLogRow(row ?? {}), [row]);
  const diffRows = useMemo(() => buildFinanceAuditDiff(row ?? {}), [row]);
  const metadataRows = useMemo(() => getAuditLogDetailRows(row ?? {}), [row]);

  const isCreate = auditRow.beforeValues === null;
  const hasChangedKeys = auditRow.changedKeys.length > 0;
  const showNoChangeNotice = !isCreate && !hasChangedKeys;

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

  const beforeRows = isCreate
    ? []
    : diffRows.map((entry) => ({ ...entry, value: entry.before }));
  const afterRows = diffRows.map((entry) => ({ ...entry, value: entry.after }));
  const subtitle = [auditRow.actionLabel, auditRow.referenceNo]
    .filter(Boolean)
    .join(' • ');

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
        className={`flex max-h-[92vh] my-auto w-[98%] max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl sm:rounded-2xl ${className}`}
      >
        <header className="flex items-start justify-between gap-3 border-b border-slate-100 px-4 py-3 sm:px-5">
          <div className="min-w-0 space-y-0.5">
            <h2
              id={titleId}
              className="text-base font-bold tracking-tight text-slate-900"
            >
              Perbandingan Sebelum &amp; Sesudah
            </h2>
            {subtitle && (
              <p className="truncate text-xs text-slate-500">{subtitle}</p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail audit"
            autoFocus
            className="inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus:ring-2 focus:ring-sea-green-300"
          >
            <IconClose className="h-4 w-4" aria-hidden="true" />
          </button>
        </header>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4 sm:px-5">
          <section aria-label="Informasi aktivitas" className="space-y-2">
            <h3 className="text-[12px] font-bold tracking-wide text-slate-400 uppercase">
              Informasi Aktivitas
            </h3>

            <div className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3 sm:grid-cols-2 lg:grid-cols-4">
              {metadataRows.map((entry) => (
                <div key={entry.label} className="min-w-0">
                  <p className="text-[11px] font-medium text-slate-500">
                    {entry.label}
                  </p>
                  <p className="mt-0.5 text-xs font-semibold wrap-break-words text-slate-800">
                    {entry.value}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {showNoChangeNotice ? (
            <p className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-5 text-center text-xs leading-relaxed text-slate-500">
              Tidak ada perubahan nilai yang tercatat.
            </p>
          ) : (
            <section aria-label="Perbandingan nilai" className="space-y-2">
              <h3 className="text-[12px] font-bold tracking-wide text-slate-400 uppercase">
                Perbandingan Nilai
              </h3>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                <DiffPanel
                  title={isCreate ? 'Dibuat' : 'Sebelum'}
                  caption={isCreate ? 'Data Baru' : 'Nilai Sebelumnya'}
                  tone="before"
                  rows={beforeRows}
                  emptyText="Data baru — belum ada nilai sebelumnya."
                />

                <DiffPanel
                  title="Sesudah"
                  caption="Nilai Terkini"
                  tone="after"
                  rows={afterRows}
                  emptyText="Tidak ada nilai yang tercatat."
                />
              </div>
            </section>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
