import { useCallback, useEffect, useRef, useState } from 'react';
import {
  mapFinanceFieldErrors,
  normalizeFinanceMutationResult,
} from '../../../utils/helpers/finance';

const FALLBACK_ERROR_MESSAGE =
  'Gagal memproses aksi keuangan. Silakan coba lagi.';

/**
 * Shared mutation runner for every Phase 2 finance write.
 *
 * `runMutation({ action, request, onSuccess })` prevents double submit,
 * normalizes the success `data` block, maps `failed` field errors, and keeps
 * `401` / `500` backend messages verbatim. No toast utility exists in this app,
 * so each run resolves to a structured feedback object
 * `{ ok, status, message, data, response }` instead of firing a toast.
 *
 * @returns {{runMutation: Function, activeAction: string|null,
 *          isSubmitting: boolean, error: string|null,
 *          fieldErrors: object, clearErrors: Function}}
 */
export const useFinanceMutations = () => {
  const [activeAction, setActiveAction] = useState(null);
  const [error, setError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState(() => ({}));
  const inFlightRef = useRef(false);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;

    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const clearErrors = useCallback(() => {
    setError(null);
    setFieldErrors({});
  }, []);

  const runMutation = useCallback(async ({ action, request, onSuccess }) => {
    // PREVENT DOUBLE SUBMIT: ONE WRITE AT A TIME
    if (inFlightRef.current) return null;

    inFlightRef.current = true;

    if (isMountedRef.current) {
      setActiveAction(action ?? 'mutation');
      setError(null);
      setFieldErrors({});
    }

    try {
      const response = await request();

      if (response?.status !== 'success') {
        const mappedErrors = mapFinanceFieldErrors(response);
        const message = response?.message || FALLBACK_ERROR_MESSAGE;

        if (isMountedRef.current) {
          setFieldErrors(mappedErrors);
          setError(message);
        }

        return {
          ok: false,
          status: response?.status ?? 'failed',
          message,
          data: null,
          response: response ?? null,
        };
      }

      const data = normalizeFinanceMutationResult(response.data ?? {});

      if (onSuccess && isMountedRef.current) {
        onSuccess(data, response);
      }

      return {
        ok: true,
        status: 'success',
        message: response?.message ?? '',
        data,
        response,
      };
    } catch (requestError) {
      // AXIOS THROWS; THE FIELD ERRORS LIVE ON THE ORIGINAL RESPONSE
      const errorResponse =
        requestError?.response?.data ??
        requestError?.cause?.response?.data ??
        null;
      const mappedErrors = mapFinanceFieldErrors(errorResponse);
      const message =
        errorResponse?.message ||
        requestError?.message ||
        FALLBACK_ERROR_MESSAGE;

      if (isMountedRef.current) {
        setFieldErrors(mappedErrors);
        setError(message);
      }

      return {
        ok: false,
        status: errorResponse?.status ?? 'error',
        message,
        data: null,
        response: errorResponse,
      };
    } finally {
      inFlightRef.current = false;

      if (isMountedRef.current) {
        setActiveAction(null);
      }
    }
  }, []);

  return {
    runMutation,
    activeAction,
    isSubmitting: activeAction !== null,
    error,
    fieldErrors,
    clearErrors,
  };
};
