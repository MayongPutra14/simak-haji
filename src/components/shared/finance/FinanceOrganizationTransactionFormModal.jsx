import { useState } from 'react';
import FinanceFormModal from './FinanceFormModal';
import { organizationTransactionFormSchema } from '../../../utils/schemas/financeAdminOnly';
import {
  FINANCE_ALL_VALUE,
  FINANCE_ORG_TYPE_OPTIONS,
  FINANCE_ZONE_OPTIONS,
} from '../../../utils/helpers/constant';
import { formatIDR } from '../../../utils/helpers/finance';

const INPUT_CLASS =
  'w-full rounded-xl border bg-white px-3 py-2 text-xs font-medium text-slate-700 shadow-sm transition-colors placeholder:text-slate-400 focus:ring-2 focus:outline-none';
const INPUT_NORMAL_CLASS =
  'border-slate-200 focus:border-sea-green-500 focus:ring-sea-green-500/20';
const INPUT_ERROR_CLASS =
  'border-rose-300 focus:border-rose-400 focus:ring-rose-200';

const ZONE_OPTIONS = FINANCE_ZONE_OPTIONS.filter(
  (option) => option.value !== FINANCE_ALL_VALUE,
);
const TYPE_OPTIONS = FINANCE_ORG_TYPE_OPTIONS.filter(
  (option) => option.value !== FINANCE_ALL_VALUE,
);

// TODAY IN WIB (`+07:00`) FOR THE DEFAULT `occurredAt` VALUE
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

const toDateInput = (value) => (value ? String(value).slice(0, 10) : '');

const buildInitialState = (row, { isLeader }) => ({
  isEdit: Boolean(row),
  zone: isLeader ? null : (row?.zone ?? ''),
  type: row?.type ?? 'income',
  amount:
    row?.amount === null || row?.amount === undefined ? '' : String(row.amount),
  description: row?.description ?? '',
  party: row?.party ?? '',
  relatedUserId:
    row?.relatedJamaah?.userId > 0 ? String(row.relatedJamaah.userId) : '',
  occurredAt: toDateInput(row?.occurredAt ?? row?.date) || getTodayWib(),
  notes: row?.notes ?? '',
  note: '',
});

/**
 * Create / edit form for organization cash (§10.6, §10.7).
 *
 * Admin chooses the target zone and may move a row between zones on edit.
 * Leader sees the session zone as a locked chip and the page never sends it.
 * The amount stays raw digits in state, `relatedUserId` is a validated optional
 * numeric link (no invented search endpoint), and edit mode requires a
 * correction note. Voiding is handled separately by `FinanceConfirmModal`.
 *
 * Example:
 * <FinanceOrganizationTransactionFormModal
 *   open
 *   mode="create"
 *   isLeader={false}
 *   lockedZone="A"
 *   onClose={close}
 *   onSubmit={handleSubmit}
 * />
 */
