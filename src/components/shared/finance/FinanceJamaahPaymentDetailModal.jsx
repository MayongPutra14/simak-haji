import { useEffect, useId, useState } from 'react';
import { createPortal } from 'react-dom';
import FinanceStatCards from '../../user/finance/FinanceStatCards';
import { FinanceErrorState } from '../../user/finance/FinanceState';
import { ObligationStatusBadge } from '../../user/finance/FinanceBadges';
import FinanceAdminStatusBadge from './FinanceAdminStatusBadge';
import {
  formatDateTimeWib,
  formatShortDate,
} from '../../../utils/helpers/dateConversion';
import {
  formatIDR,
  formatNumberID,
  formatSarIdrPair,
} from '../../../utils/helpers/finance';
import {
  IconAlertCircle,
  IconCheckCircle,
  IconClose,
  IconWallet,
  IconmoneyBag,
} from '../../../utils/helpers/decorations';

const IDENTITY_CHIP_CLASS =
  'inline-flex items-center rounded-md bg-white px-2 py-0.5 text-[12px] font-semibold text-slate-600 ring-1 ring-slate-200';

const SECTION_TITLE_CLASS =
  'text-[12px] font-bold tracking-wide text-slate-400 uppercase';

// MODAL-ONLY SKELETON SO THE LIST BEHIND THE DIALOG STAYS USABLE
function FinanceJamaahDetailSkeleton() {
  return (
    <div role="status" aria-live="polite" className="space-y-3">
      <div className="h-16 animate-pulse rounded-xl bg-slate-200/70" />
      <div className="grid grid-cols-2 gap-2">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-20 animate-pulse rounded-xl bg-slate-200/70"
          />
        ))}
      </div>
      <div className="h-28 animate-pulse rounded-xl bg-slate-200/70" />
      <div className="h-28 animate-pulse rounded-xl bg-slate-200/70" />
      <span className="sr-only">Memuat detail pembayaran jamaah...</span>
    </div>
  );
}

/**
 * Read-only drill-down for the "Pembayaran Jamaah" view (design 03).
 *
 * Fed by `useFinanceJamaahPaymentDetail`, so the request fires only when the
 * dialog opens. Identity, summary tiles, the full obligation list and the
 * latest transactions are rendered here; the loading and error branches stay
 * inside the dialog body so the list behind it remains usable. The panel
 * portals to `document.body` because the global `Modal` is alert-only.
 *
 * Example:
 * <FinanceJamaahPaymentDetailModal
 *   open={Boolean(selected)}
 *   onClose={close}
 *   jamaah={selected}
 *   detail={detail}
 *   isLoading={isLoading}
 *   error={error}
 *   onRetry={refetch}
 * />
 */
