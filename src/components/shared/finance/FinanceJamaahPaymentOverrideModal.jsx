import { useState } from 'react';
import FinanceFormModal from './FinanceFormModal';
import { ObligationStatusBadge } from '../../user/finance/FinanceBadges';
import { overrideObligationSchema } from '../../../utils/schemas/financeAdminOnly';
import { FINANCE_JAMAAH_STATUS_OPTIONS } from '../../../utils/helpers/constant';
import { formatIDR } from '../../../utils/helpers/finance';

const INPUT_CLASS =
  'w-full rounded-xl border bg-white px-3 py-2 text-xs font-medium text-slate-700 shadow-sm transition-colors placeholder:text-slate-400 focus:ring-2 focus:outline-none';
const INPUT_NORMAL_CLASS =
  'border-slate-200 focus:border-sea-green-500 focus:ring-sea-green-500/20';
const INPUT_ERROR_CLASS =
  'border-rose-300 focus:border-rose-400 focus:ring-rose-200';

// `all` IS A FILTER SENTINEL, NEVER A VALID OVERRIDE STATUS (CONTRACT §10.5)
const STATUS_OPTIONS = FINANCE_JAMAAH_STATUS_OPTIONS.filter(
  (option) => option.value !== 'all',
);

// FIRST ZOD ISSUE PER FIELD BECOMES THE INLINE MESSAGE
const collectIssues = (issues) =>
  issues.reduce((accumulator, issue) => {
    const key = issue.path[0];

    if (key && !accumulator[key]) accumulator[key] = issue.message;

    return accumulator;
  }, {});

const buildInitialState = (obligation) => ({
  obligationId: obligation?.id ?? '',
  status: ['paid', 'partial', 'unpaid'].includes(obligation?.status)
    ? obligation.status
    : 'unpaid',
  statusNote: '',
});

/**
 * Manual obligation-status override (§10.5).
 *
 * Only `status` and `statusNote` are written: amounts and transactions are
 * never rewritten, so `paid` may intentionally coexist with a remaining
 * balance. The override persists until it is changed again.
 *
 * Example:
 * <FinanceJamaahPaymentOverrideModal
 *   open
 *   obligation={selectedObligation}
 *   onClose={close}
 *   onSubmit={(values) => overrideStatus(values)}
 * />
 */
export default function FinanceJamaahPaymentOverrideModal({
  open = false,
  onClose,
  obligation = null,
  onSubmit,
  isSubmitting = false,
  error = null,
  fieldErrors = {},
}) {
  const [form, setForm] = useState(() => buildInitialState(obligation));
  const [localErrors, setLocalErrors] = useState(() => ({}));

  const updateField = (field, value) => {
    setForm((previous) => ({ ...previous, [field]: value }));
    setLocalErrors((previous) => ({ ...previous, [field]: undefined }));
  };

  const handleSubmit = () => {
    const parsed = overrideObligationSchema.safeParse(form);

    if (!parsed.success) {
      setLocalErrors(collectIssues(parsed.error.issues));
      return;
    }

    setLocalErrors({});
    onSubmit?.(parsed.data);
  };

  const readError = (field) => localErrors[field] || fieldErrors?.[field];

  return (
    <FinanceFormModal
      open={open}
      onClose={onClose}
      title="Override Status Kewajiban"
      subtitle="Perubahan status manual akan tercatat di log audit."
      onSubmit={handleSubmit}
      submitLabel="Simpan Override"
      pendingLabel="Menyimpan override..."
      isSubmitting={isSubmitting}
      error={error}
    >
      {/* OBLIGATION CONTEXT COMES FROM THE SERVER ROW */}
      <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs font-bold wrap-break-words text-slate-800">
              {obligation?.name || '-'}
            </p>
            <p className="mt-0.5 text-[12px] text-slate-500">
              Sisa kewajiban {formatIDR(obligation?.remainingAmount)}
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

      <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[12px] leading-relaxed text-amber-800">
        Nominal tidak pernah ditulis ulang. Status <strong>Lunas</strong> dapat
        tetap memiliki sisa kewajiban, dan override berlaku sampai diubah lagi.
      </div>

      <label className="block space-y-1">
        <span className="text-[12px] font-semibold text-slate-600">
          Status Baru <span className="text-rose-600">*</span>
        </span>
        <select
          value={form.status}
          onChange={(event) => updateField('status', event.target.value)}
          disabled={isSubmitting}
          aria-invalid={Boolean(readError('status'))}
          className={`${INPUT_CLASS} ${readError('status') ? INPUT_ERROR_CLASS : INPUT_NORMAL_CLASS}`}
        >
          {STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        {readError('status') && (
          <span className="block text-[12px] font-medium text-rose-600">
            {readError('status')}
          </span>
        )}
      </label>

      <label className="block space-y-1">
        <span className="text-[12px] font-semibold text-slate-600">
          Alasan Perubahan Status <span className="text-rose-600">*</span>
        </span>
        <textarea
          value={form.statusNote}
          onChange={(event) => updateField('statusNote', event.target.value)}
          placeholder="Tuliskan alasan perubahan status..."
          rows={3}
          maxLength={255}
          disabled={isSubmitting}
          aria-invalid={Boolean(readError('statusNote'))}
          className={`resize-none ${INPUT_CLASS} ${readError('statusNote') ? INPUT_ERROR_CLASS : INPUT_NORMAL_CLASS}`}
        />
        {readError('statusNote') && (
          <span className="block text-[12px] font-medium text-rose-600">
            {readError('statusNote')}
          </span>
        )}
      </label>
    </FinanceFormModal>
  );
}
