import { useState } from 'react';
import FinanceFormModal from './FinanceFormModal';
import FinanceAdminStatusBadge from './FinanceAdminStatusBadge';
import { jamaahPaymentCorrectionSchema } from '../../../utils/schemas/financeAdminOnly';
import { FINANCE_CURRENCY_OPTIONS } from '../../../utils/helpers/constant';
import { formatIDR, formatSarIdrPair } from '../../../utils/helpers/finance';
import { formatDateTimeWib } from '../../../utils/helpers/dateConversion';

const INPUT_CLASS =
  'w-full rounded-xl border bg-white px-3 py-2 text-xs font-medium text-slate-700 shadow-sm transition-colors placeholder:text-slate-400 focus:ring-2 focus:outline-none';
const INPUT_NORMAL_CLASS =
  'border-slate-200 focus:border-sea-green-500 focus:ring-sea-green-500/20';
const INPUT_ERROR_CLASS =
  'border-rose-300 focus:border-rose-400 focus:ring-rose-200';

// FIRST ZOD ISSUE PER FIELD BECOMES THE INLINE MESSAGE
const collectIssues = (issues) =>
  issues.reduce((accumulator, issue) => {
    const key = issue.path[0];

    if (key && !accumulator[key]) accumulator[key] = issue.message;

    return accumulator;
  }, {});

// THE API OMITS NULL OPTIONALS INSTEAD OF SENDING `null`
const stripNullish = (values) =>
  Object.entries(values).reduce((accumulator, [key, value]) => {
    if (value !== null && value !== undefined) accumulator[key] = value;

    return accumulator;
  }, {});

const toDateInput = (value) => {
  if (!value) return '';

  return String(value).slice(0, 10);
};

const buildInitialState = (transaction) => ({
  transactionId: transaction?.id ?? '',
  currency: transaction?.originalCurrency ? 'SAR' : 'IDR',
  amount:
    transaction?.originalCurrency || transaction?.amount === undefined
      ? ''
      : String(transaction?.amount ?? ''),
  originalAmount:
    transaction?.originalCurrency && transaction?.originalAmount !== null
      ? String(transaction.originalAmount)
      : '',
  paidAt: toDateInput(transaction?.paidAt),
  method: transaction?.method ?? '',
  notes: transaction?.notes ?? '',
  note: '',
});

/**
 * Correct an existing pilgrim payment (§10.2).
 *
 * The row is prefilled from the transaction; the correction reason is
 * mandatory. A verified row may be corrected and stays money-effective, while a
 * rejected row never exposes this form. SAR keeps the frozen rate from the
 * server and never fetches a new one client-side.
 *
 * Example:
 * <FinanceJamaahPaymentCorrectModal
 *   open
 *   transaction={selectedTransaction}
 *   onClose={close}
 *   onSubmit={(values) => correctPayment(values)}
 * />
 */
