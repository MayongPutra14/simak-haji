import { useId, useState } from 'react';
import FinanceFormModal from './FinanceFormModal';
import { confirmNoteSchema } from '../../../utils/schemas/financeAdminOnly';
import {
  IconCheckCircle,
  IconWarning,
} from '../../../utils/helpers/decorations';

// FIRST ZOD ISSUE BECOMES THE INLINE NOTE MESSAGE
const readFirstIssue = (result) => {
  if (result.success) return null;

  return result.error.issues[0]?.message ?? null;
};

/**
 * Confirm shell for single-purpose finance actions (deactivate, reactivate,
 * verify, reject, void). Built on `FinanceFormModal` so the portal, Escape,
 * backdrop, scroll lock, and pending state stay identical to the forms.
 *
 * The optional `note` is validated with `confirmNoteSchema(noteRequired)` so a
 * destructive action that requires a reason cannot submit an empty note. The
 * note is owned locally and cleared on every close, so reopening starts clean.
 *
 * Example:
 * <FinanceConfirmModal
 *   open={isOpen}
 *   title="Nonaktifkan Item Pembayaran?"
 *   description="Kewajiban dan riwayat pembayaran tetap tersimpan."
 *   confirmLabel="Ya, Nonaktifkan"
 *   tone="danger"
 *   onConfirm={(note) => handleToggle(note)}
 * />
 */
export default function FinanceConfirmModal({
  open = false,
  onClose,
  title,
  description,
  children,
  confirmLabel = 'Ya, Lanjutkan',
  pendingLabel = 'Memproses...',
  cancelLabel = 'Batal',
  tone = 'danger',
  noteRequired = false,
  noteLabel,
  notePlaceholder,
  onConfirm,
  isSubmitting = false,
  error = null,
  fieldErrors = {},
}) {
  const [note, setNote] = useState('');
  const [localError, setLocalError] = useState(null);
  const noteId = useId();
  const isDestructive = tone === 'danger';
  const Icon = isDestructive ? IconWarning : IconCheckCircle;
  const resolvedNoteLabel =
    noteLabel ?? (noteRequired ? 'Alasan (wajib)' : 'Catatan (opsional)');
  const resolvedPlaceholder =
    notePlaceholder ??
    (noteRequired
      ? 'Tuliskan alasan tindakan ini...'
      : 'Tuliskan catatan bila diperlukan...');
  const noteError = localError || fieldErrors?.note || null;

  const handleClose = () => {
    if (isSubmitting) return;

    setNote('');
    setLocalError(null);
    onClose?.();
  };

  const handleSubmit = () => {
    const parsed = confirmNoteSchema(noteRequired).safeParse({ note });
    const issue = readFirstIssue(parsed);

    if (issue) {
      setLocalError(issue);
      return;
    }

    setLocalError(null);
    onConfirm?.(note.trim());
  };

  return (
    <FinanceFormModal
      open={open}
      onClose={handleClose}
      title={title}
      onSubmit={handleSubmit}
      submitLabel={confirmLabel}
      pendingLabel={pendingLabel}
      cancelLabel={cancelLabel}
      submitTone={isDestructive ? 'danger' : 'primary'}
      isSubmitting={isSubmitting}
      error={error}
    >
      <div className="flex items-start gap-3">
        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
            isDestructive
              ? 'bg-rose-100 text-rose-600'
              : 'bg-sea-green-100 text-sea-green-700'
          }`}
        >
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>

        <div className="min-w-0 space-y-1">
          {description && (
            <p className="text-xs leading-relaxed text-slate-600">
              {description}
            </p>
          )}
          {children}
        </div>
      </div>

      <label className="block space-y-1">
        <span className="text-[12px] font-semibold text-slate-600">
          {resolvedNoteLabel}
        </span>
        <textarea
          id={noteId}
          value={note}
          onChange={(event) => {
            setNote(event.target.value);
            if (localError) setLocalError(null);
          }}
          placeholder={resolvedPlaceholder}
          rows={3}
          maxLength={255}
          disabled={isSubmitting}
          aria-invalid={Boolean(noteError)}
          className={`w-full resize-none rounded-xl border bg-white px-3 py-2 text-xs font-medium text-slate-700 shadow-sm transition-colors placeholder:text-slate-400 focus:ring-2 focus:outline-none disabled:bg-slate-50 ${
            noteError
              ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-200'
              : 'border-slate-200 focus:border-sea-green-500 focus:ring-sea-green-500/20'
          }`}
        />
        {noteError && (
          <span className="block text-[12px] font-medium text-rose-600">
            {noteError}
          </span>
        )}
      </label>
    </FinanceFormModal>
  );
}
