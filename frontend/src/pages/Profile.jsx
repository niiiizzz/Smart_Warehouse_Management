import { useState } from 'react';
import {
  User, Mail, Phone, Building2, Shield,
  Edit2, Save, X, Truck, LogOut
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

/* ── Shared input ──────────────────────────────────────────── */
const inp = `w-full px-4 py-2.5 rounded-xl text-sm text-white placeholder-[#3d3d3d]
  outline-none transition-all bg-[#111] border border-[#2a2a2a]
  focus:border-[#F4B400]/40 focus:bg-[#F4B400]/[0.02]`;

/* ── Static field display ──────────────────────────────────── */
const StaticField = ({ value }) => (
  <p
    className="text-[#b3b3b3] text-sm px-4 py-2.5 rounded-xl"
    style={{ background: '#111', border: '1px solid #1f1f1f' }}
  >
    {value || '—'}
  </p>
);

/* ── Label ─────────────────────────────────────────────────── */
const Label = ({ icon: Icon, children }) => (
  <label className="flex items-center gap-1.5 text-[#5a5a5a] text-xs font-semibold uppercase tracking-wider mb-1.5">
    {Icon && <Icon size={11} />}
    {children}
  </label>
);

export default function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    name:       user?.name       || '',
    phone:      user?.phone      || '',
    department: user?.department || '',
  });

  const handleSave = () => {
    toast.success('Profile updated (demo — no API call)');
    setEditing(false);
  };

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div className="max-w-2xl space-y-5 fade-up">
      <h1 className="font-display font-bold text-2xl text-white tracking-tight">Profile</h1>

      {/* ── Main card ──────────────────────────────────────── */}
      <div
        className="rounded-2xl p-6"
        style={{ background: '#141414', border: '1px solid rgba(244,180,0,0.14)' }}
      >
        {/* Avatar + meta row */}
        <div className="flex items-start gap-5 mb-6">
          {/* Avatar */}
          <div
            className="w-20 h-20 rounded-2xl gradient-yellow glow-yellow-sm
                       flex items-center justify-center text-black text-3xl font-display font-black flex-shrink-0"
          >
            {user?.name?.[0]?.toUpperCase() || 'U'}
          </div>

          <div className="flex-1">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="font-display font-bold text-xl text-white tracking-tight">{user?.name}</h2>
                <p className="text-[#5a5a5a] text-sm mt-0.5">{user?.email}</p>
                <div className="flex items-center gap-2 mt-2.5">
                  {/* Role badge */}
                  <span
                    className="px-2.5 py-0.5 rounded-full text-xs font-bold capitalize"
                    style={
                      user?.role === 'admin'
                        ? { background: 'rgba(244,180,0,0.1)', color: '#F4B400', border: '1px solid rgba(244,180,0,0.2)' }
                        : { background: 'rgba(96,165,250,0.1)', color: '#60a5fa', border: '1px solid rgba(96,165,250,0.2)' }
                    }
                  >
                    {user?.role}
                  </span>
                  {/* Live indicator */}
                  <div className="flex items-center gap-1.5 text-xs text-green-400">
                    <div className="w-1.5 h-1.5 rounded-full bg-green-400 pulse-dot" />
                    Active
                  </div>
                </div>
              </div>

              {/* Edit / Save actions */}
              {!editing ? (
                <button
                  onClick={() => setEditing(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[#8a8a8a] hover:text-white transition-colors text-sm"
                  style={{ background: '#1a1a1a', border: '1px solid #262626' }}
                >
                  <Edit2 size={13} /> Edit
                </button>
              ) : (
                <div className="flex gap-2">
                  <button
                    onClick={() => setEditing(false)}
                    className="p-1.5 rounded-xl text-[#5a5a5a] hover:text-white transition-colors"
                    style={{ background: '#1a1a1a', border: '1px solid #262626' }}
                  >
                    <X size={14} />
                  </button>
                  <button
                    onClick={handleSave}
                    className="flex items-center gap-1.5 gradient-yellow text-black px-3 py-1.5 rounded-xl text-sm font-bold"
                  >
                    <Save size={13} /> Save
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Forklift status strip */}
        <div
          className="flex items-center gap-4 mb-6 px-4 py-3 rounded-xl"
          style={{ background: 'rgba(244,180,0,0.05)', border: '1px solid rgba(244,180,0,0.12)' }}
        >
          <div className="float-animation">
            <Truck size={26} className="forklift-icon" style={{ color: '#F4B400' }} />
          </div>
          <div>
            <p className="text-sm font-semibold" style={{ color: '#F4B400' }}>Warehouse Operator</p>
            <p className="text-[#5a5a5a] text-xs">Smart WMS · Azure Cloud-Native Platform</p>
          </div>
          <div className="ml-auto text-right">
            <p className="text-white text-sm font-bold">All Systems</p>
            <p className="text-green-400 text-xs">Operational</p>
          </div>
        </div>

        {/* Field grid */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label icon={User}>Full Name</Label>
            {editing
              ? <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className={inp} />
              : <StaticField value={user?.name} />}
          </div>

          <div>
            <Label icon={Mail}>Email</Label>
            <StaticField value={user?.email} />
          </div>

          <div>
            <Label icon={Phone}>Phone</Label>
            {editing
              ? <input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                  placeholder="+91 98765 43210" className={inp} />
              : <StaticField value={user?.phone} />}
          </div>

          <div>
            <Label icon={Building2}>Department</Label>
            {editing
              ? <input value={form.department} onChange={e => setForm(f => ({ ...f, department: e.target.value }))}
                  placeholder="e.g. Operations" className={inp} />
              : <StaticField value={user?.department} />}
          </div>

          <div>
            <Label icon={Shield}>Role</Label>
            <StaticField value={user?.role} />
          </div>

          <div>
            <Label>Member Since</Label>
            <StaticField
              value={user?.createdAt
                ? new Date(user.createdAt).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })
                : 'Today'}
            />
          </div>
        </div>
      </div>

      {/* ── Danger zone ────────────────────────────────────── */}
      <div
        className="rounded-2xl p-5"
        style={{ background: '#141414', border: '1px solid rgba(239,68,68,0.14)' }}
      >
        <h3 className="font-display font-semibold text-white text-sm mb-4 tracking-tight">Session</h3>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-red-400 transition-colors"
          style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.18)' }}
        >
          <LogOut size={14} /> Sign Out
        </button>
      </div>
    </div>
  );
}
