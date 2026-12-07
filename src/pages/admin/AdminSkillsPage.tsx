import { useEffect, useState, type FormEvent } from 'react';
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2, X } from 'lucide-react';
import { supabase, errorMessage } from '@/lib/supabase';
import {
  PROFICIENCY_LEVELS,
  type Proficiency,
  type Skill,
  type SkillCategory,
  type Status,
} from '@/lib/types';
import {
  ConfirmDialog,
  Field,
  Notice,
  PageHeader,
  StatusBadge,
  btnDanger,
  btnPrimary,
  btnSecondary,
  inputCls,
} from '@/components/admin/AdminUI';

export function AdminSkillsPage() {
  const [categories, setCategories] = useState<SkillCategory[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState<string>('all');
  const [msg, setMsg] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  const [catForm, setCatForm] = useState<{ id?: string; name: string; description: string; status: Status } | null>(null);
  const [skillForm, setSkillForm] = useState<{
    id?: string;
    category_id: string;
    name: string;
    proficiency: Proficiency | '';
    note: string;
    status: Status;
  } | null>(null);
  const [saving, setSaving] = useState(false);
  const [delCat, setDelCat] = useState<SkillCategory | null>(null);
  const [delSkill, setDelSkill] = useState<Skill | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const [c, s] = await Promise.all([
        supabase.from('skill_categories').select('*').order('sort_order'),
        supabase.from('skills').select('*').order('sort_order'),
      ]);
      if (c.error) throw c.error;
      if (s.error) throw s.error;
      setCategories((c.data ?? []) as SkillCategory[]);
      setSkills((s.data ?? []) as Skill[]);
    } catch (e) {
      setMsg({ kind: 'error', text: errorMessage(e) });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const saveCategory = async (e: FormEvent) => {
    e.preventDefault();
    if (!catForm) return;
    setSaving(true);
    setMsg(null);
    try {
      const payload = { name: catForm.name.trim(), description: catForm.description.trim(), status: catForm.status };
      if (catForm.id) {
        const { error } = await supabase.from('skill_categories').update(payload).eq('id', catForm.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('skill_categories')
          .insert({ ...payload, sort_order: categories.length + 1 });
        if (error) throw error;
      }
      setCatForm(null);
      setMsg({ kind: 'success', text: 'Category saved.' });
      await load();
    } catch (e2) {
      setMsg({ kind: 'error', text: errorMessage(e2) });
    } finally {
      setSaving(false);
    }
  };

  const saveSkill = async (e: FormEvent) => {
    e.preventDefault();
    if (!skillForm) return;
    if (skillForm.status === 'published' && !skillForm.proficiency) {
      setMsg({ kind: 'error', text: 'Select a proficiency label before publishing a skill.' });
      return;
    }
    setSaving(true);
    setMsg(null);
    try {
      const payload = {
        category_id: skillForm.category_id,
        name: skillForm.name.trim(),
        proficiency: skillForm.proficiency || null,
        note: skillForm.note.trim(),
        status: skillForm.status,
      };
      if (skillForm.id) {
        const { error } = await supabase.from('skills').update(payload).eq('id', skillForm.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('skills').insert({ ...payload, sort_order: skills.length + 1 });
        if (error) throw error;
      }
      setSkillForm(null);
      setMsg({ kind: 'success', text: 'Skill saved.' });
      await load();
    } catch (e2) {
      setMsg({ kind: 'error', text: errorMessage(e2) });
    } finally {
      setSaving(false);
    }
  };

  const quickSkillUpdate = async (skill: Skill, patch: Partial<Skill>) => {
    const nextStatus = patch.status ?? skill.status;
    const nextProf = patch.proficiency !== undefined ? patch.proficiency : skill.proficiency;
    if (nextStatus === 'published' && !nextProf) {
      setMsg({ kind: 'error', text: `Set a proficiency label for "${skill.name}" before publishing.` });
      return;
    }
    const { error } = await supabase.from('skills').update(patch).eq('id', skill.id);
    if (error) return setMsg({ kind: 'error', text: errorMessage(error) });
    await load();
  };

  const moveCat = async (idx: number, dir: -1 | 1) => {
    const t = idx + dir;
    if (t < 0 || t >= categories.length) return;
    const next = [...categories];
    [next[idx], next[t]] = [next[t], next[idx]];
    setCategories(next);
    await supabase.rpc('reorder_items', { p_table: 'skill_categories', p_ids: next.map((c) => c.id) });
  };

  const visibleSkills = skills.filter((s) => {
    if (selectedCat !== 'all' && s.category_id !== selectedCat) return false;
    const q = search.trim().toLowerCase();
    return !q || s.name.toLowerCase().includes(q);
  });

  const catName = (id: string) => categories.find((c) => c.id === id)?.name ?? '—';

  return (
    <div>
      <PageHeader
        title="Skills & Categories"
        description="Assign an honest proficiency label before publishing a technology. Publish a category for its published skills to appear publicly."
        actions={
          <>
            <button
              type="button"
              onClick={() => setCatForm({ name: '', description: '', status: 'published' })}
              className={btnSecondary}
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Category</span>
            </button>
            <button
              type="button"
              disabled={categories.length === 0}
              onClick={() =>
                setSkillForm({
                  category_id: categories[0]?.id ?? '',
                  name: '',
                  proficiency: 'Working Knowledge',
                  note: '',
                  status: 'draft',
                })
              }
              className={btnPrimary}
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Skill</span>
            </button>
          </>
        }
      />

      {msg && <div className="mb-5"><Notice kind={msg.kind} message={msg.text} onClose={() => setMsg(null)} /></div>}

      {catForm && (
        <form onSubmit={saveCategory} className="mb-6 space-y-4 border border-zinc-700 bg-zinc-950 p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-zinc-100">{catForm.id ? 'Edit Category' : 'New Category'}</h2>
            <button type="button" onClick={() => setCatForm(null)} className="text-zinc-400"><X className="h-4 w-4" /></button>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Category Name" required>
              <input type="text" required value={catForm.name} onChange={(e) => setCatForm({ ...catForm, name: e.target.value })} className={inputCls} />
            </Field>
            <Field label="Short Description">
              <input type="text" value={catForm.description} onChange={(e) => setCatForm({ ...catForm, description: e.target.value })} className={inputCls} />
            </Field>
            <Field label="Status">
              <select value={catForm.status} onChange={(e) => setCatForm({ ...catForm, status: e.target.value as Status })} className={inputCls}>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="unpublished">Unpublished</option>
              </select>
            </Field>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setCatForm(null)} className={btnSecondary}>Cancel</button>
            <button type="submit" disabled={saving} className={btnPrimary}>Save Category</button>
          </div>
        </form>
      )}

      {skillForm && (
        <form onSubmit={saveSkill} className="mb-6 space-y-4 border border-zinc-700 bg-zinc-950 p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-zinc-100">{skillForm.id ? 'Edit Skill' : 'New Skill'}</h2>
            <button type="button" onClick={() => setSkillForm(null)} className="text-zinc-400"><X className="h-4 w-4" /></button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="Category" required>
              <select value={skillForm.category_id} onChange={(e) => setSkillForm({ ...skillForm, category_id: e.target.value })} className={inputCls}>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </Field>
            <Field label="Technology / Skill Name" required>
              <input type="text" required value={skillForm.name} onChange={(e) => setSkillForm({ ...skillForm, name: e.target.value })} className={inputCls} />
            </Field>
            <Field label="Proficiency Label">
              <select value={skillForm.proficiency} onChange={(e) => setSkillForm({ ...skillForm, proficiency: e.target.value as Proficiency | '' })} className={inputCls}>
                <option value="">Unconfirmed (Draft only)</option>
                {PROFICIENCY_LEVELS.map((lvl) => <option key={lvl} value={lvl}>{lvl}</option>)}
              </select>
            </Field>
            <Field label="Status">
              <select value={skillForm.status} onChange={(e) => setSkillForm({ ...skillForm, status: e.target.value as Status })} className={inputCls}>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="unpublished">Unpublished</option>
              </select>
            </Field>
          </div>
          <Field label="Optional Context Note">
            <input type="text" value={skillForm.note} onChange={(e) => setSkillForm({ ...skillForm, note: e.target.value })} placeholder="e.g., Daily operational use on access OLTs" className={inputCls} />
          </Field>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setSkillForm(null)} className={btnSecondary}>Cancel</button>
            <button type="submit" disabled={saving} className={btnPrimary}>Save Skill</button>
          </div>
        </form>
      )}

      {/* Categories strip */}
      <section className="mb-8 border border-zinc-800 bg-zinc-950">
        <div className="border-b border-zinc-800 px-4 py-3 text-xs font-semibold text-zinc-200">
          Skill Categories ({categories.length})
        </div>
        <div className="divide-y divide-zinc-800/70">
          {categories.map((cat, idx) => (
            <div key={cat.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 text-xs">
              <div>
                <span className="font-medium text-zinc-100">{cat.name}</span>
                {cat.description && <span className="ml-2 text-zinc-500">— {cat.description}</span>}
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge status={cat.status} />
                <button type="button" onClick={() => moveCat(idx, -1)} disabled={idx === 0} className="p-1 text-zinc-400 hover:text-white disabled:opacity-30"><ArrowUp className="h-3.5 w-3.5" /></button>
                <button type="button" onClick={() => moveCat(idx, 1)} disabled={idx === categories.length - 1} className="p-1 text-zinc-400 hover:text-white disabled:opacity-30"><ArrowDown className="h-3.5 w-3.5" /></button>
                <button
                  type="button"
                  onClick={async () => {
                    await supabase
                      .from('skill_categories')
                      .update({ status: cat.status === 'published' ? 'unpublished' : 'published' })
                      .eq('id', cat.id);
                    await load();
                  }}
                  className={btnSecondary}
                >
                  {cat.status === 'published' ? 'Unpublish' : 'Publish'}
                </button>
                <button type="button" onClick={() => setCatForm({ id: cat.id, name: cat.name, description: cat.description, status: cat.status })} className={btnSecondary}><Pencil className="h-3 w-3" /></button>
                <button type="button" onClick={() => setDelCat(cat)} className={btnDanger}><Trash2 className="h-3 w-3" /></button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Skills table with quick inline proficiency + publish controls */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search skills…"
          className="w-full max-w-xs border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-100 placeholder:text-zinc-500"
        />
        <select
          value={selectedCat}
          onChange={(e) => setSelectedCat(e.target.value)}
          className="border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-200"
        >
          <option value="all">All categories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="py-10 text-sm text-zinc-500">Loading skills…</div>
      ) : (
        <div className="overflow-x-auto border border-zinc-800 bg-zinc-950">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-zinc-800 text-zinc-500">
              <tr>
                <th className="px-4 py-3 font-medium">Skill</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Proficiency Label</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/70">
              {visibleSkills.map((skill) => (
                <tr key={skill.id} className="hover:bg-zinc-900/40">
                  <td className="px-4 py-2.5 font-medium text-zinc-100">{skill.name}</td>
                  <td className="px-4 py-2.5 text-zinc-400">{catName(skill.category_id)}</td>
                  <td className="px-4 py-2.5">
                    <select
                      value={skill.proficiency ?? ''}
                      onChange={(e) =>
                        quickSkillUpdate(skill, {
                          proficiency: (e.target.value || null) as Proficiency | null,
                          status: !e.target.value && skill.status === 'published' ? 'draft' : skill.status,
                        })
                      }
                      className="border border-zinc-700 bg-zinc-900 px-2 py-1 text-xs text-zinc-200"
                    >
                      <option value="">Not confirmed</option>
                      {PROFICIENCY_LEVELS.map((lvl) => <option key={lvl} value={lvl}>{lvl}</option>)}
                    </select>
                  </td>
                  <td className="px-4 py-2.5"><StatusBadge status={skill.status} /></td>
                  <td className="px-4 py-2.5">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          quickSkillUpdate(skill, {
                            status: skill.status === 'published' ? 'unpublished' : 'published',
                          })
                        }
                        className={btnSecondary}
                      >
                        {skill.status === 'published' ? 'Unpublish' : 'Publish'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setSkillForm({
                            id: skill.id,
                            category_id: skill.category_id,
                            name: skill.name,
                            proficiency: skill.proficiency ?? '',
                            note: skill.note,
                            status: skill.status,
                          })
                        }
                        className={btnSecondary}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button type="button" onClick={() => setDelSkill(skill)} className={btnDanger}><Trash2 className="h-3.5 w-3.5" /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(delCat)}
        title="Delete category?"
        description={`Deleting "${delCat?.name}" will also delete all skills inside it.`}
        busy={saving}
        onConfirm={async () => {
          if (!delCat) return;
          setSaving(true);
          await supabase.from('skill_categories').delete().eq('id', delCat.id);
          setDelCat(null);
          setSaving(false);
          await load();
        }}
        onCancel={() => setDelCat(null)}
      />

      <ConfirmDialog
        open={Boolean(delSkill)}
        title="Delete skill?"
        description={`Remove "${delSkill?.name}" permanently?`}
        busy={saving}
        onConfirm={async () => {
          if (!delSkill) return;
          setSaving(true);
          await supabase.from('skills').delete().eq('id', delSkill.id);
          setDelSkill(null);
          setSaving(false);
          await load();
        }}
        onCancel={() => setDelSkill(null)}
      />
    </div>
  );
}
