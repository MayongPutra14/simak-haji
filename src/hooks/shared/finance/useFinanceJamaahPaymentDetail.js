import { useCallback, useEffect, useRef, useState } from 'react';
import {
  normalizeAdminTransactionStatus,
  normalizeCapabilities,
  normalizeJamaahPaymentDetail,
  normalizeScope,
} from '../../../utils/helpers/finance';
import { useFinanceAdminLeaderApi } from './useFinanceAdminLeaderApi';

const FALLBACK_ERROR_MESSAGE = 'Gagal memuat detail pembayaran jamaah.';

/**
 * Lazy detail hook for the jamaah drill-down modal (design 03).
 *
 * The request fires only when `enabled` is true and `userId` is valid, so
 * opening the same row twice never duplicates the in-flight call. Closing the
 * modal clears the payload instead of caching another jamaah's detail.
 *
 * @param {{userId?: number, transactionLimit?: number, enabled?: boolean}} options
 */
export const useFinanceJamaahPaymentDetail = ({
  userId,
  transactionLimit = 20,
  enabled = false,
} = {}) => {
  const { role, actions } = useFinanceAdminLeaderApi();
  const [detail, setDetail] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [requestId, setRequestId] = useState(0);
  const loadedRequestKeyRef = useRef(null);

  // ALLOW THE MODAL TO RETRY AFTER A FAILED REQUEST
  const refetch = useCallback(
    () => setRequestId((previous) => previous + 1),
    [],
  );

  // APPLY THE SERVER MUTATION RESULT IMMEDIATELY; REFETCH STILL RECONCILES TOTALS
  const applyMutation = useCallback(({ obligation, transaction } = {}) => {
    setDetail((previous) => {
      if (!previous) return previous;

      const obligations = obligation?.id
        ? previous.obligations.map((row) =>
          row.id === obligation.id ? { ...row, ...obligation } : row,
        )
        : previous.obligations;

      let transactions = previous.transactions;

      if (transaction?.id) {
        const exists = previous.transactions.some(
          (row) => row.id === transaction.id,
        );

        transactions = exists
          ? previous.transactions.map((row) =>
            row.id === transaction.id ? { ...row, ...transaction } : row,
          )
          : [transaction, ...previous.transactions];
      }

      return { ...previous, obligations, transactions };
    });
  }, []);

  useEffect(() => {
    let isSubscribed = true;
    const normalizedUserId = Number(userId) > 0 ? Number(userId) : 0;

    const loadDetail = async () => {
      if (!enabled || !normalizedUserId) {
        loadedRequestKeyRef.current = null;
        setDetail(null);
        setIsLoading(false);
        setError(null);
        return;
      }

      // A NEW JAMAHA (OR ROLE) MUST NOT SHOW THE PREVIOUS PAYLOAD
      const requestKey = `${role}:${normalizedUserId}`;

      if (loadedRequestKeyRef.current !== requestKey) {
        loadedRequestKeyRef.current = requestKey;
        setDetail(null);
      }

      setIsLoading(true);
      setError(null);

      try {
        const response = await actions.getJamaahPaymentDetail({
          userId: normalizedUserId,
          transactionLimit,
        });

        if (!isSubscribed) return;

        if (response?.status === 'success') {
          const data = response.data ?? {};
          const normalizedDetail = normalizeJamaahPaymentDetail(data);
          const rawTransactions = Array.isArray(data.transactions)
            ? data.transactions
            : [];

          // THE ADMIN DETAIL CARRIES posted/pending/corrected/cancelled — KEEP IT
          const transactions = normalizedDetail.transactions.map(
            (transaction, index) => ({
              ...transaction,
              status: normalizeAdminTransactionStatus(
                rawTransactions[index]?.status ?? transaction.status,
              ),
            }),
          );

          setDetail({
            ...normalizedDetail,
            transactions,
            capabilities: normalizeCapabilities(data.capabilities),
            scope: normalizeScope(data.scope),
          });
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

    loadDetail();

    return () => {
      isSubscribed = false;
    };
  }, [role, userId, transactionLimit, enabled, requestId, actions]);

  return {
    detail,
    isLoading,
    error,
    refetch,
    applyMutation,
  };
};
