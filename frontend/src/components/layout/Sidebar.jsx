import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Package, ShoppingCart, BarChart3,
  Bell, User, LogOut, ChevronLeft, Truck, Warehouse
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import clsx from 'clsx';

const navItems = [
  { to: '/dashboard',     label: 'Dashboard', icon: LayoutDashboard },
  { to: '/inventory',     label: 'Inventory',  icon: Package },
  { to: '/orders',        label: 'Orders',     icon: ShoppingCart },
  { to: '/analytics',     label: 'Analytics',  icon: BarChart3 },
  { to: '/notifications', label: 'Alerts',     icon: Bell },
  { to: '/profile',       label: 'Profile',    icon: User },
];

export default function Sidebar({ collapsed, onToggle }) {
  const { user, logout } = useAuth();
  const { unreadCount } = useNotifications();
  const location = useLocation();

  return (
    <aside
      className={clsx(
        'fixed left-0 top-0 h-full z-40 flex flex-col transition-all duration-300 ease-in-out gradient-surface',
        'border-r border-white/[0.06]',
        collapsed ? 'w-16' : 'w-64'
      )}
    >
      {/* ── Logo bar ────────────────────────────────────────── */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-white/[0.06]">
        <div
          className="w-9 h-9 rounded-lg gradient-yellow flex items-center justify-center flex-shrink-0 glow-yellow-sm"
        >
          <Warehouse size={18} className="text-black" />
        </div>

        {!collapsed && (
          <div className="slide-in min-w-0">
            <p className="font-display font-bold text-white text-sm leading-tight tracking-tight">
              Smart WMS
            </p>
            <p className="text-[11px] font-medium" style={{ color: '#F4B400' }}>
              Warehouse Pro
            </p>
          </div>
        )}

        <button
          onClick={onToggle}
          className="ml-auto p-1 rounded-lg text-[#5a5a5a] hover:text-white hover:bg-white/[0.06] transition-colors"
        >
          <ChevronLeft
            size={15}
            className={clsx('transition-transform duration-300', collapsed && 'rotate-180')}
          />
        </button>
      </div>

      {/* ── Status pill ─────────────────────────────────────── */}
      {!collapsed && (
        <div className="px-4 pt-4 pb-2">
          <div
            className="glass-yellow rounded-xl p-3 flex items-center gap-3"
          >
            <div className="float-animation">
              <Truck size={22} className="forklift-icon" style={{ color: '#F4B400' }} />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] text-[#8a8a8a]">Active Movements</p>
              <p className="text-[13px] font-semibold" style={{ color: '#F4B400' }}>
                Operational
              </p>
            </div>
            <div className="ml-auto flex-shrink-0">
              <div className="w-2 h-2 rounded-full bg-green-400 pulse-dot" />
            </div>
          </div>
        </div>
      )}

      {/* ── Nav items ───────────────────────────────────────── */}
      <nav className="flex-1 px-2 py-3 space-y-0.5 overflow-y-auto">
        {navItems.map(({ to, label, icon: Icon }) => {
          const isActive  = location.pathname === to;
          const isAlerts  = to === '/notifications';
          return (
            <NavLink
              key={to}
              to={to}
              className={clsx(
                'sidebar-item flex items-center gap-3 px-3 py-2.5 rounded-xl relative group',
                isActive
                  ? 'active text-[#F4B400]'
                  : 'text-[#8a8a8a]'
              )}
            >
              <Icon size={17} className="flex-shrink-0" />

              {!collapsed && (
                <span className="text-sm font-medium">{label}</span>
              )}

              {/* Notification badge */}
              {isAlerts && unreadCount > 0 && (
                <span
                  className={clsx(
                    'absolute flex items-center justify-center rounded-full text-[10px] font-bold',
                    'bg-red-500 text-white',
                    collapsed ? 'top-1 right-1 w-4 h-4' : 'right-3 min-w-[18px] h-[18px] px-1'
                  )}
                >
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}

              {/* Collapsed tooltip */}
              {collapsed && (
                <div
                  className="absolute left-full ml-3 px-2.5 py-1.5 rounded-lg text-xs font-medium
                             whitespace-nowrap z-50 pointer-events-none
                             opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{ background: '#2e2e2e', color: '#f0f0f0', border: '1px solid #3d3d3d' }}
                >
                  {label}
                </div>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* ── User footer ─────────────────────────────────────── */}
      <div className="border-t border-white/[0.06] px-2 py-3">
        {!collapsed ? (
          <div className="flex items-center gap-3 px-3 py-2">
            <div
              className="w-8 h-8 rounded-full gradient-yellow flex items-center justify-center
                         text-black text-sm font-bold flex-shrink-0"
            >
              {user?.name?.[0]?.toUpperCase() || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white truncate">{user?.name}</p>
              <p className="text-[11px] text-[#5a5a5a] truncate capitalize">{user?.role}</p>
            </div>
            <button
              onClick={logout}
              className="p-1.5 rounded-lg text-[#5a5a5a] hover:text-red-400 hover:bg-red-400/10 transition-colors"
              title="Sign out"
            >
              <LogOut size={14} />
            </button>
          </div>
        ) : (
          <button
            onClick={logout}
            className="w-full flex items-center justify-center p-2 text-[#5a5a5a]
                       hover:text-red-400 hover:bg-red-400/10 transition-colors rounded-xl"
            title="Sign out"
          >
            <LogOut size={17} />
          </button>
        )}
      </div>
    </aside>
  );
}
