import { useCallback, useEffect, useState } from 'react';
import { mockFinanceResponse } from '../../data/mock/finance';
import {
  FINANCE_ALL_VALUE,
  FINANCE_PER_PAGE,
  FINANCE_USE_MOCK,
} from '../../utils/helpers/constant';
import {
  clampPage,
  normalizeObligationList,
  normalizePagination,
  normalizeSummary,
} from '../../utils/helpers/finance';
import { getMyPaymentObligations } from '../../utils/user/api';

const FALLBACK_ERROR_MESSAGE = 'Gagal memuat kewajiban pembayaran.';

/**
 * Data hook for the jamaah "Kewajiban Pembayaran" page.
 *
 * Filters and pagination are owned by the server (mock in Phase 1–2), so the hook
 * sends them as-is and never narrows the list locally. The previous page stays
 * visible while a new page loads to avoid a flashing empty table.
 *
 * @param {{search?: string, category?: string, status?: string,
 *          page?: number, perPage?: number}} filters
 */
export const usePaymentObligations = ({
  search = '',
  category = FINANCE_ALL_VALUE,
  status = FINANCE_ALL_VALUE,
  page = 1,
  perPage = FINANCE_PER_PAGE,
} = {}) => {
  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState(null);
  const [filteredSummary, setFilteredSummary] = useState(null);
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

    const loadObligations = async () => {
      setIsLoading(true);
      setError(null);

      const params = { search, category, status, page: safePage, perPage };

      try {
        const response = await (FINANCE_USE_MOCK
          ? mockFinanceResponse('get_my_payment_obligations', params)
          : getMyPaymentObligations(params));

        if (!isSubscribed) return;

        if (response?.status === 'success') {
          const data = response.data ?? {};

          setItems(normalizeObligationList(data.items));
          setSummary(normalizeSummary(data.summary).totals);
          setFilteredSummary(normalizeSummary(data.filteredSummary).totals);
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

    loadObligations();

    return () => {
      isSubscribed = false;
    };
  }, [search, category, status, safePage, perPage, requestId]);

  return {
    items,
    summary,
    filteredSummary,
    pagination,
    isLoading,
    error,
    refetch,
  };
};
