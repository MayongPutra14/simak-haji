import { useEffect } from 'react';
import { useLocation } from 'react-router';
import { getPageTitle } from '../../utils/helpers/pageTitle';

// SHARED TITLE STATE SO PAGE-LEVEL OVERRIDES ALWAYS WIN OVER THE ROUTE TITLE
let routeTitle = '';
let overrideTitle = null;

const applyDocumentTitle = () => {
  if (typeof document === 'undefined') return;
  document.title = overrideTitle || routeTitle;
};

/**
 * Sets the document title from the current route.
 * Pass a string to override it (detail pages) until the page unmounts.
 */
export default function useDocumentTitle(customTitle) {
  const { pathname } = useLocation();

  useEffect(() => {
    routeTitle = getPageTitle(pathname);
    applyDocumentTitle();
  }, [pathname]);

  useEffect(() => {
    if (!customTitle) return undefined;

    overrideTitle = customTitle;
    applyDocumentTitle();

    return () => {
      overrideTitle = null;
      applyDocumentTitle();
    };
  }, [customTitle]);
}
