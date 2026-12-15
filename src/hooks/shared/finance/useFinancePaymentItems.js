import { useCallback, useEffect, useRef, useState } from 'react';
import {
  FINANCE_ADMIN_ONLY_PAYMENT_ITEM_PER_PAGE,
  FINANCE_ALL_VALUE,
} from '../../../utils/helpers/constant';
import {
  clampPage,
  normalizeCapabilities,
  normalizePagination,
  normalizePaymentItemList,
  normalizePaymentItemSummary,
  normalizeScope,
} from '../../../utils/helpers/finance';
import { useFinanceAdminOnlyApi } from './useFinanceAdminOnlyApi';

const FALLBACK_ERROR_MESSAGE = 'Gagal memuat daftar item pembayaran.';

const EMPTY_DATA = Object.freeze({
  items: [],
  summary: normalizePaymentItemSummary(),
  filterOptions: {},
  capabilities: normalizeCapabilities(),
  scope: normalizeScope(),
  pagination: normalizePagination(),
});

/**
 * Data hook for the Admin-only "Manajemen Item Pembayaran" list (design 01).
 *
 * Filters and pagination are owned by the server, so they are sent as-is.
 * The previous page stays visible during a refetch to avoid a flashing table.
 *
 * @param {{search?: string, category?: string, status?: string, page?: number,
 *          perPage?: number}} filters
 * @returns {{data: {items: Array, summary: object, filterOptions: object,
 *          capabilities: object, scope: object, pagination: object},
 *          isLoading: boolean, isBusy: boolean, error: string|null,
 *          refetch: Function}}
 */
export const useFinancePaymentItems = ({
  search = '',
  category = FINANCE_ALL_VALUE,
  status = FINANCE_ALL_VALUE,
  page = 1,
  perPage = FINANCE_ADMIN_ONLY_PAYMENT_ITEM_PER_PAGE,
} = {}) => {
  const { role, actions } = useFinanceAdminOnlyApi();
  const [data, setData] = useState(() => ({ ...EMPTY_DATA }));
  const [isLoading, setIsLoading] = useState(true);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState(null);
  const [requestId, setRequestId] = useState(0);
  const hasLoadedRef = useRef(false);
  const loadedRoleRef = useRef(null);

  // CLAMP AFTER EACH RESPONSE SO A SHRUNKEN RESULT SET NEVER KEEPS A DEAD PAGE
  const safePage = clampPage(page, data.pagination.totalPages);

  // ALLOW THE PAGE TO RETRY AFTER A FAILED REQUEST
  const refetch = useCallback(
    () => setRequestId((previous) => previous + 1),
    [],
  );

  // APPLY THE RETURNED ENTITY IMMEDIATELY; THE REFETCH STILL OWNS THE SUMMARY
  const applyItem = useCallback((item) => {
    if (!item?.id) return;

    setData((previous) => ({
      ...previous,
      items: previous.items.map((row) =>
        row.id === item.id ? { ...row, ...item } : row,
      ),
    }));
  }, []);

  useEffect(() => {
    let isSubscribed = true;

    const loadPaymentItems = async () => {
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
        const response = await actions.getPaymentItems({
          search,
          category,
          status,
          page: safePage,
          perPage,
        });

        if (!isSubscribed) return;

        if (response?.status === 'success') {
          const payload = response.data ?? {};

          setData({
            items: normalizePaymentItemList(payload.items),
            summary: normalizePaymentItemSummary(payload.summary),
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

    loadPaymentItems();

    return () => {
      isSubscribed = false;
    };
  }, [role, search, category, status, safePage, perPage, requestId, actions]);

  return { data, isLoading, isBusy, error, refetch, applyItem };
};
