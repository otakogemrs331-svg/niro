import { useEffect, useState } from 'react';
import { fetchDiscountCodes, createDiscountCode, updateDiscountCode, deleteDiscountCode } from '../../lib/api';
import type { DiscountCode, DiscountType } from '../../types';
import { Plus, Pencil, Trash2, X, ChevronDown, ToggleLeft, ToggleRight } from 'lucide-react';
import { Field, Input, Select, DeleteModal } from '../Products/ProductsPage';

interface FormState {
  code: string;
  type: DiscountType | '';
  value: string;
  active: boolean;
  max_uses: string;
}

const emptyForm: FormState = { code: '', type: '', value: '', active: true, max_uses: '' };

export default function DiscountsPage() {
  const [codes, setCodes] = useState<DiscountCode[]>([]);
  const [loading, setLoading] = useState(true);
  const [panelOpen, setPanelOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<DiscountCode | null>(null);

  useEffect(() => { fetchDiscountCodes().then(d => { setCodes(d); setLoading(false); }); }, []);

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setErrors({});
    setPanelOpen(true);
  }

  function openEdit(c: DiscountCode) {
    setEditingId(c.id);
    setForm({ code: c.code, type: c.type, value: String(c.value), active: c.active, max_uses: c.max_uses != null ? String(c.max_uses) : '' });
    setErrors({});
    setPanelOpen(true);
  }

  function validate(): boolean {
    const e: Record<string, string> = {};
    if (!form.code.trim()) e.code = 'Required';
    if (!form.type) e.type = 'Required';
    if (isNaN(Number(form.value)) || Number(form.value) <= 0) e.value = 'Must be > 0';
    if (form.type === 'percentage' && Number(form.value) > 100) e.value = 'Percentage cannot exceed 100';
    if (form.max_uses && (isNaN(Number(form.max_uses)) || Number(form.max_uses) < 1)) e.max_uses = 'Must be a positive integer';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSave() {
    if (!validate()) return;
    setSaving(true);
    try {
      const payload = {
        code: form.code.trim().toUpperCase(),
        type: form.type as DiscountType,
        value: Number(form.value),
        active: form.active,
        max_uses: form.max_uses ? Number(form.max_uses) : null,
      };
      if (editingId) {
        const updated = await updateDiscountCode(editingId, payload);
        setCodes(prev => prev.map(c => c.id === editingId ? updated : c));
      } else {
        const created = await createDiscountCode(payload);
        setCodes(prev => [created, ...prev]);
      }
      setPanelOpen(false);
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleActive(code: DiscountCode) {
    const updated = await updateDiscountCode(code.id, { active: !code.active });
    setCodes(prev => prev.map(c => c.id === code.id ? updated : c));
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    await deleteDiscountCode(deleteTarget.id);
    setCodes(prev => prev.filter(c => c.id !== deleteTarget.id));
    setDeleteTarget(null);
  }

  if (loading) return <div className="p-8 max-w-7xl mx-auto"><div className="h-64 rounded-xl animate-pulse border border-white/[0.05]" style={{ background: 'rgba(255,255,255,0.03)' }} /></div>;

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <p className="text-xs text-white/40">{codes.length} discount codes</p>
        <button onClick={openCreate} className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold btn-gold-solid hover:opacity-90">
          <Plus size={15} /> Add Code
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4">
        <div className="glass-pane rounded-xl overflow-hidden shadow-gold-glow">
          <table className="w-full">
            <thead>
              <tr style={{ background: 'rgba(11, 19, 43, 0.5)', borderBottom: '1px solid rgba(212, 175, 55, 0.25)' }}>
                {['Code', 'Type', 'Value', 'Active', 'Uses', 'Max Uses', 'Created', ''].map(h => (
                  <th key={h} className="text-left px-4 py-3.5 text-xs font-semibold uppercase tracking-wider text-white/45">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {codes.map((c, idx) => (
                <tr key={c.id} className="transition-colors duration-150 hover:bg-white/[0.02]" style={{ borderBottom: idx < codes.length - 1 ? '1px solid rgba(212, 175, 55, 0.12)' : 'none' }}>
                  <td className="px-4 py-3.5">
                    <span className="text-sm font-mono font-bold tracking-wide" style={{ color: '#D4AF37', textShadow: '0 0 10px rgba(212,175,55,0.2)' }}>{c.code}</span>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="text-xs px-2.5 py-0.5 rounded-full border capitalize font-medium" style={{
                      background: c.type === 'percentage' ? 'rgba(139,92,246,0.1)' : 'rgba(59,130,246,0.1)',
                      color: c.type === 'percentage' ? '#A78BFA' : '#60A5FA',
                      borderColor: c.type === 'percentage' ? 'rgba(139,92,246,0.2)' : 'rgba(59,130,246,0.2)',
                    }}>
                      {c.type}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-sm font-bold text-white/85">
                    {c.type === 'percentage' ? `${c.value}%` : `$${Number(c.value).toFixed(2)}`}
                  </td>
                  <td className="px-4 py-3.5">
                    <button onClick={() => handleToggleActive(c)} className="transition-all duration-300 hover:scale-105 active:scale-95 flex items-center">
                      {c.active
                        ? <ToggleRight size={24} style={{ color: '#10B981', filter: 'drop-shadow(0 0 4px rgba(16,185,129,0.3))' }} />
                        : <ToggleLeft size={24} style={{ color: 'rgba(255,255,255,0.2)' }} />
                      }
                    </button>
                  </td>
                  <td className="px-4 py-3.5 text-sm text-white/60">
                    {c.uses_count}
                    {c.max_uses && (
                      <span className="ml-1 text-xs" style={{ color: c.uses_count >= c.max_uses ? '#EF4444' : 'rgba(255,255,255,0.3)' }}>
                        {c.uses_count >= c.max_uses ? ' (exhausted)' : ''}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-sm text-white/45">
                    {c.max_uses ?? <span style={{ color: 'rgba(255,255,255,0.15)' }}>∞</span>}
                  </td>
                  <td className="px-4 py-3.5 text-sm text-white/45">
                    {new Date(c.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: '2-digit' })}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-1.5 justify-end">
                      <button onClick={() => openEdit(c)} className="p-1.5 rounded-md hover:bg-white/5 border border-transparent hover:border-[#D4AF37]/20 transition-all" style={{ color: 'rgba(255,255,255,0.4)' }}><Pencil size={13} /></button>
                      <button onClick={() => setDeleteTarget(c)} className="p-1.5 rounded-md hover:bg-red-500/10 border border-transparent hover:border-red-500/20 transition-all" style={{ color: 'rgba(255,255,255,0.4)' }}><Trash2 size={13} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {codes.length === 0 && (
            <div className="flex items-center justify-center py-16"><p className="text-sm text-white/30">No discount codes. Create your first.</p></div>
          )}
        </div>
      </div>

      {/* Slide-Over */}
      {panelOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div className="flex-1 bg-black/60 backdrop-blur-sm transition-all" onClick={() => setPanelOpen(false)} />
          <div className="w-[420px] h-full flex flex-col shadow-2xl backdrop-blur-xl" style={{ background: 'rgba(11, 19, 43, 0.92)', borderLeft: '1px solid rgba(212,175,55,0.35)' }}>
            <div className="flex items-center justify-between px-6 py-5 border-b" style={{ borderColor: 'rgba(212,175,55,0.22)', background: 'rgba(11, 19, 43, 0.95)' }}>
              <h2 className="text-base font-semibold text-white/90">{editingId ? 'Edit Code' : 'New Discount Code'}</h2>
              <button onClick={() => setPanelOpen(false)} className="p-1.5 rounded-md hover:bg-white/5 border border-transparent hover:border-white/10 transition-all" style={{ color: 'rgba(255,255,255,0.4)' }}><X size={16} /></button>
            </div>
            <div className="flex-1 px-6 py-5 space-y-5 overflow-y-auto">
              <Field label="Code" error={errors.code}>
                <Input value={form.code} onChange={e => setForm(f => ({ ...f, code: e.target.value.toUpperCase() }))} placeholder="e.g. NATURE10" />
              </Field>
              <Field label="Type" error={errors.type}>
                <div className="relative">
                  <Select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value as DiscountType }))}>
                    <option value="">Select type</option>
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed ($)</option>
                  </Select>
                  <ChevronDown size={13} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'rgba(255,255,255,0.3)' }} />
                </div>
              </Field>
              <Field label={form.type === 'percentage' ? 'Discount Value (%)' : 'Discount Value ($)'} error={errors.value}>
                <Input type="number" min="0.01" step="0.01" value={form.value} onChange={e => setForm(f => ({ ...f, value: e.target.value }))} placeholder={form.type === 'percentage' ? '10' : '5.00'} />
              </Field>
              <Field label="Max Uses (leave blank for unlimited)" error={errors.max_uses}>
                <Input type="number" min="1" step="1" value={form.max_uses} onChange={e => setForm(f => ({ ...f, max_uses: e.target.value }))} placeholder="Unlimited" />
              </Field>
              <Field label="Status">
                <button onClick={() => setForm(f => ({ ...f, active: !f.active }))} className="flex items-center gap-3 px-3 py-2.5 rounded-lg w-full text-left transition-all duration-300 hover:bg-white/[0.04] border border-[#D4AF37]/20" style={{ background: 'rgba(5, 11, 20, 0.35)' }}>
                  {form.active
                    ? <ToggleRight size={24} style={{ color: '#10B981', filter: 'drop-shadow(0 0 4px rgba(16,185,129,0.3))' }} />
                    : <ToggleLeft size={24} style={{ color: 'rgba(255,255,255,0.2)' }} />
                  }
                  <span className="text-sm font-semibold" style={{ color: form.active ? '#10B981' : 'rgba(255,255,255,0.4)' }}>
                    {form.active ? 'Active' : 'Inactive'}
                  </span>
                </button>
              </Field>
            </div>
            <div className="px-6 py-5 border-t flex gap-3" style={{ borderColor: 'rgba(212, 175, 55, 0.22)', background: 'rgba(11, 19, 43, 0.95)' }}>
              <button onClick={() => setPanelOpen(false)} className="flex-1 py-2.5 rounded-lg text-sm font-medium border border-white/10 hover:bg-white/[0.04] transition-colors" style={{ color: 'rgba(255,255,255,0.6)' }}>Cancel</button>
              <button onClick={handleSave} disabled={saving} className="flex-1 py-2.5 rounded-lg text-sm font-semibold btn-gold-solid disabled:opacity-50">
                {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Create Code'}
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteTarget && (
        <DeleteModal
          title="Delete Discount Code"
          message={<>Delete code <span className="font-mono text-[#D4AF37] font-semibold">{deleteTarget.code}</span>? This cannot be undone.</>}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={handleDelete}
        />
      )}
    </div>
  );
}
