import { useEffect, useState, useRef } from 'react';
import { fetchProducts, fetchCategories, createProduct, updateProduct, deleteProduct } from '../../lib/api';
import type { Product, Category } from '../../types';
import { Plus, Pencil, Trash2, X, Tag, ImageOff, ChevronDown } from 'lucide-react';

const GENRES = ['Literary Fiction', 'Nature Writing', 'Philosophy', 'Travel Writing', 'Poetry', 'Biography', 'History', 'Science'];

type FormMode = 'create' | 'edit';

interface ProductFormState {
  name: string;
  author: string;
  genre: string;
  slug: string;
  description: string;
  price: string;
  stock: string;
  category_id: string;
  theme_tags: string[];
  images: string[];
}

const emptyForm: ProductFormState = {
  name: '', author: '', genre: '', slug: '', description: '',
  price: '', stock: '0', category_id: '', theme_tags: [], images: [],
};

function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [panelOpen, setPanelOpen] = useState(false);
  const [mode, setMode] = useState<FormMode>('create');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProductFormState>(emptyForm);
  const [tagInput, setTagInput] = useState('');
  const [imageInput, setImageInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const tagInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    Promise.all([fetchProducts(), fetchCategories()]).then(([ps, cs]) => {
      setProducts(ps);
      setCategories(cs);
      setLoading(false);
    });
  }, []);

  function openCreate() {
    setMode('create');
    setEditingId(null);
    setForm(emptyForm);
    setErrors({});
    setPanelOpen(true);
  }

  function openEdit(p: Product) {
    setMode('edit');
    setEditingId(p.id);
    setForm({
      name: p.name, author: p.author, genre: p.genre, slug: p.slug,
      description: p.description, price: String(p.price), stock: String(p.stock),
      category_id: p.category_id ?? '', theme_tags: [...p.theme_tags], images: [...p.images],
    });
    setErrors({});
    setPanelOpen(true);
  }

  function validate(): boolean {
    const e: Record<string, string> = {};
    if (!form.name.trim()) e.name = 'Required';
    if (!form.author.trim()) e.author = 'Required';
    if (!form.genre) e.genre = 'Required';
    if (!form.slug.trim()) e.slug = 'Required';
    if (!form.description.trim()) e.description = 'Required';
    if (isNaN(Number(form.price)) || Number(form.price) < 0) e.price = 'Must be ≥ 0';
    if (isNaN(Number(form.stock)) || Number(form.stock) < 0) e.stock = 'Must be ≥ 0';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSave() {
    if (!validate()) return;
    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(), author: form.author.trim(), genre: form.genre,
        slug: form.slug.trim(), description: form.description.trim(),
        price: Number(form.price), stock: Number(form.stock),
        category_id: form.category_id || null,
        theme_tags: form.theme_tags, images: form.images,
      };
      if (mode === 'create') {
        const created = await createProduct(payload);
        setProducts(prev => [created, ...prev]);
      } else if (editingId) {
        const updated = await updateProduct(editingId, payload);
        setProducts(prev => prev.map(p => p.id === editingId ? updated : p));
      }
      setPanelOpen(false);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    await deleteProduct(deleteTarget.id);
    setProducts(prev => prev.filter(p => p.id !== deleteTarget.id));
    setDeleteTarget(null);
  }

  function addTag() {
    const t = tagInput.trim().toLowerCase();
    if (t && !form.theme_tags.includes(t)) {
      setForm(f => ({ ...f, theme_tags: [...f.theme_tags, t] }));
    }
    setTagInput('');
    tagInputRef.current?.focus();
  }

  function addImage() {
    const u = imageInput.trim();
    if (u && !form.images.includes(u)) {
      setForm(f => ({ ...f, images: [...f.images, u] }));
    }
    setImageInput('');
  }

  if (loading) return <Skeleton />;

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <p className="text-xs text-white/40">{products.length} items in catalog</p>
        <button onClick={openCreate} className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold btn-gold-solid hover:opacity-90">
          <Plus size={15} /> Add Product
        </button>
      </div>

      <div className="glass-pane rounded-xl overflow-hidden shadow-gold-glow">
        <table className="w-full">
          <thead>
            <tr style={{ background: 'rgba(11, 19, 43, 0.5)', borderBottom: '1px solid rgba(212, 175, 55, 0.25)' }}>
              {['Product', 'Author', 'Genre', 'Price', 'Stock', 'Category', 'Tags', ''].map(h => (
                <th key={h} className="text-left px-4 py-3.5 text-xs font-semibold uppercase tracking-wider text-white/45">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {products.map((p, idx) => (
              <tr key={p.id} className="transition-colors duration-150 hover:bg-white/[0.02]" style={{ borderBottom: idx < products.length - 1 ? '1px solid rgba(212, 175, 55, 0.12)' : 'none' }}>
                <td className="px-4 py-3.5">
                  <div className="flex items-center gap-3">
                    {p.images[0] ? (
                      <img src={p.images[0]} alt={p.name} className="w-9 h-9 rounded-lg object-cover flex-shrink-0 border border-white/10" />
                    ) : (
                      <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                        <ImageOff size={14} style={{ color: 'rgba(255,255,255,0.2)' }} />
                      </div>
                    )}
                    <span className="text-sm font-medium text-white/90">{p.name}</span>
                  </div>
                </td>
                <td className="px-4 py-3.5 text-sm text-white/50">{p.author}</td>
                <td className="px-4 py-3.5">
                  <span className="text-xs px-2.5 py-0.5 rounded-full border border-[#D4AF37]/20" style={{ background: 'rgba(212,175,55,0.1)', color: '#D4AF37' }}>{p.genre}</span>
                </td>
                <td className="px-4 py-3.5 text-sm font-semibold text-white/80">${Number(p.price).toFixed(2)}</td>
                <td className="px-4 py-3.5">
                  <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${p.stock === 0 ? 'bg-red-500/10 text-red-400 border-red-500/20' : p.stock < 10 ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'}`}>
                    {p.stock}
                  </span>
                </td>
                <td className="px-4 py-3.5 text-sm text-white/45">{p.category?.name ?? '—'}</td>
                <td className="px-4 py-3.5">
                  <div className="flex flex-wrap gap-1">
                    {p.theme_tags.slice(0, 2).map(t => (
                      <span key={t} className="text-xs px-2 py-0.5 rounded border border-white/[0.04]" style={{ background: 'rgba(255,255,255,0.04)', color: 'rgba(255,255,255,0.45)' }}>{t}</span>
                    ))}
                    {p.theme_tags.length > 2 && <span className="text-xs text-white/30 px-1 py-0.5">+{p.theme_tags.length - 2}</span>}
                  </div>
                </td>
                <td className="px-4 py-3.5">
                  <div className="flex items-center gap-1.5 justify-end">
                    <button onClick={() => openEdit(p)} className="p-1.5 rounded-md transition-all duration-150 hover:bg-white/5 border border-transparent hover:border-[#D4AF37]/20" style={{ color: 'rgba(255,255,255,0.4)' }}><Pencil size={13} /></button>
                    <button onClick={() => setDeleteTarget(p)} className="p-1.5 rounded-md transition-all duration-150 hover:bg-red-500/10 border border-transparent hover:border-red-500/20" style={{ color: 'rgba(255,255,255,0.4)' }}><Trash2 size={13} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {products.length === 0 && (
          <div className="flex items-center justify-center py-16"><p className="text-sm text-white/30">No products. Add your first item.</p></div>
        )}
      </div>

      {/* Slide-Over */}
      {panelOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div className="flex-1 bg-black/60 backdrop-blur-sm transition-all" onClick={() => setPanelOpen(false)} />
          <div className="w-[520px] h-full flex flex-col overflow-y-auto shadow-2xl backdrop-blur-xl" style={{ background: 'rgba(11, 19, 43, 0.92)', borderLeft: '1px solid rgba(212,175,55,0.35)' }}>
            <div className="flex items-center justify-between px-6 py-5 border-b sticky top-0" style={{ background: 'rgba(11, 19, 43, 0.95)', borderColor: 'rgba(212,175,55,0.22)', zIndex: 1 }}>
              <h2 className="text-base font-semibold text-white/90">{mode === 'create' ? 'Add Product' : 'Edit Product'}</h2>
              <button onClick={() => setPanelOpen(false)} className="p-1.5 rounded-md hover:bg-white/5 border border-transparent hover:border-white/10 transition-all" style={{ color: 'rgba(255,255,255,0.4)' }}><X size={16} /></button>
            </div>
            <div className="flex-1 px-6 py-5 space-y-5">
              <Field label="Title" error={errors.name}>
                <Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value, slug: mode === 'create' ? slugify(e.target.value) : f.slug }))} placeholder="e.g. The Understory" />
              </Field>
              <Field label="Author" error={errors.author}>
                <Input value={form.author} onChange={e => setForm(f => ({ ...f, author: e.target.value }))} placeholder="e.g. Helena Ward" />
              </Field>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Genre" error={errors.genre}>
                  <div className="relative">
                    <Select value={form.genre} onChange={e => setForm(f => ({ ...f, genre: e.target.value }))}>
                      <option value="">Select genre</option>
                      {GENRES.map(g => <option key={g} value={g}>{g}</option>)}
                    </Select>
                    <ChevronDown size={13} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'rgba(255,255,255,0.3)' }} />
                  </div>
                </Field>
                <Field label="Category">
                  <div className="relative">
                    <Select value={form.category_id} onChange={e => setForm(f => ({ ...f, category_id: e.target.value }))}>
                      <option value="">No category</option>
                      {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </Select>
                    <ChevronDown size={13} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'rgba(255,255,255,0.3)' }} />
                  </div>
                </Field>
              </div>
              <Field label="URL Slug" error={errors.slug}>
                <Input value={form.slug} onChange={e => setForm(f => ({ ...f, slug: e.target.value }))} placeholder="e.g. the-understory" />
              </Field>
              <Field label="Description" error={errors.description}>
                <Textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="A brief description of the book..." rows={4} />
              </Field>
              <div className="grid grid-cols-2 gap-4">
                <Field label="Price ($)" error={errors.price}>
                  <Input type="number" min="0" step="0.01" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} placeholder="0.00" />
                </Field>
                <Field label="Stock" error={errors.stock}>
                  <Input type="number" min="0" step="1" value={form.stock} onChange={e => setForm(f => ({ ...f, stock: e.target.value }))} placeholder="0" />
                </Field>
              </div>
              <Field label="Theme Tags">
                <div className="space-y-2">
                  <div className="flex gap-2">
                    <Input ref={tagInputRef} value={tagInput} onChange={e => setTagInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addTag())} placeholder="Add tag and press Enter" />
                    <button onClick={addTag} className="px-3 py-2 rounded-lg text-xs font-semibold flex-shrink-0 btn-gold-glow border border-[#D4AF37]/35" style={{ background: 'rgba(212,175,55,0.1)', color: '#D4AF37' }}><Tag size={13} /></button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {form.theme_tags.map(t => (
                      <span key={t} className="flex items-center gap-1 text-xs px-2.5 py-0.5 rounded-full border border-[#D4AF37]/25" style={{ background: 'rgba(212,175,55,0.12)', color: '#D4AF37' }}>
                        {t}
                        <button onClick={() => setForm(f => ({ ...f, theme_tags: f.theme_tags.filter(x => x !== t) }))} className="hover:opacity-75"><X size={10} /></button>
                      </span>
                    ))}
                  </div>
                </div>
              </Field>
              <Field label="Image URLs">
                <div className="space-y-2">
                  <div className="flex gap-2">
                    <Input value={imageInput} onChange={e => setImageInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addImage())} placeholder="Paste image URL and press Enter" />
                    <button onClick={addImage} className="px-3 py-2 rounded-lg text-xs font-semibold flex-shrink-0 btn-gold-glow border border-[#D4AF37]/35" style={{ background: 'rgba(212,175,55,0.1)', color: '#D4AF37' }}>+</button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {form.images.map(url => (
                      <div key={url} className="relative group">
                        <img src={url} alt="" className="w-14 h-14 object-cover rounded-lg border border-white/10" />
                        <button onClick={() => setForm(f => ({ ...f, images: f.images.filter(u => u !== url) }))} className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-red-500 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <X size={8} className="text-white" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </Field>
            </div>
            <div className="px-6 py-5 border-t flex gap-3 sticky bottom-0" style={{ background: 'rgba(11, 19, 43, 0.95)', borderColor: 'rgba(212,175,55,0.22)' }}>
              <button onClick={() => setPanelOpen(false)} className="flex-1 py-2.5 rounded-lg text-sm font-medium border border-white/10 hover:bg-white/[0.04] transition-colors" style={{ color: 'rgba(255,255,255,0.6)' }}>Cancel</button>
              <button onClick={handleSave} disabled={saving} className="flex-1 py-2.5 rounded-lg text-sm font-semibold btn-gold-solid disabled:opacity-50">
                {saving ? 'Saving...' : mode === 'create' ? 'Create Product' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteTarget && (
        <DeleteModal
          title="Delete Product"
          message={<>Delete <span className="font-semibold text-white">{deleteTarget.name}</span>? This cannot be undone.</>}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={handleDelete}
        />
      )}
    </div>
  );
}

function Skeleton() {
  return <div className="p-8 max-w-7xl mx-auto"><div className="h-64 rounded-xl animate-pulse border border-white/[0.05]" style={{ background: 'rgba(255,255,255,0.03)' }} /></div>;
}

export function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs font-semibold tracking-wide mb-1.5 text-white/55">{label}</label>
      {children}
      {error && <p className="text-xs mt-1" style={{ color: '#EF4444' }}>{error}</p>}
    </div>
  );
}

