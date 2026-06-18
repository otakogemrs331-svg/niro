import type { Page } from '../../App';
import {
  LayoutDashboard, Package, ShoppingCart, Tag, BookOpen,
  BarChart3, Leaf, ChevronRight, type LucideIcon
} from 'lucide-react';

interface NavItem {
  id: Page;
  label: string;
  icon: LucideIcon;
}

const navItems: NavItem[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'products', label: 'Product Catalog', icon: Package },
  { id: 'orders', label: 'Orders', icon: ShoppingCart },
  { id: 'discounts', label: 'Discount Codes', icon: Tag },
  { id: 'content', label: 'Content Manager', icon: BookOpen },
  { id: 'inventory', label: 'Inventory Logs', icon: BarChart3 },
];

interface SidebarProps {
  currentPage: Page;
  onNavigate: (page: Page) => void;
}

export default function Sidebar({ currentPage, onNavigate }: SidebarProps) {
  return (
    <aside className="w-64 min-h-screen flex flex-col backdrop-blur-xl" style={{ background: 'rgba(11, 19, 43, 0.65)', borderRight: '1px solid rgba(212, 175, 55, 0.3)', zIndex: 10 }}>
      {/* Brand */}
      <div className="px-6 py-7 border-b" style={{ borderColor: 'rgba(212, 175, 55, 0.2)' }}>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(212,175,55,0.3)]" style={{ background: 'linear-gradient(135deg, #D4AF37 0%, #a88a25 100%)' }}>
            <Leaf size={18} className="text-black" />
          </div>
          <div>
            <p className="font-semibold text-sm leading-tight tracking-wider" style={{ color: '#D4AF37', textShadow: '0 0 10px rgba(212,175,55,0.2)' }}>Nature & Narrative</p>
            <p className="text-xs mt-0.5" style={{ color: 'rgba(255,255,255,0.35)' }}>Admin Console</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-5 space-y-1">
        {navItems.map(item => {
          const Icon = item.icon;
          const active = currentPage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-300 group relative ${
                active ? 'btn-gold-glow shadow-[inset_0_0_8px_rgba(212,175,55,0.1),0_4px_12px_rgba(0,0,0,0.2)]' : 'hover:bg-white/[0.03] hover:translate-x-1'
              }`}
              style={{
                background: active ? 'rgba(212, 175, 55, 0.12)' : 'transparent',
                color: active ? '#D4AF37' : 'rgba(255, 255, 255, 0.6)',
                border: active ? '1px solid rgba(212, 175, 55, 0.3)' : '1px solid transparent',
              }}
            >
              {active && (
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-5 rounded-full" style={{ background: '#D4AF37', boxShadow: '0 0 8px #D4AF37' }} />
              )}
              <Icon size={16} className={`flex-shrink-0 transition-colors duration-300 ${active ? 'text-[#D4AF37]' : 'text-white/45 group-hover:text-white/80'}`} />
              <span className="flex-1 text-left">{item.label}</span>
              {active && <ChevronRight size={12} style={{ color: '#D4AF37' }} />}
            </button>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-5 py-5 border-t" style={{ borderColor: 'rgba(212, 175, 55, 0.2)' }}>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border border-[#D4AF37]/30" style={{ background: 'rgba(212, 175, 55, 0.15)', color: '#D4AF37' }}>
            EV
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium truncate" style={{ color: 'rgba(255,255,255,0.85)' }}>Eleanor Voss</p>
            <p className="text-xs truncate" style={{ color: 'rgba(255,255,255,0.35)' }}>Administrator</p>
          </div>
        </div>
      </div>
    </aside>
  );
}
