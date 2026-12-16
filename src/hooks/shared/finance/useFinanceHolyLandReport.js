import { useCallback, useEffect, useRef, useState } from 'react';
import {
  FINANCE_ADMIN_ONLY_HOLY_LAND_OBLIGATION_PER_PAGE,
  FINANCE_ADMIN_ONLY_HOLY_LAND_TX_PER_PAGE,
  FINANCE_ALL_VALUE,
} from '../../../utils/helpers/constant';
import {
  clampPage,
  normalizeCapabilities,
  normalizeHolyLandObligationList,
  normalizeHolyLandStatusBreakdown,
  normalizeHolyLandSummary,
  normalizeHolyLandTransactionList,
  normalizePagination,
  normalizeScope,
} from '../../../utils/helpers/finance';
import { useFinanceAdminOnlyApi } from './useFinanceAdminOnlyApi';

const FALLBACK_ERROR_MESSAGE = 'Gagal memuat laporan Tanah Suci Payment.';

const EMPTY_DATA = Object.freeze({
  summary: normalizeHolyLandSummary(),
  statusBreakdown: normalizeHolyLandStatusBreakdown(),
  transactions: [],
  obligations: [],
  pagination: normalizePagination(),
  obligationPagination: normalizePagination(),
  capabilities: normalizeCapabilities(),
  scope: normalizeScope(),
});

/**
 * Data hook for the Admin-only "Laporan Tanah Suci Payment" page (design 02).
 *
 * One request returns both lists, so `txPage` and `obligationPage` are sent
 * together and clamp independently: moving one page never resets the other.
 * The previous payload stays visible during a refetch.
 *
 * @param {{searchJamaah?: string, searchItem?: string, zone?: string,
 *          status?: string, startDate?: string, endDate?: string,
 *          txPage?: number, perPage?: number, obligationPage?: number,
 *          obligationPerPage?: number}} filters
 * @returns {{data: {summary: object, statusBreakdown: object,
 *          transactions: Array, obligations: Array, pagination: object,
 *          obligationPagination: object, capabilities: object, scope: object},
 *          isLoading: boolean, isBusy: boolean, error: string|null,
 *          refetch: Function}}
 */
export const useFinanceHolyLandReport = ({
  searchJamaah = '',
  searchItem = '',
  zone = FINANCE_ALL_VALUE,
  status = FINANCE_ALL_VALUE,
  startDate = FINANCE_ALL_VALUE,
  endDate = FINANCE_ALL_VALUE,
  txPage = 1,
  perPage = FINANCE_ADMIN_ONLY_HOLY_LAND_TX_PER_PAGE,
  obligationPage = 1,
  obligationPerPage = FINANCE_ADMIN_ONLY_HOLY_LAND_OBLIGATION_PER_PAGE,
} = {}) => {
  const { role, actions } = useFinanceAdminOnlyApi();
  const [data, setData] = useState(() => ({ ...EMPTY_DATA }));
  const [isLoading, setIsLoading] = useState(true);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState(null);
  const [requestId, setRequestId] = useState(0);
  const hasLoadedRef = useRef(false);
  const loadedRoleRef = useRef(null);

  // EACH SECTION CLAMPS AGAINST ITS OWN PAGINATION META
  const safeTxPage = clampPage(txPage, data.pagination.totalPages);
  const safeObligationPage = clampPage(
    obligationPage,
    data.obligationPagination.totalPages,
  );

  // ALLOW THE PAGE TO RETRY AFTER A FAILED REQUEST
  const refetch = useCallback(
    () => setRequestId((previous) => previous + 1),
    [],
  );

  useEffect(() => {
    let isSubscribed = true;

    const loadHolyLandReport = async () => {
      // NEVER REUSE THE PREVIOUS ROLE'S CACHED RESPONSE
      if (loadedRoleRef.current !== role) {
        loadedRoleRef.current = role;
        hasLoadedRef.current = false;
        setData({ ...EMPTY_DATA });
      }

      const isRefetch = hasLoadedRef.current;

      setIsLoading(!isRefetch);
      setIsBusy(isRefetch);
      setError(null);

      try {
        const response = await actions.getHolyLandReport({
          searchJamaah,
          searchItem,
          zone,
          status,
          startDate,
          endDate,
          page: safeTxPage,
          perPage,
          obligationPage: safeObligationPage,
          obligationPerPage,
        });

        if (!isSubscribed) return;

        if (response?.status === 'success') {
          const payload = response.data ?? {};

          setData({
            summary: normalizeHolyLandSummary(payload.summary),
            statusBreakdown: normalizeHolyLandStatusBreakdown(
              payload.statusBreakdown,
            ),
            transactions: normalizeHolyLandTransactionList(
              payload.transactions,
            ),
            obligations: normalizeHolyLandObligationList(payload.obligations),
            pagination: normalizePagination(payload.pagination),
            obligationPagination: normalizePagination(
              payload.obligationPagination,
            ),
            capabilities: normalizeCapabilities(payload.capabilities),
            scope: normalizeScope(payload.scope),
          });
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

    loadHolyLandReport();

    return () => {
      isSubscribed = false;
    };
  }, [
    role,
    searchJamaah,
    searchItem,
    zone,
    status,
    startDate,
    endDate,
    safeTxPage,
    perPage,
    safeObligationPage,
    obligationPerPage,
    requestId,
    actions,
  ]);

  return { data, isLoading, isBusy, error, refetch };
};
