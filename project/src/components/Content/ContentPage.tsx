import { useEffect, useState } from 'react';
import { fetchPosts, createPost, updatePost, deletePost } from '../../lib/api';
import type { Post, PostCategory } from '../../types';
import { Plus, Pencil, Trash2, X, Globe, EyeOff, ChevronDown, Image } from 'lucide-react';
import { Field, Input, Textarea, Select, DeleteModal } from '../Products/ProductsPage';

const CATEGORIES: { value: PostCategory; label: string }[] = [
  { value: 'trail-review', label: 'Trail Review' },
  { value: 'reading-list', label: 'Reading List' },
  { value: 'editorial', label: 'Editorial' },
];

const CATEGORY_STYLES: Record<PostCategory, { bg: string; text: string }> = {
  'trail-review': { bg: 'rgba(16,185,129,0.15)', text: '#10B981' },
  'reading-list': { bg: 'rgba(59,130,246,0.15)', text: '#60A5FA' },
  'editorial':    { bg: 'rgba(212,175,55,0.15)',  text: '#D4AF37' },
};

interface FormState {
  title: string;
  slug: string;
  content: string;
  category: PostCategory | '';
  published_at: string;
  cover_image: string;
}

const emptyForm: FormState = { title: '', slug: '', content: '', category: '', published_at: '', cover_image: '' };

function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

