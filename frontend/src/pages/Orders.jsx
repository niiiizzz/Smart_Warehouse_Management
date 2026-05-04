import { useEffect, useState } from 'react';
import { Plus, ShoppingCart, ArrowDown, ArrowUp, Trash2, Package, ChevronDown, X } from 'lucide-react';
import { orderService, productService } from '../services';
import toast from 'react-hot-toast';
import clsx from 'clsx';

/* ── Status config ─────────────────────────────────────────── */
const STATUS = {
  pending:    { color: '#eab308', bg: 'rgba(234,179,8,0.08)',   border: 'rgba(234,179,8,0.2)',   label: 'Pending' },
  processing: { color: '#60a5fa', bg: 'rgba(96,165,250,0.08)', border: 'rgba(96,165,250,0.2)', label: 'Processing' },
  dispatched: { color: '#a78bfa', bg: 'rgba(167,139,250,0.08)',border: 'rgba(167,139,250,0.2)',label: 'Dispatched' },
  completed:  { color: '#4ade80', bg: 'rgba(74,222,128,0.08)', border: 'rgba(74,222,128,0.2)', label: 'Completed' },
  cancelled:  { color: '#f87171', bg: 'rgba(248,113,113,0.08)',border: 'rgba(248,113,113,0.2)',label: 'Cancelled' },
};

function StatusBadge({ status }) {
  const c = STATUS[status] || STATUS.pending;
  return (
    <span
      className="px-2.5 py-0.5 rounded-full text-xs font-semibold"
      style={{ color: c.color, background: c.bg, border: `1px solid ${c.border}` }}
    >
      {c.label}
    </span>
  );
}

/* ── Shared input ──────────────────────────────────────────── */
const inp = `w-full px-4 py-2.5 rounded-xl text-sm text-white placeholder-[#3d3d3d]
  outline-none transition-all bg-[#111] border border-[#2a2a2a]
  focus:border-[#F4B400]/40 focus:bg-[#F4B400]/[0.02]`;

