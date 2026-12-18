import { useEffect } from 'react';
import { useLocation } from 'react-router';
import {
  getCanonicalUrl,
  getPageMeta,
  getSiteUrl,
} from '../../utils/helpers/pageMeta';

const upsertMeta = (name, content) => {
  let element = document.head.querySelector(`meta[name="${name}"]`);

  if (!element) {
    element = document.createElement('meta');
    element.setAttribute('name', name);
    document.head.appendChild(element);
  }

  element.setAttribute('content', content);
};

const upsertCanonical = (href) => {
  let element = document.head.querySelector('link[rel="canonical"]');

  if (!element) {
    element = document.createElement('link');
    element.setAttribute('rel', 'canonical');
    document.head.appendChild(element);
  }

  element.setAttribute('href', href);
};

const removeCanonical = () => {
  document.head.querySelector('link[rel="canonical"]')?.remove();
};

/**
 * Keeps description, robots and canonical metadata in sync with the route.
 * Public routes are indexable with a self-referencing canonical; private and
 * unknown routes are marked noindex.
 */
export default function useDocumentMeta() {
  const { pathname } = useLocation();

  useEffect(() => {
    const { description, robots } = getPageMeta(pathname);

    upsertMeta('description', description);
    upsertMeta('robots', robots);

    if (robots.startsWith('noindex')) {
      removeCanonical();
      return;
    }

    const canonicalUrl = getCanonicalUrl(pathname, getSiteUrl());

    if (canonicalUrl) {
      upsertCanonical(canonicalUrl);
    } else {
      removeCanonical();
    }
  }, [pathname]);
}
