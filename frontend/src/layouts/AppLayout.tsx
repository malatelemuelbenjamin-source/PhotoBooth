import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';

const titles: Record<string, string> = {
  '/': 'Dashboard',
  '/photobooth': 'Photobooth',
  '/design-studio': 'Design Studio',
  '/events': 'Events',
  '/gallery': 'Gallery',
  '/printing': 'Printing',
  '/qr-connect': 'QR Connect',
  '/sales-reports': 'Sales & Reports',
  '/templates': 'Templates',
  '/users': 'User Management',
  '/settings': 'Settings',
};

export default function AppLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const title = titles[location.pathname] || 'Photobooth Platform';

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((v) => !v)} mobileOpen={mobileOpen} onMobileClose={() => setMobileOpen(false)} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header onMenuClick={() => setMobileOpen(true)} title={title} />
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
