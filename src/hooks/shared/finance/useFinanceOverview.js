import { useCallback, useEffect, useRef, useState } from 'react';
import { FINANCE_ALL_VALUE } from '../../../utils/helpers/constant';
import {
  normalizeCapabilities,
  normalizeLedgerList,
  normalizeMonthlyActivity,
  normalizeOrganizationSummary,
  normalizePilgrimOverviewSummary,
  normalizeScope,
} from '../../../utils/helpers/finance';
import { useFinanceAdminLeaderApi } from './useFinanceAdminLeaderApi';

const FALLBACK_ERROR_MESSAGE = 'Gagal memuat ringkasan keuangan.';

/**
 * Data hook for the shared "Ringkasan Keuangan" page (design 01).
 *
 * `zone` / `batch` are resolved by the server; the Leader body copy is ignored
 * there, so the hook only forwards what the page owns. The previous payload
 * stays visible during a refetch and is cleared when the session role changes.
 *
 * @param {{zone?: string, batch?: string, recentLimit?: number}} filters
 */
export const useFinanceOverview = ({
  zone = FINANCE_ALL_VALUE,
  batch = FINANCE_ALL_VALUE,
  recentLimit = 5,
} = {}) => {
  const { role, actions } = useFinanceAdminLeaderApi();
  const [data, setData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState(null);
  const [requestId, setRequestId] = useState(0);
  const hasLoadedRef = useRef(false);
  const loadedRoleRef = useRef(null);

  // ALLOW THE PAGE TO RETRY AFTER A FAILED REQUEST
  const refetch = useCallback(
    () => setRequestId((previous) => previous + 1),
    [],
  );

  useEffect(() => {
    let isSubscribed = true;

    const loadOverview = async () => {
      // NEVER REUSE THE PREVIOUS ROLE'S CACHED RESPONSE
      if (loadedRoleRef.current !== role) {
        loadedRoleRef.current = role;
        hasLoadedRef.current = false;
        setData(null);
      }

      const isRefetch = hasLoadedRef.current;

      setIsLoading(!isRefetch);
      setIsBusy(isRefetch);
      setError(null);

      try {
        // LEADER SCOPE COMES FROM THE SESSION — ZONE/BATCH ARE NEVER SENT
        const requestFilters =
          role === 'leader' ? { recentLimit } : { zone, batch, recentLimit };

        const response = await actions.getOverview(requestFilters);

        if (!isSubscribed) return;

        if (response?.status === 'success') {
          const payload = response.data ?? {};

          setData({
            capabilities: normalizeCapabilities(payload.capabilities),
            scope: normalizeScope(payload.scope),
            pilgrimSummary: normalizePilgrimOverviewSummary(
              payload.pilgrimSummary,
            ),
            organizationSummary: normalizeOrganizationSummary({
              summary: payload.organizationSummary,
            }).summary,
            monthlyActivity: normalizeMonthlyActivity(payload.monthlyActivity),
            recentTransactions: normalizeLedgerList(payload.recentTransactions),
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

    loadOverview();

    return () => {
      isSubscribed = false;
    };
  }, [role, zone, batch, recentLimit, requestId, actions]);

  return {
    data,
    isLoading,
    isBusy,
    error,
    refetch,
  };
};
