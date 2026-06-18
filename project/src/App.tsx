import { useState } from 'react';
import Sidebar from './components/Layout/Sidebar';
import Header from './components/Layout/Header';
import OverviewPage from './components/Overview/OverviewPage';
import ProductsPage from './components/Products/ProductsPage';
import OrdersPage from './components/Orders/OrdersPage';
import DiscountsPage from './components/Discounts/DiscountsPage';
import ContentPage from './components/Content/ContentPage';
import InventoryPage from './components/Inventory/InventoryPage';

export type Page = 'overview' | 'products' | 'orders' | 'discounts' | 'content' | 'inventory';

const PAGES: Record<Page, React.ComponentType> = {
  overview: OverviewPage,
  products: ProductsPage,
  orders: OrdersPage,
  discounts: DiscountsPage,
  content: ContentPage,
  inventory: InventoryPage,
};

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>('overview');
  const PageComponent = PAGES[currentPage];

  return (
    <div className="flex min-h-screen" style={{ background: '#050B14', color: 'white' }}>
      <Sidebar currentPage={currentPage} onNavigate={setCurrentPage} />
      <div className="flex-1 flex flex-col min-w-0">
        <Header currentPage={currentPage} />
        <main className="flex-1 overflow-y-auto">
          <PageComponent />
        </main>
      </div>
    </div>
  );
}
