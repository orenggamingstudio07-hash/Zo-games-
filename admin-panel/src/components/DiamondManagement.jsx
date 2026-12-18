import { useEffect, useState } from 'react';
import { Gem, Plus, Trash2, Save, Wallet } from 'lucide-react';

export function DiamondManagement({ adminApi }) {
  const [bundles, setBundles] = useState([]);
  const [users, setUsers] = useState([]);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const [newBundle, setNewBundle] = useState({
    diamonds: 5000,
    priceInr: 29,
    badge: '',
    iconType: 'BAG',
    active: true,
    displayOrder: 7,
  });

  const [adjust, setAdjust] = useState({
    userId: '',
    type: 'CREDIT',
    amount: 500,
    reason: 'Admin grant',
  });

  const load = () => {
    adminApi.get('/admin/diamond-bundles').then((r) => setBundles(r.data?.data || [])).catch(() => {});
    adminApi.get('/admin/users').then((r) => {
      const list = r.data?.data || [];
      setUsers(list);
      if (list[0] && !adjust.userId) setAdjust((a) => ({ ...a, userId: list[0].id }));
    }).catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const saveBundle = async (b) => {
    setErr('');
    setMsg('');
    try {
      await adminApi.put(`/admin/diamond-bundles/${b.id}`, b);
      setMsg(`Updated bundle: ${b.diamonds} Diamonds = ₹${b.priceInr}`);
      load();
    } catch (e) {
      setErr(e?.response?.data?.message || 'Failed to update bundle');
    }
  };

  const createBundle = async (e) => {
    e.preventDefault();
    setErr('');
    setMsg('');
    try {
      await adminApi.post('/admin/diamond-bundles', newBundle);
      setMsg('New diamond bundle created.');
      load();
    } catch (e2) {
      setErr(e2?.response?.data?.message || 'Failed to create bundle');
    }
  };

  const deleteBundle = async (id) => {
    setErr('');
    setMsg('');
    await adminApi.delete(`/admin/diamond-bundles/${id}`);
    setMsg('Bundle deleted.');
    load();
  };

  const handleAdjustWallet = async (e) => {
    e.preventDefault();
    if (!adjust.userId) return;
    setErr('');
    setMsg('');
    try {
      await adminApi.post(`/admin/wallets/${adjust.userId}/adjust`, {
        type: adjust.type,
        amount: Number(adjust.amount),
        reason: adjust.reason,
      });
      setMsg(`Wallet ${adjust.type} of ${adjust.amount} Diamonds applied.`);
    } catch (e2) {
      setErr(e2?.response?.data?.message || 'Wallet adjustment failed');
    }
  };

  const updateLocal = (id, field, val) => {
    setBundles((prev) => prev.map((b) => (b.id === id ? { ...b, [field]: val } : b)));
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-black text-pv-gold flex items-center gap-2">
        <Gem className="h-6 w-6 text-sky-400" /> Diamonds &amp; Rates Management
      </h1>

      {msg && <div className="rounded-xl bg-emerald-950/60 border border-emerald-500/40 p-3 text-xs text-emerald-300">{msg}</div>}
      {err && <div className="rounded-xl bg-red-950/60 border border-red-500/40 p-3 text-xs text-red-300">{err}</div>}

      {/* Bundle Rates Table */}
      <div className="rounded-2xl bg-pv-surface border border-pv-border overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-pv-card border-b border-pv-border text-pv-gold uppercase">
            <tr>
              <th className="p-3">Order</th>
              <th className="p-3">Diamonds</th>
              <th className="p-3">Price (₹)</th>
              <th className="p-3">Badge</th>
              <th className="p-3">Icon</th>
              <th className="p-3">Active</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-pv-border/50">
            {bundles.map((b) => (
              <tr key={b.id}>
                <td className="p-2">
                  <input type="number" value={b.displayOrder} onChange={(e) => updateLocal(b.id, 'displayOrder', Number(e.target.value))} className="w-14 rounded-lg bg-pv-card border border-pv-border px-2 py-1" />
                </td>
                <td className="p-2">
                  <input type="number" value={b.diamonds} onChange={(e) => updateLocal(b.id, 'diamonds', Number(e.target.value))} className="w-28 rounded-lg bg-pv-card border border-pv-border px-2 py-1 font-bold" />
                </td>
                <td className="p-2">
                  <input type="number" value={b.priceInr} onChange={(e) => updateLocal(b.id, 'priceInr', Number(e.target.value))} className="w-20 rounded-lg bg-pv-card border border-pv-border px-2 py-1 font-bold text-pv-gold" />
                </td>
                <td className="p-2">
                  <input type="text" value={b.badge || ''} onChange={(e) => updateLocal(b.id, 'badge', e.target.value)} placeholder="POPULAR / BEST VALUE" className="w-32 rounded-lg bg-pv-card border border-pv-border px-2 py-1" />
                </td>
                <td className="p-2">
                  <select value={b.iconType || 'BAG'} onChange={(e) => updateLocal(b.id, 'iconType', e.target.value)} className="rounded-lg bg-pv-card border border-pv-border px-2 py-1">
                    <option value="GEMS">GEMS</option>
                    <option value="BAG">BAG</option>
                  </select>
                </td>
                <td className="p-2">
                  <input type="checkbox" checked={Boolean(b.active)} onChange={(e) => updateLocal(b.id, 'active', e.target.checked)} />
                </td>
                <td className="p-2">
                  <div className="flex gap-1.5">
                    <button type="button" onClick={() => saveBundle(b)} className="inline-flex items-center gap-1 rounded-lg bg-pv-green px-2.5 py-1 text-[11px] font-bold text-pv-bg">
                      <Save className="h-3.5 w-3.5" /> Save
                    </button>
                    <button type="button" onClick={() => deleteBundle(b.id)} className="rounded-lg bg-red-500/20 p-1.5 text-red-300 hover:bg-red-500/30">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Add New Bundle */}
        <form onSubmit={createBundle} className="rounded-2xl bg-pv-surface border border-pv-border p-5 space-y-3 text-xs">
          <h2 className="text-sm font-black text-pv-gold uppercase flex items-center gap-1.5">
            <Plus className="h-4 w-4" /> Add Diamond Bundle Rate
          </h2>
          <div className="grid grid-cols-2 gap-3">
            <label>Diamonds <input type="number" required value={newBundle.diamonds} onChange={(e) => setNewBundle({ ...newBundle, diamonds: Number(e.target.value) })} className="mt-1 w-full rounded-xl bg-pv-card border border-pv-border px-3 py-2" /></label>
            <label>Price (₹) <input type="number" required value={newBundle.priceInr} onChange={(e) => setNewBundle({ ...newBundle, priceInr: Number(e.target.value) })} className="mt-1 w-full rounded-xl bg-pv-card border border-pv-border px-3 py-2" /></label>
            <label>Badge <input type="text" placeholder="POPULAR" value={newBundle.badge} onChange={(e) => setNewBundle({ ...newBundle, badge: e.target.value })} className="mt-1 w-full rounded-xl bg-pv-card border border-pv-border px-3 py-2" /></label>
            <label>Order <input type="number" value={newBundle.displayOrder} onChange={(e) => setNewBundle({ ...newBundle, displayOrder: Number(e.target.value) })} className="mt-1 w-full rounded-xl bg-pv-card border border-pv-border px-3 py-2" /></label>
          </div>
          <button type="submit" className="rounded-xl bg-pv-green px-5 py-2.5 font-extrabold text-pv-bg">Add Bundle</button>
        </form>

        {/* Credit / Debit User Diamonds */}
        <form onSubmit={handleAdjustWallet} className="rounded-2xl bg-pv-surface border border-pv-border p-5 space-y-3 text-xs">
          <h2 className="text-sm font-black text-pv-gold uppercase flex items-center gap-1.5">
            <Wallet className="h-4 w-4" /> Adjust User Diamonds
          </h2>
          <div className="grid grid-cols-2 gap-3">
            <label className="col-span-2">Player
              <select value={adjust.userId} onChange={(e) => setAdjust({ ...adjust, userId: e.target.value })} className="mt-1 w-full rounded-xl bg-pv-card border border-pv-border px-3 py-2">
                {users.map((u) => (
                  <option key={u.id} value={u.id}>{u.username} ({u.email || u.playerId})</option>
                ))}
              </select>
            </label>
            <label>Action
              <select value={adjust.type} onChange={(e) => setAdjust({ ...adjust, type: e.target.value })} className="mt-1 w-full rounded-xl bg-pv-card border border-pv-border px-3 py-2">
                <option value="CREDIT">CREDIT (+)</option>
                <option value="DEBIT">DEBIT (-)</option>
              </select>
            </label>
            <label>Diamonds <input type="number" min="1" required value={adjust.amount} onChange={(e) => setAdjust({ ...adjust, amount: Number(e.target.value) })} className="mt-1 w-full rounded-xl bg-pv-card border border-pv-border px-3 py-2" /></label>
            <label className="col-span-2">Reason <input type="text" required value={adjust.reason} onChange={(e) => setAdjust({ ...adjust, reason: e.target.value })} className="mt-1 w-full rounded-xl bg-pv-card border border-pv-border px-3 py-2" /></label>
          </div>
          <button type="submit" className="rounded-xl bg-pv-active px-5 py-2.5 font-extrabold text-white">Apply Adjustment</button>
        </form>
      </div>
    </div>
  );
}
