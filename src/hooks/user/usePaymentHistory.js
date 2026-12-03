import { useCallback, useEffect, useState } from 'react';
import { mockFinanceResponse } from '../../data/mock/finance';
import {
  FINANCE_ALL_VALUE,
  FINANCE_PER_PAGE,
  FINANCE_USE_MOCK,
} from '../../utils/helpers/constant';
import {
  clampPage,
  normalizePagination,
  normalizeSummary,
  normalizeTransactionList,
} from '../../utils/helpers/finance';
import { getMyPaymentHistory } from '../../utils/user/api';

const FALLBACK_ERROR_MESSAGE = 'Gagal memuat riwayat pembayaran.';

/**
 * Data hook for the jamaah "Riwayat Pembayaran" page.
 *
 * Filters and pagination are server-owned (mock in Phase 1–2). `summary` keeps the
 * flat §5.3 shape (totalPaid, transactionCount, lastPayment) and is never recomputed
 * from the visible rows — pending/rejected rows must not change the verified total.
 *
 * @param {{search?: string, category?: string, year?: string|number,
 *          page?: number, perPage?: number}} filters
 */
export const usePaymentHistory = ({
  search = '',
  category = FINANCE_ALL_VALUE,
  year = FINANCE_ALL_VALUE,
  page = 1,
  perPage = FINANCE_PER_PAGE,
} = {}) => {
  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState(null);
  const [filterOptions, setFilterOptions] = useState({ years: [] });
  const [pagination, setPagination] = useState(() => normalizePagination());
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [requestId, setRequestId] = useState(0);

  // CLAMP AFTER EACH RESPONSE SO A SHRUNKEN RESULT SET NEVER KEEPS A DEAD PAGE
  const safePage = clampPage(page, pagination.totalPages);

  // ALLOW THE PAGE TO RETRY AFTER A FAILED REQUEST
  const refetch = useCallback(
    () => setRequestId((previous) => previous + 1),
    [],
  );

  useEffect(() => {
    let isSubscribed = true;

    const loadHistory = async () => {
      setIsLoading(true);
      setError(null);

      const params = { search, category, year, page: safePage, perPage };

      try {
        const response = await (FINANCE_USE_MOCK
          ? mockFinanceResponse('get_my_payment_history', params)
          : getMyPaymentHistory(params));

        if (!isSubscribed) return;

        if (response?.status === 'success') {
          const data = response.data ?? {};
          const normalizedSummary = normalizeSummary(data.summary);

          setItems(normalizeTransactionList(data.items));
          setSummary({
            ...normalizedSummary.totals,
            lastPayment: normalizedSummary.lastPayment,
          });
          setFilterOptions({
            years: Array.isArray(data.filterOptions?.years)
              ? data.filterOptions.years
              : [],
          });
          setPagination(normalizePagination(data.pagination));
        } else {
          setError(response?.message || FALLBACK_ERROR_MESSAGE);
        }
      } catch (requestError) {
        if (isSubscribed) {
          setError(requestError?.message || FALLBACK_ERROR_MESSAGE);
        }
      } finally {
        if (isSubscribed) setIsLoading(false);
      }
    };

    loadHistory();

    return () => {
      isSubscribed = false;
    };
  }, [search, category, year, safePage, perPage, requestId]);

  return {
    items,
    summary,
    filterOptions,
    pagination,
    isLoading,
    error,
    refetch,
  };
};
