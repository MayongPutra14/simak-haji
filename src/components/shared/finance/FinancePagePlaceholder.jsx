import { IconInsights, IconWallet } from '../../../utils/helpers/decorations';

/**
 * Temporary page shell for the shared Admin & Leader finance views.
 * Example: <FinancePagePlaceholder title="Ringkasan Keuangan" description="..." />
 */
export default function FinancePagePlaceholder({ title, description }) {
  return (
    <div className="min-h-screen mx-auto w-[95%] md:w-[98%] px-2 pt-4 pb-8 mb-8 md:mt-6 rounded-2xl bg-white shadow-sm">
      {/* PAGE HEADER */}
      <header className="space-y-1">
        <span className="inline-flex items-center gap-2 rounded-full bg-sea-green-50 px-3 py-1 text-xs font-semibold text-sea-green-700">
          <IconWallet className="w-4 h-4" />
          Keuangan SIMAK
        </span>
        <h1 className="text-xl font-bold text-slate-900 md:text-2xl">
          {title}
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-slate-500">
          {description}
        </p>
      </header>

      {/* PLACEHOLDER BODY */}
      <section
        aria-label={`Placeholder ${title}`}
        className="mt-4 flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-sea-green-200 bg-sea-green-50/40 px-4 py-12 text-center"
      >
        <div className="flex items-center justify-center w-12 h-12 rounded-full bg-sea-green-100 text-sea-green-700">
          <IconInsights className="w-6 h-6" />
        </div>
        <p className="text-sm font-semibold text-slate-700">
          Halaman ini sedang disiapkan
        </p>
        <p className="max-w-md text-xs leading-relaxed text-slate-500">
          Data keuangan akan tampil di sini setelah tahap integrasi selesai.
        </p>
      </section>
    </div>
  );
}
