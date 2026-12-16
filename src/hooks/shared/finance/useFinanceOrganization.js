import { useCallback, useEffect, useRef, useState } from 'react';
import {
  FINANCE_ADMIN_LEADER_PER_PAGE,
  FINANCE_ALL_VALUE,
} from '../../../utils/helpers/constant';
import {
  clampPage,
  normalizeCapabilities,
  normalizeOrganizationList,
  normalizeOrganizationSummary,
  normalizePagination,
  normalizeScope,
} from '../../../utils/helpers/finance';
import { useFinanceAdminLeaderApi } from './useFinanceAdminLeaderApi';

const FALLBACK_ERROR_MESSAGE = 'Gagal memuat daftar keuangan organisasi.';

const EMPTY_SUMMARY = Object.freeze({
  ...normalizeOrganizationSummary().summary,
});

const EMPTY_FILTERED_SUMMARY = Object.freeze({
  ...normalizeOrganizationSummary().filteredSummary,
});

/**
 * Data hook for the shared "Keuangan Zona Organisasi" list (design 02).
 *
 * There is no `batch` parameter here — organization rows have no kloter.
 * `summary` ignores filters while `filteredSummary` follows them, and the
 * previous page stays visible during a refetch.
 *
 * @param {{search?: string, type?: string, zone?: string, period?: string,
 *          page?: number, perPage?: number}} filters
 */
export const useFinanceOrganization = ({
  search = '',
  type = FINANCE_ALL_VALUE,
  zone = FINANCE_ALL_VALUE,
  period = FINANCE_ALL_VALUE,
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

  // APPLY THE RETURNED ENTITY IMMEDIATELY; THE REFETCH RECONCILES THE SUMMARY
  const applyTransaction = useCallback((transaction) => {
    if (!transaction?.id) return;

    setItems((previous) =>
      previous.map((row) =>
        row.id === transaction.id ? { ...row, ...transaction } : row,
      ),
    );
  }, []);

  useEffect(() => {
    let isSubscribed = true;

    const loadOrganization = async () => {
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
            ? { search, type, period, page: safePage, perPage }
            : { search, type, zone, period, page: safePage, perPage };

        const response = await actions.getOrganizationFinance(requestFilters);

        if (!isSubscribed) return;

        if (response?.status === 'success') {
          const data = response.data ?? {};
          const summaries = normalizeOrganizationSummary(data);

          setItems(normalizeOrganizationList(data.items));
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

    loadOrganization();

    return () => {
      isSubscribed = false;
    };
  }, [role, search, type, zone, period, safePage, perPage, requestId, actions]);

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
    applyTransaction,
  };
};
