import { useEffect, useState } from 'react';
import { Target, Save } from 'lucide-react';

export function ArcheryAdmin({ adminApi }) {
  const [levels, setLevels] = useState([]);
  const [stats, setStats] = useState(null);
  const [saving, setSaving] = useState(null);

  const load = () => {
    adminApi.get('/archery/admin/levels').then((r) => setLevels(r.data?.data || [])).catch(() => {});
    adminApi.get('/archery/admin/stats').then((r) => setStats(r.data?.data || null)).catch(() => {});
  };

  useEffect(() => {
    load();
  }, []);

  const updateLevel = async (lvl, patch) => {
    setSaving(lvl.levelNumber);
    try {
      await adminApi.put(`/archery/admin/levels/${lvl.levelNumber}`, patch);
      load();
    } finally {
      setSaving(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-2xl font-black text-pv-gold">
        <Target className="h-6 w-6" /> Archery Master — World 1 (Green Forest)
      </div>

      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-2xl bg-pv-surface border border-pv-border p-4">
            <div className="text-xs text-purple-200">Total Archery Players</div>
            <div className="text-2xl font-black text-pv-gold mt-1">{stats.totalPlayers}</div>
          </div>
          <div className="rounded-2xl bg-pv-surface border border-pv-border p-4">
            <div className="text-xs text-purple-200">Total Level Completions</div>
            <div className="text-2xl font-black text-pv-gold mt-1">{stats.totalLevelCompletions}</div>
          </div>
          <div className="rounded-2xl bg-pv-surface border border-pv-border p-4">
            <div className="text-xs text-purple-200">Rewards Distributed</div>
            <div className="text-2xl font-black text-pv-gold mt-1">{stats.totalRewardsDistributed}</div>
          </div>
        </div>
      )}

      <div className="rounded-2xl bg-pv-surface border border-pv-border overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-pv-border text-purple-200">
            <tr>
              <th className="p-3">#</th>
              <th className="p-3">Level</th>
              <th className="p-3">Difficulty</th>
              <th className="p-3">Arrows</th>
              <th className="p-3">Reward</th>
              <th className="p-3">Status</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {levels.map((lvl) => (
              <tr key={lvl.levelNumber} className="border-b border-pv-border/40">
                <td className="p-3 font-bold">{lvl.levelNumber}</td>
                <td className="p-3 font-semibold">{lvl.name}</td>
                <td className="p-3">{lvl.difficulty}</td>
                <td className="p-3">{lvl.arrowCount}</td>
                <td className="p-3 text-pv-gold font-bold">{lvl.rewardCoins}</td>
                <td className="p-3">{lvl.active ? 'ACTIVE' : 'DISABLED'}</td>
                <td className="p-3 flex gap-2">
                  <button
                    type="button"
                    disabled={saving === lvl.levelNumber}
                    onClick={() => updateLevel(lvl, { active: !lvl.active })}
                    className="rounded-lg bg-pv-card border border-pv-border px-2.5 py-1 hover:bg-white/10"
                  >
                    {lvl.active ? 'Disable' : 'Enable'}
                  </button>
                  <button
                    type="button"
                    disabled={saving === lvl.levelNumber}
                    onClick={() => updateLevel(lvl, { rewardCoins: lvl.rewardCoins + 5 })}
                    className="rounded-lg bg-pv-purple px-2.5 py-1 text-white inline-flex items-center gap-1"
                  >
                    <Save className="h-3 w-3" /> +5 Reward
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
