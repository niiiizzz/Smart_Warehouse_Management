import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Warehouse, Eye, EyeOff, Truck, ArrowRight, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Login() {
  const navigate = useNavigate();
  const { login, register } = useAuth();
  const [mode,     setMode]     = useState('login');
  const [showPass, setShowPass] = useState(false);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState('');
  const [form,     setForm]     = useState({ name: '', email: '', password: '', role: 'staff' });

  const handleChange = (e) => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      if (mode === 'login') {
        await login(form.email, form.password);
        toast.success('Welcome back!');
      } else {
        await register(form.name, form.email, form.password, form.role);
        toast.success('Account created!');
      }
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (role) =>
    setForm(f => ({
      ...f,
      email:    role === 'admin' ? 'admin@wms.dev' : 'staff@wms.dev',
      password: role === 'admin' ? 'admin123'      : 'staff123',
    }));

  /* shared input class */
  const inputCls = `w-full px-4 py-3 rounded-xl text-sm text-white placeholder-[#3d3d3d]
    outline-none transition-all
    bg-[#1a1a1a] border border-[#2e2e2e]
    focus:border-[#F4B400]/50 focus:bg-[#F4B400]/[0.03]`;

  return (
    <div className="min-h-screen flex" style={{ background: '#0a0a0a' }}>

      {/* ── Left panel ──────────────────────────────────────── */}
      <div className="hidden lg:flex flex-1 flex-col justify-between p-12 relative overflow-hidden"
        style={{ background: '#111111', borderRight: '1px solid #1a1a1a' }}>

        {/* Ambient */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/3 left-1/4 w-72 h-72 rounded-full opacity-[0.08] blur-3xl"
            style={{ background: 'radial-gradient(circle, #F4B400 0%, transparent 70%)' }} />
        </div>

        {/* Logo */}
        <div className="relative flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl gradient-yellow flex items-center justify-center glow-yellow-sm">
            <Warehouse size={20} className="text-black" />
          </div>
          <span className="font-display font-bold text-white text-xl tracking-tight">Smart WMS</span>
        </div>

        {/* Hero copy */}
        <div className="relative">
          <div className="float-animation mb-8">
            <Truck size={72} className="forklift-icon" style={{ color: '#F4B400' }} />
          </div>

          <h2 className="font-display font-black text-5xl text-white leading-[1.1] mb-4 tracking-tight">
            Move more.<br />
            <span className="gradient-text">Know more.</span><br />
            Waste less.
          </h2>

          <p className="text-[#5a5a5a] text-base leading-relaxed max-w-xs">
            Your warehouse is alive. Track every movement, predict every shortage,
            and act before it's too late.
          </p>

          {/* Pill tags */}
          <div className="flex flex-wrap gap-2 mt-8">
            {['Real-time Inventory', 'ML Predictions', 'Azure Native', 'Role-Based Access'].map(f => (
              <span
                key={f}
                className="px-3 py-1.5 rounded-full text-[#F4B400] text-xs font-semibold"
                style={{ background: 'rgba(244,180,0,0.08)', border: '1px solid rgba(244,180,0,0.16)' }}
              >
                {f}
              </span>
            ))}
          </div>
        </div>

        <p className="relative text-[#3d3d3d] text-sm">© 2025 Smart WMS · Azure Cloud-Native</p>
      </div>

      {/* ── Right panel — form ───────────────────────────────── */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">

          {/* Mobile logo */}
          <div className="flex lg:hidden items-center gap-3 mb-8">
            <div className="w-9 h-9 rounded-xl gradient-yellow flex items-center justify-center glow-yellow-sm">
              <Warehouse size={18} className="text-black" />
            </div>
            <span className="font-display font-bold text-white text-lg">Smart WMS</span>
          </div>

          {/* Card */}
          <div
            className="rounded-2xl p-8"
            style={{ background: '#141414', border: '1px solid #222' }}
          >
            <h1 className="font-display font-bold text-2xl text-white mb-1 tracking-tight">
              {mode === 'login' ? 'Welcome back' : 'Create account'}
            </h1>
            <p className="text-[#5a5a5a] text-sm mb-6">
              {mode === 'login'
                ? 'Sign in to your WMS workspace'
                : 'Get started with Smart WMS'}
            </p>

            {/* Demo fill */}
            {mode === 'login' && (
              <div className="flex gap-2 mb-6">
                <button
                  onClick={() => fillDemo('admin')}
                  className="flex-1 py-2 rounded-xl text-xs font-semibold transition-colors"
                  style={{ background: 'rgba(244,180,0,0.07)', border: '1px solid rgba(244,180,0,0.18)', color: '#F4B400' }}
                >
                  Demo Admin
                </button>
                <button
                  onClick={() => fillDemo('staff')}
                  className="flex-1 py-2 rounded-xl text-xs font-semibold transition-colors"
                  style={{ background: 'rgba(96,165,250,0.07)', border: '1px solid rgba(96,165,250,0.18)', color: '#60a5fa' }}
                >
                  Demo Staff
                </button>
              </div>
            )}

            {/* Error */}
            {error && (
              <div
                className="flex items-center gap-2 px-4 py-3 rounded-xl text-red-400 text-sm mb-4"
                style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)' }}
              >
                <AlertCircle size={14} /> {error}
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === 'register' && (
                <div>
                  <label className="block text-[#b3b3b3] text-xs font-semibold uppercase tracking-wider mb-1.5">
                    Full Name
                  </label>
                  <input type="text" name="name" value={form.name} onChange={handleChange}
                    placeholder="John Doe" required className={inputCls} />
                </div>
              )}

              <div>
                <label className="block text-[#b3b3b3] text-xs font-semibold uppercase tracking-wider mb-1.5">
                  Email
                </label>
                <input type="email" name="email" value={form.email} onChange={handleChange}
                  placeholder="you@company.com" required className={inputCls} />
              </div>

              <div>
                <label className="block text-[#b3b3b3] text-xs font-semibold uppercase tracking-wider mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <input type={showPass ? 'text' : 'password'} name="password" value={form.password}
                    onChange={handleChange} placeholder="••••••••" required minLength={6}
                    className={inputCls + ' pr-12'} />
                  <button type="button" onClick={() => setShowPass(p => !p)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-[#5a5a5a] hover:text-white transition-colors">
                    {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              {mode === 'register' && (
                <div>
                  <label className="block text-[#b3b3b3] text-xs font-semibold uppercase tracking-wider mb-1.5">
                    Role
                  </label>
                  <select name="role" value={form.role} onChange={handleChange}
                    className="w-full px-4 py-3 rounded-xl bg-[#1a1a1a] border border-[#2e2e2e]
                               text-white outline-none text-sm focus:border-[#F4B400]/50 transition-all">
                    <option value="staff">Staff</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
              )}

              <button
                type="submit" disabled={loading}
                className="w-full gradient-yellow text-black py-3 rounded-xl font-bold
                           flex items-center justify-center gap-2 hover-lift glow-yellow-sm
                           disabled:opacity-60 disabled:cursor-not-allowed mt-2"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-black/20 border-t-black rounded-full animate-spin" />
                ) : (
                  <>
                    {mode === 'login' ? 'Sign In' : 'Create Account'}
                    <ArrowRight size={15} />
                  </>
                )}
              </button>
            </form>

            <p className="text-center text-[#5a5a5a] text-sm mt-6">
              {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
              <button
                onClick={() => { setMode(m => m === 'login' ? 'register' : 'login'); setError(''); }}
                className="font-semibold transition-colors hover:opacity-80"
                style={{ color: '#F4B400' }}
              >
                {mode === 'login' ? 'Sign up' : 'Sign in'}
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
