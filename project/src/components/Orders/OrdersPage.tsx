import { useEffect, useState } from 'react';
import { fetchOrders, fetchOrderItems, updateOrderStatus } from '../../lib/api';
import type { Order, OrderItem, OrderStatus } from '../../types';
import { X, ChevronDown, Eye, Package } from 'lucide-react';

const STATUS_STYLES: Record<OrderStatus, { bg: string; text: string; label: string }> = {
  pending:   { bg: 'rgba(245,158,11,0.15)', text: '#F59E0B', label: 'Pending' },
  paid:      { bg: 'rgba(59,130,246,0.15)', text: '#3B82F6', label: 'Paid' },
  shipped:   { bg: 'rgba(16,185,129,0.15)', text: '#10B981', label: 'Shipped' },
  cancelled: { bg: 'rgba(239,68,68,0.15)',  text: '#EF4444', label: 'Cancelled' },
};

const ALL_STATUSES: OrderStatus[] = ['pending', 'paid', 'shipped', 'cancelled'];

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [itemsLoading, setItemsLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'all'>('all');

  useEffect(() => {
    fetchOrders().then(os => { setOrders(os); setLoading(false); });
  }, []);

  async function openSlideOver(order: Order) {
    setSelectedOrder(order);
    setItemsLoading(true);
    const items = await fetchOrderItems(order.id);
    setOrderItems(items);
    setItemsLoading(false);
  }

  async function handleStatusChange(orderId: string, newStatus: OrderStatus) {
    await updateOrderStatus(orderId, newStatus);
    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
    if (selectedOrder?.id === orderId) {
      setSelectedOrder(prev => prev ? { ...prev, status: newStatus } : prev);
    }
  }

  const filtered = statusFilter === 'all' ? orders : orders.filter(o => o.status === statusFilter);

  if (loading) return <div className="p-8"><div className="h-64 rounded-xl animate-pulse" style={{ background: 'rgba(255,255,255,0.04)' }} /></div>;

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <p className="text-xs text-white/40">{orders.length} total orders</p>
        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
          {(['all', ...ALL_STATUSES] as const).map(s => {
            const active = statusFilter === s;
            const isAll = s === 'all';
            const statusStyle = isAll ? null : STATUS_STYLES[s as OrderStatus];
            return (
              <button
                key={s}
                onClick={() => setStatusFilter(s)}
                className="text-xs px-3.5 py-1.5 rounded-lg font-semibold capitalize transition-all duration-300 border"
                style={{
                  background: active 
                    ? (isAll ? '#D4AF37' : statusStyle!.bg) 
                    : 'rgba(5, 11, 20, 0.35)',
                  color: active 
                    ? (isAll ? '#050B14' : statusStyle!.text) 
                    : 'rgba(255, 255, 255, 0.55)',
                  borderColor: active 
                    ? (isAll ? '#D4AF37' : statusStyle!.text) 
                    : 'rgba(212, 175, 55, 0.18)',
                  boxShadow: active 
                    ? `0 0 12px ${isAll ? 'rgba(212, 175, 55, 0.25)' : statusStyle!.text + '25'}` 
                    : 'none'
                }}
              >
                {s}
              </button>
            );
          })}
        </div>
      </div>

      <div className="glass-pane rounded-xl overflow-hidden shadow-gold-glow">
        <table className="w-full">
          <thead>
            <tr style={{ background: 'rgba(11, 19, 43, 0.5)', borderBottom: '1px solid rgba(212, 175, 55, 0.25)' }}>
              {['Order ID', 'Customer', 'Date', 'Total', 'Status', 'Destination', ''].map(h => (
                <th key={h} className="text-left px-4 py-3.5 text-xs font-semibold uppercase tracking-wider text-white/45">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((o, idx) => {
              const style = STATUS_STYLES[o.status];
              return (
                <tr key={o.id} className="transition-colors duration-150 hover:bg-white/[0.02]" style={{ borderBottom: idx < filtered.length - 1 ? '1px solid rgba(212, 175, 55, 0.12)' : 'none' }}>
                  <td className="px-4 py-3.5">
                    <span className="text-xs font-mono text-white/50">#{o.id.slice(0, 8).toUpperCase()}</span>
                  </td>
                  <td className="px-4 py-3.5 text-sm font-medium text-white/80">
                    {o.profile?.full_name ?? 'Guest'}
                  </td>
                  <td className="px-4 py-3.5 text-sm text-white/45">
                    {new Date(o.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </td>
                  <td className="px-4 py-3.5 text-sm font-bold text-white/85">
                    ${Number(o.total_amount).toFixed(2)}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="relative inline-block">
                      <select
                        value={o.status}
                        onChange={e => handleStatusChange(o.id, e.target.value as OrderStatus)}
                        className="appearance-none text-xs font-semibold px-3 py-1 pr-7 rounded-full cursor-pointer outline-none transition-all duration-300 border"
                        style={{ 
                          background: style.bg, 
                          color: style.text, 
                          borderColor: style.text + '30',
                          boxShadow: `0 0 10px ${style.text}10`
                        }}
                      >
                        {ALL_STATUSES.map(s => (
                          <option key={s} value={s} style={{ background: '#0B132B', color: 'rgba(255, 255, 255, 0.8)' }}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                        ))}
                      </select>
                      <ChevronDown size={10} className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: style.text }} />
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-sm text-white/45">
                    {o.shipping_city}, {o.shipping_country}
                  </td>
                  <td className="px-4 py-3.5">
                    <button onClick={() => openSlideOver(o)} className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg border border-transparent hover:border-[#D4AF37]/20 transition-all hover:bg-white/[0.04]" style={{ color: 'rgba(255,255,255,0.5)' }}>
                      <Eye size={13} /> View
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="flex items-center justify-center py-16">
            <p className="text-sm text-white/30">No orders matching this filter.</p>
          </div>
        )}
      </div>

      {/* Slide-Over: Order Items */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex">
          <div className="flex-1 bg-black/60 backdrop-blur-sm transition-all" onClick={() => setSelectedOrder(null)} />
          <div className="w-[480px] h-full flex flex-col overflow-y-auto shadow-2xl backdrop-blur-xl" style={{ background: 'rgba(11, 19, 43, 0.92)', borderLeft: '1px solid rgba(212, 175, 55, 0.35)' }}>
            <div className="flex items-center justify-between px-6 py-5 border-b sticky top-0" style={{ background: 'rgba(11, 19, 43, 0.95)', borderColor: 'rgba(212, 175, 55, 0.22)', zIndex: 1 }}>
              <div>
                <h2 className="text-base font-semibold text-white/90">Order Details</h2>
                <p className="text-xs mt-0.5 font-mono text-white/35">#{selectedOrder.id.slice(0, 8).toUpperCase()}</p>
              </div>
              <button onClick={() => setSelectedOrder(null)} className="p-1.5 rounded-md hover:bg-white/5 border border-transparent hover:border-white/10 transition-all" style={{ color: 'rgba(255,255,255,0.4)' }}><X size={16} /></button>
            </div>

            <div className="px-6 py-5 space-y-6">
              {/* Status + Totals */}
              <div className="glass-pane rounded-xl p-4 space-y-3" style={{ background: 'rgba(5, 11, 20, 0.35)', borderColor: 'rgba(212, 175, 55, 0.18)' }}>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-white/40">Status</span>
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full border border-transparent capitalize" style={{ background: STATUS_STYLES[selectedOrder.status].bg, color: STATUS_STYLES[selectedOrder.status].text }}>
                    {selectedOrder.status}
                  </span>
                </div>
                <div className="flex justify-between"><span className="text-xs text-white/40">Subtotal</span><span className="text-xs text-white/75">${Number(selectedOrder.subtotal).toFixed(2)}</span></div>
                {Number(selectedOrder.discount_amount) > 0 && (
                  <div className="flex justify-between"><span className="text-xs text-white/40">Discount</span><span className="text-xs text-emerald-400">-${Number(selectedOrder.discount_amount).toFixed(2)}</span></div>
                )}
                <div className="flex justify-between"><span className="text-xs text-white/40">Tax</span><span className="text-xs text-white/75">${Number(selectedOrder.tax).toFixed(2)}</span></div>
                <div className="flex justify-between"><span className="text-xs text-white/40">Shipping</span><span className="text-xs text-white/75">${Number(selectedOrder.shipping).toFixed(2)}</span></div>
                <div className="flex justify-between pt-2.5 border-t" style={{ borderColor: 'rgba(212, 175, 55, 0.15)' }}>
                  <span className="text-sm font-semibold text-white/80">Total</span>
                  <span className="text-sm font-bold text-[#D4AF37]" style={{ textShadow: '0 0 10px rgba(212,175,55,0.2)' }}>${Number(selectedOrder.total_amount).toFixed(2)}</span>
                </div>
              </div>

              {/* Shipping Address */}
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider mb-3 text-white/35">Shipping Address</h3>
                <div className="glass-pane rounded-xl p-4" style={{ background: 'rgba(5, 11, 20, 0.35)', borderColor: 'rgba(212, 175, 55, 0.18)' }}>
                  <p className="text-sm text-white/75">{selectedOrder.shipping_address_line1}</p>
                  {selectedOrder.shipping_address_line2 && <p className="text-sm text-white/60">{selectedOrder.shipping_address_line2}</p>}
                  <p className="text-sm text-white/60">{selectedOrder.shipping_city}, {selectedOrder.shipping_state} {selectedOrder.shipping_postal_code}</p>
                  <p className="text-sm text-white/60">{selectedOrder.shipping_country}</p>
                </div>
              </div>

              {/* Order Items */}
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider mb-3 text-white/35">Order Items</h3>
                {itemsLoading ? (
                  <div className="space-y-2">
                    {[1, 2].map(i => <div key={i} className="h-16 rounded-xl animate-pulse border border-white/[0.05]" style={{ background: 'rgba(255,255,255,0.03)' }} />)}
                  </div>
                ) : orderItems.length === 0 ? (
                  <p className="text-sm text-white/30">No items found.</p>
                ) : (
                  <div className="space-y-2">
                    {orderItems.map(item => (
                      <div key={item.id} className="flex items-center gap-3 p-3 rounded-xl border" style={{ background: 'rgba(5, 11, 20, 0.35)', borderColor: 'rgba(212, 175, 55, 0.18)' }}>
                        {item.product?.images?.[0] ? (
                          <img src={item.product.images[0]} alt="" className="w-10 h-10 rounded-lg object-cover flex-shrink-0 border border-white/10" />
                        ) : (
                          <div className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 border border-white/5" style={{ background: 'rgba(255,255,255,0.04)' }}>
                            <Package size={14} style={{ color: 'rgba(255,255,255,0.2)' }} />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-white/85 truncate">{item.product?.name ?? 'Unknown Product'}</p>
                          <p className="text-xs text-white/35">{item.product?.author ?? '—'}</p>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <p className="text-sm font-semibold text-white/80">${Number(item.price_at_purchase).toFixed(2)}</p>
                          <p className="text-xs text-white/35">×{item.quantity}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
