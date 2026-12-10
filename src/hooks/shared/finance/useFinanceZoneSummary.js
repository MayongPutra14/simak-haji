import { useCallback, useEffect, useRef, useState } from 'react';
import { FINANCE_ALL_VALUE } from '../../../utils/helpers/constant';
import {
  normalizeCapabilities,
  normalizeScope,
  normalizeZoneFinanceSummary,
} from '../../../utils/helpers/finance';
import { useFinanceAdminLeaderApi } from './useFinanceAdminLeaderApi';

const FALLBACK_ERROR_MESSAGE = 'Gagal memuat ringkasan keuangan zona.';

const EMPTY_SUMMARY = Object.freeze({
  ...normalizeZoneFinanceSummary().summary,
});

/**
 * Data hook for the shared "Ringkasan Keuangan Zona" page (design 04).
 *
 * The `zones` array is the chart series and the table rows — never re-aggregated
 * on the client. A Leader always receives exactly one zone row from the server.
 *
 * @param {{zone?: string, period?: string}} filters
 */
export const useFinanceZoneSummary = ({
  zone = FINANCE_ALL_VALUE,
  period = FINANCE_ALL_VALUE,
} = {}) => {
  const { role, actions } = useFinanceAdminLeaderApi();
  const [zones, setZones] = useState([]);
  const [summary, setSummary] = useState(() => ({ ...EMPTY_SUMMARY }));
  const [capabilities, setCapabilities] = useState(() =>
    normalizeCapabilities(),
  );
  const [scope, setScope] = useState(() => normalizeScope());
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

    const loadZoneSummary = async () => {
      // NEVER REUSE THE PREVIOUS ROLE'S CACHED RESPONSE
      if (loadedRoleRef.current !== role) {
        loadedRoleRef.current = role;
        hasLoadedRef.current = false;
        setZones([]);
        setSummary({ ...EMPTY_SUMMARY });
        setCapabilities(normalizeCapabilities());
        setScope(normalizeScope());
      }

      const isRefetch = hasLoadedRef.current;

      setIsLoading(!isRefetch);
      setIsBusy(isRefetch);
      setError(null);

      try {
        // LEADER SCOPE COMES FROM THE SESSION — ZONE IS NEVER SENT
        const requestFilters =
          role === 'leader' ? { period } : { zone, period };

        const response = await actions.getZoneFinanceSummary(requestFilters);

        if (!isSubscribed) return;

        if (response?.status === 'success') {
          const data = response.data ?? {};
          const normalized = normalizeZoneFinanceSummary(data);

          setZones(normalized.zones);
          setSummary(normalized.summary);
          setCapabilities(normalizeCapabilities(data.capabilities));
          setScope(normalizeScope(data.scope));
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

    loadZoneSummary();

    return () => {
      isSubscribed = false;
    };
  }, [role, zone, period, requestId, actions]);

  return {
    zones,
    summary,
    capabilities,
    scope,
    isLoading,
    isBusy,
    error,
    refetch,
  };
};
