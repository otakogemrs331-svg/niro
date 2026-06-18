import { useEffect, useState } from 'react';
import { fetchAnalytics, fetchProducts } from '../../lib/api';
import type { AnalyticsData, OrderStatus, Product } from '../../types';
import { TrendingUp, ShoppingCart, AlertTriangle, DollarSign, Package } from 'lucide-react';
import TiltCard from '../Layout/TiltCard';

const STATUS_COLORS: Record<OrderStatus, string> = {
  pending: '#F59E0B',
  paid: '#3B82F6',
  shipped: '#10B981',
  cancelled: '#EF4444',
};

const STATUS_GLOWS: Record<OrderStatus, string> = {
  pending: 'rgba(245, 158, 11, 0.25)',
  paid: 'rgba(59, 130, 246, 0.25)',
  shipped: 'rgba(16, 185, 129, 0.25)',
  cancelled: 'rgba(239, 68, 68, 0.25)',
};

export default function OverviewPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics().then(d => { setData(d); setLoading(false); });
  }, []);

  if (loading) return <PageSkeleton />;
  if (!data) return null;

  const maxRevenue = Math.max(...data.revenueByDay.map(d => d.revenue), 1);

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KPICard
          icon={<DollarSign size={18} />}
          label="Total Revenue"
          value={`$${data.totalRevenue.toFixed(2)}`}
          accent="#D4AF37"
        />
        <KPICard
          icon={<ShoppingCart size={18} />}
          label="Total Orders"
          value={String(data.orderCount)}
          accent="#3B82F6"
        />
        <KPICard
          icon={<TrendingUp size={18} />}
          label="Pending Orders"
          value={String(data.pendingOrders)}
          accent="#F59E0B"
        />
        <KPICard
          icon={<AlertTriangle size={18} />}
          label="Low Stock Items"
          value={String(data.lowStockProducts)}
          accent="#EF4444"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Revenue Chart */}
        <div className="glass-pane col-span-2 rounded-xl p-6 shadow-gold-glow flex flex-col justify-between">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-sm font-semibold tracking-wide text-white/90">Revenue Trend</h3>
              <p className="text-xs mt-0.5 text-white/40">Last 14 days of active orders</p>
            </div>
            <span className="text-xs px-3 py-1 rounded-full font-medium border border-[#D4AF37]/25 shadow-[0_0_10px_rgba(212,175,55,0.08)]" style={{ background: 'rgba(212, 175, 55, 0.1)', color: '#D4AF37' }}>
              Last 14 Days
            </span>
          </div>
          <div className="w-full mt-2">
            <RevenueAreaChart data={data.revenueByDay} maxRevenue={maxRevenue} />
          </div>
        </div>

        {/* Orders by Status */}
        <div className="glass-pane rounded-xl p-6 shadow-gold-glow">
          <h3 className="text-sm font-semibold mb-1 tracking-wide text-white/90">Order Status</h3>
          <p className="text-xs mb-6 text-white/40">Distribution overview</p>
          <div className="space-y-5">
            {data.ordersByStatus.map(({ status, count }) => {
              const total = data.orderCount || 1;
              const pct = Math.round((count / total) * 100);
              const color = STATUS_COLORS[status as OrderStatus];
              const glow = STATUS_GLOWS[status as OrderStatus];
              return (
                <div key={status}>
                  <div className="flex justify-between items-center mb-1.5">
                    <span className="text-xs capitalize font-medium text-white/70">{status}</span>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full border border-transparent" style={{ color, background: glow }}>{count}</span>
                  </div>
                  <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{
                        width: `${pct}%`,
                        background: `linear-gradient(90deg, ${color} 0%, ${color}aa 100%)`,
                        boxShadow: `0 0 8px ${color}`
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Low Stock Alert */}
      <div className="rounded-xl p-6" style={{ background: 'rgba(239,68,68,0.03)', border: '1px solid rgba(239,68,68,0.22)', boxShadow: '0 8px 32px 0 rgba(239,68,68,0.05)' }}>
        <div className="flex items-center gap-3 mb-5">
          <Package size={16} className="animate-pulse" style={{ color: '#EF4444' }} />
          <h3 className="text-sm font-semibold tracking-wide text-white/90">Low Stock Alerts</h3>
          <span className="text-xs px-2.5 py-0.5 rounded-full font-medium" style={{ background: 'rgba(239,68,68,0.15)', color: '#EF4444', border: '1px solid rgba(239,68,68,0.2)' }}>
            Action Required
          </span>
        </div>
        <LowStockTable />
      </div>
    </div>
  );
}

function RevenueAreaChart({ data, maxRevenue }: { data: { date: string; revenue: number }[]; maxRevenue: number }) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-44 text-white/20">
        <p className="text-sm">No revenue data available</p>
      </div>
    );
  }

  // Dimension coordinates (responsive grid coordinates)
  const width = 600;
  const height = 150;
  const paddingX = 25;
  const paddingY = 20;

  const points = data.map((d, i) => {
    const x = paddingX + (i / (data.length - 1)) * (width - 2 * paddingX);
    const heightPct = d.revenue / maxRevenue;
    const y = height - paddingY - heightPct * (height - 2 * paddingY);
    return { x, y, date: d.date, revenue: d.revenue };
  });

  const strokePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  const fillPath = `${strokePath} L ${points[points.length - 1].x.toFixed(1)} ${(height - paddingY).toFixed(1)} L ${points[0].x.toFixed(1)} ${(height - paddingY).toFixed(1)} Z`;

  return (
    <div className="relative w-full">
      {/* Tooltip */}
      <div className="absolute top-[-36px] right-0 pointer-events-none transition-all duration-300">
        {hoveredIdx !== null ? (
          <div className="px-2.5 py-1 rounded bg-[#D4AF37] text-black font-bold text-xs shadow-[0_0_20px_rgba(212,175,55,0.45)] flex items-center gap-1.5 animate-fadeIn">
            <span>{new Date(points[hoveredIdx].date + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
            <span className="w-1.5 h-1.5 rounded-full bg-black/40" />
            <span>${points[hoveredIdx].revenue.toFixed(0)}</span>
          </div>
        ) : (
          <span className="text-[10px] text-white/25 italic">Hover points for ledger detail</span>
        )}
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-44 overflow-visible" preserveAspectRatio="none">
        <defs>
          <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#D4AF37" stopOpacity="0.25" />
            <stop offset="60%" stopColor="#D4AF37" stopOpacity="0.05" />
            <stop offset="100%" stopColor="#050B14" stopOpacity="0" />
          </linearGradient>
          <filter id="goldGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="4" stdDeviation="5" floodColor="#D4AF37" floodOpacity="0.45" />
          </filter>
        </defs>

        {/* Grid lines */}
        {[0.25, 0.5, 0.75, 1].map((ratio, i) => {
          const yVal = height - paddingY - ratio * (height - 2 * paddingY);
          return (
            <line
              key={i}
              x1={paddingX}
              y1={yVal}
              x2={width - paddingX}
              y2={yVal}
              stroke="rgba(212,175,55,0.06)"
              strokeWidth="1"
            />
          );
        })}

        {/* Chart fill */}
        <path d={fillPath} fill="url(#areaGrad)" />

        {/* Stroke path */}
        <path
          d={strokePath}
          fill="none"
          stroke="#D4AF37"
          strokeWidth="2.5"
          filter="url(#goldGlow)"
        />

        {/* Guide lines & Pulsing points */}
        {hoveredIdx !== null && (
          <>
            <line
              x1={points[hoveredIdx].x}
              y1={paddingY}
              x2={points[hoveredIdx].x}
              y2={height - paddingY}
              stroke="rgba(212, 175, 55, 0.4)"
              strokeWidth="1.5"
              strokeDasharray="4,4"
            />
            <circle
              cx={points[hoveredIdx].x}
              cy={points[hoveredIdx].y}
              r="7"
              fill="rgba(212, 175, 55, 0.2)"
              stroke="#D4AF37"
              strokeWidth="2"
              className="animate-ping"
            />
            <circle
              cx={points[hoveredIdx].x}
              cy={points[hoveredIdx].y}
              r="4.5"
              fill="#D4AF37"
              stroke="#050B14"
              strokeWidth="1.5"
            />
          </>
        )}

        {/* Dynamic click regions for hover */}
        {points.map((p, idx) => (
          <g key={idx}>
            <circle
              cx={p.x}
              cy={p.y}
              r="3"
              fill={hoveredIdx === idx ? '#D4AF37' : '#0b132b'}
              stroke="#D4AF37"
              strokeWidth="1.5"
              className="transition-all duration-200"
            />
            {/* Invisible larger hover trigger area */}
            <rect
              x={p.x - 10}
              y={0}
              width={20}
              height={height}
              fill="transparent"
              className="cursor-pointer"
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
            />
          </g>
        ))}

        {/* Alternate Axis Labels */}
        {points.map((p, idx) => {
          if (idx % 2 !== 0 && idx !== points.length - 1) return null;
          const label = new Date(p.date + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
          return (
            <text
              key={idx}
              x={p.x}
              y={height - 2}
              fill="rgba(255, 255, 255, 0.3)"
              fontSize="8"
              textAnchor="middle"
              className="pointer-events-none font-medium"
            >
              {label}
            </text>
          );
        })}
      </svg>
    </div>
  );
}

function LowStockTable() {
  const [products, setProducts] = useState<Pick<Product, 'name' | 'stock' | 'author'>[]>([]);
  useEffect(() => {
    fetchProducts().then(ps => {
      setProducts(ps.filter(p => p.stock < 10).map(p => ({ name: p.name, stock: p.stock, author: p.author })));
    });
  }, []);

  if (products.length === 0) return <p className="text-xs text-white/40">All products are adequately stocked.</p>;
  return (
    <div className="space-y-2">
      {products.map(p => (
        <div key={p.name} className="flex items-center justify-between py-3 px-4 rounded-lg transition-colors hover:bg-white/[0.02] border border-white/[0.03]" style={{ background: 'rgba(255,255,255,0.01)' }}>
          <div>
            <p className="text-sm font-medium text-white/85">{p.name}</p>
            <p className="text-xs text-white/35">by {p.author}</p>
          </div>
          <span className={`text-xs font-bold px-3 py-1 rounded-full border ${p.stock === 0 ? 'bg-red-500/10 text-red-400 border-red-500/20 shadow-[0_0_10px_rgba(239,68,68,0.1)]' : 'bg-amber-500/10 text-amber-400 border-amber-500/20 shadow-[0_0_10px_rgba(245,158,11,0.1)]'}`}>
            {p.stock === 0 ? 'Out of Stock' : `${p.stock} left`}
          </span>
        </div>
      ))}
    </div>
  );
}

interface KPICardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  accent: string;
}

function KPICard({ icon, label, value, accent }: KPICardProps) {
  return (
    <TiltCard className="glass-pane rounded-xl p-5 hover-elevate cursor-pointer flex flex-col justify-between h-32" style={{ borderColor: `${accent}35` }}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-medium text-white/40">{label}</span>
        <div className="w-8 h-8 rounded-lg flex items-center justify-center border" style={{ background: `${accent}15`, color: accent, borderColor: `${accent}25` }}>
          {icon}
        </div>
      </div>
      <div>
        <p className="text-2xl font-bold tracking-tight text-white/90" style={{ textShadow: `0 0 15px ${accent}25` }}>{value}</p>
        <div className="w-12 h-0.5 mt-2 rounded" style={{ background: accent }} />
      </div>
    </TiltCard>
  );
}

function PageSkeleton() {
  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-32 rounded-xl animate-pulse border border-white/[0.05]" style={{ background: 'rgba(255,255,255,0.03)' }} />
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 h-64 rounded-xl animate-pulse border border-white/[0.05]" style={{ background: 'rgba(255,255,255,0.03)' }} />
        <div className="h-64 rounded-xl animate-pulse border border-white/[0.05]" style={{ background: 'rgba(255,255,255,0.03)' }} />
      </div>
    </div>
  );
}
