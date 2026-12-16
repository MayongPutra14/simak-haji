import { Outlet } from 'react-router';
import NavigationShell from '../components/ui/global/NavigationShell';

export default function LeaderLayout() {
  return (
    <div className="flex flex-col min-h-screen md:flex-row">
      <NavigationShell role="leader">
        <main className="flex-1 w-full min-w-0 pt-0 pb-20 mx-auto bg-slate-50">
          <Outlet />
        </main>
      </NavigationShell>
    </div>
  );
}
