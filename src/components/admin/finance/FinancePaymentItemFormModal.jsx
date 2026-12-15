import { useState } from 'react';
import FinanceFormModal from '../../shared/finance/FinanceFormModal';
import { paymentItemFormSchema } from '../../../utils/schemas/financeAdminOnly';
import {
  FINANCE_ALL_VALUE,
  FINANCE_CATEGORY_OPTIONS,
} from '../../../utils/helpers/constant';
import { formatIDR } from '../../../utils/helpers/finance';

// `all` IS A FILTER SENTINEL, NEVER A VALID ITEM CATEGORY (CONTRACT §8.2)
const CATEGORY_OPTIONS = FINANCE_CATEGORY_OPTIONS.filter(
  (option) => option.value !== FINANCE_ALL_VALUE,
);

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

const buildInitialState = (item) => ({
  name: item?.name ?? '',
  description: item?.description ?? '',
  category: item?.category ?? '',
  amount:
    item?.amount === null || item?.amount === undefined
      ? ''
      : String(item.amount),
});

/**
 * Create / edit form for a payment item (§8.2, §8.3).
 *
 * The amount is kept as raw digits in state and only formatted for the helper
 * text, so the payload stays an IDR integer. Create has no status toggle because
 * the server always creates the item active. Edit shows the §8.3 warning: the
 * item definition changes while historical obligations and transactions keep
 * their original amounts.
 *
 * Example:
 * <FinancePaymentItemFormModal
 *   open
 *   mode="edit"
 *   item={selectedItem}
 *   onClose={close}
 *   onSubmit={(values) => updateItem(selectedItem.id, values)}
 *   isSubmitting={isSubmitting}
 *   error={error}
 *   fieldErrors={fieldErrors}
 * />
 */
export default function FinancePaymentItemFormModal({
  open = false,
  mode = 'create',
  item = null,
  onClose,
  onSubmit,
  isSubmitting = false,
  error = null,
  fieldErrors = {},
}) {
  const [form, setForm] = useState(() => buildInitialState(item));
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

  const handleSubmit = () => {
    const parsed = paymentItemFormSchema.safeParse(form);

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
      title={isEdit ? 'Edit Item Pembayaran' : 'Tambah Item Pembayaran'}
      subtitle={
        isEdit
          ? 'Perbarui definisi item. Kewajiban dan transaksi lama tetap tersimpan.'
          : 'Item baru langsung berlaku untuk seluruh jamaah aktif.'
      }
      onSubmit={handleSubmit}
      submitLabel={isEdit ? 'Simpan Perubahan' : 'Simpan Item'}
      pendingLabel={isEdit ? 'Menyimpan perubahan...' : 'Menyimpan item...'}
      isSubmitting={isSubmitting}
      error={error}
    >
      {isEdit && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[12px] leading-relaxed text-amber-800">
          Nominal kewajiban dan transaksi yang sudah tercatat tidak akan ditulis
          ulang. Perubahan item hanya berlaku untuk kewajiban yang dibuat
          setelahnya.
        </div>
      )}

      <label className="block space-y-1">
        <span className="text-[12px] font-semibold text-slate-600">
          Nama Item <span className="text-rose-600">*</span>
        </span>
        <input
          type="text"
          value={form.name}
          onChange={(event) => updateField('name', event.target.value)}
          placeholder="Contoh: Setoran Awal Porsi Haji"
          maxLength={150}
          disabled={isSubmitting}
          aria-invalid={Boolean(readError('name'))}
          className={`${INPUT_CLASS} ${readError('name') ? INPUT_ERROR_CLASS : INPUT_NORMAL_CLASS}`}
        />
        {readError('name') && (
          <span className="block text-[12px] font-medium text-rose-600">
            {readError('name')}
          </span>
        )}
      </label>

      <label className="block space-y-1">
        <span className="text-[12px] font-semibold text-slate-600">
          Deskripsi
        </span>
        <textarea
          value={form.description}
          onChange={(event) => updateField('description', event.target.value)}
          placeholder="Keterangan singkat item pembayaran (opsional)"
          rows={3}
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
        <span className="text-[12px] font-semibold text-slate-600">
          Kategori Pembayaran <span className="text-rose-600">*</span>
        </span>
        <select
          value={form.category}
          onChange={(event) => updateField('category', event.target.value)}
          disabled={isSubmitting}
          aria-invalid={Boolean(readError('category'))}
          className={`${INPUT_CLASS} ${readError('category') ? INPUT_ERROR_CLASS : INPUT_NORMAL_CLASS}`}
        >
          <option value="">Pilih Kategori Pembayaran</option>
          {CATEGORY_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        {readError('category') && (
          <span className="block text-[12px] font-medium text-rose-600">
            Kategori wajib diisi
          </span>
        )}
      </label>

      <label className="block space-y-1">
        <span className="text-[12px] font-semibold text-slate-600">
          Nominal (Rp) <span className="text-rose-600">*</span>
        </span>
        <input
          type="text"
          inputMode="numeric"
          value={form.amount}
          onChange={handleAmountChange}
          placeholder="Contoh: 25000000"
          disabled={isSubmitting}
          aria-invalid={Boolean(readError('amount'))}
          className={`${INPUT_CLASS} ${readError('amount') ? INPUT_ERROR_CLASS : INPUT_NORMAL_CLASS}`}
        />
        <span className="block text-[12px] text-slate-400">
          {amountPreview ??
            'Masukkan nominal dalam rupiah tanpa titik atau koma.'}
        </span>
        {readError('amount') && (
          <span className="block text-[12px] font-medium text-rose-600">
            Nominal wajib diisi dan tidak boleh negatif
          </span>
        )}
      </label>
    </FinanceFormModal>
  );
}
