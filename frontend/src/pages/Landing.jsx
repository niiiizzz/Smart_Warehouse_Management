import { useNavigate } from 'react-router-dom';
import {
  Warehouse, Truck, Package, BarChart3, Bell, Shield,
  ArrowRight, Zap, Globe, Star
} from 'lucide-react';

const features = [
  { icon: Package,   title: 'Smart Inventory',   desc: 'Real-time stock tracking with low-stock alerts and threshold management.' },
  { icon: Truck,     title: 'Order Management',  desc: 'Seamlessly process inbound and outbound orders with auto stock updates.' },
  { icon: BarChart3, title: 'Analytics & ML',    desc: 'Demand prediction powered by an intelligent rule-based restock engine.' },
  { icon: Bell,      title: 'Live Alerts',       desc: 'Instant notifications for critical stock events and restock recommendations.' },
  { icon: Shield,    title: 'Role-Based Access', desc: 'Admin and staff roles with JWT-secured endpoints and route guards.' },
  { icon: Globe,     title: 'Azure Native',      desc: 'Deployed on Azure App Service + Cosmos DB, CI/CD via GitHub Actions.' },
];

const stats = [
  { value: '99.9%', label: 'Uptime SLA' },
  { value: '<5s',   label: 'API Response' },
  { value: '26',    label: 'User Stories' },
  { value: '3',     label: 'Sprint Cycles' },
];

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen" style={{ background: '#0a0a0a' }}>
      {/* ── Ambient glow ── */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute -top-48 right-0 w-[600px] h-[600px] rounded-full opacity-[0.07] blur-3xl"
          style={{ background: 'radial-gradient(circle, #F4B400 0%, transparent 70%)' }}
        />
        <div
          className="absolute bottom-0 left-1/4 w-96 h-96 rounded-full opacity-[0.05] blur-3xl"
          style={{ background: 'radial-gradient(circle, #F4B400 0%, transparent 70%)' }}
        />
      </div>

      {/* ── Nav ── */}
      <nav
        className="relative z-10 flex items-center justify-between px-8 py-5 border-b"
        style={{ borderColor: '#1f1f1f' }}
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg gradient-yellow flex items-center justify-center glow-yellow-sm">
            <Warehouse size={18} className="text-black" />
          </div>
          <span className="font-display font-bold text-white text-lg tracking-tight">Smart WMS</span>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/login')}
            className="text-[#8a8a8a] hover:text-white transition-colors text-sm font-medium px-4 py-2"
          >
            Sign In
          </button>
          <button
            onClick={() => navigate('/login')}
            className="gradient-yellow text-black px-5 py-2 rounded-lg text-sm font-bold hover-lift glow-yellow-sm"
          >
            Get Started
          </button>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="relative z-10 max-w-5xl mx-auto px-8 pt-24 pb-16 text-center">
        <div
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[#F4B400] text-xs font-semibold tracking-wider mb-10 uppercase"
          style={{ background: 'rgba(244,180,0,0.08)', border: '1px solid rgba(244,180,0,0.18)' }}
        >
          <Zap size={12} />
          Azure Cloud-Native · React · Node.js · Cosmos DB
        </div>

        <h1 className="font-display font-black text-6xl md:text-7xl text-white leading-[1.05] mb-6 tracking-tight">
          Warehouse <br />
          <span className="gradient-text">Reimagined</span>
        </h1>

        <p className="text-[#8a8a8a] text-xl max-w-xl mx-auto mb-10 leading-relaxed">
          Smart inventory tracking, ML-powered demand predictions, and real-time alerts —
          all in one clean, industrial dashboard.
        </p>

        <div className="flex items-center justify-center gap-4 flex-wrap">
          <button
            onClick={() => navigate('/login')}
            className="flex items-center gap-2 gradient-yellow text-black px-8 py-3.5 rounded-xl font-bold text-base hover-lift glow-yellow"
          >
            Launch Dashboard <ArrowRight size={18} />
          </button>
          <button
            className="flex items-center gap-2 text-[#8a8a8a] hover:text-white px-8 py-3.5 rounded-xl font-semibold text-base transition-colors"
            style={{ background: '#1a1a1a', border: '1px solid #262626' }}
          >
            <Star size={16} style={{ color: '#F4B400' }} />
            View on GitHub
          </button>
        </div>

        {/* Demo credentials */}
        <div
          className="mt-10 inline-flex items-center gap-5 px-6 py-3 rounded-2xl text-sm"
          style={{ background: '#161616', border: '1px solid #222' }}
        >
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full" style={{ background: '#F4B400' }} />
            <span className="text-[#8a8a8a]">Admin: <span className="text-white font-mono">admin@wms.dev</span></span>
          </div>
          <div className="w-px h-4" style={{ background: '#2e2e2e' }} />
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-blue-400" />
            <span className="text-[#8a8a8a]">Staff: <span className="text-white font-mono">staff@wms.dev</span></span>
          </div>
          <div className="w-px h-4" style={{ background: '#2e2e2e' }} />
          <span className="text-[#5a5a5a]">Password: <span className="text-white font-mono">admin123</span></span>
        </div>
      </section>

      {/* ── Stats strip ── */}
      <div className="relative z-10 max-w-4xl mx-auto px-8 mb-16">
        <div
          className="rounded-2xl p-8"
          style={{ background: '#141414', border: '1px solid #1f1f1f' }}
        >
          <div className="grid grid-cols-4 gap-6">
            {stats.map((s, i) => (
              <div key={i} className="text-center">
                <p className="font-display font-black text-3xl gradient-text">{s.value}</p>
                <p className="text-[#5a5a5a] text-sm mt-1">{s.label}</p>
              </div>
            ))}
          </div>
          <div className="mt-7 pt-6 border-t border-[#1f1f1f] flex items-center gap-4">
            <div className="float-animation">
              <Truck size={44} className="forklift-icon" style={{ color: '#F4B400' }} />
            </div>
            <div>
              <p className="text-white font-semibold">All Systems Operational</p>
              <p className="text-[#5a5a5a] text-sm">Cosmos DB · Azure App Service · GitHub Actions CI/CD</p>
            </div>
            <div className="ml-auto flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-400 pulse-dot" />
              <span className="text-green-400 text-sm font-semibold">Live</span>
            </div>
          </div>
        </div>
      </div>

      {/* ── Feature grid ── */}
      <section className="relative z-10 max-w-5xl mx-auto px-8 pb-24">
        <h2 className="font-display font-bold text-3xl text-white text-center mb-2 tracking-tight">
          Everything a warehouse needs
        </h2>
        <p className="text-[#5a5a5a] text-center mb-10">
          7 epics · 26 user stories · built for production.
        </p>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map(({ icon: Icon, title, desc }, i) => (
            <div
              key={i}
              className="rounded-xl p-5 hover-lift group cursor-default"
              style={{ background: '#141414', border: '1px solid #1f1f1f' }}
            >
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center mb-4 transition-all"
                style={{ background: 'rgba(244,180,0,0.08)', border: '1px solid rgba(244,180,0,0.14)' }}
              >
                <Icon size={19} style={{ color: '#F4B400' }} />
              </div>
              <h3 className="font-display font-semibold text-white text-base mb-1.5">{title}</h3>
              <p className="text-[#5a5a5a] text-sm leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Footer ── */}
      <footer
        className="relative z-10 px-8 py-5 flex items-center justify-between border-t"
        style={{ borderColor: '#1a1a1a' }}
      >
        <div className="flex items-center gap-2">
          <Warehouse size={15} style={{ color: '#F4B400' }} />
          <span className="text-[#5a5a5a] text-sm">Smart WMS · Azure Cloud-Native</span>
        </div>
        <p className="text-[#3d3d3d] text-sm">React + Node.js + Cosmos DB</p>
      </footer>
    </div>
  );
}
