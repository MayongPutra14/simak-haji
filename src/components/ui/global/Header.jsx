import { useAuth } from '../../../features/auth/useAuth';
import { MdMenu as IconMenu } from 'react-icons/md';
import { titleCase } from '../../../utils/helpers/helpers';
import { sanitizeImageUrl } from '../../../utils/helpers/security';
import { MOBILE_NAV_DRAWER_ID } from './MobileNavDrawer';

const DEFAULT_PROFILE = {
  nama_lengkap: 'Guest User',
  role: 'guest',
};

export default function Header({ onOpenDrawer, isDrawerOpen = false }) {
  const { user } = useAuth();
  const profile = user || DEFAULT_PROFILE;

  const encodedName = encodeURIComponent(profile.fullName);
  const uiAvatarUrl = `https://ui-avatars.com/api/?name=${encodedName}&background=random&color=fff&bold=true`;
  const avatarSrc = sanitizeImageUrl(profile.photoUrl) || uiAvatarUrl;

  return (
    <header className="sticky top-0 z-40 px-4 py-3 text-white border-b shadow-md bg-sea-green-900 border-sea-green-700/30 md:py-5">
      <div className="flex items-center justify-between">
        {/* LEFT SIDE: Profil User */}
        <div className="flex items-center gap-3">
          <div className="relative shrink-0">
            <img
              src={avatarSrc}
              alt={profile.fullName}
              className="object-cover w-10 h-10 rounded-full shadow-sm ring-2 ring-sea-green-700 md:w-12 md:h-12"
            />
            <span
              className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-400 border-2 border-sea-green-800 rounded-full"
              title="Online"
            />
          </div>

          <div className="flex flex-col text-xs md:text-base">
            <span className="text-white/70 font-normal leading-none mb-0.5">
              Assalamualaikum,
            </span>
            <h1 className="font-medium leading-tight tracking-tight text-white truncate max-w-45 sm:max-w-60">
              {titleCase(profile.fullName)}
            </h1>
          </div>
        </div>

        {/* RIGHT SIDE: MOBILE HAMBURGER MENU TRIGGER (LOGOUT LIVES IN THE DRAWER) */}
        <div className="flex items-center gap-1 md:hidden">
          <button
            type="button"
            onClick={onOpenDrawer}
            aria-label="Buka menu navigasi"
            aria-expanded={isDrawerOpen}
            aria-controls={MOBILE_NAV_DRAWER_ID}
            className="rounded-lg p-2 text-white transition-colors hover:bg-sea-green-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sea-green-300"
          >
            <IconMenu className="w-6 h-6" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
}
