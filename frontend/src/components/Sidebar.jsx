import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  CalendarCheck,
  PlusCircle,
  Bot,
  Bell,
  User,
  Briefcase,
  CalendarClock,
  CheckSquare,
  Wrench,
  Layers,
  Users,
  BarChart3,
  Settings,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const MENU_BY_ROLE = {
  customer: [
    { to: '/customer', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/customer/bookings', label: 'My Bookings', icon: CalendarCheck },
    { to: '/customer/book', label: 'Book a Service', icon: PlusCircle },
    { to: '/customer/ai-assistant', label: 'AI Assistant', icon: Bot },
    { to: '/customer/notifications', label: 'Notifications', icon: Bell },
    { to: '/customer/profile', label: 'Profile', icon: User },
  ],
  provider: [
    { to: '/provider', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/provider/jobs', label: 'Assigned Jobs', icon: Briefcase },
    { to: '/provider/schedule', label: 'Schedule & Availability', icon: CalendarClock },
    { to: '/provider/services', label: 'My Services', icon: Wrench },
    { to: '/provider/completed', label: 'Completed Jobs', icon: CheckSquare },
    { to: '/provider/profile', label: 'Profile', icon: User },
  ],
  admin: [
    { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/admin/bookings', label: 'Bookings', icon: CalendarCheck },
    { to: '/admin/services', label: 'Services', icon: Wrench },
    { to: '/admin/categories', label: 'Categories', icon: Layers },
    { to: '/admin/users', label: 'Customers & Providers', icon: Users },
    { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
    { to: '/admin/settings', label: 'System Settings', icon: Settings },
  ],
};

export default function Sidebar({ isOpen, onClose }) {
  const { user } = useAuth();
  const items = MENU_BY_ROLE[user?.role] || [];

  return (
    <>
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-30 bg-slate-950/40 lg:hidden"
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 transform border-r border-slate-200 bg-white pt-4 transition-transform lg:static lg:translate-x-0 dark:border-slate-800 dark:bg-slate-900 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-4 pb-4 lg:hidden">
          <span className="text-sm font-bold text-slate-900 dark:text-white">Menu</span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="px-4 pb-4">
          <div className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
            <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
              {user?.name}
            </p>
            <p className="mt-0.5 truncate text-xs capitalize text-indigo-600 dark:text-indigo-400">
              {user?.role} Portal
            </p>
          </div>
        </div>

        <nav className="space-y-1 px-3">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                      : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </aside>
    </>
  );
}

