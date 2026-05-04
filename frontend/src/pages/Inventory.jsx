import { useEffect, useState } from 'react';
import {
  Package, Plus, Search, Edit2, Trash2,
  ChevronDown, Truck, X
} from 'lucide-react';
import { productService } from '../services';
import { useAuth } from '../context/AuthContext';
import { notificationService } from '../services';
import toast from 'react-hot-toast';
import clsx from 'clsx';

const CATEGORIES = ['Electronics', 'Furniture', 'Apparel', 'Food & Beverage', 'Tools', 'Raw Materials', 'Other'];

/* ── Status badge ─────────────────────────────────────────── */
function StockBadge({ quantity, threshold }) {
  if (quantity === 0)
    return <span className="badge-critical px-2.5 py-0.5 rounded-full text-xs font-semibold">Out of Stock</span>;
  if (quantity <= threshold)
    return <span className="badge-high px-2.5 py-0.5 rounded-full text-xs font-semibold">Low Stock</span>;
  return <span className="badge-low px-2.5 py-0.5 rounded-full text-xs font-semibold">In Stock</span>;
}

/* ── Inline stock bar ──────────────────────────────────────── */
function StockMeter({ quantity, threshold }) {
  const max  = Math.max(quantity, threshold) * 1.5 || 100;
  const pct  = Math.min(100, (quantity / max) * 100);
  const color = quantity === 0 ? '#ef4444' : quantity <= threshold ? '#fb923c' : '#22c55e';
  return (
    <div className="w-24">
      <div className="w-full rounded-full h-1.5" style={{ background: '#1f1f1f' }}>
        <div className="h-1.5 rounded-full stock-meter-bar" style={{ width: `${pct}%`, background: color }} />
      </div>
      <p className="text-[11px] text-[#5a5a5a] mt-0.5 text-right">{quantity} units</p>
    </div>
  );
}

/* ── Shared input style ────────────────────────────────────── */
const inp = `w-full px-4 py-2.5 rounded-xl text-sm text-white placeholder-[#3d3d3d]
  outline-none transition-all bg-[#111] border border-[#2a2a2a]
  focus:border-[#F4B400]/40 focus:bg-[#F4B400]/[0.02]`;

