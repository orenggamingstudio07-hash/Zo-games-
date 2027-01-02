import { useEffect, useState } from 'react';
import { Bot, Save, Spade } from 'lucide-react';

export function ThreePattiAdmin({ adminApi }) {
  const [stats, setStats] = useState(null);
  const [botCfg, setBotCfg] = useState(null);
  const [saving, setSaving] = useState(null);
  const [msg, setMsg] = useState('');

  const load = () => {
    adminApi.get('/three-patti/admin/stats').then((r) => setStats(r.data?.data || null)).catch(() => {});
    adminApi.get('/three-patti/admin/bot-config').then((r) => setBotCfg(r.data?.data || null)).catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const bumpLimit = async (t) => {
    setSaving(t.id);
    try {
      await adminApi.put(`/three-patti/admin/tables/${t.id}/limits`, {
        bootAmount: t.bootAmount,
        bettingLimit: t.bettingLimit + 100,
      });
      load();
    } finally {
      setSaving(null);
    }
  };

  const saveBotConfig = async (e) => {
    e.preventDefault();
    if (!botCfg) return;
    setSaving('bot');
    setMsg('');
    try {
      const { data } = await adminApi.put('/three-patti/admin/bot-config', botCfg);
      setBotCfg(data?.data || botCfg);
      setMsg('AI Bot settings saved.');
    } finally {
      setSaving(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-2xl font-black text-pv-gold">
        <Spade className="h-6 w-6" /> Three Patti Management
      </div>

      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-2xl bg-pv-surface border border-pv-border p-4">
            <div className="text-xs text-purple-200">Active Tables</div>
            <div className="text-2xl font-black text-pv-gold mt-1">{stats.activeTables}</div>
          </div>
          <div className="rounded-2xl bg-pv-surface border border-pv-border p-4">
            <div className="text-xs text-purple-200">Live Games</div>
            <div className="text-2xl font-black text-pv-gold mt-1">{stats.activeGames}</div>
          </div>
          <div className="rounded-2xl bg-pv-surface border border-pv-border p-4">
            <div className="text-xs text-purple-200">Recent Rounds</div>
            <div className="text-2xl font-black text-pv-gold mt-1">{stats.recentRounds}</div>
          </div>
        </div>
      )}

      {botCfg && (
        <form onSubmit={saveBotConfig} className="rounded-2xl bg-pv-surface border border-pv-border p-5 space-y-4">
          <div className="flex items-center gap-2 text-base font-black text-pv-gold">
            <Bot className="h-5 w-5" /> AI Bot Configuration
          </div>
          {msg && <div className="rounded-lg bg-emerald-950/60 border border-emerald-500/40 p-2 text-xs text-emerald-300">{msg}</div>}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <label className="flex items-center gap-2 font-bold">
              <input
                type="checkbox"
                checked={botCfg.botsEnabled}
                onChange={(e) => setBotCfg({ ...botCfg, botsEnabled: e.target.checked })}
              />
              Enable AI Bots
            </label>
            <label className="space-y-1">
              <span className="block text-purple-200">Default Difficulty</span>
              <select
                value={botCfg.defaultDifficulty}
                onChange={(e) => setBotCfg({ ...botCfg, defaultDifficulty: e.target.value })}
                className="w-full rounded-xl bg-pv-card border border-pv-border px-3 py-2"
              >
                <option value="EASY">Easy</option>
                <option value="MEDIUM">Medium</option>
                <option value="HARD">Hard</option>
              </select>
            </label>
            <label className="space-y-1">
              <span className="block text-purple-200">Matchmaking Mode</span>
              <select
                value={botCfg.defaultMatchmakingMode}
                onChange={(e) => setBotCfg({ ...botCfg, defaultMatchmakingMode: e.target.value })}
                className="w-full rounded-xl bg-pv-card border border-pv-border px-3 py-2"
              >
                <option value="HUMAN_PLUS_BOTS">Human + Bots</option>
                <option value="HUMAN_ONLY">Human Only</option>
                <option value="PRACTICE">Practice</option>
              </select>
            </label>
            <label className="space-y-1">
              <span className="block text-purple-200">Allowed Bots (0-5)</span>
              <input
                type="number"
                min="0"
                max="5"
                value={botCfg.allowedBotCount}
                onChange={(e) => setBotCfg({ ...botCfg, allowedBotCount: Number(e.target.value) })}
                className="w-full rounded-xl bg-pv-card border border-pv-border px-3 py-2"
              />
            </label>
            <label className="space-y-1">
              <span className="block text-purple-200">Min Human Players</span>
              <input
                type="number"
                min="0"
                max="6"
                value={botCfg.minHumanPlayers}
                onChange={(e) => setBotCfg({ ...botCfg, minHumanPlayers: Number(e.target.value) })}
                className="w-full rounded-xl bg-pv-card border border-pv-border px-3 py-2"
              />
            </label>
            <label className="space-y-1">
              <span className="block text-purple-200">Min Delay (ms)</span>
              <input
                type="number"
                min="500"
                value={botCfg.minDelayMs}
                onChange={(e) => setBotCfg({ ...botCfg, minDelayMs: Number(e.target.value) })}
                className="w-full rounded-xl bg-pv-card border border-pv-border px-3 py-2"
              />
            </label>
            <label className="space-y-1">
              <span className="block text-purple-200">Max Delay (ms)</span>
              <input
                type="number"
                min="500"
                value={botCfg.maxDelayMs}
                onChange={(e) => setBotCfg({ ...botCfg, maxDelayMs: Number(e.target.value) })}
                className="w-full rounded-xl bg-pv-card border border-pv-border px-3 py-2"
              />
            </label>
            <label className="space-y-1">
              <span className="block text-purple-200">Bot Starting Balance</span>
              <input
                type="number"
                min="100"
                value={botCfg.botStartingBalance}
                onChange={(e) => setBotCfg({ ...botCfg, botStartingBalance: Number(e.target.value) })}
                className="w-full rounded-xl bg-pv-card border border-pv-border px-3 py-2"
              />
            </label>
          </div>
          <button
            type="submit"
            disabled={saving === 'bot'}
            className="rounded-xl bg-pv-green px-5 py-2 text-xs font-extrabold text-pv-bg inline-flex items-center gap-1.5"
          >
            <Save className="h-3.5 w-3.5" /> Save Bot Settings
          </button>
        </form>
      )}

      <div className="rounded-2xl bg-pv-surface border border-pv-border overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-pv-border text-purple-200">
            <tr>
              <th className="p-3">Table</th>
              <th className="p-3">Code</th>
              <th className="p-3">Players</th>
              <th className="p-3">Boot</th>
              <th className="p-3">Limit</th>
              <th className="p-3">Status</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {(stats?.tables || []).map((t) => (
              <tr key={t.id} className="border-b border-pv-border/40">
                <td className="p-3 font-semibold">{t.name}</td>
                <td className="p-3 font-mono">{t.tableCode}</td>
                <td className="p-3">{(t.seats || []).length}/{t.maxPlayers}</td>
                <td className="p-3">{t.bootAmount}</td>
                <td className="p-3 text-pv-gold font-bold">{t.bettingLimit}</td>
                <td className="p-3">{t.status}</td>
                <td className="p-3">
                  <button
                    type="button"
                    disabled={saving === t.id}
                    onClick={() => bumpLimit(t)}
                    className="rounded-lg bg-pv-purple px-2.5 py-1 text-white"
                  >
                    +100 Limit
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
