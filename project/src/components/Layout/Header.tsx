import { Bell, Search } from 'lucide-react';
import type { Page } from '../../App';

const pageTitles: Record<Page, { title: string; subtitle: string }> = {
  overview: { title: 'Overview', subtitle: 'Platform analytics and key metrics' },
  products: { title: 'Product Catalog', subtitle: 'Manage your book collection' },
  orders: { title: 'Orders', subtitle: 'Track and manage customer orders' },
  discounts: { title: 'Discount Codes', subtitle: 'Manage promotions and offers' },
  content: { title: 'Content Manager', subtitle: 'Blog posts, trails, and editorials' },
  inventory: { title: 'Inventory Logs', subtitle: 'Stock change audit trail' },
};

interface HeaderProps {
  currentPage: Page;
}

export default function Header({ currentPage }: HeaderProps) {
  const { title, subtitle } = pageTitles[currentPage];
  return (
    <header className="h-16 flex items-center justify-between px-8 border-b flex-shrink-0 backdrop-blur-xl" style={{ background: 'rgba(11, 19, 43, 0.55)', borderColor: 'rgba(212, 175, 55, 0.22)', zIndex: 9 }}>
      <div>
        <h1 className="text-base font-semibold tracking-wide" style={{ color: 'rgba(255,255,255,0.95)' }}>{title}</h1>
        <p className="text-xs" style={{ color: 'rgba(255,255,255,0.38)' }}>{subtitle}</p>
      </div>
      <div className="flex items-center gap-4">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 transition-colors duration-300" style={{ color: 'rgba(255,255,255,0.3)' }} />
          <input
            type="text"
            placeholder="Search..."
            className="pl-9 pr-4 py-1.5 text-xs rounded-lg outline-none transition-all duration-300 focus:pl-10"
            style={{
              background: 'rgba(5, 11, 20, 0.45)',
              border: '1px solid rgba(212, 175, 55, 0.22)',
              color: 'rgba(255,255,255,0.85)',
              width: '190px',
            }}
          />
        </div>
        <button className="w-8 h-8 flex items-center justify-center rounded-lg relative transition-all duration-300 hover:bg-white/[0.04] border border-transparent hover:border-[#D4AF37]/25">
          <Bell size={15} style={{ color: 'rgba(255,255,255,0.5)' }} />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full shadow-[0_0_8px_#D4AF37]" style={{ background: '#D4AF37' }} />
        </button>
      </div>
    </header>
  );
}