export default function FinanceJamaahPaymentCorrectModal({
  open = false,
  onClose,
  transaction = null,
  onSubmit,
  isSubmitting = false,
  error = null,
  fieldErrors = {},
}) {
  const [form, setForm] = useState(() => buildInitialState(transaction));
  const [localErrors, setLocalErrors] = useState(() => ({}));
  const isSar = form.currency === 'SAR';
  const amountPreview =
    form.amount !== '' && Number.isFinite(Number(form.amount))
      ? formatIDR(Number(form.amount))
      : null;

  const updateField = (field, value) => {
    setForm((previous) => ({ ...previous, [field]: value }));
    setLocalErrors((previous) => ({ ...previous, [field]: undefined }));
  };

  const handleCurrencyChange = (currency) => {
    setForm((previous) => ({
      ...previous,
      currency,
      amount: currency === 'IDR' ? previous.amount : '',
      originalAmount: currency === 'SAR' ? previous.originalAmount : '',
    }));
    setLocalErrors({});
  };

  const handleAmountChange = (event) => {
    updateField('amount', event.target.value.replace(/\D/g, ''));
  };

  const handleSarAmountChange = (event) => {
    updateField('originalAmount', event.target.value.replace(/[^\d.]/g, ''));
  };

  const handleSubmit = () => {
    const parsed = jamaahPaymentCorrectionSchema.safeParse(form);

    if (!parsed.success) {
      setLocalErrors(collectIssues(parsed.error.issues));
      return;
    }

    setLocalErrors({});
    onSubmit?.(stripNullish(parsed.data));
  };

  const readError = (field) => localErrors[field] || fieldErrors?.[field];

  return (
    <FinanceFormModal
      open={open}
      onClose={onClose}
      title="Koreksi Pembayaran Jamaah"
      subtitle="Nilai lama dan baru tetap tersimpan di log audit."
      onSubmit={handleSubmit}
      submitLabel="Simpan Koreksi"
      pendingLabel="Menyimpan koreksi..."
      isSubmitting={isSubmitting}
      error={error}
    >
      {/* TRANSACTION CONTEXT COMES FROM THE SERVER ROW */}
      <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs font-bold wrap-break-words text-slate-800">
              {transaction?.paymentItemName || '-'}
            </p>
            <p className="mt-0.5 text-[12px] text-slate-500">
              {transaction?.referenceNo || '-'} ·{' '}
              {formatDateTimeWib(transaction?.paidAt)}
            </p>
          </div>
          <FinanceAdminStatusBadge
            status={transaction?.status}
            className="shrink-0"
          />
        </div>

        <div className="flex flex-wrap items-baseline justify-between gap-1 text-[12px]">
          <span className="font-semibold text-slate-700">
            {formatIDR(transaction?.amount)}
          </span>
          {transaction?.originalCurrency && (
            <span className="text-slate-500">
              {formatSarIdrPair(
                transaction.originalAmount,
                transaction.exchangeRate,
              )}
            </span>
          )}
        </div>
      </div>

      <div className="space-y-1">
        <span className="text-[12px] font-semibold text-slate-600">
          Mata Uang <span className="text-rose-600">*</span>
        </span>
        <div className="grid grid-cols-2 gap-2">
          {FINANCE_CURRENCY_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => handleCurrencyChange(option.value)}
              disabled={isSubmitting}
              aria-pressed={form.currency === option.value}
              className={`cursor-pointer rounded-xl border px-3 py-2 text-xs font-bold transition-colors focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-40 ${
                form.currency === option.value
                  ? 'border-sea-green-600 bg-sea-green-50 text-sea-green-800 ring-1 ring-sea-green-600'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {isSar ? (
        <label className="block space-y-1">
          <span className="text-[12px] font-semibold text-slate-600">
            Nominal SAR <span className="text-rose-600">*</span>
          </span>
          <input
            type="text"
            inputMode="decimal"
            value={form.originalAmount}
            onChange={handleSarAmountChange}
            placeholder="Contoh: 869.12"
            disabled={isSubmitting}
            aria-invalid={Boolean(readError('originalAmount'))}
            className={`${INPUT_CLASS} ${readError('originalAmount') ? INPUT_ERROR_CLASS : INPUT_NORMAL_CLASS}`}
          />
          <span className="block text-[12px] text-slate-400">
            Kurs mengikuti nilai yang sudah dibekukan pada transaksi.
          </span>
          {readError('originalAmount') && (
            <span className="block text-[12px] font-medium text-rose-600">
              {readError('originalAmount')}
            </span>
          )}
        </label>
      ) : (
        <label className="block space-y-1">
          <span className="text-[12px] font-semibold text-slate-600">
            Nominal IDR <span className="text-rose-600">*</span>
          </span>
          <input
            type="text"
            inputMode="numeric"
            value={form.amount}
            onChange={handleAmountChange}
            placeholder="Contoh: 4250000"
            disabled={isSubmitting}
            aria-invalid={Boolean(readError('amount'))}
            className={`${INPUT_CLASS} ${readError('amount') ? INPUT_ERROR_CLASS : INPUT_NORMAL_CLASS}`}
          />
          <span className="block text-[12px] text-slate-400">
            {amountPreview ?? 'Masukkan nominal rupiah tanpa titik atau koma.'}
          </span>
          {readError('amount') && (
            <span className="block text-[12px] font-medium text-rose-600">
              {readError('amount')}
            </span>
          )}
        </label>
      )}

      <label className="block space-y-1">
        <span className="text-[12px] font-semibold text-slate-600">
          Tanggal Pembayaran
        </span>
        <input
          type="date"
          value={form.paidAt}
          onChange={(event) => updateField('paidAt', event.target.value)}
          disabled={isSubmitting}
          aria-invalid={Boolean(readError('paidAt'))}
          className={`${INPUT_CLASS} ${readError('paidAt') ? INPUT_ERROR_CLASS : INPUT_NORMAL_CLASS}`}
        />
        {readError('paidAt') && (
          <span className="block text-[12px] font-medium text-rose-600">
            {readError('paidAt')}
          </span>
        )}
      </label>

      <label className="block space-y-1">
        <span className="text-[12px] font-semibold text-slate-600">Metode</span>
        <input
          type="text"
          value={form.method}
          onChange={(event) => updateField('method', event.target.value)}
          placeholder="Contoh: Transfer Bank"
          maxLength={60}
          disabled={isSubmitting}
          aria-invalid={Boolean(readError('method'))}
          className={`${INPUT_CLASS} ${readError('method') ? INPUT_ERROR_CLASS : INPUT_NORMAL_CLASS}`}
        />
        {readError('method') && (
          <span className="block text-[12px] font-medium text-rose-600">
            {readError('method')}
          </span>
        )}
      </label>

      <label className="block space-y-1">
        <span className="text-[12px] font-semibold text-slate-600">
          Catatan Transaksi
        </span>
        <textarea
          value={form.notes}
          onChange={(event) => updateField('notes', event.target.value)}
          placeholder="Keterangan pembayaran (opsional)"
          rows={2}
          maxLength={255}
          disabled={isSubmitting}
          aria-invalid={Boolean(readError('notes'))}
          className={`resize-none ${INPUT_CLASS} ${readError('notes') ? INPUT_ERROR_CLASS : INPUT_NORMAL_CLASS}`}
        />
        {readError('notes') && (
          <span className="block text-[12px] font-medium text-rose-600">
            {readError('notes')}
          </span>
        )}
      </label>

      <label className="block space-y-1">
        <span className="text-[12px] font-semibold text-slate-600">
          Alasan Koreksi <span className="text-rose-600">*</span>
        </span>
        <textarea
          value={form.note}
          onChange={(event) => updateField('note', event.target.value)}
          placeholder="Tuliskan alasan koreksi..."
          rows={2}
          maxLength={255}
          disabled={isSubmitting}
          aria-invalid={Boolean(readError('note'))}
          className={`resize-none ${INPUT_CLASS} ${readError('note') ? INPUT_ERROR_CLASS : INPUT_NORMAL_CLASS}`}
        />
        {readError('note') && (
          <span className="block text-[12px] font-medium text-rose-600">
            {readError('note')}
          </span>
        )}
      </label>
    </FinanceFormModal>
  );
}
