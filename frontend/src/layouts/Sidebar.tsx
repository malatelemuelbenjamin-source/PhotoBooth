import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Camera, Palette, Calendar, Image, Printer, QrCode, BarChart3, FileText, Users, Settings, ChevronLeft, ChevronRight } from 'lucide-react';
import clsx from 'clsx';
import { useAuth } from '../hooks/useAuth';

const items = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/photobooth', label: 'Photobooth', icon: Camera },
  { to: '/design-studio', label: 'Design Studio', icon: Palette },
  { to: '/events', label: 'Events', icon: Calendar },
  { to: '/gallery', label: 'Gallery', icon: Image },
  { to: '/printing', label: 'Printing', icon: Printer },
  { to: '/qr-connect', label: 'QR Connect', icon: QrCode },
  { to: '/sales-reports', label: 'Sales & Reports', icon: BarChart3 },
  { to: '/templates', label: 'Templates', icon: FileText },
  { to: '/users', label: 'User Management', icon: Users, permission: 'users.read' },
  { to: '/settings', label: 'Settings', icon: Settings, permission: 'settings.read' },
];

interface Props { collapsed: boolean; onToggle: () => void; mobileOpen: boolean; onMobileClose: () => void; }

export default function Sidebar({ collapsed, onToggle, mobileOpen, onMobileClose }: Props) {
  const { hasPermission } = useAuth();
  const visible = items.filter((it) => !it.permission || hasPermission(it.permission));
  return (
    <>
      {mobileOpen && <div className="fixed inset-0 bg-slate-900/50 z-30 lg:hidden" onClick={onMobileClose} />}
      <aside className={clsx(
        'fixed lg:static inset-y-0 left-0 z-40 bg-slate-900 text-slate-200 flex flex-col transition-all duration-200',
        collapsed ? 'w-16' : 'w-64',
        mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      )}>
        <div className="flex items-center justify-between h-16 px-4 border-b border-slate-800">
          {!collapsed && <span className="text-lg font-bold text-white tracking-tight">Photobooth</span>}
          <button onClick={onToggle} className="hidden lg:block text-slate-400 hover:text-white">
            {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>
        </div>
        <nav className="flex-1 overflow-y-auto py-4 space-y-1 px-2">
          {visible.map((it) => (
            <NavLink
              key={it.to}
              to={it.to}
              end={it.to === '/'}
              onClick={onMobileClose}
              className={({ isActive }) => clsx(
                'flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors',
                isActive ? 'bg-brand-600 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              )}
            >
              <it.icon size={18} />
              {!collapsed && <span>{it.label}</span>}
            </NavLink>
          ))}
        </nav>
        {!collapsed && <div className="px-4 py-3 border-t border-slate-800 text-xs text-slate-500">v1.0.0</div>}
      </aside>
    </>
  );
}
