import { useCallback } from 'react';
import { useSearchParams } from 'react-router';

const readPage = (searchParams, key) => {
  const rawPage = Number(searchParams.get(key));

  return Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;
};

/**
 * Keep several 1-based page numbers in the URL query string.
 *
 * The URL is the source of truth, so a browser refresh lands on the same page
 * instead of resetting to page 1. One setter writes every key at once, which
 * keeps `?txPage=2&obligationPage=4` consistent in a single navigation. Writes
 * use `replace` to avoid polluting the history, and page 1 removes the key.
 *
 * Example: const [pages, setPages] = useSearchPages(['txPage', 'obligationPage']);
 */
export const useSearchPages = (keys = ['page']) => {
  const [searchParams, setSearchParams] = useSearchParams();

  const pages = keys.reduce((accumulator, key) => {
    accumulator[key] = readPage(searchParams, key);

    return accumulator;
  }, {});

  const setPages = useCallback(
    (nextPages) => {
      setSearchParams(
        (previous) => {
          const params = new URLSearchParams(previous);

          Object.entries(nextPages).forEach(([key, value]) => {
            const safePage = Math.max(1, Math.floor(Number(value) || 1));

            if (safePage <= 1) params.delete(key);
            else params.set(key, String(safePage));
          });

          return params;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  return [pages, setPages];
};

/**
 * Single-key variant for the pages that only paginate one list.
 * Example: const [page, setPage] = useSearchPage('page');
 */
export const useSearchPage = (key = 'page') => {
  const [pages, setPages] = useSearchPages([key]);
  const setPage = useCallback(
    (nextPage) => setPages({ [key]: nextPage }),
    [key, setPages],
  );

  return [pages[key], setPage];
};
