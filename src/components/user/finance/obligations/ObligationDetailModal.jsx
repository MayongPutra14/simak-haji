import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { CategoryBadge, ObligationStatusBadge } from '../FinanceBadges';
import { IconClose } from '../../../../utils/helpers/decorations';
import { formatDateTimeWib } from '../../../../utils/helpers/dateConversion';
import {
  formatIDR,
  pickNextDueDateLabel,
} from '../../../../utils/helpers/finance';

/**
 * Read-only obligation detail. It is driven entirely by the row object already
 * returned by `get_my_payment_obligations` — no form, no submit, no extra call.
 * Closes on backdrop click, Escape and the close buttons.
 * Example: <ObligationDetailModal isOpen={Boolean(selected)} obligation={selected} onClose={clear} />
 */
export default function ObligationDetailModal({ isOpen, obligation, onClose }) {
  useEffect(() => {
    if (!isOpen) return undefined;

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
  }, [isOpen, onClose]);

  if (!isOpen || !obligation) return null;

  return createPortal(
    <div
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose?.();
      }}
      className="fixed inset-0 z-9999 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="obligation-detail-title"
        className="flex max-h-[90vh] w-full max-w-lg flex-col gap-4 overflow-y-auto rounded-2xl border border-slate-100 bg-white p-5 shadow-xl"
      >
        <header className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <CategoryBadge category={obligation.category} />

            <h3
              id="obligation-detail-title"
              className="mt-2 text-base font-bold leading-6 wrap-break-words text-slate-800"
            >
              {obligation.name || '-'}
            </h3>

            {obligation.description && (
              <p className="mt-1 text-xs leading-5 text-slate-500">
                {obligation.description}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup rincian kewajiban"
            className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-slate-100 text-slate-500 transition-colors hover:bg-slate-200 hover:text-slate-700 focus:outline-none focus:ring-2 focus:ring-sea-green-300"
          >
            <IconClose className="h-5 w-5" aria-hidden="true" />
          </button>
        </header>

        <div className="flex flex-col gap-2.5 rounded-xl border border-slate-100 bg-slate-50/70 p-4">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs text-slate-500">Total Kewajiban</span>
            <span className="text-sm font-semibold tabular-nums text-slate-800">
              {formatIDR(obligation.amount)}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3">
            <span className="text-xs text-slate-500">Telah Dibayar</span>
            <span className="text-sm font-semibold tabular-nums text-sea-green-700">
              {formatIDR(obligation.paidAmount)}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3">
            <span className="text-xs text-slate-500">Sisa Tagihan</span>
            <span
              className={`text-sm font-bold tabular-nums ${
                obligation.remainingAmount > 0
                  ? 'text-rose-600'
                  : 'text-slate-400'
              }`}
            >
              {formatIDR(obligation.remainingAmount)}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3 border-t border-slate-200/60 pt-2.5">
            <span className="text-xs text-slate-500">Status Pelunasan</span>
            <ObligationStatusBadge status={obligation.status} />
          </div>
        </div>

        <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-slate-100 p-3">
            <dt className="text-[10px] font-semibold uppercase text-slate-400">
              Jatuh Tempo
            </dt>
            <dd className="mt-1 text-xs font-semibold text-slate-700">
              {pickNextDueDateLabel(obligation.dueDate)}
            </dd>
          </div>

          <div className="rounded-xl border border-slate-100 p-3">
            <dt className="text-[10px] font-semibold uppercase text-slate-400">
              Pembayaran Terakhir
            </dt>
            <dd className="mt-1 text-xs font-semibold text-slate-700">
              {formatDateTimeWib(obligation.lastPaymentAt)}
            </dd>
          </div>
        </dl>

        <footer className="flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-xl bg-sea-green-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-sea-green-800 focus:outline-none focus:ring-2 focus:ring-sea-green-300"
          >
            Tutup
          </button>
        </footer>
      </div>
    </div>,
    document.body,
  );
}
