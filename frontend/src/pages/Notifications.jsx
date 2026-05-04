import { Bell, AlertTriangle, Package, CheckCheck, Clock, Zap } from 'lucide-react';
import { useNotifications } from '../context/NotificationContext';

/* ── Type config ───────────────────────────────────────────── */
const TYPE_CFG = {
  LOW_STOCK:          { icon: AlertTriangle, color: '#fb923c' },
  OUT_OF_STOCK:       { icon: Package,       color: '#ef4444' },
  RESTOCK_SUGGESTION: { icon: Zap,           color: '#F4B400' },
};

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

function NotifCard({ n, onRead }) {
  const cfg  = TYPE_CFG[n.type] || TYPE_CFG.LOW_STOCK;
  const Icon = cfg.icon;

  return (
    <div
      onClick={() => !n.read && onRead(n.id)}
      className="flex items-start gap-4 p-4 rounded-xl transition-all"
      style={{
        background: n.read ? '#141414' : `${cfg.color}08`,
        border: `1px solid ${n.read ? '#1f1f1f' : `${cfg.color}20`}`,
        opacity: n.read ? 0.6 : 1,
        cursor: n.read ? 'default' : 'pointer',
      }}
    >
      {/* Icon */}
      <div
        className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
        style={{ background: `${cfg.color}12` }}
      >
        <Icon size={15} style={{ color: cfg.color }} />
      </div>

      {/* Body */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-3">
          <p className="text-sm font-semibold" style={{ color: n.read ? '#5a5a5a' : '#fff' }}>
            {n.title}
          </p>
          <div className="flex items-center gap-2 flex-shrink-0">
            <span className="text-[11px] text-[#3d3d3d] flex items-center gap-1">
              <Clock size={10} /> {timeAgo(n.createdAt)}
            </span>
            {!n.read && (
              <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: cfg.color }} />
            )}
          </div>
        </div>
        <p className="text-[#5a5a5a] text-xs mt-0.5 leading-relaxed">{n.message}</p>
        <span
          className="mt-2 inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold capitalize"
          style={{ background: `${cfg.color}12`, color: cfg.color }}
        >
          {n.type?.replace(/_/g, ' ').toLowerCase()}
        </span>
      </div>
    </div>
  );
}

export default function Notifications() {
  const { notifications, markRead, markAllRead, unreadCount } = useNotifications();

  const unread = notifications.filter(n => !n.read);
  const read   = notifications.filter(n => n.read);

  const SectionLabel = ({ text }) => (
    <p className="text-[11px] font-bold uppercase tracking-widest text-[#3d3d3d] mb-3">{text}</p>
  );

  return (
    <div className="space-y-5 fade-up max-w-3xl">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-2xl text-white tracking-tight">Notifications</h1>
          <p className="text-[#5a5a5a] text-sm mt-0.5">
            {unreadCount} unread · {notifications.length} total
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            onClick={markAllRead}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-colors text-[#8a8a8a] hover:text-white"
            style={{ background: '#1a1a1a', border: '1px solid #262626' }}
          >
            <CheckCheck size={14} /> Mark all read
          </button>
        )}
      </div>

      {/* Unread */}
      {unread.length > 0 && (
        <div>
          <SectionLabel text={`Unread (${unread.length})`} />
          <div className="space-y-2">
            {unread.map(n => <NotifCard key={n.id} n={n} onRead={markRead} />)}
          </div>
        </div>
      )}

      {/* Earlier */}
      {read.length > 0 && (
        <div>
          <SectionLabel text="Earlier" />
          <div className="space-y-2">
            {read.map(n => <NotifCard key={n.id} n={n} onRead={markRead} />)}
          </div>
        </div>
      )}

      {/* Empty state */}
      {notifications.length === 0 && (
        <div
          className="rounded-2xl p-16 flex flex-col items-center justify-center text-[#3d3d3d]"
          style={{ background: '#141414', border: '1px solid #1a1a1a' }}
        >
          <Bell size={44} className="mb-4" style={{ color: '#2e2e2e' }} />
          <p className="font-display font-semibold text-white mb-1">All caught up!</p>
          <p className="text-[#5a5a5a] text-sm">No notifications yet. Low stock alerts will appear here.</p>
        </div>
      )}
    </div>
  );
}
