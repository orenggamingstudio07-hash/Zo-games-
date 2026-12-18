import { useEffect, useState } from 'react';
import { Plus, Upload, RotateCcw, Eye, Star, Power, Edit3, X } from 'lucide-react';

const FRONTEND_ORIGIN = import.meta.env.VITE_FRONTEND_URL || 'http://localhost:5173';

export function GameManagement({ adminApi }) {
  const [games, setGames] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [editing, setEditing] = useState(null);
  const [replacing, setReplacing] = useState(null);
  const [error, setError] = useState('');
  const [uploadPct, setUploadPct] = useState(0);
  const [busy, setBusy] = useState(false);

  const [form, setForm] = useState({
    name: '',
    gameCode: '',
    slug: '',
    category: 'SURVIVAL',
    orientation: 'PORTRAIT',
    aspectRatio: '9:16',
    version: '1.0.0',
    engine: 'UNITY_WEBGL',
    unityLoaderType: 'UNITY_2019',
    gameUrl: '',
    instructions: '',
    description: '',
    enabled: true,
    featured: true,
    practiceModeOnly: true,
  });
  const [thumbFile, setThumbFile] = useState(null);
  const [bannerFile, setBannerFile] = useState(null);
  const [zipFile, setZipFile] = useState(null);
  const [replaceVersion, setReplaceVersion] = useState('');
  const [replaceZip, setReplaceZip] = useState(null);

  const loadGames = () => {
    adminApi.get('/admin/games').then((r) => setGames(Array.isArray(r.data?.data) ? r.data.data : [])).catch(() => {});
  };

  useEffect(() => {
    loadGames();
  }, []);

  const toggleEnabled = async (g) => {
    await adminApi.patch(`/admin/games/${g.id}/toggle?enabled=${!g.enabled}`);
    loadGames();
  };

  const toggleFeatured = async (g) => {
    await adminApi.put(`/admin/games/${g.id}`, { featured: !g.featured });
    loadGames();
  };

  const handleAddUnity = async (e) => {
    e.preventDefault();
    setError('');
    if (!zipFile && !form.gameUrl.trim()) {
      setError('Provide either a Unity WebGL ZIP archive or an External Game URL.');
      return;
    }
    setBusy(true);
    setUploadPct(0);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, String(v)));
      if (thumbFile) fd.append('thumbnail', thumbFile);
      if (bannerFile) fd.append('banner', bannerFile);
      if (zipFile) fd.append('buildZip', zipFile);

      await adminApi.post('/admin/games/unity', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (evt) => {
          if (evt.total) setUploadPct(Math.round((evt.loaded * 100) / evt.total));
        },
      });
      setShowAdd(false);
      setZipFile(null);
      setThumbFile(null);
      setBannerFile(null);
      loadGames();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to upload Unity game.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await adminApi.put(`/admin/games/${editing.id}`, {
        name: editing.name,
        description: editing.description,
        category: editing.category,
        orientation: editing.orientation,
        aspectRatio: editing.aspectRatio,
        instructions: editing.instructions,
        version: editing.version,
        enabled: editing.enabled,
        featured: editing.featured,
        practiceModeOnly: editing.practiceModeOnly,
      });
      setEditing(null);
      loadGames();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to update game.');
    } finally {
      setBusy(false);
    }
  };

  const handleReplaceBuild = async (e) => {
    e.preventDefault();
    if (!replaceZip || !replaceVersion.trim()) {
      setError('Version and Unity WebGL ZIP are required.');
      return;
    }
    setError('');
    setBusy(true);
    setUploadPct(0);
    try {
      const fd = new FormData();
      fd.append('version', replaceVersion.trim());
      fd.append('engine', replacing.engine || 'UNITY_WEBGL');
      fd.append('buildZip', replaceZip);
      await adminApi.post(`/admin/games/${replacing.id}/upload-build`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (evt) => {
          if (evt.total) setUploadPct(Math.round((evt.loaded * 100) / evt.total));
        },
      });
      setReplacing(null);
      setReplaceZip(null);
      loadGames();
    } catch (err) {
      setError(err?.response?.data?.message || 'Build replacement failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleRollback = async (g, version) => {
    if (!version) return;
    try {
      await adminApi.post(`/admin/games/${g.id}/rollback`, { version });
      loadGames();
    } catch (err) {
      alert(err?.response?.data?.message || 'Rollback failed');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-black text-pv-gold">Game Management</h1>
        <button
          type="button"
          onClick={() => { setError(''); setShowAdd(true); }}
          className="inline-flex items-center gap-2 rounded-xl bg-pv-green px-4 py-2.5 text-xs font-extrabold text-pv-bg hover:brightness-110"
        >
          <Plus className="h-4 w-4" /> Add Unity Game
        </button>
      </div>

      <div className="rounded-2xl bg-pv-surface border border-pv-border overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-pv-card border-b border-pv-border text-pv-gold uppercase">
            <tr>
              <th className="p-3">Code</th>
              <th className="p-3">Name</th>
              <th className="p-3">Engine</th>
              <th className="p-3">Category</th>
              <th className="p-3">Orient</th>
              <th className="p-3">Version</th>
              <th className="p-3">Status</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-pv-border/50">
            {games.map((g) => (
              <tr key={g.id}>
                <td className="p-3 font-mono font-bold text-pv-gold">{g.gameCode}</td>
                <td className="p-3 font-semibold">{g.name}</td>
                <td className="p-3">{g.engine || 'INTERNAL'}</td>
                <td className="p-3">{g.category}</td>
                <td className="p-3">{g.orientation || 'LANDSCAPE'}</td>
                <td className="p-3">{g.version || '1.0.0'}</td>
                <td className="p-3">
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${g.enabled ? 'bg-emerald-500/20 text-emerald-300' : 'bg-red-500/20 text-red-300'}`}>
                    {g.enabled ? 'ACTIVE' : 'DISABLED'}
                  </span>
                </td>
                <td className="p-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button type="button" onClick={() => toggleEnabled(g)} title="Enable/Disable" className="rounded-lg bg-pv-card p-1.5 hover:bg-pv-active">
                      <Power className={`h-3.5 w-3.5 ${g.enabled ? 'text-pv-green' : 'text-red-400'}`} />
                    </button>
                    <button type="button" onClick={() => toggleFeatured(g)} title="Toggle Featured" className="rounded-lg bg-pv-card p-1.5 hover:bg-pv-active">
                      <Star className={`h-3.5 w-3.5 ${g.featured ? 'text-pv-gold fill-current' : 'text-purple-300'}`} />
                    </button>
                    <button type="button" onClick={() => { setError(''); setEditing({ ...g }); }} title="Edit" className="rounded-lg bg-pv-card p-1.5 hover:bg-pv-active">
                      <Edit3 className="h-3.5 w-3.5 text-sky-300" />
                    </button>
                    <button type="button" onClick={() => { setError(''); setReplaceVersion(''); setReplacing(g); }} title="Replace Build" className="rounded-lg bg-pv-card p-1.5 hover:bg-pv-active">
                      <Upload className="h-3.5 w-3.5 text-amber-300" />
                    </button>
                    <a href={`${FRONTEND_ORIGIN}/play/${g.gameCode}`} target="_blank" rel="noreferrer" title="Preview" className="rounded-lg bg-pv-card p-1.5 hover:bg-pv-active">
                      <Eye className="h-3.5 w-3.5 text-emerald-300" />
                    </a>
                    {Array.isArray(g.buildHistory) && g.buildHistory.length > 0 && (
                      <select
                        aria-label="Rollback version"
                        defaultValue=""
                        onChange={(e) => handleRollback(g, e.target.value)}
                        className="rounded-lg bg-pv-card border border-pv-border px-1.5 py-1 text-[10px]"
                      >
                        <option value="" disabled>Rollback...</option>
                        {g.buildHistory.map((b, idx) => (
                          <option key={idx} value={b.version}>v{b.version}</option>
                        ))}
                      </select>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add Unity Game Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 overflow-y-auto">
          <form onSubmit={handleAddUnity} className="w-full max-w-lg rounded-3xl bg-pv-surface border border-pv-border p-6 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-black text-pv-gold">Add Game (Unity WebGL / HTML5)</h2>
              <button type="button" onClick={() => setShowAdd(false)}><X className="h-5 w-5" /></button>
            </div>
            {error && <div className="rounded-lg bg-red-950/60 border border-red-500/40 p-2.5 text-xs text-red-200">{error}</div>}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <input required placeholder="Game Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded-xl bg-pv-card border border-pv-border px-3 py-2" />
              <input required placeholder="Game Code (e.g. SPACE_DODGE)" value={form.gameCode} onChange={(e) => setForm({ ...form, gameCode: e.target.value })} className="rounded-xl bg-pv-card border border-pv-border px-3 py-2" />
              <input placeholder="Slug (optional, auto-generated)" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} className="rounded-xl bg-pv-card border border-pv-border px-3 py-2" />
              <select value={form.engine} onChange={(e) => setForm({ ...form, engine: e.target.value })} className="rounded-xl bg-pv-card border border-pv-border px-3 py-2">
                <option value="UNITY_WEBGL">Unity WebGL</option>
                <option value="HTML5">HTML5</option>
                <option value="REACT">React</option>
                <option value="CANVAS">Canvas</option>
              </select>
              {form.engine === 'UNITY_WEBGL' && (
                <select value={form.unityLoaderType} onChange={(e) => setForm({ ...form, unityLoaderType: e.target.value })} className="rounded-xl bg-pv-card border border-pv-border px-3 py-2">
                  <option value="UNITY_2019">Unity 2019 (UnityLoader.js)</option>
                  <option value="UNITY_MODERN">Unity Modern (createUnityInstance)</option>
                </select>
              )}
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="rounded-xl bg-pv-card border border-pv-border px-3 py-2">
                {['SURVIVAL', 'ARCADE', 'PUZZLE', 'BOARD', 'SPORTS', 'CASUAL', 'STRATEGY'].map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <select value={form.orientation} onChange={(e) => setForm({ ...form, orientation: e.target.value, aspectRatio: e.target.value === 'PORTRAIT' ? '9:16' : '16:9' })} className="rounded-xl bg-pv-card border border-pv-border px-3 py-2">
                <option value="PORTRAIT">Portrait (9:16)</option>
                <option value="LANDSCAPE">Landscape (16:9)</option>
              </select>
              <input required placeholder="Version (1.0.0)" value={form.version} onChange={(e) => setForm({ ...form, version: e.target.value })} className="rounded-xl bg-pv-card border border-pv-border px-3 py-2" />
              <input placeholder="Aspect Ratio" value={form.aspectRatio} onChange={(e) => setForm({ ...form, aspectRatio: e.target.value })} className="rounded-xl bg-pv-card border border-pv-border px-3 py-2" />
            </div>
            <input placeholder="External / CDN Game URL (optional if ZIP uploaded)" value={form.gameUrl} onChange={(e) => setForm({ ...form, gameUrl: e.target.value })} className="w-full rounded-xl bg-pv-card border border-pv-border px-3 py-2 text-xs" />
            <input placeholder="Short Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full rounded-xl bg-pv-card border border-pv-border px-3 py-2 text-xs" />
            <textarea rows={2} placeholder="Game Instructions" value={form.instructions} onChange={(e) => setForm({ ...form, instructions: e.target.value })} className="w-full rounded-xl bg-pv-card border border-pv-border px-3 py-2 text-xs" />
            <div className="grid grid-cols-1 gap-2 text-xs">
              <label className="block">Thumbnail (PNG/JPG): <input type="file" accept="image/*" onChange={(e) => setThumbFile(e.target.files?.[0] || null)} className="mt-1 block w-full" /></label>
              <label className="block">Banner (PNG/JPG): <input type="file" accept="image/*" onChange={(e) => setBannerFile(e.target.files?.[0] || null)} className="mt-1 block w-full" /></label>
              <label className="block font-bold text-pv-gold">Unity WebGL ZIP (or use External URL above): <input type="file" accept=".zip" onChange={(e) => setZipFile(e.target.files?.[0] || null)} className="mt-1 block w-full font-normal text-white" /></label>
            </div>
            <div className="flex flex-wrap gap-4 text-xs">
              <label className="flex items-center gap-1.5"><input type="checkbox" checked={form.enabled} onChange={(e) => setForm({ ...form, enabled: e.target.checked })} /> Enabled</label>
              <label className="flex items-center gap-1.5"><input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} /> Featured</label>
              <label className="flex items-center gap-1.5"><input type="checkbox" checked={form.practiceModeOnly} onChange={(e) => setForm({ ...form, practiceModeOnly: e.target.checked })} /> Practice Mode Only</label>
            </div>
            {busy && (
              <div className="w-full h-2.5 rounded-full bg-pv-card overflow-hidden">
                <div className="h-full bg-pv-green transition-all" style={{ width: `${uploadPct}%` }} />
              </div>
            )}
            <button disabled={busy} type="submit" className="w-full rounded-xl bg-pv-green py-2.5 text-xs font-extrabold text-pv-bg disabled:opacity-60">
              {busy ? `Uploading (${uploadPct}%)...` : 'Upload & Publish Unity Game'}
            </button>
          </form>
        </div>
      )}

      {/* Edit Game Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <form onSubmit={handleSaveEdit} className="w-full max-w-md rounded-3xl bg-pv-surface border border-pv-border p-6 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-black text-pv-gold">Edit {editing.gameCode}</h2>
              <button type="button" onClick={() => setEditing(null)}><X className="h-5 w-5" /></button>
            </div>
            {error && <div className="rounded-lg bg-red-950/60 border border-red-500/40 p-2 text-red-200">{error}</div>}
            <input value={editing.name || ''} onChange={(e) => setEditing({ ...editing, name: e.target.value })} className="w-full rounded-xl bg-pv-card border border-pv-border px-3 py-2" placeholder="Name" />
            <div className="grid grid-cols-2 gap-2">
              <select value={editing.category || 'ARCADE'} onChange={(e) => setEditing({ ...editing, category: e.target.value })} className="rounded-xl bg-pv-card border border-pv-border px-3 py-2">
                {['ACTION', 'SURVIVAL', 'ARCADE', 'PUZZLE', 'BOARD', 'SPORTS', 'CASUAL', 'STRATEGY'].map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <select value={editing.orientation || 'LANDSCAPE'} onChange={(e) => setEditing({ ...editing, orientation: e.target.value })} className="rounded-xl bg-pv-card border border-pv-border px-3 py-2">
                <option value="PORTRAIT">PORTRAIT</option>
                <option value="LANDSCAPE">LANDSCAPE</option>
              </select>
              <input value={editing.aspectRatio || ''} onChange={(e) => setEditing({ ...editing, aspectRatio: e.target.value })} className="rounded-xl bg-pv-card border border-pv-border px-3 py-2" placeholder="Aspect Ratio (e.g. 16:9)" />
              <input value={editing.version || ''} onChange={(e) => setEditing({ ...editing, version: e.target.value })} className="rounded-xl bg-pv-card border border-pv-border px-3 py-2" placeholder="Version" />
            </div>
            <input value={editing.description || ''} onChange={(e) => setEditing({ ...editing, description: e.target.value })} className="w-full rounded-xl bg-pv-card border border-pv-border px-3 py-2" placeholder="Description" />
            <textarea rows={3} value={editing.instructions || ''} onChange={(e) => setEditing({ ...editing, instructions: e.target.value })} className="w-full rounded-xl bg-pv-card border border-pv-border px-3 py-2" placeholder="Instructions" />
            <div className="flex flex-wrap gap-4">
              <label className="flex items-center gap-1.5"><input type="checkbox" checked={Boolean(editing.enabled)} onChange={(e) => setEditing({ ...editing, enabled: e.target.checked })} /> Enabled</label>
              <label className="flex items-center gap-1.5"><input type="checkbox" checked={Boolean(editing.featured)} onChange={(e) => setEditing({ ...editing, featured: e.target.checked })} /> Featured</label>
              <label className="flex items-center gap-1.5"><input type="checkbox" checked={Boolean(editing.practiceModeOnly)} onChange={(e) => setEditing({ ...editing, practiceModeOnly: e.target.checked })} /> Practice Mode</label>
            </div>
            <button disabled={busy} type="submit" className="w-full rounded-xl bg-pv-green py-2.5 font-extrabold text-pv-bg">Save Changes</button>
          </form>
        </div>
      )}

      {/* Replace Build Modal */}
      {replacing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <form onSubmit={handleReplaceBuild} className="w-full max-w-md rounded-3xl bg-pv-surface border border-pv-border p-6 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-black text-pv-gold">Replace Build: {replacing.gameCode}</h2>
              <button type="button" onClick={() => setReplacing(null)}><X className="h-5 w-5" /></button>
            </div>
            {error && <div className="rounded-lg bg-red-950/60 border border-red-500/40 p-2 text-red-200">{error}</div>}
            <input required placeholder="New Version (e.g. 1.0.1)" value={replaceVersion} onChange={(e) => setReplaceVersion(e.target.value)} className="w-full rounded-xl bg-pv-card border border-pv-border px-3 py-2" />
            <input required type="file" accept=".zip" onChange={(e) => setReplaceZip(e.target.files?.[0] || null)} className="w-full" />
            {busy && (
              <div className="w-full h-2 rounded-full bg-pv-card overflow-hidden">
                <div className="h-full bg-pv-green" style={{ width: `${uploadPct}%` }} />
              </div>
            )}
            <button disabled={busy} type="submit" className="w-full rounded-xl bg-pv-green py-2.5 font-extrabold text-pv-bg">
              {busy ? `Uploading (${uploadPct}%)...` : 'Upload New Build'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
