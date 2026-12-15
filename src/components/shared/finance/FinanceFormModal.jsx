import { useEffect, useId } from 'react';
import { createPortal } from 'react-dom';
import {
  IconClose,
  IconLoading,
  IconWarning,
} from '../../../utils/helpers/decorations';

// SUBMIT TONES — DESTRUCTIVE CONFIRMS (DEACTIVATE / VOID / REJECT) USE `danger`
const SUBMIT_TONE_CLASS = {
  primary:
    'bg-sea-green-700 hover:bg-sea-green-800 focus:ring-sea-green-300 disabled:bg-sea-green-700/60',
  danger:
    'bg-rose-600 hover:bg-rose-700 focus:ring-rose-300 disabled:bg-rose-600/60',
};

/**
 * Reusable portal form shell for every Phase 2/3 finance mutation.
 *
 * Owns the presentation only: title, error banner, scrollable body, sticky
 * footer, submit/cancel buttons, pending state, Escape/backdrop close, and the
 * body scroll lock. Escape and the backdrop are ignored while `isSubmitting`, so
 * a form cannot be dismissed mid-request. The caller renders the fields and
 * validates them before calling `onSubmit`.
 *
 * Example:
 * <FinanceFormModal
 *   open={isOpen}
 *   title="Tambah Item Pembayaran"
 *   onSubmit={handleSubmit}
 *   isSubmitting={isSubmitting}
 *   error={error}
 * >
 *   {fields}
 * </FinanceFormModal>
 */
export default function FinanceFormModal({
  open = false,
  onClose,
  title,
  subtitle,
  children,
  footer,
  onSubmit,
  submitLabel = 'Simpan',
  pendingLabel = 'Menyimpan...',
  cancelLabel = 'Batal',
  submitTone = 'primary',
  isSubmitting = false,
  error = null,
  className = '',
}) {
  const titleId = useId();

  // ESCAPE / BODY SCROLL LOCK ONLY WHILE THE MODAL IS MOUNTED
  useEffect(() => {
    if (!open) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !isSubmitting) onClose?.();
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose, isSubmitting]);

  if (!open) return null;

  const submitToneClass =
    SUBMIT_TONE_CLASS[submitTone] ?? SUBMIT_TONE_CLASS.primary;

  return createPortal(
    <div
      className="fixed inset-0 z-9999 flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSubmitting) onClose?.();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`flex max-h-[92vh]  my-auto w-[98%] max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl sm:max-h-[90vh] sm:rounded-2xl ${className}`}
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
              <p className="text-xs leading-relaxed text-slate-500">
                {subtitle}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Tutup formulir"
            className="inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus:ring-2 focus:ring-sea-green-300 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <IconClose className="h-4 w-4" aria-hidden="true" />
          </button>
        </header>

        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            if (!isSubmitting) onSubmit?.();
          }}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4 sm:px-5">
            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700"
              >
                <IconWarning
                  className="mt-0.5 h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
                <span className="leading-relaxed">{error}</span>
              </div>
            )}

            {children}
          </div>

          <footer className="shrink-0 border-t border-slate-100 bg-white px-4 py-3 sm:px-5">
            {footer ?? (
              <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={isSubmitting}
                  className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-600 transition-colors hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-300 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {cancelLabel}
                </button>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-sm transition-colors focus:outline-none focus:ring-2 disabled:cursor-not-allowed ${submitToneClass}`}
                >
                  {isSubmitting && (
                    <IconLoading
                      className="h-4 w-4 animate-spin"
                      aria-hidden="true"
                    />
                  )}
                  {isSubmitting ? pendingLabel : submitLabel}
                </button>
              </div>
            )}
          </footer>
        </form>
      </div>
    </div>,
    document.body,
  );
}
