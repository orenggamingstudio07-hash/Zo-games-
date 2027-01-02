import { useEffect, useState } from 'react';

export function PokerAdmin({ adminApi }) {
  const [stats, setStats] = useState(null);
  const [cfg, setCfg] = useState(null);
  const [msg, setMsg] = useState('');

  const load = () => {
    adminApi.get('/poker/admin/stats').then((r) => setStats(r.data?.data)).catch(() => {});
    adminApi.get('/poker/admin/config').then((r) => setCfg(r.data?.data)).catch(() => {});
  };

  useEffect(() => { load(); }, []);

  const saveConfig = async (e) => {
    e.preventDefault();
    if (!cfg) return;
    const { data } = await adminApi.put('/poker/admin/config', cfg);
    setCfg(data.data);
    setMsg('Poker configuration saved.');
  };

  const updateTable = async (t) => {
    const sb = Number(prompt('Small Blind:', t.smallBlind));
    const bb = Number(prompt('Big Blind:', t.bigBlind));
    if (!sb || !bb) return;
    await adminApi.put(`/poker/admin/tables/${t.id}/config`, {
      smallBlind: sb,
      bigBlind: bb,
      minBuyIn: t.minBuyIn,
      maxBuyIn: t.maxBuyIn,
    });
    setMsg(`Updated blinds for ${t.name}.`);
    load();
  };

  if (!stats && !cfg) return <div className="text-xs text-purple-200">Loading Poker management...</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-black text-pv-gold">Texas Hold&apos;em Poker Management</h1>
        <button type="button" onClick={load} className="rounded-xl bg-pv-card border border-pv-border px-4 py-2 text-xs font-bold">
          Refresh
        </button>
      </div>

      {msg && <div className="rounded-xl bg-emerald-950/60 border border-emerald-500/40 p-3 text-xs text-emerald-300">{msg}</div>}

      {stats && (
        <div className="grid grid-cols-3 gap-4">
          <div className="rounded-2xl bg-pv-surface border border-pv-border p-4">
            <div className="text-xs text-purple-300">Total Tables</div>
            <div className="text-2xl font-black text-white mt-1">{stats.totalTables}</div>
          </div>
          <div className="rounded-2xl bg-pv-surface border border-pv-border p-4">
            <div className="text-xs text-purple-300">Active Hands</div>
            <div className="text-2xl font-black text-emerald-400 mt-1">{stats.activeHands}</div>
          </div>
          <div className="rounded-2xl bg-pv-surface border border-pv-border p-4">
            <div className="text-xs text-purple-300">Seated Players</div>
            <div className="text-2xl font-black text-cyan-300 mt-1">{stats.totalSeatedPlayers}</div>
          </div>
        </div>
      )}

      {cfg && (
        <form onSubmit={saveConfig} className="rounded-2xl bg-pv-surface border border-pv-border p-5 space-y-4">
          <h2 className="text-sm font-black text-pv-gold uppercase">Global Poker &amp; AI Bot Configuration</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <label className="flex items-center gap-2 font-bold text-white cursor-pointer">
              <input type="checkbox" checked={Boolean(cfg.pokerEnabled)} onChange={(e) => setCfg({ ...cfg, pokerEnabled: e.target.checked })} />
              Enable Poker
            </label>
            <label className="flex items-center gap-2 font-bold text-white cursor-pointer">
              <input type="checkbox" checked={Boolean(cfg.botsEnabled)} onChange={(e) => setCfg({ ...cfg, botsEnabled: e.target.checked })} />
              Enable AI Bots
            </label>
            <label className="block">
              <span className="text-purple-300 font-bold">Bot Difficulty</span>
              <select value={cfg.defaultDifficulty || 'MEDIUM'} onChange={(e) => setCfg({ ...cfg, defaultDifficulty: e.target.value })} className="mt-1 w-full rounded-xl bg-pv-card border border-pv-border px-2.5 py-1.5 text-white">
                <option value="EASY">EASY</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="HARD">HARD</option>
              </select>
            </label>
            <label className="block">
              <span className="text-purple-300 font-bold">Max Players (2–9)</span>
              <input type="number" min="2" max="9" value={cfg.defaultMaxPlayers ?? 9} onChange={(e) => setCfg({ ...cfg, defaultMaxPlayers: Number(e.target.value) })} className="mt-1 w-full rounded-xl bg-pv-card border border-pv-border px-2.5 py-1.5 text-white" />
            </label>
            <label className="block">
              <span className="text-purple-300 font-bold">Small Blind</span>
              <input type="number" min="1" value={cfg.defaultSmallBlind ?? 10} onChange={(e) => setCfg({ ...cfg, defaultSmallBlind: Number(e.target.value) })} className="mt-1 w-full rounded-xl bg-pv-card border border-pv-border px-2.5 py-1.5 text-white" />
            </label>
            <label className="block">
              <span className="text-purple-300 font-bold">Big Blind</span>
              <input type="number" min="1" value={cfg.defaultBigBlind ?? 20} onChange={(e) => setCfg({ ...cfg, defaultBigBlind: Number(e.target.value) })} className="mt-1 w-full rounded-xl bg-pv-card border border-pv-border px-2.5 py-1.5 text-white" />
            </label>
            <label className="block">
              <span className="text-purple-300 font-bold">Min Buy-In</span>
              <input type="number" min="20" value={cfg.defaultMinBuyIn ?? 200} onChange={(e) => setCfg({ ...cfg, defaultMinBuyIn: Number(e.target.value) })} className="mt-1 w-full rounded-xl bg-pv-card border border-pv-border px-2.5 py-1.5 text-white" />
            </label>
            <label className="block">
              <span className="text-purple-300 font-bold">Max Buy-In</span>
              <input type="number" min="100" value={cfg.defaultMaxBuyIn ?? 2000} onChange={(e) => setCfg({ ...cfg, defaultMaxBuyIn: Number(e.target.value) })} className="mt-1 w-full rounded-xl bg-pv-card border border-pv-border px-2.5 py-1.5 text-white" />
            </label>
          </div>
          <button type="submit" className="rounded-xl bg-pv-green px-5 py-2 text-xs font-extrabold text-pv-bg">
            Save Poker Settings
          </button>
        </form>
      )}

      {stats?.tables && (
        <div className="rounded-2xl bg-pv-surface border border-pv-border overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-pv-card border-b border-pv-border text-pv-gold uppercase">
              <tr>
                <th className="p-3">Table</th>
                <th className="p-3">Code</th>
                <th className="p-3">Status</th>
                <th className="p-3">Players</th>
                <th className="p-3">Blinds</th>
                <th className="p-3">Pot</th>
                <th className="p-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-pv-border/50">
              {stats.tables.map((t) => (
                <tr key={t.id}>
                  <td className="p-3 font-bold text-white">{t.name}</td>
                  <td className="p-3">{t.tableCode}</td>
                  <td className="p-3">{t.status}</td>
                  <td className="p-3">{t.seats?.length || 0}/{t.maxPlayers}</td>
                  <td className="p-3">{t.smallBlind}/{t.bigBlind}</td>
                  <td className="p-3 text-cyan-300 font-bold">{t.pot}</td>
                  <td className="p-3">
                    <button type="button" onClick={() => updateTable(t)} className="rounded-lg bg-pv-card border border-pv-border px-2.5 py-1 text-[11px] font-bold">
                      Edit Blinds
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
