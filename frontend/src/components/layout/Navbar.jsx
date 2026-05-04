import { Bell, Search, Zap } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import clsx from 'clsx';

export default function Navbar({ sidebarCollapsed }) {
  const { user } = useAuth();
  const { unreadCount } = useNotifications();
  const navigate = useNavigate();
  const [searchFocused, setSearchFocused] = useState(false);

  const now      = new Date();
  const greeting = now.getHours() < 12 ? 'Good morning'
                 : now.getHours() < 17 ? 'Good afternoon'
                 : 'Good evening';

  return (
    <header
      className={clsx(
        'fixed top-0 right-0 z-30 h-16 flex items-center px-6 gap-4 transition-all duration-300',
        'border-b border-white/[0.06]',
        sidebarCollapsed ? 'left-16' : 'left-64'
      )}
      style={{
        background: 'rgba(17, 17, 17, 0.97)',
        backdropFilter: 'blur(16px)',
      }}
    >
      {/* Greeting */}
      <div className="flex-1">
        <p className="text-[#8a8a8a] text-sm">
          {greeting},{' '}
          <span className="font-semibold" style={{ color: '#F4B400' }}>
            {user?.name?.split(' ')[0]}
          </span>{' '}
          👋
        </p>
      </div>

      {/* Search */}
      <div
        className={clsx(
          'flex items-center gap-2 px-4 py-2 rounded-xl border transition-all duration-200',
          searchFocused
            ? 'w-64 border-[#F4B400]/40 bg-[#F4B400]/[0.04]'
            : 'w-48  border-white/[0.08] bg-white/[0.03]'
        )}
      >
        <Search size={13} className="text-[#5a5a5a] flex-shrink-0" />
        <input
          type="text"
          placeholder="Search..."
          className="bg-transparent text-sm text-white placeholder-[#3d3d3d] outline-none w-full"
          onFocus={() => setSearchFocused(true)}
          onBlur={() =>  setSearchFocused(false)}
        />
      </div>

      {/* Live pill */}
      <div
        className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs text-[#5a5a5a]"
        style={{ background: '#1a1a1a', border: '1px solid #262626' }}
      >
        <Zap size={11} style={{ color: '#F4B400' }} />
        <span>Live</span>
        <div className="w-1.5 h-1.5 rounded-full bg-green-400 pulse-dot" />
      </div>

      {/* Bell */}
      <button
        onClick={() => navigate('/notifications')}
        className="relative p-2 rounded-xl transition-colors text-[#5a5a5a] hover:text-white hover:bg-white/[0.05]"
      >
        <Bell size={19} />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 w-4 h-4 flex items-center justify-center bg-red-500 text-white text-[10px] rounded-full font-bold">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Avatar */}
      <button
        onClick={() => navigate('/profile')}
        className="flex items-center gap-2.5 hover-lift"
      >
        <div
          className="w-8 h-8 rounded-full gradient-yellow flex items-center justify-center
                     text-black text-sm font-bold"
        >
          {user?.name?.[0]?.toUpperCase() || 'U'}
        </div>
        <div className="hidden md:block text-left">
          <p className="text-sm font-semibold text-white leading-none">{user?.name}</p>
          <p className="text-[11px] text-[#5a5a5a] capitalize mt-0.5">{user?.role}</p>
        </div>
      </button>
    </header>
  );
}
