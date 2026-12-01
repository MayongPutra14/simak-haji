import { useCallback, useEffect, useState } from 'react';
import { mockFinanceResponse } from '../../data/mock/finance';
import { FINANCE_USE_MOCK } from '../../utils/helpers/constant';
import { normalizeExchangeRate } from '../../utils/helpers/finance';
import { getSarIdrRate } from '../../utils/user/api';

const FALLBACK_ERROR_MESSAGE = 'Gagal memuat kurs referensi.';

/**
 * Manual-only SAR → IDR rate hook for the dashboard refresh button.
 *
 * The dashboard already receives `exchangeRate` inside the summary payload, so this
 * hook never auto-fetches: `refetch()` is the only trigger. A missing or stale rate
 * degrades just the rate card and must never block the rest of the dashboard.
 */
export const useSarRate = () => {
  const [rate, setRate] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [requestId, setRequestId] = useState(0);

  const refetch = useCallback(
    () => setRequestId((previous) => previous + 1),
    [],
  );

  useEffect(() => {
    // requestId 0 = MOUNT: NO REQUEST UNTIL THE USER ASKS FOR A REFRESH
    if (requestId === 0) return;

    let isSubscribed = true;

    const loadRate = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await (FINANCE_USE_MOCK
          ? mockFinanceResponse('get_exchange_rate')
          : getSarIdrRate());

        if (!isSubscribed) return;

        if (response?.status === 'success') {
          setRate(normalizeExchangeRate(response.data));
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

    loadRate();

    return () => {
      isSubscribed = false;
    };
  }, [requestId]);

  return { rate, isLoading, error, refetch };
};
