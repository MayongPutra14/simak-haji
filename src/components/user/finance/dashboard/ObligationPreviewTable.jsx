import Table from '../../../ui/global/Table';
import { OBLIGATION_PREVIEW_COLUMNS } from '../../../../features/finance/ObligationPreviewColumns';
import Button from '../../../ui/global/Button';
import { formatNumberID } from '../../../../utils/helpers/finance';
import {
  IconArrowRight,
  IconReceiptOutline,
} from '../../../../utils/helpers/decorations';

/**
 * Desktop (md+) obligation preview: heading, global `Table`, footer link to the
 * full obligations page. Mobile falls back to `ObligationPreviewCard`.
 * Example: <ObligationPreviewTable obligations={summary.previewObligations} />
 */
export default function ObligationPreviewTable({ obligations = [] }) {
  const rows = Array.isArray(obligations) ? obligations : [];

  return (
    <section
      aria-label="Pratinjau kewajiban pembayaran"
      className="mb-4 hidden overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm md:block"
    >
      <header className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between lg:p-5">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sea-green-50 text-sea-green-700">
            <IconReceiptOutline className="h-5 w-5" aria-hidden="true" />
          </span>

          <div className="min-w-0">
            <h2 className="text-base font-bold leading-tight text-slate-700 lg:text-lg">
              Daftar Kewajiban Pembayaran
            </h2>
            <p className="text-xs text-slate-400">
              Rincian pembiayaan paket perjalanan Anda.
            </p>
          </div>
        </div>

        {rows.length > 0 && (
          <span className="inline-flex w-fit items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
            {formatNumberID(rows.length)} Komponen
          </span>
        )}
      </header>

      <div className="p-3 lg:p-4">
        <Table
          columns={OBLIGATION_PREVIEW_COLUMNS}
          data={rows}
          rowKey="id"
          itemsPerPage={Math.max(rows.length, 1)}
          stickyBgClass="bg-sea-green-500"
          headerBgClass="bg-sea-green-500 text-white"
          emptyMessage="Belum ada kewajiban pembayaran."
        />
      </div>

      <footer className="flex items-center justify-end border-t border-slate-100 px-4 py-3 lg:px-5">
        <Button
          to="/user/finance/obligations"
          variant="outline"
          className="inline-flex items-center gap-1.5 rounded-xl bg-sea-green-50 px-4 py-2 text-sm text-sea-green-700 transition-colors hover:bg-sea-green-600 hover:text-white focus:outline-none focus:ring-2 focus:ring-sea-green-300"
        >
          Lihat Seluruh Kewajiban
          <IconArrowRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </footer>
    </section>
  );
}
