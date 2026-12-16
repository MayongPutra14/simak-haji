import {
  IconCheckCircleFill,
  IconClose,
  IconWarning,
} from '../../../utils/helpers/decorations';

const TONE_META = {
  success: {
    icon: IconCheckCircleFill,
    role: 'status',
    container: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    iconClass: 'text-emerald-600',
    closeClass:
      'text-emerald-700 hover:text-emerald-900 focus:ring-emerald-300',
  },
  error: {
    icon: IconWarning,
    role: 'alert',
    container: 'border-rose-200 bg-rose-50 text-rose-800',
    iconClass: 'text-rose-600',
    closeClass: 'text-rose-700 hover:text-rose-900 focus:ring-rose-300',
  },
};

/**
 * Single inline success/error surface for page-level mutation feedback.
 *
 * No toast library is introduced: the page owns the message and this component
 * owns the tone, icon, accessibility role, and optional dismiss button.
 *
 * Example:
 * <FinanceActionFeedback
 *   tone="success"
 *   message="Transaksi berhasil dicatat."
 *   onClose={() => setFeedback(null)}
 * />
 */
export default function FinanceActionFeedback({
  tone = 'success',
  message,
  onClose,
  className = '',
}) {
  if (!message) return null;

  const meta = TONE_META[tone] ?? TONE_META.success;
  const Icon = meta.icon;

  return (
    <div
      role={meta.role}
      className={`flex items-start justify-between gap-3 rounded-xl border px-3 py-2 text-xs mb-4 font-medium ${meta.container} ${className}`}
    >
      <span className="flex items-start gap-2">
        <Icon
          className={`mt-0.5 h-4 w-4 shrink-0 ${meta.iconClass}`}
          aria-hidden="true"
        />
        <span className="leading-relaxed">{message}</span>
      </span>

      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup notifikasi"
          className={`shrink-0 cursor-pointer rounded-full p-0.5 transition-colors focus:outline-none focus:ring-2 ${meta.closeClass}`}
        >
          <IconClose className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
