import { normalizePath } from './pageTitle';

/**
 * PAGE METADATA RESOLVER
 *
 * Maps the current route pathname to SEO metadata (description and robots).
 * Canonical URLs are resolved separately so they always follow the deployed
 * origin unless VITE_SITE_URL is configured. Pure functions only.
 */

export const INDEX_ROBOTS = 'index, follow';
export const NOINDEX_ROBOTS = 'noindex, nofollow';

export const DEFAULT_DESCRIPTION =
  "SIMAK — sistem informasi manajemen haji & umrah untuk jamaah, leader, dan admin: event, absensi, materi, keuangan, Al-Qur'an, hadits, dan doa.";

const PUBLIC_DESCRIPTIONS = {
  '/': DEFAULT_DESCRIPTION,
  '/quran':
    "Baca Al-Qur'an lengkap dengan daftar surah, teks Arab, dan terjemahan Bahasa Indonesia di SIMAK.",
  '/hadiths':
    'Jelajahi kumpulan hadits pilihan dengan terjemahan Bahasa Indonesia dan daftar hadits per kitab di SIMAK.',
  '/duas':
    'Kumpulan doa dan dzikir harian dalam teks Arab beserta terjemahan dan keterangannya di SIMAK.',
};

// PUBLIC DYNAMIC ROUTES, CHECKED IN ORDER
const PUBLIC_PATTERNS = [
  [
    /^\/quran\/read\/[^/]+$/,
    "Baca surah Al-Qur'an dengan teks Arab dan terjemahan Bahasa Indonesia di SIMAK.",
  ],
  [
    /^\/hadiths\/list\/[^/]+$/,
    'Daftar hadits per kitab dengan terjemahan Bahasa Indonesia di SIMAK.',
  ],
];

// AUTH AND DASHBOARD ROUTES THAT MUST NEVER BE INDEXED
const PRIVATE_PREFIXES = [
  '/admin',
  '/leader',
  '/user',
  '/attendance',
  '/hajj',
  '/login',
  '/register',
];

export const isPrivatePath = (pathname) => {
  const path = normalizePath(pathname);

  return PRIVATE_PREFIXES.some(
    (prefix) => path === prefix || path.startsWith(`${prefix}/`),
  );
};

export const getSiteUrl = () => {
  const configured = import.meta.env.VITE_SITE_URL;
  const fallback = typeof window === 'undefined' ? '' : window.location.origin;

  return String(configured || fallback).replace(/\/+$/, '');
};

export const getCanonicalUrl = (pathname, siteUrl = getSiteUrl()) => {
  if (!siteUrl) return '';

  const path = normalizePath(pathname);

  return path === '/' ? `${siteUrl}/` : `${siteUrl}${path}`;
};

export const getPageMeta = (pathname) => {
  const path = normalizePath(pathname);

  if (isPrivatePath(path)) {
    return { description: DEFAULT_DESCRIPTION, robots: NOINDEX_ROBOTS };
  }

  const description =
    PUBLIC_DESCRIPTIONS[path] ||
    PUBLIC_PATTERNS.find(([matcher]) => matcher.test(path))?.[1];

  if (!description) {
    return { description: DEFAULT_DESCRIPTION, robots: NOINDEX_ROBOTS };
  }

  return { description, robots: INDEX_ROBOTS };
};
