import { useCallback, useEffect, useRef, useState } from 'react';
import {
  FINANCE_ADMIN_ONLY_AUDIT_PER_PAGE,
  FINANCE_ALL_VALUE,
} from '../../../utils/helpers/constant';
import {
  clampPage,
  normalizeAuditLogList,
  normalizeAuditSummary,
  normalizeCapabilities,
  normalizePagination,
  normalizeScope,
} from '../../../utils/helpers/finance';
import { useFinanceAdminOnlyApi } from './useFinanceAdminOnlyApi';

const FALLBACK_ERROR_MESSAGE = 'Gagal memuat log audit keuangan.';

const EMPTY_DATA = Object.freeze({
  items: [],
  summary: normalizeAuditSummary(),
  filterOptions: {},
  capabilities: normalizeCapabilities(),
  scope: normalizeScope(),
  pagination: normalizePagination(),
});

/**
 * Data hook for the shared Admin & Leader "Log Audit Keuangan" page (design 03).
 *
 * Admin sees every zone plus Global rows and may filter by zone; Leader is
 * locked to the session zone and never sends `zone` in the request body.
 * Rows are append-only server state, so no client-side mutation happens here.
 *
 * @param {{search?: string, zone?: string, entityType?: string,
 *          actionType?: string, startDate?: string, endDate?: string,
 *          page?: number, perPage?: number}} filters
 * @returns {{data: {items: Array, summary: object, filterOptions: object,
 *          capabilities: object, scope: object, pagination: object},
 *          isLoading: boolean, isBusy: boolean, error: string|null,
 *          refetch: Function}}
 */
export const useFinanceAuditLogs = ({
  search = '',
  zone = FINANCE_ALL_VALUE,
  entityType = FINANCE_ALL_VALUE,
  actionType = FINANCE_ALL_VALUE,
  startDate = FINANCE_ALL_VALUE,
  endDate = FINANCE_ALL_VALUE,
  page = 1,
  perPage = FINANCE_ADMIN_ONLY_AUDIT_PER_PAGE,
} = {}) => {
  const { role, actions } = useFinanceAdminOnlyApi();
  const [data, setData] = useState(() => ({ ...EMPTY_DATA }));
  const [isLoading, setIsLoading] = useState(true);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState(null);
  const [requestId, setRequestId] = useState(0);
  const hasLoadedRef = useRef(false);
  const loadedRoleRef = useRef(null);

  // LEADER ZONE COMES FROM THE SESSION: THE FILTER VALUE IS IGNORED
  const effectiveZone = role === 'leader' ? null : zone;

  // CLAMP AFTER EACH RESPONSE SO A SHRUNKEN RESULT SET NEVER KEEPS A DEAD PAGE
  const safePage = clampPage(page, data.pagination.totalPages);

  // ALLOW THE PAGE TO RETRY AFTER A FAILED REQUEST
  const refetch = useCallback(
    () => setRequestId((previous) => previous + 1),
    [],
  );

  useEffect(() => {
    let isSubscribed = true;

    const loadAuditLogs = async () => {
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
        const requestParams = {
          search,
          entityType,
          actionType,
          startDate,
          endDate,
          page: safePage,
          perPage,
        };

        // NEVER SEND `zone` AS A LEADER (CONTRACT §11.1)
        if (effectiveZone !== null) {
          requestParams.zone = effectiveZone;
        }

        const response = await actions.getAuditLog(requestParams);

        if (!isSubscribed) return;

        if (response?.status === 'success') {
          const payload = response.data ?? {};

          setData({
            items: normalizeAuditLogList(payload.items),
            summary: normalizeAuditSummary(payload.summary),
            filterOptions: payload.filterOptions ?? {},
            capabilities: normalizeCapabilities(payload.capabilities),
            scope: normalizeScope(payload.scope),
            pagination: normalizePagination(payload.pagination),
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

    loadAuditLogs();

    return () => {
      isSubscribed = false;
    };
  }, [
    role,
    search,
    effectiveZone,
    entityType,
    actionType,
    startDate,
    endDate,
    safePage,
    perPage,
    requestId,
    actions,
  ]);

  return { data, isLoading, isBusy, error, refetch };
};
