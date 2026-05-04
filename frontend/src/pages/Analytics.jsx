import { useEffect, useState } from 'react';
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, AreaChart, Area, Cell, Legend
} from 'recharts';
import { BarChart3, TrendingUp, Zap, RefreshCw, AlertTriangle, Truck, Package } from 'lucide-react';
import { analyticsService, mlService, productService } from '../services';
import toast from 'react-hot-toast';
import clsx from 'clsx';

/* ── Shared tooltip ────────────────────────────────────────── */
const ChartTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: '#1a1a1a', border: '1px solid #2e2e2e', borderRadius: 8, padding: '10px 14px' }}>
      <p style={{ color: '#8a8a8a', fontSize: 11, marginBottom: 4 }}>{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color, fontSize: 13 }}>{p.name}: <strong>{p.value}</strong></p>
      ))}
    </div>
  );
};

/* ── Section card wrapper ──────────────────────────────────── */
const Card = ({ children, className = '' }) => (
  <div
    className={`rounded-xl p-5 ${className}`}
    style={{ background: '#141414', border: '1px solid #1f1f1f' }}
  >
    {children}
  </div>
);

const URGENCY_COLOR = { critical: '#ef4444', high: '#fb923c', medium: '#F4B400', low: '#4ade80' };

export default function Analytics() {
  const [inventoryLevels,   setInventoryLevels]   = useState([]);
  const [demandTrends,      setDemandTrends]      = useState([]);
  const [restockSuggestions, setRestockSuggestions] = useState([]);
  const [products,          setProducts]          = useState([]);
  const [selectedProduct,   setSelectedProduct]   = useState('');
  const [forecast,          setForecast]          = useState(null);
  const [loadingInv,        setLoadingInv]        = useState(true);
  const [loadingDemand,     setLoadingDemand]     = useState(true);
  const [loadingForecast,   setLoadingForecast]   = useState(false);
  const [fetchingRestock,   setFetchingRestock]   = useState(false);

  useEffect(() => {
    analyticsService.getInventoryLevels().then(({ data }) => {
      setInventoryLevels(data.data);
      setLoadingInv(false);
    });
    analyticsService.getDemandTrends().then(({ data }) => {
      setDemandTrends(data.data);
      setLoadingDemand(false);
    });
    productService.getAll().then(({ data }) => setProducts(data.data));
  }, []);

  const fetchRestock = async () => {
    setFetchingRestock(true);
    try {
      const { data } = await mlService.getRestockSuggestions();
      setRestockSuggestions(data.data);
      toast.success(`${data.data.length} suggestions generated`);
    } catch { toast.error('Failed to generate suggestions'); }
    finally { setFetchingRestock(false); }
  };

  const fetchForecast = async (id) => {
    if (!id) return;
    setLoadingForecast(true);
    try {
      const { data } = await mlService.getForecast(id);
      setForecast(data.data);
    } catch { toast.error('Forecast unavailable'); }
    finally { setLoadingForecast(false); }
  };

  useEffect(() => {
    if (selectedProduct) fetchForecast(selectedProduct);
    else setForecast(null);
  }, [selectedProduct]);

  const selStyle = `w-full px-4 py-2.5 rounded-xl text-sm text-white outline-none appearance-none`;
  const selBase  = { background: '#1a1a1a', border: '1px solid #2a2a2a' };

  return (
    <div className="space-y-6 fade-up">

      {/* Header */}
      <div>
        <h1 className="font-display font-bold text-2xl text-white tracking-tight">Analytics</h1>
        <p className="text-[#5a5a5a] text-sm mt-0.5">Demand trends · ML Predictions · Inventory insights</p>
      </div>

      {/* ── Inventory Levels bar chart ──────────────────────── */}
      <Card>
        <div className="flex items-center gap-2.5 mb-5">
          <BarChart3 size={16} style={{ color: '#F4B400' }} />
          <h3 className="font-display font-semibold text-white text-sm">Inventory Levels vs Threshold</h3>
        </div>
        {loadingInv ? (
          <div className="flex items-center justify-center h-52 text-[#5a5a5a] text-sm">Loading…</div>
        ) : (
          <>
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={inventoryLevels} margin={{ left: -10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1a1a1a" />
                <XAxis dataKey="name" tick={{ fill: '#5a5a5a', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#5a5a5a', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip content={<ChartTooltip />} />
                <Legend formatter={v => <span style={{ color: '#8a8a8a', fontSize: 12 }}>{v}</span>} />
                <Bar dataKey="quantity" name="Current Stock" radius={[4, 4, 0, 0]}>
                  {inventoryLevels.map((e, i) => (
                    <Cell key={i} fill={e.isLow ? '#ef4444' : '#F4B400'} />
                  ))}
                </Bar>
                <Bar dataKey="threshold" name="Threshold" fill="#2e2e2e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
            <p className="text-xs text-[#5a5a5a] mt-2 flex items-center gap-1.5">
              <span className="inline-block w-3 h-3 rounded bg-red-500" />
              Red bars = below threshold
            </p>
          </>
        )}
      </Card>

      {/* ── Weekly Demand area chart ────────────────────────── */}
      <Card>
        <div className="flex items-center gap-2.5 mb-5">
          <TrendingUp size={16} className="text-blue-400" />
          <h3 className="font-display font-semibold text-white text-sm">Weekly Demand Trends</h3>
        </div>
        {loadingDemand ? (
          <div className="flex items-center justify-center h-52 text-[#5a5a5a] text-sm">Loading…</div>
        ) : demandTrends.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-52 text-[#5a5a5a]">
            <Package size={30} className="mb-3 text-[#2e2e2e]" />
            <p className="text-sm">Complete some outbound orders to see demand trends</p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={210}>
            <AreaChart data={demandTrends}>
              <defs>
                <linearGradient id="demGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#F4B400" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#F4B400" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1a1a1a" />
              <XAxis dataKey="week" tick={{ fill: '#5a5a5a', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#5a5a5a', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip content={<ChartTooltip />} />
              <Area type="monotone" dataKey="demand" stroke="#F4B400" fill="url(#demGrad)" strokeWidth={2} name="Units Sold" />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </Card>

      {/* ── ML Section ─────────────────────────────────────── */}
      <div className="grid lg:grid-cols-2 gap-6">

        {/* Forecast */}
        <Card>
          <div className="flex items-center gap-2.5 mb-4">
            <Zap size={16} style={{ color: '#F4B400' }} />
            <h3 className="font-display font-semibold text-white text-sm">Demand Forecast</h3>
          </div>

          <select
            value={selectedProduct} onChange={e => setSelectedProduct(e.target.value)}
            className={selStyle} style={selBase}
          >
            <option value="">Select a product to forecast…</option>
            {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>

          {loadingForecast && (
            <div className="flex items-center justify-center h-44 text-[#5a5a5a] gap-2 mt-4">
              <Truck size={22} className="float-animation" style={{ color: '#F4B400' }} />
              Generating forecast…
            </div>
          )}

          {forecast && !loadingForecast && (
            <>
              {forecast.insufficientData ? (
                <div className="flex flex-col items-center justify-center py-8 text-[#5a5a5a] mt-4">
                  <AlertTriangle size={28} className="text-yellow-400 mb-3" />
                  <p className="text-sm text-center">{forecast.message}</p>
                </div>
              ) : (
                <div className="mt-4">
                  <div className="grid grid-cols-2 gap-3 mb-4">
                    <div
                      className="rounded-xl p-3 text-center"
                      style={{ background: 'rgba(244,180,0,0.06)', border: '1px solid rgba(244,180,0,0.14)' }}
                    >
                      <p className="font-bold text-xl" style={{ color: '#F4B400' }}>{forecast.predictedDemand30d}</p>
                      <p className="text-[#5a5a5a] text-xs mt-0.5">Predicted 30d demand</p>
                    </div>
                    <div
                      className="rounded-xl p-3 text-center"
                      style={
                        forecast.restockNeeded
                          ? { background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)' }
                          : { background: 'rgba(74,222,128,0.08)', border: '1px solid rgba(74,222,128,0.2)' }
                      }
                    >
                      <p className={clsx('font-bold text-lg', forecast.restockNeeded ? 'text-red-400' : 'text-green-400')}>
                        {forecast.restockNeeded ? '⚠ Restock' : '✓ Sufficient'}
                      </p>
                      <p className="text-[#5a5a5a] text-xs mt-0.5">
                        {forecast.restockNeeded ? `Order ${forecast.recommendedQty} units` : 'Stock is adequate'}
                      </p>
                    </div>
                  </div>
                  <ResponsiveContainer width="100%" height={150}>
                    <AreaChart data={forecast.forecast}>
                      <defs>
                        <linearGradient id="fcGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%"  stopColor="#60a5fa" stopOpacity={0.25} />
                          <stop offset="95%" stopColor="#60a5fa" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="x" tick={{ fill: '#5a5a5a', fontSize: 10 }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fill: '#5a5a5a', fontSize: 10 }} axisLine={false} tickLine={false} />
                      <Tooltip content={<ChartTooltip />} />
                      <Area type="monotone" dataKey="predicted" stroke="#60a5fa" fill="url(#fcGrad)" strokeWidth={2} name="Predicted Units" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
            </>
          )}

          {!selectedProduct && !loadingForecast && !forecast && (
            <div className="flex flex-col items-center justify-center py-8 text-[#3d3d3d] mt-2">
              <Zap size={30} className="mb-3 opacity-30" style={{ color: '#F4B400' }} />
              <p className="text-sm">Select a product to generate a 30-day forecast</p>
            </div>
          )}
        </Card>

        {/* Restock Suggestions */}
        <Card>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <AlertTriangle size={16} className="text-orange-400" />
              <h3 className="font-display font-semibold text-white text-sm">Restock Suggestions</h3>
            </div>
            <button
              onClick={fetchRestock} disabled={fetchingRestock}
              className="flex items-center gap-1.5 text-xs font-semibold hover:opacity-70 transition-opacity disabled:opacity-40"
              style={{ color: '#F4B400' }}
            >
              <RefreshCw size={12} className={fetchingRestock ? 'animate-spin' : ''} />
              {fetchingRestock ? 'Running…' : 'Run ML'}
            </button>
          </div>

          {restockSuggestions.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-[#3d3d3d]">
              <Zap size={30} className="mb-3 opacity-30" style={{ color: '#F4B400' }} />
              <p className="text-sm text-center">Click "Run ML" to generate smart restock recommendations</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[340px] overflow-y-auto pr-1">
              {restockSuggestions.map((s, i) => {
                const col = URGENCY_COLOR[s.urgency];
                return (
                  <div
                    key={i}
                    className="rounded-xl p-3.5"
                    style={{ background: `${col}08`, border: `1px solid ${col}20` }}
                  >
                    <div className="flex items-start justify-between mb-1">
                      <p className="text-white font-medium text-sm">{s.productName}</p>
                      <span
                        className="px-2 py-0.5 rounded-full text-[11px] font-bold capitalize"
                        style={{ background: `${col}15`, color: col }}
                      >
                        {s.urgency}
                      </span>
                    </div>
                    <p className="text-[#5a5a5a] text-xs mb-2">{s.reason}</p>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#3d3d3d]">
                        Stock: <span className="text-white">{s.currentStock}</span>
                        {' / '}Threshold: <span className="text-white">{s.threshold}</span>
                      </span>
                      <span className="font-bold" style={{ color: col }}>
                        Order {s.recommendedOrderQty} units
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
