import { useEffect, useState } from 'react';
import { fetchInventoryLogs, fetchProducts, createInventoryLog } from '../../lib/api';
import type { InventoryLog, Product } from '../../types';
import { Plus, X, TrendingUp, TrendingDown, Minus, ChevronDown } from 'lucide-react';
import { Field, Input, Select } from '../Products/ProductsPage';
import TiltCard from '../Layout/TiltCard';

export default function InventoryPage() {
  const [logs, setLogs] = useState<InventoryLog[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [panelOpen, setPanelOpen] = useState(false);
  const [form, setForm] = useState({ product_id: '', change_amount: '', reason: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [productFilter, setProductFilter] = useState('');

  useEffect(() => {
    Promise.all([fetchInventoryLogs(), fetchProducts()]).then(([ls, ps]) => {
      setLogs(ls);
      setProducts(ps);
      setLoading(false);
    });
  }, []);

  function validate(): boolean {
    const e: Record<string, string> = {};
    if (!form.product_id) e.product_id = 'Required';
    if (!form.change_amount.trim() || isNaN(Number(form.change_amount)) || Number(form.change_amount) === 0) e.change_amount = 'Must be a non-zero integer';
    if (!form.reason.trim()) e.reason = 'Required';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSave() {
    if (!validate()) return;
    setSaving(true);
    try {
      const log = await createInventoryLog({
        product_id: form.product_id,
        change_amount: Number(form.change_amount),
        reason: form.reason.trim(),
        created_by: null,
      });
      const enriched = { ...log, product: products.find(p => p.id === form.product_id) };
      setLogs(prev => [enriched, ...prev]);
      // Update product stock in local list
      setProducts(prev => prev.map(p => p.id === form.product_id
        ? { ...p, stock: Math.max(0, p.stock + Number(form.change_amount)) }
        : p
      ));
      setPanelOpen(false);
      setForm({ product_id: '', change_amount: '', reason: '' });
    } finally {
      setSaving(false);
    }
  }

  const filtered = productFilter ? logs.filter(l => l.product_id === productFilter) : logs;

  if (loading) return <div className="p-8 max-w-7xl mx-auto"><div className="h-64 rounded-xl animate-pulse border border-white/[0.05]" style={{ background: 'rgba(255,255,255,0.03)' }} /></div>;

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <p className="text-xs text-white/40">{logs.length} log entries</p>
          <div className="relative">
            <Select value={productFilter} onChange={e => setProductFilter(e.target.value)} style={{ width: '200px', paddingRight: '2rem', fontSize: '0.75rem', paddingTop: '0.375rem', paddingBottom: '0.375rem' }}>
              <option value="">All products</option>
              {products.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </Select>
            <ChevronDown size={11} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'rgba(255,255,255,0.3)' }} />
          </div>
        </div>
        <button onClick={() => { setForm({ product_id: '', change_amount: '', reason: '' }); setErrors({}); setPanelOpen(true); }} className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold btn-gold-solid hover:opacity-90">
          <Plus size={15} /> Log Change
        </button>
      </div>

      {/* Stock Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {products.slice(0, 4).map(p => (
          <TiltCard key={p.id} className="glass-pane rounded-xl p-4 hover-elevate cursor-pointer flex flex-col justify-between" style={{ borderColor: p.stock === 0 ? 'rgba(239,68,68,0.35)' : p.stock < 10 ? 'rgba(245,158,11,0.3)' : 'rgba(212, 175, 55, 0.22)' }}>
            <p className="text-xs truncate mb-1 text-white/45">{p.name}</p>
            <p className={`text-2xl font-bold ${p.stock === 0 ? 'text-red-400' : p.stock < 10 ? 'text-amber-400' : 'text-emerald-400'}`} style={{ textShadow: p.stock === 0 ? '0 0 10px rgba(239,68,68,0.2)' : p.stock < 10 ? '0 0 10px rgba(245,158,11,0.2)' : '0 0 10px rgba(16,185,129,0.1)' }}>{p.stock}</p>
            <p className="text-xs mt-1 text-white/25">units in stock</p>
          </TiltCard>
        ))}
      </div>

      {/* Log Table */}
      <div className="glass-pane rounded-xl overflow-hidden shadow-gold-glow">
        <table className="w-full">
          <thead>
            <tr style={{ background: 'rgba(11, 19, 43, 0.5)', borderBottom: '1px solid rgba(212, 175, 55, 0.25)' }}>
              {['Timestamp', 'Product', 'Change', 'Reason', 'Logged By'].map(h => (
                <th key={h} className="text-left px-4 py-3.5 text-xs font-semibold uppercase tracking-wider text-white/45">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map((log, idx) => {
              const isPositive = log.change_amount > 0;
              const isZero = log.change_amount === 0;
              return (
                <tr key={log.id} className="transition-colors duration-150 hover:bg-white/[0.02]" style={{ borderBottom: idx < filtered.length - 1 ? '1px solid rgba(212, 175, 55, 0.12)' : 'none' }}>
                  <td className="px-4 py-3.5 text-xs font-mono text-white/45">
                    {new Date(log.created_at).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                  </td>
                  <td className="px-4 py-3.5">
                    <p className="text-sm font-semibold text-white/80">{log.product?.name ?? 'Unknown'}</p>
                    <p className="text-xs text-white/35">by {log.product?.author ?? ''}</p>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-1.5">
                      {isZero ? <Minus size={13} style={{ color: 'rgba(255,255,255,0.3)' }} /> : isPositive ? <TrendingUp size={13} style={{ color: '#10B981' }} /> : <TrendingDown size={13} style={{ color: '#EF4444' }} />}
                      <span className={`text-sm font-bold ${isZero ? 'text-white/40' : isPositive ? 'text-emerald-400' : 'text-red-400'}`}>
                        {isPositive ? '+' : ''}{log.change_amount}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-sm max-w-xs text-white/60">
                    <span className="truncate block">{log.reason}</span>
                  </td>
                  <td className="px-4 py-3.5 text-sm text-white/45">
                    {log.creator?.full_name ?? 'System'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="flex items-center justify-center py-16">
            <p className="text-sm text-white/30">No inventory changes found.</p>
          </div>
        )}
      </div>

      {/* Log Entry Panel */}
      {panelOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div className="flex-1 bg-black/60 backdrop-blur-sm transition-all" onClick={() => setPanelOpen(false)} />
          <div className="w-[420px] h-full flex flex-col shadow-2xl backdrop-blur-xl" style={{ background: 'rgba(11, 19, 43, 0.92)', borderLeft: '1px solid rgba(212,175,55,0.35)' }}>
            <div className="flex items-center justify-between px-6 py-5 border-b" style={{ borderColor: 'rgba(212,175,55,0.22)', background: 'rgba(11, 19, 43, 0.95)' }}>
              <h2 className="text-base font-semibold text-white/90">Log Inventory Change</h2>
              <button onClick={() => setPanelOpen(false)} className="p-1.5 rounded-md hover:bg-white/5 border border-transparent hover:border-white/10 transition-all" style={{ color: 'rgba(255,255,255,0.4)' }}><X size={16} /></button>
            </div>
            <div className="flex-1 px-6 py-5 space-y-5 overflow-y-auto">
              <Field label="Product" error={errors.product_id}>
                <div className="relative">
                  <Select value={form.product_id} onChange={e => setForm(f => ({ ...f, product_id: e.target.value }))}>
                    <option value="">Select product</option>
                    {products.map(p => <option key={p.id} value={p.id}>{p.name} (stock: {p.stock})</option>)}
                  </Select>
                  <ChevronDown size={13} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'rgba(255,255,255,0.3)' }} />
                </div>
              </Field>

              {form.product_id && (
                <div className="rounded-lg px-3.5 py-2 text-xs border border-[#D4AF37]/25" style={{ background: 'rgba(212,175,55,0.08)', color: '#D4AF37' }}>
                  Current stock: <strong>{products.find(p => p.id === form.product_id)?.stock ?? 0}</strong> units
                </div>
              )}

              <Field label="Change Amount (use negative to reduce stock)" error={errors.change_amount}>
                <Input type="number" step="1" value={form.change_amount} onChange={e => setForm(f => ({ ...f, change_amount: e.target.value }))} placeholder="e.g. +20 or -5" />
              </Field>

              <Field label="Reason" error={errors.reason}>
                <Input value={form.reason} onChange={e => setForm(f => ({ ...f, reason: e.target.value }))} placeholder="e.g. Restock from publisher" />
              </Field>

              <div className="grid grid-cols-2 gap-2">
                {['Restock from publisher', 'Order fulfillment', 'Damaged goods', 'Trade show', 'Stock correction', 'Returns'].map(reason => (
                  <button key={reason} onClick={() => setForm(f => ({ ...f, reason }))} className="text-xs px-3 py-2.5 rounded-lg text-left transition-all hover:bg-white/[0.04] border border-white/[0.05]" style={{ background: 'rgba(5, 11, 20, 0.25)', color: 'rgba(255,255,255,0.5)' }}>
                    {reason}
                  </button>
                ))}
              </div>
            </div>
            <div className="px-6 py-5 border-t flex gap-3" style={{ borderColor: 'rgba(212, 175, 55, 0.22)', background: 'rgba(11, 19, 43, 0.95)' }}>
              <button onClick={() => setPanelOpen(false)} className="flex-1 py-2.5 rounded-lg text-sm font-medium border border-white/10 hover:bg-white/[0.04] transition-colors" style={{ color: 'rgba(255,255,255,0.6)' }}>Cancel</button>
              <button onClick={handleSave} disabled={saving} className="flex-1 py-2.5 rounded-lg text-sm font-semibold btn-gold-solid disabled:opacity-50">
                {saving ? 'Logging...' : 'Log Change'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
