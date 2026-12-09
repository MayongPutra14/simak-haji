import { ATTENDANCE_STATUS } from '../../../utils/helpers/constant';
import { getAttendanceStatus } from '../../../utils/helpers/status';
import {
  IconCheckCircleFill,
  IconCancelCircle,
} from '../../../utils/helpers/decorations';

// Helper Component: Display Key and Value with Fallback Handling
export function DetailField({ label, value, icon: Icon, isFlex = false }) {
  const isEmpty =
    value === null ||
    value === undefined ||
    value === '' ||
    (Array.isArray(value) && value.length === 0);

  if (isFlex) {
    return (
      <div className="flex justify-between my-1">
        {/* Bungkus label dan ikon dengan flex container */}
        <div className="flex items-center gap-2 text-xs font-medium tracking-wide text-slate-400/70">
          {/* Render ikon HANYA jika prop icon dikirimkan */}
          {Icon && <Icon className="w-4 h-4" />}
          <span>{label}:</span>
        </div>

        {/* Sisa kode pengecekan value tetap sama persis */}
        {isEmpty ? (
          <span className="text-sm italic font-light text-slate-400">
            Belum ada data / Belum diisi
          </span>
        ) : Array.isArray(value) ? (
          <div className="flex flex-wrap gap-1.5 mt-0.5">
            {value.map((item, idx) => (
              <span
                key={idx}
                className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-teal-100 text-teal-800 border border-teal-200"
              >
                {item}
              </span>
            ))}
          </div>
        ) : (
          <span className="text-sm font-semibold text-slate-600 wrap-break-words">
            {value}
          </span>
        )}
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-1 my-1">
      {/* Bungkus label dan ikon dengan flex container */}
      <div className="flex items-center gap-2 text-xs font-medium tracking-wide text-slate-400/70">
        {/* Render ikon HANYA jika prop icon dikirimkan */}
        {Icon && <Icon className="w-4 h-4" />}
        <span>{label}:</span>
      </div>

      {/* Sisa kode pengecekan value tetap sama persis */}
      {isEmpty ? (
        <span className="text-sm italic font-light text-slate-400">
          Belum ada data / Belum diisi
        </span>
      ) : Array.isArray(value) ? (
        <div className="flex flex-wrap gap-1.5 mt-0.5">
          {value.map((item, idx) => (
            <span
              key={idx}
              className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-teal-100 text-teal-800 border border-teal-200"
            >
              {item}
            </span>
          ))}
        </div>
      ) : (
        <span className="text-sm font-semibold text-slate-600 wrap-break-words">
          {value}
        </span>
      )}
    </div>
  );
}

// Helper Component: Status Badge
/**
 * Universal Badge Component for Status (Events or Documents)
 * @param {string} [label] - Optional text label above the badge (renders a card layout if provided)
 * @param {string} status - The status value from the backend (e.g., completed, upcoming, live, complete, pending, etc.)
 * @param {boolean} [isLabelFade=true] - Determines whether the label is styled with a faded appearance (defaults to true)
 */

export const StatusBadge = ({ label, isLabelFade = true, status }) => {
  if (!status) {
    return label ? (
      <div className="flex flex-col gap-1 p-2.5 rounded-xl bg-slate-50 border border-slate-100">
        <span
          className={
            isLabelFade
              ? 'text-xs font-semibold text-slate-400'
              : 'text-xs font-medium text-slate-400'
          }
        >
          {label}
        </span>
        <span className="text-xs font-normal text-slate-300">-</span>
      </div>
    ) : (
      <span className="text-xs font-normal text-slate-300">-</span>
    );
  }

  const normalized = String(status).toLowerCase().trim();

  // Pemetaan warna universal (Event & Dokumen)
  const statusStyles = {
    // Event Category
    selesai: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    mendatang: 'bg-rose-50 text-rose-700 border-rose-200',
    live: 'bg-amber-50 text-amber-700 border-amber-200',

    // Document Completeness
    lengkap: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    ok: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    menunggu: 'bg-rose-50 text-rose-700 border-rose-200',
    proses: 'bg-amber-50 text-amber-700 border-amber-200',
  };

  const defaultStyle = 'bg-slate-100 text-slate-600 border-slate-200';
  const currentStyle = statusStyles[normalized] || defaultStyle;

  const badgeElement = (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border capitalize ${currentStyle}`}
    >
      {status === true ? 'Aktif' : status === false ? 'Tidak Aktif' : status}
    </span>
  );

  if (label) {
    const labelFadeClass = isLabelFade
      ? 'text-xs font-semibold text-slate-400 flex items-center gap-1'
      : 'text-xs font-medium text-slate-400';

    return (
      <div className="flex flex-col gap-1 p-2.5 rounded-xl bg-slate-50 border border-slate-100">
        <span className={labelFadeClass}>{label}</span>
        <div>{badgeElement}</div>
      </div>
    );
  }

  return badgeElement;
};

// Helper compoent: for checking value
/**
 * @param {any} [value] - All of value
 */

export function IsValueEmpty(value) {
  if (value === null || value === undefined) {
    return (
      <span className="text-sm italic font-light mt-8 text-slate-400">
        Belum ada data / Belum diisi
      </span>
    );
  }

  return value;
}

// Helper get badge
export const GetRoleBadge = (rawRole) => {
  const role = (rawRole || '').toLowerCase();
  let displayText = rawRole;
  let badgeClass = 'bg-slate-100 text-slate-700 border-slate-200';

  switch (role) {
    case 'admin':
      displayText = 'Admin';
      badgeClass = 'bg-red-100 text-red-700 border-red-200';
      break;
    case 'leader':
      displayText = 'Leader';
      badgeClass = 'bg-amber-100 text-amber-700 border-amber-200';
      break;
    case 'user':
      displayText = 'Jamaah';
      badgeClass = 'bg-green-100 text-green-700 border-green-200';
      break;
  }

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 text-xs font-semibold rounded-full border ${badgeClass}`}
    >
      {displayText}
    </span>
  );
};

// User: Attendace status

/**
 * Hadir / Absen badge shared by the jamaah page and, later, the admin/leader pages.
 * Reuses the project's `getAttendanceStatus` so colors stay consistent.
 */
export function AttendanceStatusBadge({ status, className = '' }) {
  const isPresent = status === ATTENDANCE_STATUS.PRESENT;
  const config = getAttendanceStatus(status, isPresent);
  const Icon = isPresent ? IconCheckCircleFill : IconCancelCircle;

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[12px] font-semibold leading-4 ${config.badgeClass} ${className}`}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      {config.label}
    </span>
  );
}