/* ── Create Order Modal ────────────────────────────────────── */
function CreateOrderModal({ onClose, onSave }) {
  const [type,     setType]     = useState('OUT');
  const [notes,    setNotes]    = useState('');
  const [products, setProducts] = useState([]);
  const [items,    setItems]    = useState([{ productId: '', quantity: 1 }]);
  const [saving,   setSaving]   = useState(false);

  useEffect(() => {
    productService.getAll().then(({ data }) => setProducts(data.data));
  }, []);

  const addItem    = () => setItems(i => [...i, { productId: '', quantity: 1 }]);
  const removeItem = (idx) => setItems(i => i.filter((_, j) => j !== idx));
  const updateItem = (idx, k, v) => setItems(i => i.map((it, j) => j === idx ? { ...it, [k]: v } : it));

  const handleSubmit = async (e) => {
    e.preventDefault();
    const valid = items.filter(i => i.productId);
    if (!valid.length) { toast.error('Add at least one product.'); return; }
    setSaving(true);
    try {
      await onSave({ type, items: valid.map(i => ({ ...i, quantity: Number(i.quantity) })), notes });
    } finally { setSaving(false); }
  };

  const totalValue = items.reduce((sum, item) => {
    const p = products.find(p => p.id === item.productId);
    return sum + (p ? p.price * item.quantity : 0);
  }, 0);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(6px)' }}
    >
      <div
        className="w-full max-w-2xl rounded-2xl p-6 max-h-[90vh] overflow-y-auto"
        style={{ background: '#141414', border: '1px solid rgba(244,180,0,0.18)' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display font-bold text-xl text-white tracking-tight">Create Order</h2>
          <button onClick={onClose}
            className="p-1.5 rounded-lg text-[#5a5a5a] hover:text-white hover:bg-white/[0.06] transition-colors">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">

          {/* Type toggle */}
          <div className="flex gap-3">
            {['OUT', 'IN'].map(t => (
              <button
                key={t} type="button" onClick={() => setType(t)}
                className="flex-1 py-3 rounded-xl flex items-center justify-center gap-2 font-semibold text-sm transition-all"
                style={
                  type === t
                    ? t === 'OUT'
                      ? { background: '#F4B400', color: '#000' }
                      : { background: 'rgba(96,165,250,0.12)', border: '1px solid rgba(96,165,250,0.25)', color: '#60a5fa' }
                    : { background: '#1a1a1a', border: '1px solid #262626', color: '#5a5a5a' }
                }
              >
                {t === 'OUT' ? <ArrowUp size={15} /> : <ArrowDown size={15} />}
                {t === 'OUT' ? 'Outbound (Sales)' : 'Inbound (Receiving)'}
              </button>
            ))}
          </div>

          {/* Items */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-[#8a8a8a] text-xs font-semibold uppercase tracking-wider">Order Items</label>
              <button type="button" onClick={addItem}
                className="text-xs font-semibold flex items-center gap-1 hover:opacity-70 transition-opacity"
                style={{ color: '#F4B400' }}>
                <Plus size={11} /> Add Item
              </button>
            </div>

            <div className="space-y-2">
              {items.map((item, idx) => {
                const sel = products.find(p => p.id === item.productId);
                return (
                  <div key={idx} className="flex gap-2">
                    <select
                      value={item.productId} onChange={e => updateItem(idx, 'productId', e.target.value)}
                      className="flex-1 px-4 py-2.5 rounded-xl text-sm text-white outline-none"
                      style={{ background: '#1a1a1a', border: '1px solid #2a2a2a' }}
                    >
                      <option value="">Select product…</option>
                      {products.map(p => (
                        <option key={p.id} value={p.id}>
                          {p.name} ({p.quantity} {p.unit} in stock)
                        </option>
                      ))}
                    </select>

                    <input
                      type="number" min={1} value={item.quantity}
                      onChange={e => updateItem(idx, 'quantity', e.target.value)}
                      className="w-20 px-3 py-2.5 rounded-xl text-sm text-white text-center outline-none"
                      style={{ background: '#1a1a1a', border: '1px solid #2a2a2a' }}
                    />

                    {sel && (
                      <div
                        className="px-3 py-2.5 rounded-xl text-sm font-bold whitespace-nowrap"
                        style={{ background: 'rgba(244,180,0,0.08)', border: '1px solid rgba(244,180,0,0.18)', color: '#F4B400' }}
                      >
                        ₹{(sel.price * item.quantity).toLocaleString('en-IN')}
                      </div>
                    )}

                    {items.length > 1 && (
                      <button type="button" onClick={() => removeItem(idx)}
                        className="p-2.5 rounded-xl text-[#5a5a5a] hover:text-red-400 hover:bg-red-400/10 transition-colors">
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Total */}
          {totalValue > 0 && (
            <div
              className="flex items-center justify-between px-4 py-3 rounded-xl"
              style={{ background: 'rgba(244,180,0,0.06)', border: '1px solid rgba(244,180,0,0.15)' }}
            >
              <span className="text-[#8a8a8a] text-sm font-medium">Total Order Value</span>
              <span className="font-bold text-lg" style={{ color: '#F4B400' }}>₹{totalValue.toLocaleString('en-IN')}</span>
            </div>
          )}

          {/* Notes */}
          <div>
            <label className="block text-[#8a8a8a] text-xs font-semibold uppercase tracking-wider mb-1.5">Notes</label>
            <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={2}
              placeholder="Any special instructions…"
              className={inp + ' resize-none'} />
          </div>

          <div className="flex gap-3 pt-1">
            <button type="button" onClick={onClose}
              className="flex-1 py-2.5 rounded-xl text-[#8a8a8a] hover:text-white transition-colors text-sm font-medium"
              style={{ background: '#1a1a1a', border: '1px solid #262626' }}>
              Cancel
            </button>
            <button type="submit" disabled={saving}
              className="flex-1 gradient-yellow text-black py-2.5 rounded-xl font-bold text-sm disabled:opacity-50">
              {saving ? 'Creating…' : 'Create Order'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ── Main page ─────────────────────────────────────────────── */
export default function Orders() {
  const [orders,       setOrders]       = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [typeFilter,   setTypeFilter]   = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showModal,    setShowModal]    = useState(false);

  const fetchOrders = async () => {
    try {
      const { data } = await orderService.getAll({ type: typeFilter, status: statusFilter });
      setOrders(data.data);
    } catch {}
    finally { setLoading(false); }
  };

  useEffect(() => { fetchOrders(); }, [typeFilter, statusFilter]);

  const handleCreate = async (orderData) => {
    try {
      await orderService.create(orderData);
      toast.success('Order created!');
      setShowModal(false);
      fetchOrders();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to create order');
      throw e;
    }
  };

  const totalIn  = orders.filter(o => o.type === 'IN').length;
  const totalOut = orders.filter(o => o.type === 'OUT').length;

  const TH = ({ children }) => (
    <th className="text-left px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wider text-[#5a5a5a]">
      {children}
    </th>
  );

  return (
    <div className="space-y-5 fade-up">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-2xl text-white tracking-tight">Orders</h1>
          <p className="text-[#5a5a5a] text-sm mt-0.5">{totalIn} inbound · {totalOut} outbound</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 gradient-yellow text-black px-4 py-2.5 rounded-xl font-bold text-sm hover-lift glow-yellow-sm"
        >
          <Plus size={15} /> New Order
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total Orders',    value: orders.length, color: '#fff' },
          { label: 'Inbound (IN)',    value: totalIn,       color: '#60a5fa' },
          { label: 'Outbound (OUT)',  value: totalOut,      color: '#F4B400' },
        ].map((s, i) => (
          <div key={i} className="rounded-xl p-4 text-center" style={{ background: '#141414', border: '1px solid #1f1f1f' }}>
            <p className="font-display font-bold text-2xl" style={{ color: s.color }}>{s.value}</p>
            <p className="text-[#5a5a5a] text-sm mt-0.5">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex gap-3">
        {[
          { value: typeFilter,   set: setTypeFilter,   opts: [['', 'All Types'], ['IN', 'Inbound'], ['OUT', 'Outbound']] },
          { value: statusFilter, set: setStatusFilter,  opts: [['', 'All Statuses'], ...Object.entries(STATUS).map(([k, v]) => [k, v.label])] },
        ].map((f, i) => (
          <div key={i} className="relative">
            <select
              value={f.value} onChange={e => f.set(e.target.value)}
              className="px-4 py-2.5 pr-9 rounded-xl text-sm outline-none appearance-none cursor-pointer"
              style={{ background: '#141414', border: '1px solid #242424', color: '#b3b3b3' }}
            >
              {f.opts.map(([val, lbl]) => <option key={val} value={val}>{lbl}</option>)}
            </select>
            <ChevronDown size={13} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5a5a5a] pointer-events-none" />
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="rounded-xl overflow-hidden" style={{ background: '#141414', border: '1px solid #1f1f1f' }}>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead style={{ borderBottom: '1px solid #1f1f1f' }}>
              <tr>
                <TH>Order ID</TH><TH>Type</TH><TH>Items</TH>
                <TH>Value</TH><TH>Created By</TH><TH>Date</TH><TH>Status</TH>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} className="text-center py-16 text-[#5a5a5a]">
                  <ShoppingCart size={32} className="mx-auto mb-3" style={{ color: '#F4B400' }} />
                  <p>Loading orders…</p>
                </td></tr>
              ) : orders.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-16 text-[#5a5a5a]">
                  <Package size={32} className="mx-auto text-[#2e2e2e] mb-3" /><p>No orders found</p>
                </td></tr>
              ) : orders.map(o => (
                <tr key={o.id} className="table-row-hover border-b last:border-0 transition-colors"
                  style={{ borderColor: '#1a1a1a' }}>
                  <td className="px-5 py-3.5">
                    <span className="text-white font-mono text-sm">{o.orderId}</span>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className={clsx('flex items-center gap-1.5 text-sm font-semibold',
                      o.type === 'IN' ? 'text-blue-400' : '')}
                      style={o.type === 'OUT' ? { color: '#F4B400' } : {}}>
                      {o.type === 'IN' ? <ArrowDown size={13} /> : <ArrowUp size={13} />}
                      {o.type === 'IN' ? 'Inbound' : 'Outbound'}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    {(o.items || []).slice(0, 2).map((item, i) => (
                      <p key={i} className="text-[#8a8a8a] text-xs">{item.productName} × {item.quantity}</p>
                    ))}
                    {(o.items || []).length > 2 && (
                      <p className="text-[#3d3d3d] text-xs">+{o.items.length - 2} more</p>
                    )}
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="font-semibold text-sm" style={{ color: '#F4B400' }}>
                      ₹{(o.totalValue || 0).toLocaleString('en-IN')}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-[#8a8a8a] text-sm">{o.createdByName || '—'}</td>
                  <td className="px-5 py-3.5 text-[#5a5a5a] text-xs">
                    {new Date(o.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: '2-digit' })}
                  </td>
                  <td className="px-5 py-3.5"><StatusBadge status={o.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && <CreateOrderModal onClose={() => setShowModal(false)} onSave={handleCreate} />}
    </div>
  );
}
