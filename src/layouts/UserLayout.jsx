import { Outlet } from 'react-router';
import NavigationShell from '../components/ui/global/NavigationShell';

export default function UserLayout() {
  return (
    <article className="flex flex-col min-h-screen md:flex-row">
      <NavigationShell role="user">
        <div className="w-full flex-1 pt-0 pb-20 min-h-screen bg-slate-50">
          <Outlet />
        </div>
      </NavigationShell>
    </article>
  );
}
