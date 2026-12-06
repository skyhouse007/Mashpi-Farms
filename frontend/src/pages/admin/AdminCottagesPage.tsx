import { useEffect, useState } from 'react';
import { getToken } from '../../auth';
import { api } from '../../api';
import type { Cottage } from '../../types';

function formatInr(n: number) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(
    n
  );
}

export function AdminCottagesPage() {
  const token = getToken()!;
  const [cottages, setCottages] = useState<Cottage[]>([]);
  const [editing, setEditing] = useState<Cottage | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    api.adminCottages(token).then(setCottages).catch(console.error);
  }, [token]);

  async function save() {
    if (!editing) return;
    setSaving(true);
    setMessage('');
    try {
      const updated = await api.updateCottage(token, editing._id, {
        name: editing.name,
        tagline: editing.tagline,
        pricePerNight: editing.pricePerNight,
        description: editing.description,
        isActive: (editing as Cottage & { isActive?: boolean }).isActive ?? true,
      });
      setCottages((prev) => prev.map((c) => (c._id === updated._id ? updated : c)));
      setMessage('Saved.');
      setEditing(null);
    } catch (e) {
      setMessage(e instanceof Error ? e.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <h1 className="font-display text-3xl sm:text-4xl text-forest-950 mb-6 sm:mb-8">Cottages</h1>
      {message && <p className="text-sm text-forest-700 mb-4">{message}</p>}
      <div className="grid lg:grid-cols-2 gap-8">
        {cottages.map((c) => (
          <article key={c._id} className="bg-white border border-sand-200 overflow-hidden">
            <img src={c.heroImage} alt="" className="w-full h-40 object-cover" />
            <div className="p-6">
              <h2 className="font-display text-2xl">{c.name}</h2>
              <p className="text-sm text-forest-600 mt-1">{formatInr(c.pricePerNight)} / night</p>
              <p className="text-sm text-forest-500 mt-2">{c.faqs?.length ?? 0} FAQ entries</p>
              <button
                type="button"
                className="mt-4 text-sm uppercase tracking-wide text-forest-800 border-b border-gold-400"
                onClick={() => setEditing({ ...c })}
              >
                Edit basics
              </button>
            </div>
          </article>
        ))}
      </div>

      {editing && (
        <div className="fixed inset-0 bg-forest-950/50 flex items-center justify-center p-6 z-50">
          <div className="bg-white w-full max-w-lg p-8">
            <h3 className="font-display text-2xl mb-6">Edit {editing.name}</h3>
            <label className="block text-xs uppercase text-forest-600 mb-3">
              Name
              <input
                className="mt-1 w-full border px-3 py-2"
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
              />
            </label>
            <label className="block text-xs uppercase text-forest-600 mb-3">
              Tagline
              <input
                className="mt-1 w-full border px-3 py-2"
                value={editing.tagline || ''}
                onChange={(e) => setEditing({ ...editing, tagline: e.target.value })}
              />
            </label>
            <label className="block text-xs uppercase text-forest-600 mb-3">
              Price per night (INR)
              <input
                type="number"
                className="mt-1 w-full border px-3 py-2"
                value={editing.pricePerNight}
                onChange={(e) => setEditing({ ...editing, pricePerNight: Number(e.target.value) })}
              />
            </label>
            <label className="block text-xs uppercase text-forest-600 mb-6">
              Short description
              <textarea
                rows={3}
                className="mt-1 w-full border px-3 py-2"
                value={editing.description || ''}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              />
            </label>
            <div className="flex gap-3">
              <button type="button" className="btn-primary" disabled={saving} onClick={save}>
                {saving ? 'Saving…' : 'Save'}
              </button>
              <button type="button" className="btn-outline" onClick={() => setEditing(null)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}