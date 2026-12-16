import {
  QuranIcon,
  HadithIcon,
  TasbihIcon,
} from '../../components/ui/global/MenuIcon';
import { IconMecah } from './decorations';

/**
 * Get the supporting Feature Hub menu items.
 *
 * Globally promoted features (Landing Page, Rekap Absensi, Absensi Saya)
 * now live in the global navigation, so the hub only keeps supporting
 * modules and stays identical for every role.
 * @returns {Array} Object list menu for FeatureHubContainer
 */
export default function getFeatureItems() {
  // SUPPORTING MODULES ONLY (NO GLOBAL NAVIGATION SHORTCUTS)
  return [
    // AL-QUR'AN
    {
      id: 'quran',
      label: "Al-Qur'an",
      path: '/quran',
      Icon: QuranIcon,
      bgColor: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    },
    // HADITH
    {
      id: 'hadits',
      label: 'Hadits',
      path: '/hadiths',
      Icon: HadithIcon,
      bgColor: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    },
    // DOA & DZIKIR
    {
      id: 'duas',
      label: 'Doa & Dzikir',
      path: '/duas',
      Icon: TasbihIcon,
      bgColor: 'bg-teal-500/10 text-teal-600 dark:text-teal-400',
    },
    // DOA HAJI & UMRAH
    {
      id: 'hajj',
      label: 'Doa Haji & Umrah',
      path: '/hajj',
      Icon: IconMecah,
      bgColor: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400',
    },
  ];
}
