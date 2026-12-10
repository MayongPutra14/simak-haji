import { useCallback, useEffect, useRef, useState } from 'react';
import {
  FINANCE_ADMIN_LEADER_PER_PAGE,
  FINANCE_ALL_VALUE,
} from '../../../utils/helpers/constant';
import {
  clampPage,
  normalizeCapabilities,
  normalizeHistorySummary,
  normalizeLedgerList,
  normalizePagination,
  normalizeScope,
} from '../../../utils/helpers/finance';
import { useFinanceAdminLeaderApi } from './useFinanceAdminLeaderApi';

const FALLBACK_ERROR_MESSAGE = 'Gagal memuat riwayat transaksi.';

const EMPTY_SUMMARY = Object.freeze({
  ...normalizeHistorySummary().summary,
});

const EMPTY_FILTERED_SUMMARY = Object.freeze({
  ...normalizeHistorySummary().filteredSummary,
});

/**
 * Data hook for the shared "Riwayat Transaksi" list (design 05).
 *
 * Filters and pagination are resolved by the server. `totalJamaahPayment` stays
 * separate from the organization income/expense totals in both summaries.
 *
 * @param {{search?: string, type?: string, zone?: string, status?: string,
 *          startDate?: string, endDate?: string, page?: number,
 *          perPage?: number}} filters
 */
export const useFinanceTransactionHistory = ({
  search = '',
  type = FINANCE_ALL_VALUE,
  zone = FINANCE_ALL_VALUE,
  status = FINANCE_ALL_VALUE,
  startDate = FINANCE_ALL_VALUE,
  endDate = FINANCE_ALL_VALUE,
  page = 1,
  perPage = FINANCE_ADMIN_LEADER_PER_PAGE,
} = {}) => {
  const { role, actions } = useFinanceAdminLeaderApi();
  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState(() => ({ ...EMPTY_SUMMARY }));
  const [filteredSummary, setFilteredSummary] = useState(() => ({
    ...EMPTY_FILTERED_SUMMARY,
  }));
  const [filterOptions, setFilterOptions] = useState(() => ({}));
  const [capabilities, setCapabilities] = useState(() =>
    normalizeCapabilities(),
  );
  const [scope, setScope] = useState(() => normalizeScope());
  const [pagination, setPagination] = useState(() => normalizePagination());
  const [isLoading, setIsLoading] = useState(true);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState(null);
  const [requestId, setRequestId] = useState(0);
  const hasLoadedRef = useRef(false);
  const loadedRoleRef = useRef(null);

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
      // NEVER REUSE THE PREVIOUS ROLE'S CACHED RESPONSE
      if (loadedRoleRef.current !== role) {
        loadedRoleRef.current = role;
        hasLoadedRef.current = false;
        setItems([]);
        setSummary({ ...EMPTY_SUMMARY });
        setFilteredSummary({ ...EMPTY_FILTERED_SUMMARY });
        setFilterOptions({});
        setCapabilities(normalizeCapabilities());
        setScope(normalizeScope());
        setPagination(normalizePagination());
      }

      const isRefetch = hasLoadedRef.current;

      setIsLoading(!isRefetch);
      setIsBusy(isRefetch);
      setError(null);

      try {
        // LEADER SCOPE COMES FROM THE SESSION — ZONE IS NEVER SENT
        const requestFilters =
          role === 'leader'
            ? {
                search,
                type,
                status,
                startDate,
                endDate,
                page: safePage,
                perPage,
              }
            : {
                search,
                type,
                zone,
                status,
                startDate,
                endDate,
                page: safePage,
                perPage,
              };

        const response = await actions.getTransactionHistory(requestFilters);

        if (!isSubscribed) return;

        if (response?.status === 'success') {
          const data = response.data ?? {};
          const summaries = normalizeHistorySummary(data);

          setItems(normalizeLedgerList(data.items));
          setSummary(summaries.summary);
          setFilteredSummary(summaries.filteredSummary);
          setFilterOptions(data.filterOptions ?? {});
          setCapabilities(normalizeCapabilities(data.capabilities));
          setScope(normalizeScope(data.scope));
          setPagination(normalizePagination(data.pagination));
          hasLoadedRef.current = true;
        } else {
          setError(response?.message || FALLBACK_ERROR_MESSAGE);
        }
      } catch (requestError) {
        if (isSubscribed) {
          setError(requestError?.message || FALLBACK_ERROR_MESSAGE);
        }
      } finally {
        if (isSubscribed) {
          setIsLoading(false);
          setIsBusy(false);
        }
      }
    };

    loadHistory();

    return () => {
      isSubscribed = false;
    };
  }, [
    role,
    search,
    type,
    zone,
    status,
    startDate,
    endDate,
    safePage,
    perPage,
    requestId,
    actions,
  ]);

  return {
    items,
    summary,
    filteredSummary,
    filterOptions,
    capabilities,
    scope,
    pagination,
    isLoading,
    isBusy,
    error,
    refetch,
  };
};
