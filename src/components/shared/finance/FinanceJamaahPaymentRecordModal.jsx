import { useState } from 'react';
import FinanceFormModal from './FinanceFormModal';
import { ObligationStatusBadge } from '../../user/finance/FinanceBadges';
import { jamaahPaymentFormSchema } from '../../../utils/schemas/financeAdminOnly';
import { FINANCE_CURRENCY_OPTIONS } from '../../../utils/helpers/constant';
import { formatIDR } from '../../../utils/helpers/finance';

const INPUT_CLASS =
  'w-full rounded-xl border bg-white px-3 py-2 text-xs font-medium text-slate-700 shadow-sm transition-colors placeholder:text-slate-400 focus:ring-2 focus:outline-none';
const INPUT_NORMAL_CLASS =
  'border-slate-200 focus:border-sea-green-500 focus:ring-sea-green-500/20';
const INPUT_ERROR_CLASS =
  'border-rose-300 focus:border-rose-400 focus:ring-rose-200';

// TODAY IN WIB (`+07:00`) FOR THE DEFAULT `paidAt` VALUE
const getTodayWib = () =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());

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

// THE SERVER ROW MAY EXPOSE THE ID AS `id` OR `obligationId`; ZOD NEEDS AN INTEGER
const resolveObligationId = (obligation) => {
  const candidates = [obligation?.id, obligation?.obligationId];

  for (const candidate of candidates) {
    const numericId = Number(candidate);

    if (Number.isInteger(numericId) && numericId >= 1) return numericId;
  }

  return '';
};

const buildInitialState = (obligation) => ({
  obligationId: resolveObligationId(obligation),
  currency: 'IDR',
  amount: '',
  originalAmount: '',
  paidAt: getTodayWib(),
  method: '',
  notes: '',
  note: '',
});

/**
 * Record a pilgrim payment for one obligation (§10.1).
 *
 * IDR keeps the amount as raw digits and sends `amount` only; SAR sends
 * `originalAmount` only and never guesses the exchange rate client-side. The
 * remaining-balance check is a UX guard only: the server stays authoritative.
 *
 * Example:
 * <FinanceJamaahPaymentRecordModal
 *   open
 *   jamaah={detail.jamaah}
 *   obligation={selectedObligation}
 *   onClose={close}
 *   onSubmit={(values) => recordPayment(values)}
 *   isSubmitting={isSubmitting}
 * />
 */
export default function FinanceJamaahPaymentRecordModal({
  open = false,
  onClose,
  jamaah,
  obligation = null,
  onSubmit,
  isSubmitting = false,
  error = null,
  fieldErrors = {},
}) {
  const [form, setForm] = useState(() => buildInitialState(obligation));
  const [localErrors, setLocalErrors] = useState(() => ({}));
  const isSar = form.currency === 'SAR';
  const remainingAmount = Number(obligation?.remainingAmount) || 0;
  const amountPreview =
    form.amount !== '' && Number.isFinite(Number(form.amount))
      ? formatIDR(Number(form.amount))
      : null;

  const updateField = (field, value) => {
    setForm((previous) => ({ ...previous, [field]: value }));
    setLocalErrors((previous) => ({ ...previous, [field]: undefined }));
  };

  const handleCurrencyChange = (currency) => {
    // ONLY THE ACTIVE CURRENCY AMOUNT IS KEPT IN STATE
    setForm((previous) => ({
      ...previous,
      currency,
      amount: currency === 'IDR' ? previous.amount : '',
      originalAmount: currency === 'SAR' ? previous.originalAmount : '',
    }));
    setLocalErrors({});
  };

  const handleAmountChange = (event) => {
    // RAW DIGITS ONLY FOR IDR
    updateField('amount', event.target.value.replace(/\D/g, ''));
  };

  const handleSarAmountChange = (event) => {
    // DIGITS AND ONE DECIMAL SEPARATOR; ZOD ENFORCES MAX 2 DECIMALS
    updateField('originalAmount', event.target.value.replace(/[^\d.]/g, ''));
  };

  const handleSubmit = () => {
    const parsed = jamaahPaymentFormSchema.safeParse(form);

    if (!parsed.success) {
      setLocalErrors(collectIssues(parsed.error.issues));
      return;
    }

    // UX PRE-CHECK ONLY: THE SERVER RE-VALIDATES AGAINST THE LOCKED ROW. IT IS
    // SKIPPED WHEN THE ROW HAS NO REMAINING BALANCE TO COMPARE AGAINST.
    if (
      parsed.data.currency === 'IDR' &&
      remainingAmount > 0 &&
      Number(parsed.data.amount) > remainingAmount
    ) {
      setLocalErrors({
        amount: 'Nominal pembayaran melebihi sisa kewajiban.',
      });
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
      title="Catat Pembayaran Jamaah"
      subtitle="Pembayaran baru tersimpan sebagai menunggu sampai diverifikasi."
      onSubmit={handleSubmit}
      submitLabel="Simpan Pembayaran"
      pendingLabel="Menyimpan pembayaran..."
      isSubmitting={isSubmitting}
      error={error}
    >
      {/* A FAILED ID IS THE ONE ISSUE WITH NO INLINE FIELD, SO SURFACE IT HERE */}
      {readError('obligationId') && (
        <p
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-[12px] font-medium leading-relaxed text-rose-700"
        >
          Kewajiban pembayaran tidak valid. Tutup formulir ini lalu pilih
          kewajiban kembali.
        </p>
      )}

      {/* OBLIGATION CONTEXT COMES FROM THE SERVER ROW, NEVER RECOMPUTED HERE */}
      <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs font-bold wrap-break-words text-slate-800">
              {obligation?.name || '-'}
            </p>
            <p className="mt-0.5 text-[12px] text-slate-500">
              {jamaah?.fullName || '-'}
              {jamaah?.nomorPorsi ? ` · No. Porsi ${jamaah.nomorPorsi}` : ''}
            </p>
          </div>
          <ObligationStatusBadge
            status={obligation?.status}
            className="shrink-0"
          />
        </div>

        <dl className="grid grid-cols-3 gap-2 text-[12px]">
          <div>
            <dt className="font-medium text-slate-400">Kewajiban</dt>
            <dd className="mt-0.5 font-semibold text-slate-700">
              {formatIDR(obligation?.amount)}
            </dd>
          </div>
          <div>
            <dt className="font-medium text-slate-400">Dibayar</dt>
            <dd className="mt-0.5 font-semibold text-sea-green-700">
              {formatIDR(obligation?.paidAmount)}
            </dd>
          </div>
          <div>
            <dt className="font-medium text-slate-400">Sisa</dt>
            <dd className="mt-0.5 font-semibold text-rose-600">
              {formatIDR(obligation?.remainingAmount)}
            </dd>
          </div>
        </dl>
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
            Kurs ditentukan server saat disimpan.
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
          Tanggal Pembayaran <span className="text-rose-600">*</span>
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
          Catatan Audit (opsional)
        </span>
        <textarea
          value={form.note}
          onChange={(event) => updateField('note', event.target.value)}
          placeholder="Alasan pencatatan untuk log audit"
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