export default function ContentPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [panelOpen, setPanelOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Post | null>(null);
  const [previewMode, setPreviewMode] = useState(false);

  useEffect(() => { fetchPosts().then(ps => { setPosts(ps); setLoading(false); }); }, []);

  function openCreate() {
    setEditingId(null);
    setForm(emptyForm);
    setErrors({});
    setPreviewMode(false);
    setPanelOpen(true);
  }

  function openEdit(p: Post) {
    setEditingId(p.id);
    setForm({
      title: p.title, slug: p.slug, content: p.content,
      category: p.category,
      published_at: p.published_at ? p.published_at.slice(0, 16) : '',
      cover_image: p.cover_image ?? '',
    });
    setErrors({});
    setPreviewMode(false);
    setPanelOpen(true);
  }

  function validate(): boolean {
    const e: Record<string, string> = {};
    if (!form.title.trim()) e.title = 'Required';
    if (!form.slug.trim()) e.slug = 'Required';
    if (!form.content.trim()) e.content = 'Required';
    if (!form.category) e.category = 'Required';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSave(publish = false) {
    if (!validate()) return;
    setSaving(true);
    try {
      const now = new Date().toISOString();
      const payload = {
        title: form.title.trim(), slug: form.slug.trim(), content: form.content,
        category: form.category as PostCategory,
        published_at: publish ? now : (form.published_at ? new Date(form.published_at).toISOString() : null),
        cover_image: form.cover_image.trim() || null,
        author_id: null,
      };
      if (editingId) {
        const updated = await updatePost(editingId, payload);
        setPosts(prev => prev.map(p => p.id === editingId ? updated : p));
      } else {
        const created = await createPost(payload);
        setPosts(prev => [created, ...prev]);
      }
      setPanelOpen(false);
    } finally {
      setSaving(false);
    }
  }

  async function handleUnpublish(post: Post) {
    const updated = await updatePost(post.id, { published_at: null });
    setPosts(prev => prev.map(p => p.id === post.id ? updated : p));
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    await deletePost(deleteTarget.id);
    setPosts(prev => prev.filter(p => p.id !== deleteTarget.id));
    setDeleteTarget(null);
  }

  // Simple markdown renderer (bold, italic, headers, lists)
  function renderMarkdown(md: string): string {
    return md
      .replace(/^#{3} (.+)$/gm, '<h3 style="color:rgba(255,255,255,0.9);font-size:1rem;font-weight:600;margin:1rem 0 0.5rem">$1</h3>')
      .replace(/^#{2} (.+)$/gm, '<h2 style="color:rgba(255,255,255,0.9);font-size:1.1rem;font-weight:600;margin:1.25rem 0 0.5rem">$1</h2>')
      .replace(/^# (.+)$/gm, '<h1 style="color:rgba(255,255,255,0.95);font-size:1.3rem;font-weight:700;margin:0 0 0.75rem">$1</h1>')
      .replace(/\*\*(.+?)\*\*/g, '<strong style="color:rgba(255,255,255,0.9)">$1</strong>')
      .replace(/\*(.+?)\*/g, '<em style="color:rgba(255,255,255,0.7)">$1</em>')
      .replace(/^- (.+)$/gm, '<li style="color:rgba(255,255,255,0.7);margin-left:1rem;list-style:disc">$1</li>')
      .replace(/\n\n/g, '<br/><br/>')
      .replace(/^(?!<[h|l])(.+)$/gm, '<p style="color:rgba(255,255,255,0.65);line-height:1.75;margin:0.25rem 0">$1</p>');
  }

  if (loading) return <div className="p-8 max-w-7xl mx-auto"><div className="h-64 rounded-xl animate-pulse border border-white/[0.05]" style={{ background: 'rgba(255,255,255,0.03)' }} /></div>;

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <p className="text-xs text-white/40">{posts.length} posts · {posts.filter(p => p.published_at).length} published</p>
        <button onClick={openCreate} className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold btn-gold-solid hover:opacity-90">
          <Plus size={15} /> New Post
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {posts.map(p => {
          const catStyle = CATEGORY_STYLES[p.category];
          const isPublished = !!p.published_at;
          return (
            <div key={p.id} className="glass-pane flex items-center gap-4 p-4 rounded-xl transition-all duration-300 hover:scale-[1.01] hover:bg-white/[0.03] shadow-md" style={{ borderColor: 'rgba(212, 175, 55, 0.22)' }}>
              {p.cover_image ? (
                <img src={p.cover_image} alt="" className="w-14 h-14 rounded-lg object-cover flex-shrink-0 border border-white/10" />
              ) : (
                <div className="w-14 h-14 rounded-lg flex items-center justify-center flex-shrink-0 border border-white/5" style={{ background: 'rgba(255,255,255,0.04)' }}>
                  <Image size={18} style={{ color: 'rgba(255,255,255,0.15)' }} />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs px-2.5 py-0.5 rounded-full font-medium capitalize border border-transparent" style={{ background: catStyle.bg, color: catStyle.text, borderColor: catStyle.text + '20' }}>
                    {CATEGORIES.find(c => c.value === p.category)?.label ?? p.category}
                  </span>
                  {isPublished ? (
                    <span className="flex items-center gap-1 text-xs text-emerald-400 font-medium" style={{ filter: 'drop-shadow(0 0 3px rgba(16,185,129,0.25))' }}><Globe size={10} /> Published</span>
                  ) : (
                    <span className="flex items-center gap-1 text-xs text-white/30 font-medium"><EyeOff size={10} /> Draft</span>
                  )}
                </div>
                <p className="text-sm font-semibold text-white/90 truncate">{p.title}</p>
                <p className="text-xs mt-0.5 text-white/30">
                  {isPublished ? `Published ${new Date(p.published_at!).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}` : `Created ${new Date(p.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}`}
                </p>
              </div>
              <div className="flex items-center gap-1.5 flex-shrink-0">
                {isPublished && (
                  <button onClick={() => handleUnpublish(p)} className="text-xs px-3 py-1.5 rounded-lg border border-transparent hover:border-white/10 hover:bg-white/5 transition-all" style={{ color: 'rgba(255,255,255,0.45)' }}>Unpublish</button>
                )}
                <button onClick={() => openEdit(p)} className="p-1.5 rounded-md hover:bg-white/5 border border-transparent hover:border-[#D4AF37]/20 transition-all" style={{ color: 'rgba(255,255,255,0.4)' }}><Pencil size={13} /></button>
                <button onClick={() => setDeleteTarget(p)} className="p-1.5 rounded-md hover:bg-red-500/10 border border-transparent hover:border-red-500/20 transition-all" style={{ color: 'rgba(255,255,255,0.4)' }}><Trash2 size={13} /></button>
              </div>
            </div>
          );
        })}
        {posts.length === 0 && (
          <div className="flex items-center justify-center py-16"><p className="text-sm text-white/30">No posts yet. Write your first.</p></div>
        )}
      </div>

      {/* Slide-Over Editor */}
      {panelOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div className="flex-1 bg-black/60 backdrop-blur-sm transition-all" onClick={() => setPanelOpen(false)} />
          <div className="w-[640px] h-full flex flex-col shadow-2xl backdrop-blur-xl" style={{ background: 'rgba(11, 19, 43, 0.92)', borderLeft: '1px solid rgba(212, 175, 55, 0.35)' }}>
            <div className="flex items-center justify-between px-6 py-5 border-b sticky top-0" style={{ background: 'rgba(11, 19, 43, 0.95)', borderColor: 'rgba(212,175,55,0.22)', zIndex: 1 }}>
              <h2 className="text-base font-semibold text-white/90">{editingId ? 'Edit Post' : 'New Post'}</h2>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPreviewMode(!previewMode)}
                  className="text-xs px-3.5 py-1.5 rounded-lg font-semibold transition-all border"
                  style={{
                    background: previewMode ? 'rgba(212,175,55,0.12)' : 'rgba(5,11,20,0.35)',
                    color: previewMode ? '#D4AF37' : 'rgba(255,255,255,0.5)',
                    borderColor: previewMode ? '#D4AF37' : 'rgba(212,175,55,0.18)',
                    boxShadow: previewMode ? '0 0 10px rgba(212,175,55,0.15)' : 'none'
                  }}
                >
                  {previewMode ? 'Edit' : 'Preview'}
                </button>
                <button onClick={() => setPanelOpen(false)} className="p-1.5 rounded-md hover:bg-white/5 border border-transparent hover:border-white/10 transition-all" style={{ color: 'rgba(255,255,255,0.4)' }}><X size={16} /></button>
              </div>
            </div>

            {previewMode ? (
              <div className="flex-1 overflow-y-auto px-8 py-6">
                {form.cover_image && <img src={form.cover_image} alt="" className="w-full h-48 object-cover rounded-xl mb-6 border border-white/10" />}
                <h1 className="text-2xl font-bold mb-2 text-white/90">{form.title || 'Untitled'}</h1>
                {form.category && (
                  <span className="text-xs px-2.5 py-0.5 rounded-full border border-transparent" style={{ background: CATEGORY_STYLES[form.category as PostCategory]?.bg, color: CATEGORY_STYLES[form.category as PostCategory]?.text, borderColor: CATEGORY_STYLES[form.category as PostCategory]?.text + '20' }}>
                    {CATEGORIES.find(c => c.value === form.category)?.label}
                  </span>
                )}
                <div className="mt-6 text-sm leading-7 text-white/80" dangerouslySetInnerHTML={{ __html: renderMarkdown(form.content) }} />
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
                <Field label="Title" error={errors.title}>
                  <Input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value, slug: editingId ? f.slug : slugify(e.target.value) }))} placeholder="Post title" />
                </Field>
                <div className="grid grid-cols-2 gap-4">
                  <Field label="Category" error={errors.category}>
                    <div className="relative">
                      <Select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value as PostCategory }))}>
                        <option value="">Select category</option>
                        {CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}
                      </Select>
                      <ChevronDown size={13} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: 'rgba(255,255,255,0.3)' }} />
                    </div>
                  </Field>
                  <Field label="URL Slug" error={errors.slug}>
                    <Input value={form.slug} onChange={e => setForm(f => ({ ...f, slug: e.target.value }))} placeholder="post-url-slug" />
                  </Field>
                </div>
                <Field label="Cover Image URL">
                  <Input value={form.cover_image} onChange={e => setForm(f => ({ ...f, cover_image: e.target.value }))} placeholder="https://images.pexels.com/..." />
                </Field>
                <Field label="Publish Date (leave blank for draft)">
                  <Input type="datetime-local" value={form.published_at} onChange={e => setForm(f => ({ ...f, published_at: e.target.value }))} />
                </Field>
                <Field label="Content (Markdown supported)" error={errors.content}>
                  <Textarea value={form.content} onChange={e => setForm(f => ({ ...f, content: e.target.value }))} placeholder={`# Article Title\n\nWrite your content here...\n\n## Section\n\nParagraph text with **bold** and *italic* support.\n\n- List item one\n- List item two`} rows={16} />
                </Field>
              </div>
            )}

            <div className="px-6 py-5 border-t flex gap-3 sticky bottom-0" style={{ background: 'rgba(11, 19, 43, 0.95)', borderColor: 'rgba(212,175,55,0.22)', zIndex: 1 }}>
              <button onClick={() => setPanelOpen(false)} className="py-2.5 px-4 rounded-lg text-sm font-medium border border-white/10 hover:bg-white/[0.04] transition-colors" style={{ color: 'rgba(255,255,255,0.6)' }}>Cancel</button>
              <button onClick={() => handleSave(false)} disabled={saving} className="flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all border border-[#D4AF37]/20 hover:bg-white/[0.03]" style={{ background: 'rgba(5, 11, 20, 0.25)', color: 'rgba(255, 255, 255, 0.75)' }}>
                Save as Draft
              </button>
              <button onClick={() => handleSave(true)} disabled={saving} className="flex-1 py-2.5 rounded-lg text-sm font-semibold btn-gold-solid disabled:opacity-50">
                {saving ? 'Saving...' : 'Publish'}
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteTarget && (
        <DeleteModal
          title="Delete Post"
          message={<>Delete <span className="font-semibold text-white">{deleteTarget.title}</span>? This cannot be undone.</>}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={handleDelete}
        />
      )}
    </div>
  );
}