export const Input = (props: React.InputHTMLAttributes<HTMLInputElement> & { ref?: React.Ref<HTMLInputElement> }) => (
  <input {...props} className={`w-full px-3 py-2 text-sm rounded-lg outline-none transition-all duration-300 ${props.className ?? ''}`}
    style={{ background: 'rgba(5, 11, 20, 0.45)', border: '1px solid rgba(212, 175, 55, 0.22)', color: 'rgba(255, 255, 255, 0.85)', ...props.style }} />
);

export const Textarea = (props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) => (
  <textarea {...props} className={`w-full px-3 py-2 text-sm rounded-lg outline-none transition-all duration-300 resize-none ${props.className ?? ''}`}
    style={{ background: 'rgba(5, 11, 20, 0.45)', border: '1px solid rgba(212, 175, 55, 0.22)', color: 'rgba(255, 255, 255, 0.85)', ...props.style }} />
);

export const Select = (props: React.SelectHTMLAttributes<HTMLSelectElement>) => (
  <select {...props} className={`w-full appearance-none px-3 py-2 pr-8 text-sm rounded-lg outline-none transition-all duration-300 ${props.className ?? ''}`}
    style={{ background: 'rgba(5, 11, 20, 0.45)', border: '1px solid rgba(212, 175, 55, 0.22)', color: 'rgba(255, 255, 255, 0.85)', ...props.style }} />
);

export function DeleteModal({ title, message, onCancel, onConfirm }: { title: string; message: React.ReactNode; onCancel: () => void; onConfirm: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className="w-96 rounded-xl p-6 shadow-2xl backdrop-blur-xl" style={{ background: 'rgba(11, 19, 43, 0.9)', border: '1px solid rgba(239, 68, 68, 0.4)', boxShadow: '0 20px 50px rgba(239, 68, 68, 0.15)' }}>
        <h3 className="text-base font-semibold mb-2 text-white/95">{title}</h3>
        <p className="text-sm mb-6 text-white/45">{message}</p>
        <div className="flex gap-3">
          <button onClick={onCancel} className="flex-1 py-2.5 rounded-lg text-sm border border-white/10 hover:bg-white/[0.04] transition-colors" style={{ color: 'rgba(255,255,255,0.6)' }}>Cancel</button>
          <button onClick={onConfirm} className="flex-1 py-2.5 rounded-lg text-sm font-semibold text-white transition-colors hover:bg-red-600 shadow-[0_4px_14px_rgba(239,68,68,0.25)]" style={{ background: '#EF4444' }}>Delete</button>
        </div>
      </div>
    </div>
  );
}
