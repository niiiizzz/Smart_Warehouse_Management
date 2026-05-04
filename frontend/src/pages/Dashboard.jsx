import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Package, ShoppingCart, AlertTriangle, TrendingUp,
  DollarSign, ArrowUpRight, ArrowDownRight, RefreshCw, Truck
} from 'lucide-react';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip,
  LineChart, Line, CartesianGrid
} from 'recharts';
import { analyticsService } from '../services';
import clsx from 'clsx';

/* ── Shared chart tooltip ──────────────────────────────────── */
const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: '#1a1a1a', border: '1px solid #2e2e2e', borderRadius: 8, padding: '10px 14px' }}>
      <p style={{ color: '#8a8a8a', fontSize: 11, marginBottom: 4 }}>{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color, fontSize: 13 }}>
          {p.name}: <strong>{p.value}</strong>
        </p>
      ))}
    </div>
  );
};

/* ── KPI Card ──────────────────────────────────────────────── */
function KPICard({ icon: Icon, label, value, sub, trend, accent = false, onClick }) {
  return (
    <div
      onClick={onClick}
      className="rounded-xl p-5 hover-lift cursor-pointer transition-colors"
      style={{ background: '#141414', border: `1px solid ${accent ? 'rgba(244,180,0,0.2)' : '#1f1f1f'}` }}
    >
      <div className="flex items-start justify-between mb-3">
        <div
          className="w-10 h-10 rounded-lg flex items-center justify-center"
          style={{ background: accent ? 'rgba(244,180,0,0.1)' : '#1a1a1a', border: `1px solid ${accent ? 'rgba(244,180,0,0.2)' : '#242424'}` }}
        >
          <Icon size={19} style={{ color: accent ? '#F4B400' : '#8a8a8a' }} />
        </div>
        {trend !== undefined && (
          <span className={clsx('flex items-center text-xs font-semibold', trend >= 0 ? 'text-green-400' : 'text-red-400')}>
            {trend >= 0 ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
            {Math.abs(trend)}%
          </span>
        )}
      </div>
      <p className="text-2xl font-display font-bold text-white mb-0.5">{value}</p>
      <p className="text-[#5a5a5a] text-sm">{label}</p>
      {sub && <p className="text-xs mt-1" style={{ color: accent ? '#F4B400' : '#3d3d3d' }}>{sub}</p>}
    </div>
  );
}

export default function Dashboard() {
  const navigate   = useNavigate();
  const [metrics,    setMetrics]    = useState(null);
  const [loading,    setLoading]    = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetch = async () => {
    try {
      const { data } = await analyticsService.getMetrics();
      setMetrics(data.data);
    } catch {}
    finally { setLoading(false); setRefreshing(false); }
  };

  useEffect(() => { fetch(); }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="flex flex-col items-center gap-4">
        <Truck size={40} className="float-animation" style={{ color: '#F4B400' }} />
        <p className="text-[#5a5a5a] text-sm">Loading warehouse data…</p>
      </div>
    </div>
  );

  const fmt = (n) => n?.toLocaleString('en-IN') || '0';
  const fmtR = (n) => `₹${(n || 0).toLocaleString('en-IN')}`;

  return (
    <div className="space-y-5 fade-up">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-2xl text-white tracking-tight">Dashboard</h1>
          <p className="text-[#5a5a5a] text-sm mt-0.5">Warehouse at a glance · Live data</p>
        </div>
        <button
          onClick={() => { setRefreshing(true); fetch(); }}
          className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm text-[#8a8a8a] hover:text-white transition-colors"
          style={{ background: '#1a1a1a', border: '1px solid #262626' }}
        >
          <RefreshCw size={13} className={refreshing ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard icon={Package}       label="Total Products"    value={fmt(metrics?.totalProducts)}
          sub="Active SKUs"            accent onClick={() => navigate('/inventory')} />
        <KPICard icon={ShoppingCart}  label="Total Orders"      value={fmt(metrics?.totalOrders)}
          sub={`${metrics?.todayOrderCount || 0} today`}         onClick={() => navigate('/orders')} />
        <KPICard
          icon={AlertTriangle} label="Low Stock Items"  value={fmt(metrics?.lowStockCount)}
          sub={metrics?.outOfStockCount ? `${metrics.outOfStockCount} out of stock` : 'All healthy'}
          accent={metrics?.lowStockCount > 0}            onClick={() => navigate('/notifications')} />
        <KPICard icon={DollarSign}    label="Inventory Value"   value={fmtR(metrics?.totalInventoryValue)}
          sub="Total valuation" />
      </div>

      {/* Charts row */}
      <div className="grid lg:grid-cols-5 gap-4">

        {/* Orders over time */}
        <div className="lg:col-span-3 rounded-xl p-5" style={{ background: '#141414', border: '1px solid #1f1f1f' }}>
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-display font-semibold text-white text-sm">Orders Over Time</h3>
            <div className="flex items-center gap-4 text-xs text-[#5a5a5a]">
              <span className="flex items-center gap-1.5"><span className="inline-block w-2.5 h-2.5 rounded-full" style={{ background: '#F4B400' }} /> Inbound</span>
              <span className="flex items-center gap-1.5"><span className="inline-block w-2.5 h-2.5 rounded-full bg-blue-400" /> Outbound</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={210}>
            <LineChart data={metrics?.ordersOverTime || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1f1f1f" />
              <XAxis dataKey="label" tick={{ fill: '#5a5a5a', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#5a5a5a', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<ChartTooltip />} />
              <Line type="monotone" dataKey="inbound"  stroke="#F4B400" strokeWidth={2} dot={{ fill: '#F4B400', r: 3 }} name="Inbound" />
              <Line type="monotone" dataKey="outbound" stroke="#60a5fa" strokeWidth={2} dot={{ fill: '#60a5fa', r: 3 }} name="Outbound" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Category breakdown */}
        <div className="lg:col-span-2 rounded-xl p-5" style={{ background: '#141414', border: '1px solid #1f1f1f' }}>
          <h3 className="font-display font-semibold text-white text-sm mb-5">Category Breakdown</h3>
          <ResponsiveContainer width="100%" height={210}>
            <BarChart data={(metrics?.categoryBreakdown || []).slice(0, 6)} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#1f1f1f" horizontal={false} />
              <XAxis type="number" tick={{ fill: '#5a5a5a', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis dataKey="name" type="category" tick={{ fill: '#5a5a5a', fontSize: 11 }} axisLine={false} tickLine={false} width={80} />
              <Tooltip content={<ChartTooltip />} />
              <Bar dataKey="quantity" fill="#F4B400" radius={[0, 4, 4, 0]} name="Stock" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bottom row */}
      <div className="grid lg:grid-cols-2 gap-4">

        {/* Low stock */}
        <div className="rounded-xl p-5" style={{ background: '#141414', border: '1px solid #1f1f1f' }}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-semibold text-white text-sm">Low Stock Alerts</h3>
            <button onClick={() => navigate('/inventory')} className="text-xs hover:opacity-70 transition-opacity" style={{ color: '#F4B400' }}>View all →</button>
          </div>
          {(metrics?.lowStockProducts || []).length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-[#5a5a5a]">
              <TrendingUp size={30} className="text-green-400 mb-2" />
              <p className="text-sm">All stock levels healthy!</p>
            </div>
          ) : (
            <div className="space-y-2">
              {(metrics?.lowStockProducts || []).map(p => (
                <div key={p.id} className="flex items-center justify-between p-3 rounded-xl"
                  style={{ background: 'rgba(239,68,68,0.04)', border: '1px solid rgba(239,68,68,0.1)' }}>
                  <div>
                    <p className="text-white text-sm font-medium">{p.name}</p>
                    <p className="text-[#5a5a5a] text-xs mt-0.5">{p.category}</p>
                  </div>
                  <div className="text-right">
                    <p className={clsx('text-sm font-bold', p.quantity === 0 ? 'text-red-400' : 'text-orange-400')}>
                      {p.quantity} left
                    </p>
                    <p className="text-[#3d3d3d] text-xs">threshold: {p.threshold}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Top products by value */}
        <div className="rounded-xl p-5" style={{ background: '#141414', border: '1px solid #1f1f1f' }}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-semibold text-white text-sm">Top Products by Value</h3>
            <button onClick={() => navigate('/inventory')} className="text-xs hover:opacity-70 transition-opacity" style={{ color: '#F4B400' }}>View all →</button>
          </div>
          <div className="space-y-2">
            {(metrics?.topProducts || []).map((p, i) => (
              <div key={p.id} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-white/[0.02] transition-colors">
                <span className="text-[#3d3d3d] text-xs w-4 font-mono">{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm font-medium truncate">{p.name}</p>
                  <div className="w-full rounded-full h-1 mt-1.5" style={{ background: '#1f1f1f' }}>
                    <div
                      className="h-1 rounded-full"
                      style={{
                        width: `${Math.min(100, (p.value / (metrics?.topProducts[0]?.value || 1)) * 100)}%`,
                        background: '#F4B400',
                      }}
                    />
                  </div>
                </div>
                <span className="text-sm font-bold" style={{ color: '#F4B400' }}>₹{p.value?.toLocaleString('en-IN')}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