export default function FinanceOrganizationTransactionFormModal({
  open = false,
  mode = 'create',
  row = null,
  isLeader = false,
  lockedZone = FINANCE_ALL_VALUE,
  onClose,
  onSubmit,
  isSubmitting = false,
  error = null,
  fieldErrors = {},
}) {
  const [form, setForm] = useState(() =>
    buildInitialState(row, { isLeader, lockedZone }),
  );
  const [localErrors, setLocalErrors] = useState(() => ({}));
  const isEdit = mode === 'edit';
  const amountPreview =
    form.amount !== '' && Number.isFinite(Number(form.amount))
      ? formatIDR(Number(form.amount))
      : null;

  const updateField = (field, value) => {
    setForm((previous) => ({ ...previous, [field]: value }));
    setLocalErrors((previous) => ({ ...previous, [field]: undefined }));
  };

  const handleAmountChange = (event) => {
    // RAW DIGITS ONLY — NO SEPARATORS, NO DECIMALS, NO MINUS SIGN
    updateField('amount', event.target.value.replace(/\D/g, ''));
  };

  const handleRelatedUserChange = (event) => {
    updateField('relatedUserId', event.target.value.replace(/\D/g, ''));
  };

  const handleSubmit = () => {
    const parsed = organizationTransactionFormSchema.safeParse(form);

    if (!parsed.success) {
      setLocalErrors(collectIssues(parsed.error.issues));
      return;
    }

    // ADMIN MUST NAME A CONCRETE ZONE; LEADER NEVER SENDS ONE
    if (!isLeader && !parsed.data.zone) {
      setLocalErrors({
        zone: 'Zona harus salah satu dari A, B, C, D, E, F.',
      });
      return;
    }

    const { isEdit: _isEdit, zone, ...rest } = parsed.data;
    const payload = stripNullish({
      ...rest,
      ...(!isLeader && zone ? { zone } : {}),
    });

    // AN EMPTY LINK IS SENT AS `null` SO AN EDIT CAN CLEAR IT
    if (parsed.data.relatedUserId === null) {
      payload.relatedUserId = null;
    }

    setLocalErrors({});
    onSubmit?.(payload);
  };

  const readError = (field) => localErrors[field] || fieldErrors?.[field];

  return (
    <FinanceFormModal
      open={open}
      onClose={onClose}
      title={
        isEdit ? 'Edit Transaksi Organisasi' : 'Catat Transaksi Organisasi'
      }
      subtitle={
        isEdit
          ? 'Perubahan nominal dan keterangan tetap tersimpan di log audit.'
          : 'Catat pemasukan atau pengeluaran kas organisasi per zona.'
      }
      onSubmit={handleSubmit}
      submitLabel={isEdit ? 'Simpan Perubahan' : 'Simpan Transaksi'}
      pendingLabel={
        isEdit ? 'Menyimpan perubahan...' : 'Menyimpan transaksi...'
      }
      isSubmitting={isSubmitting}
      error={error}
    >
      {isEdit && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[12px] leading-relaxed text-amber-800">
          Nilai sebelum dan sesudah perubahan tetap tersimpan pada log audit.
          Transaksi yang sudah dibatalkan tidak dapat diubah.
        </div>
      )}

      <div className="space-y-1">
        <span className="text-[12px] font-semibold text-slate-600">
          Zona Transaksi {!isLeader && <span className="text-rose-600">*</span>}
        </span>

        {isLeader ? (
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700">
            <span>
              {lockedZone && lockedZone !== FINANCE_ALL_VALUE
                ? `Zona ${lockedZone}`
                : 'Zona sesi'}
            </span>
            <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-slate-500 ring-1 ring-slate-200">
              Terkunci
            </span>
          </div>
        ) : (
          <>
            <select
              value={form.zone}
              onChange={(event) => updateField('zone', event.target.value)}
              disabled={isSubmitting}
              aria-invalid={Boolean(readError('zone'))}
              className={`${INPUT_CLASS} ${readError('zone') ? INPUT_ERROR_CLASS : INPUT_NORMAL_CLASS}`}
            >
              <option value="">Pilih Zona</option>
              {ZONE_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            {readError('zone') && (
              <span className="block text-[12px] font-medium text-rose-600">
                {readError('zone')}
              </span>
            )}
          </>
        )}
      </div>

      <label className="block space-y-1">
        <span className="text-[12px] font-semibold text-slate-600">
          Tipe Transaksi <span className="text-rose-600">*</span>
        </span>
        <select
          value={form.type}
          onChange={(event) => updateField('type', event.target.value)}
          disabled={isSubmitting}
          aria-invalid={Boolean(readError('type'))}
          className={`${INPUT_CLASS} ${readError('type') ? INPUT_ERROR_CLASS : INPUT_NORMAL_CLASS}`}
        >
          {TYPE_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        {readError('type') && (
          <span className="block text-[12px] font-medium text-rose-600">
            {readError('type')}
          </span>
        )}
      </label>

      <label className="block space-y-1">
        <span className="text-[12px] font-semibold text-slate-600">
          Nominal IDR <span className="text-rose-600">*</span>
        </span>
        <input
          type="text"
          inputMode="numeric"
          value={form.amount}
          onChange={handleAmountChange}
          placeholder="Contoh: 6400000"
          disabled={isSubmitting}
          aria-invalid={Boolean(readError('amount'))}
          className={`${INPUT_CLASS} ${readError('amount') ? INPUT_ERROR_CLASS : INPUT_NORMAL_CLASS}`}
        />
        <span className="block text-[12px] text-slate-400">
          {amountPreview ?? 'Masukkan nominal rupiah tanpa titik atau koma.'}
        </span>
        {readError('amount') && (
          <span className="block text-[12px] font-medium text-rose-600">
            Nominal wajib diisi dan tidak boleh negatif
          </span>
        )}
      </label>

      <label className="block space-y-1">
        <span className="text-[12px] font-semibold text-slate-600">
          Deskripsi <span className="text-rose-600">*</span>
        </span>
        <textarea
          value={form.description}
          onChange={(event) => updateField('description', event.target.value)}
          placeholder="Contoh: Donasi operasional sekretariat"
          rows={2}
          maxLength={255}
          disabled={isSubmitting}
          aria-invalid={Boolean(readError('description'))}
          className={`resize-none ${INPUT_CLASS} ${readError('description') ? INPUT_ERROR_CLASS : INPUT_NORMAL_CLASS}`}
        />
        {readError('description') && (
          <span className="block text-[12px] font-medium text-rose-600">
            {readError('description')}
          </span>
        )}
      </label>

      <label className="block space-y-1">
        <span className="text-[12px] font-semibold text-slate-600">Pihak</span>
        <input
          type="text"
          value={form.party}
          onChange={(event) => updateField('party', event.target.value)}
          placeholder="Sumber atau penerima dana (opsional)"
          maxLength={150}
          disabled={isSubmitting}
          aria-invalid={Boolean(readError('party'))}
          className={`${INPUT_CLASS} ${readError('party') ? INPUT_ERROR_CLASS : INPUT_NORMAL_CLASS}`}
        />
        {readError('party') && (
          <span className="block text-[12px] font-medium text-rose-600">
            {readError('party')}
          </span>
        )}
      </label>

      <label className="block space-y-1">
        <span className="text-[12px] font-semibold text-slate-600">
          ID Jamaah Terkait
        </span>
        <input
          type="text"
          inputMode="numeric"
          value={form.relatedUserId}
          onChange={handleRelatedUserChange}
          placeholder="Opsional, isi ID jamaah yang valid"
          disabled={isSubmitting}
          aria-invalid={Boolean(readError('relatedUserId'))}
          className={`${INPUT_CLASS} ${readError('relatedUserId') ? INPUT_ERROR_CLASS : INPUT_NORMAL_CLASS}`}
        />
        <span className="block text-[12px] text-slate-400">
          Harus jamaah yang berada di zona yang diizinkan.
        </span>
        {readError('relatedUserId') && (
          <span className="block text-[12px] font-medium text-rose-600">
            {readError('relatedUserId')}
          </span>
        )}
      </label>

      <label className="block space-y-1">
        <span className="text-[12px] font-semibold text-slate-600">
          Tanggal Transaksi <span className="text-rose-600">*</span>
        </span>
        <input
          type="date"
          value={form.occurredAt}
          onChange={(event) => updateField('occurredAt', event.target.value)}
          disabled={isSubmitting}
          aria-invalid={Boolean(readError('occurredAt'))}
          className={`${INPUT_CLASS} ${readError('occurredAt') ? INPUT_ERROR_CLASS : INPUT_NORMAL_CLASS}`}
        />
        {readError('occurredAt') && (
          <span className="block text-[12px] font-medium text-rose-600">
            {readError('occurredAt')}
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
          placeholder="Keterangan tambahan (opsional)"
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

      {isEdit && (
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
      )}
    </FinanceFormModal>
  );
}
