import { useCallback, useEffect, useState } from 'react';
import { mockFinanceResponse } from '../../data/mock/finance';
import { FINANCE_USE_MOCK } from '../../utils/helpers/constant';
import { normalizeSummary } from '../../utils/helpers/finance';
import { getMyFinanceSummary } from '../../utils/user/api';

const FALLBACK_ERROR_MESSAGE = 'Gagal memuat ringkasan keuangan.';

// CONTRACT §5.1 DEFAULTS
const DEFAULT_PREVIEW_LIMIT = 5;
const DEFAULT_RECENT_LIMIT = 5;

/**
 * Data hook for the jamaah financial dashboard.
 *
 * The PHP session identifies the congregant, so `userId` only gates the request
 * while the session is still loading — it is never sent to the API (PRD 7.4).
 * The mock branch keeps Phase 1–2 functional until FINANCE_USE_MOCK is flipped.
 *
 * @param {string|number|undefined} userId - logged-in congregant id
 */
export const useFinanceSummary = (userId) => {
  const [summary, setSummary] = useState(null);
  const [isLoading, setIsLoading] = useState(() => Boolean(userId));
  const [error, setError] = useState(null);
  const [requestId, setRequestId] = useState(0);

  // ALLOW THE PAGE TO RETRY AFTER A FAILED REQUEST
  const refetch = useCallback(
    () => setRequestId((previous) => previous + 1),
    [],
  );

  useEffect(() => {
    if (!userId) return;

    let isSubscribed = true;

    const loadSummary = async () => {
      setIsLoading(true);
      setError(null);

      const params = {
        previewLimit: DEFAULT_PREVIEW_LIMIT,
        recentLimit: DEFAULT_RECENT_LIMIT,
      };

      try {
        const response = await (FINANCE_USE_MOCK
          ? mockFinanceResponse('get_my_finance_summary', params)
          : getMyFinanceSummary(params));

        if (!isSubscribed) return;

        if (response?.status === 'success') {
          setSummary(normalizeSummary(response.data));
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

    loadSummary();

    return () => {
      isSubscribed = false;
    };
  }, [userId, requestId]);

  return { summary, isLoading, error, refetch };
};