/* ── Add / Edit modal ──────────────────────────────────────── */
function ProductModal({ product, onClose, onSave }) {
  const [form, setForm] = useState(product || {
    name: '', category: 'Electronics', quantity: 0,
    threshold: 10, price: 0, sku: '', location: '', unit: 'units'
  });
  const [saving, setSaving] = useState(false);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true);
    try { await onSave(form); } finally { setSaving(false); }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(6px)' }}
    >
      <div
        className="w-full max-w-lg rounded-2xl p-6"
        style={{ background: '#141414', border: '1px solid rgba(244,180,0,0.2)' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display font-bold text-xl text-white tracking-tight">
            {product ? 'Edit Product' : 'Add Product'}
          </h2>
          <button onClick={onClose}
            className="p-1.5 rounded-lg text-[#5a5a5a] hover:text-white hover:bg-white/[0.06] transition-colors">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="block text-[#8a8a8a] text-xs font-semibold uppercase tracking-wider mb-1.5">Product Name *</label>
              <input type="text" required value={form.name} onChange={e => set('name', e.target.value)}
                placeholder="e.g. Industrial Drill Set" className={inp} />
            </div>
            <div>
              <label className="block text-[#8a8a8a] text-xs font-semibold uppercase tracking-wider mb-1.5">Category *</label>
              <select required value={form.category} onChange={e => set('category', e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#1a1a1a] border border-[#2a2a2a] text-white outline-none text-sm focus:border-[#F4B400]/40 transition-all">
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[#8a8a8a] text-xs font-semibold uppercase tracking-wider mb-1.5">SKU</label>
              <input type="text" value={form.sku} onChange={e => set('sku', e.target.value)}
                placeholder="Auto-generated" className={inp} />
            </div>
            <div>
              <label className="block text-[#8a8a8a] text-xs font-semibold uppercase tracking-wider mb-1.5">Quantity *</label>
              <input type="number" required min={0} value={form.quantity}
                onChange={e => set('quantity', Number(e.target.value))} className={inp} />
            </div>
            <div>
              <label className="block text-[#8a8a8a] text-xs font-semibold uppercase tracking-wider mb-1.5">Threshold *</label>
              <input type="number" required min={0} value={form.threshold}
                onChange={e => set('threshold', Number(e.target.value))} className={inp} />
            </div>
            <div>
              <label className="block text-[#8a8a8a] text-xs font-semibold uppercase tracking-wider mb-1.5">Price (₹) *</label>
              <input type="number" required min={0} step="0.01" value={form.price}
                onChange={e => set('price', Number(e.target.value))} className={inp} />
            </div>
            <div>
              <label className="block text-[#8a8a8a] text-xs font-semibold uppercase tracking-wider mb-1.5">Unit</label>
              <input type="text" value={form.unit} onChange={e => set('unit', e.target.value)}
                placeholder="units / kg / packs" className={inp} />
            </div>
            <div className="col-span-2">
              <label className="block text-[#8a8a8a] text-xs font-semibold uppercase tracking-wider mb-1.5">Location</label>
              <input type="text" value={form.location} onChange={e => set('location', e.target.value)}
                placeholder="e.g. Rack A-12, Shelf B-03" className={inp} />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose}
              className="flex-1 py-2.5 rounded-xl text-[#8a8a8a] hover:text-white transition-colors text-sm font-medium"
              style={{ background: '#1a1a1a', border: '1px solid #262626' }}>
              Cancel
            </button>
            <button type="submit" disabled={saving}
              className="flex-1 gradient-yellow text-black py-2.5 rounded-xl font-bold text-sm disabled:opacity-50">
              {saving ? 'Saving…' : product ? 'Save Changes' : 'Add Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ── Main page ─────────────────────────────────────────────── */
export default function Inventory() {
  const { isAdmin } = useAuth();
  const [products,       setProducts]       = useState([]);
  const [loading,        setLoading]        = useState(true);
  const [search,         setSearch]         = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [modal,          setModal]          = useState(null);
  const [deleteConfirm,  setDeleteConfirm]  = useState(null);

  const fetchProducts = async () => {
    try {
      const { data } = await productService.getAll({ search, category: categoryFilter });
      setProducts(data.data);
    } catch {}
    finally { setLoading(false); }
  };

  useEffect(() => { fetchProducts(); }, [search, categoryFilter]);

  const handleSave = async (form) => {
    try {
      if (modal?.id) {
        await productService.update(modal.id, form);
        toast.success('Product updated');
      } else {
        await productService.create(form);
        toast.success('Product added');
      }
      setModal(null);
      fetchProducts();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to save');
    }
  };

  const handleDelete = async (id) => {
    try {
      await productService.delete(id);
      toast.success('Product deleted');
      setDeleteConfirm(null);
      fetchProducts();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to delete');
    }
  };

  const lowCount = products.filter(p => p.quantity <= p.threshold).length;

  /* ── table header cell ── */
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
          <h1 className="font-display font-bold text-2xl text-white tracking-tight">Inventory</h1>
          <p className="text-[#5a5a5a] text-sm mt-0.5">
            {products.length} products
            {lowCount > 0 && <span className="text-orange-400"> · {lowCount} low stock</span>}
          </p>
        </div>
        <button
          onClick={() => setModal('add')}
          className="flex items-center gap-2 gradient-yellow text-black px-4 py-2.5 rounded-xl font-bold text-sm hover-lift glow-yellow-sm"
        >
          <Plus size={15} /> Add Product
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <div
          className="flex-1 min-w-48 flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#242424] transition-all"
          style={{ background: '#141414' }}
        >
          <Search size={13} className="text-[#5a5a5a] flex-shrink-0" />
          <input
            type="text" placeholder="Search by name or SKU…"
            value={search} onChange={e => setSearch(e.target.value)}
            className="bg-transparent text-white placeholder-[#3d3d3d] outline-none text-sm w-full"
          />
        </div>

        <div className="relative">
          <select
            value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}
            className="px-4 py-2.5 pr-9 rounded-xl text-sm text-[#b3b3b3] outline-none appearance-none cursor-pointer"
            style={{ background: '#141414', border: '1px solid #242424', color: '#b3b3b3' }}
          >
            <option value="">All Categories</option>
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
          <ChevronDown size={13} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5a5a5a] pointer-events-none" />
        </div>
      </div>

      {/* Table */}
      <div className="rounded-xl overflow-hidden" style={{ background: '#141414', border: '1px solid #1f1f1f' }}>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead style={{ borderBottom: '1px solid #1f1f1f' }}>
              <tr>
                <TH>Product</TH>
                <TH>Category</TH>
                <TH>Stock Level</TH>
                <TH>Price</TH>
                <TH>Location</TH>
                <TH>Status</TH>
                <th className="px-5 py-3.5" />
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="text-center py-16 text-[#5a5a5a]">
                    <Truck size={32} className="mx-auto float-animation mb-3" style={{ color: '#F4B400' }} />
                    <p>Loading inventory…</p>
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-16 text-[#5a5a5a]">
                    <Package size={32} className="mx-auto text-[#2e2e2e] mb-3" />
                    <p>No products found</p>
                    <button onClick={() => setModal('add')} className="mt-3 text-sm hover:opacity-70 transition-opacity" style={{ color: '#F4B400' }}>
                      Add your first product
                    </button>
                  </td>
                </tr>
              ) : (
                products.map((p, idx) => (
                  <tr
                    key={p.id}
                    className="table-row-hover border-b last:border-0 transition-colors"
                    style={{ borderColor: '#1a1a1a' }}
                  >
                    <td className="px-5 py-3.5">
                      <p className="text-white font-medium text-sm">{p.name}</p>
                      <p className="text-[#3d3d3d] text-xs mt-0.5 font-mono">{p.sku}</p>
                    </td>
                    <td className="px-5 py-3.5 text-[#8a8a8a] text-sm">{p.category}</td>
                    <td className="px-5 py-3.5"><StockMeter quantity={p.quantity} threshold={p.threshold} /></td>
                    <td className="px-5 py-3.5">
                      <span className="font-semibold text-sm" style={{ color: '#F4B400' }}>
                        ₹{p.price?.toLocaleString('en-IN')}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-[#5a5a5a] text-xs">{p.location || '—'}</td>
                    <td className="px-5 py-3.5"><StockBadge quantity={p.quantity} threshold={p.threshold} /></td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        <button onClick={() => setModal(p)}
                          className="p-1.5 rounded-lg text-[#5a5a5a] hover:text-[#F4B400] hover:bg-[#F4B400]/10 transition-colors">
                          <Edit2 size={13} />
                        </button>
                        {isAdmin() && (
                          <button onClick={() => setDeleteConfirm(p)}
                            className="p-1.5 rounded-lg text-[#5a5a5a] hover:text-red-400 hover:bg-red-400/10 transition-colors">
                            <Trash2 size={13} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit modal */}
      {modal && (
        <ProductModal
          product={modal === 'add' ? null : modal}
          onClose={() => setModal(null)}
          onSave={handleSave}
        />
      )}

      {/* Delete confirm */}
      {deleteConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(6px)' }}
        >
          <div
            className="rounded-2xl p-6 max-w-sm w-full"
            style={{ background: '#141414', border: '1px solid rgba(239,68,68,0.25)' }}
          >
            <div className="w-11 h-11 rounded-xl flex items-center justify-center mb-4"
              style={{ background: 'rgba(239,68,68,0.1)' }}>
              <Trash2 size={22} className="text-red-400" />
            </div>
            <h3 className="font-display font-bold text-white text-lg mb-1 tracking-tight">Delete Product?</h3>
            <p className="text-[#5a5a5a] text-sm mb-5">
              Permanently remove <strong className="text-white">{deleteConfirm.name}</strong>. This cannot be undone.
            </p>
            <div className="flex gap-3">
              <button onClick={() => setDeleteConfirm(null)}
                className="flex-1 py-2.5 rounded-xl text-[#8a8a8a] hover:text-white transition-colors text-sm"
                style={{ background: '#1a1a1a', border: '1px solid #262626' }}>
                Cancel
              </button>
              <button onClick={() => handleDelete(deleteConfirm.id)}
                className="flex-1 py-2.5 rounded-xl font-semibold text-red-400 text-sm transition-colors"
                style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)' }}>
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