export default function FinanceJamaahPaymentDetailModal({
  open = false,
  onClose,
  jamaah,
  detail,
  isLoading = false,
  error = null,
  onRetry,
  capabilities = null,
  onRecordPayment,
  onCorrectPayment,
  onVerifyPayment,
  onRejectPayment,
  onOverrideStatus,
}) {
  const titleId = useId();
  const [activeObligationId, setActiveObligationId] = useState(null);

  // ESCAPE / BODY SCROLL LOCK ONLY WHILE THE DIALOG IS MOUNTED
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

  // THE LIST ROW KEEPS THE HEADER READABLE WHILE THE DETAIL REQUEST RUNS
  const identity = detail?.jamaah ?? jamaah ?? {};
  const summary = detail?.summary ?? {};
  const obligations = Array.isArray(detail?.obligations)
    ? detail.obligations
    : [];
  const transactions = Array.isArray(detail?.transactions)
    ? detail.transactions
    : [];
  const transactionsTotal = Number(detail?.transactionsTotal) || 0;

  // FRESH DETAIL CAPABILITIES WIN OVER THE LIST SNAPSHOT
  const resolvedCapabilities = detail?.capabilities ?? capabilities;
  const writeEnabled = Boolean(resolvedCapabilities?.writeActionsEnabled);
  const canRecord =
    writeEnabled && Boolean(resolvedCapabilities?.canRecordPayments);
  const canOverride =
    writeEnabled && Boolean(resolvedCapabilities?.canOverrideObligationStatus);
  const activeObligation =
    obligations.find((obligation) => obligation.id === activeObligationId) ??
    obligations[0] ??
    null;

  // ONLY THE CURRENT TRANSACTION STATE DECIDES WHICH ACTIONS EXIST
  const canCorrectTransaction = (transaction) =>
    canRecord && transaction.status !== 'cancelled';
  const canVerifyTransaction = (transaction) =>
    canRecord && transaction.status === 'pending';
  const canRejectTransaction = (transaction) =>
    canRecord && transaction.status !== 'cancelled';

  const summaryCards = [
    {
      key: 'totalObligation',
      label: 'Total Kewajiban',
      value: summary.totalObligation,
      format: 'idr',
      tone: 'emerald',
      icon: IconmoneyBag,
      helper: `${formatNumberID(summary.totalItems)} item kewajiban`,
    },
    {
      key: 'totalPaid',
      label: 'Total Dibayar',
      value: summary.totalPaid,
      format: 'idr',
      tone: 'orange',
      icon: IconWallet,
      helper: `${formatNumberID(summary.paidItems)} item lunas`,
    },
    {
      key: 'totalOutstanding',
      label: 'Sisa Kewajiban',
      value: summary.totalOutstanding,
      format: 'idr',
      tone: 'rose',
      icon: IconAlertCircle,
      helper: `${formatNumberID(summary.unpaidItems)} item belum lunas`,
    },
    {
      key: 'paidPercentage',
      label: 'Persentase Lunas',
      value: summary.paidPercentage,
      format: 'percentage',
      tone: 'blue',
      icon: IconCheckCircle,
      helper: `${formatNumberID(summary.partialItems)} item dibayar sebagian`,
    },
  ];

  const renderBody = () => {
    if (isLoading) return <FinanceJamaahDetailSkeleton />;

    if (error) {
      return (
        <FinanceErrorState
          title="Gagal Memuat Detail Jamaah"
          message={error}
          onRetry={onRetry}
        />
      );
    }

    if (!detail) {
      return (
        <p className="py-8 text-center text-xs text-slate-500">
          Detail pembayaran jamaah tidak tersedia.
        </p>
      );
    }

    return (
      <div className="space-y-4">
        <section aria-label="Ringkasan pembayaran jamaah" className="space-y-2">
          <h3 className={SECTION_TITLE_CLASS}>Ringkasan Pembayaran</h3>
          <FinanceStatCards cards={summaryCards} className="mb-0" />
        </section>

        <section aria-label="Rincian kewajiban" className="space-y-2">
          <h3 className={SECTION_TITLE_CLASS}>Rincian Kewajiban</h3>

          {obligations.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-3 py-4 text-center text-xs text-slate-500">
              Belum ada kewajiban pembayaran untuk jamaah ini.
            </p>
          ) : (
            <ul className="space-y-2">
              {obligations.map((obligation) => (
                <li
                  key={obligation.id}
                  className="rounded-xl border border-slate-200 bg-white p-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className=" font-semibold wrap-break-words text-slate-700">
                        {obligation.name || '-'}
                      </p>
                      {obligation.description && (
                        <p className="mt-0.5 text-[12px] leading-4 text-slate-400">
                          {obligation.description}
                        </p>
                      )}
                    </div>
                    <ObligationStatusBadge
                      status={obligation.status}
                      className="shrink-0"
                    />
                  </div>

                  <dl className="mt-2 grid grid-cols-3 gap-2 rounded-lg bg-slate-50/60 p-2 text-[12px]">
                    <div>
                      <dt className="font-medium text-slate-400">Kewajiban</dt>
                      <dd className="mt-0.5 font-semibold  text-slate-700">
                        {formatIDR(obligation.amount)}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-medium text-slate-400">Dibayar</dt>
                      <dd className="mt-0.5 font-semibold  text-sea-green-700">
                        {formatIDR(obligation.paidAmount)}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-medium text-slate-400">Sisa</dt>
                      <dd
                        className={`mt-0.5 font-semibold  ${
                          Number(obligation.remainingAmount) > 0
                            ? 'text-rose-600'
                            : 'text-slate-400'
                        }`}
                      >
                        {formatIDR(obligation.remainingAmount)}
                      </dd>
                    </div>
                  </dl>

                  <p className="mt-1.5 text-[12px] text-slate-400">
                    Jatuh tempo: {formatShortDate(obligation.dueDate)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-label="Riwayat transaksi" className="space-y-2">
          <div className="flex flex-wrap items-baseline justify-between gap-1">
            <h3 className={SECTION_TITLE_CLASS}>Riwayat Transaksi</h3>
            <span className="text-[12px] text-slate-400">
              {formatNumberID(transactionsTotal)} transaksi
            </span>
          </div>

          {transactions.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-3 py-4 text-center text-xs text-slate-500">
              Belum ada transaksi pembayaran untuk jamaah ini.
            </p>
          ) : (
            <ul className="space-y-2">
              {transactions.map((transaction) => (
                <li
                  key={transaction.id}
                  className="rounded-xl border border-slate-100 bg-white p-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold wrap-break-words text-slate-800">
                        {transaction.paymentItemName || '-'}
                      </p>
                      <p className="mt-0.5 text-[12px] leading-4 text-slate-500">
                        {transaction.method || '-'} ·{' '}
                        {formatDateTimeWib(transaction.paidAt)}
                      </p>
                    </div>
                    <FinanceAdminStatusBadge
                      status={transaction.status}
                      className="shrink-0"
                    />
                  </div>

                  <div className="mt-2 flex flex-wrap items-baseline justify-between gap-1">
                    <span className="text-sm font-bold  text-slate-800">
                      {formatIDR(transaction.amount)}
                    </span>

                    {transaction.originalCurrency && (
                      <span className="text-[12px] text-slate-500">
                        {formatSarIdrPair(
                          transaction.originalAmount,
                          transaction.exchangeRate,
                        )}
                      </span>
                    )}
                  </div>

                  {transaction.notes && (
                    <p className="mt-1 text-[12px] leading-4 text-slate-400">
                      {transaction.notes}
                    </p>
                  )}

                  {(canCorrectTransaction(transaction) ||
                    canVerifyTransaction(transaction) ||
                    canRejectTransaction(transaction)) && (
                    <div className="mt-2 flex flex-wrap gap-2 border-t border-slate-100 pt-2">
                      {canCorrectTransaction(transaction) && (
                        <button
                          type="button"
                          onClick={() => onCorrectPayment?.(transaction)}
                          className="cursor-pointer rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[12px] font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-300"
                        >
                          Koreksi
                        </button>
                      )}

                      {canVerifyTransaction(transaction) && (
                        <button
                          type="button"
                          onClick={() => onVerifyPayment?.(transaction)}
                          className="cursor-pointer rounded-lg bg-sea-green-700 px-2.5 py-1 text-[12px] font-semibold text-white transition-colors hover:bg-sea-green-800 focus:outline-none focus:ring-2 focus:ring-sea-green-300"
                        >
                          Verifikasi
                        </button>
                      )}

                      {canRejectTransaction(transaction) && (
                        <button
                          type="button"
                          onClick={() => onRejectPayment?.(transaction)}
                          className="cursor-pointer rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-[12px] font-semibold text-rose-700 transition-colors hover:bg-rose-100 focus:outline-none focus:ring-2 focus:ring-rose-300"
                        >
                          Tolak
                        </button>
                      )}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}

          {/* THE CONTRACT RETURNS ONLY THE LATEST `transactionLimit` ROWS */}
          {transactionsTotal > transactions.length && (
            <p className="rounded-lg bg-galliano-50 px-3 py-2 text-[12px] leading-4 text-galliano-700">
              Menampilkan {formatNumberID(transactions.length)} dari{' '}
              {formatNumberID(transactionsTotal)} transaksi terbaru.
            </p>
          )}
        </section>
      </div>
    );
  };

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
        className="flex max-h-[92vh] my-auto w-[95%] max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl sm:rounded-2xl"
      >
        <header className="flex items-start justify-between gap-3 border-b border-slate-100 px-4 py-3 sm:px-5">
          <div className="min-w-0 space-y-0.5">
            <h2
              id={titleId}
              className="text-base font-bold tracking-tight text-slate-900"
            >
              Detail Pembayaran Jamaah
            </h2>
            <p className="truncate text-xs text-slate-500">
              {identity.fullName || '-'}
              {identity.nomorPorsi ? ` · No. Porsi ${identity.nomorPorsi}` : ''}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup detail pembayaran"
            autoFocus
            className="inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus:ring-2 focus:ring-sea-green-300"
          >
            <IconClose className="h-4 w-4" aria-hidden="true" />
          </button>
        </header>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4 sm:px-5">
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-100 bg-slate-50/70 p-3">
            <span className="text-sm font-bold wrap-break-words text-slate-800">
              {identity.fullName || '-'}
            </span>
            <span className={IDENTITY_CHIP_CLASS}>
              No. Porsi {identity.nomorPorsi || '-'}
            </span>
            <span className={IDENTITY_CHIP_CLASS}>
              {identity.zone ? `Zona ${identity.zone}` : 'Zona -'}
            </span>
            <span className={IDENTITY_CHIP_CLASS}>
              Kloter {identity.batch || '-'}
            </span>
          </div>

          {renderBody()}
        </div>

        <footer className="border-t border-slate-100 px-4 py-3 sm:px-5">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            {(canRecord || canOverride) && obligations.length > 0 ? (
              <label className="flex min-w-0 flex-1 items-center gap-2">
                <span className="shrink-0 text-[12px] font-semibold text-slate-500">
                  Kewajiban
                </span>
                <select
                  value={activeObligation?.id ?? ''}
                  onChange={(event) =>
                    setActiveObligationId(Number(event.target.value))
                  }
                  className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-[12px] font-medium text-slate-700 focus:border-sea-green-500 focus:ring-2 focus:ring-sea-green-500/20 focus:outline-none"
                >
                  {obligations.map((obligation) => (
                    <option key={obligation.id} value={obligation.id}>
                      {obligation.name || '-'} · sisa{' '}
                      {formatIDR(obligation.remainingAmount)}
                    </option>
                  ))}
                </select>
              </label>
            ) : (
              <span className="text-[12px] text-slate-400">
                Aksi tulis tidak tersedia untuk sesi ini.
              </span>
            )}

            <div className="flex flex-wrap items-center justify-end gap-2">
              {canRecord && activeObligation && (
                <button
                  type="button"
                  onClick={() => onRecordPayment?.(activeObligation)}
                  className="cursor-pointer rounded-lg bg-sea-green-700 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-sea-green-800 focus:outline-none focus:ring-2 focus:ring-sea-green-300"
                >
                  Catat Pembayaran
                </button>
              )}

              {canOverride && activeObligation && (
                <button
                  type="button"
                  onClick={() => onOverrideStatus?.(activeObligation)}
                  className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-300"
                >
                  Override Status
                </button>
              )}

              <button
                type="button"
                onClick={onClose}
                className="cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-300"
              >
                Tutup
              </button>
            </div>
          </div>
        </footer>
      </div>
    </div>,
    document.body,
  );
}
