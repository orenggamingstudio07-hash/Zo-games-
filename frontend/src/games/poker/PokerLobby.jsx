import { useState } from 'react';
import { Bot, Lock, Plus, RefreshCw, Trophy, Users, Zap } from 'lucide-react';
import { POKER_HAND_RANKINGS } from './utils/pokerConstants';
import { PokerSoundFX } from './sound';

export function PokerLobby({
  tables = [],
  history = [],
  stats = null,
  busy,
  soundEnabled = true,
  onQuickPlay,
  onPracticeBots,
  onCreateTable,
  onJoinTable,
  onRefresh,
}) {
  const [joinCode, setJoinCode] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState("Hold'em Table");
  const [isPrivate, setIsPrivate] = useState(false);
  const [smallBlind, setSmallBlind] = useState(10);
  const [bigBlind, setBigBlind] = useState(20);
  const [minBuyIn, setMinBuyIn] = useState(200);
  const [maxBuyIn, setMaxBuyIn] = useState(2000);
  const [buyIn, setBuyIn] = useState(400);
  const [maxPlayers, setMaxPlayers] = useState(9);
  const [matchmakingMode, setMatchmakingMode] = useState('HUMAN_PLUS_BOTS');
  const [practiceBots, setPracticeBots] = useState(5);
  const [practiceDifficulty, setPracticeDifficulty] = useState('MEDIUM');

  const handleCreate = async (e) => {
    e.preventDefault();
    const res = await onCreateTable({
      name,
      isPrivate,
      smallBlind: Number(smallBlind),
      bigBlind: Math.max(Number(smallBlind), Number(bigBlind)),
      minBuyIn: Number(minBuyIn),
      maxBuyIn: Math.max(Number(minBuyIn), Number(maxBuyIn)),
      buyIn: Number(buyIn),
      maxPlayers: Number(maxPlayers),
      matchmakingMode,
      botsEnabled: matchmakingMode !== 'HUMAN_ONLY',
      targetBotCount: matchmakingMode === 'HUMAN_ONLY' ? 0 : 3,
      botDifficulty: practiceDifficulty,
    });
    if (res) setShowCreate(false);
  };

  return (
    <div className="mx-auto w-full max-w-5xl flex-1 p-4 sm:p-6 space-y-5">
      {/* Hero */}
      <div className="pk-wood-rim rounded-[28px] p-1.5 shadow-2xl">
        <div className="pk-felt rounded-[22px] border border-amber-400/35 p-6 sm:p-7 flex flex-col lg:flex-row items-center justify-between gap-5">
          <div className="text-center lg:text-left space-y-1.5">
            <div className="text-xs font-extrabold uppercase tracking-widest text-emerald-300">
              2–9 Players • Texas Hold&apos;em
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white">Texas Hold&apos;em Poker</h1>
            <p className="text-xs text-emerald-100/80 max-w-xl">
              Pre-Flop, Flop, Turn &amp; River with Main + Side Pots, AI Bots, and Private Rooms.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                PokerSoundFX.unlock();
                PokerSoundFX.click(soundEnabled);
                onQuickPlay?.();
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-xs font-black text-slate-950 shadow-lg hover:bg-amber-300 disabled:opacity-50"
            >
              <Zap className="h-4 w-4 fill-current" /> Quick Play
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => {
                PokerSoundFX.unlock();
                PokerSoundFX.click(soundEnabled);
                onPracticeBots?.(practiceBots, practiceDifficulty);
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-400 px-4 py-3 text-xs font-black text-slate-950 shadow-lg hover:bg-cyan-300 disabled:opacity-50"
            >
              <Bot className="h-4 w-4" /> Practice vs {practiceBots} AI
            </button>
            <button
              type="button"
              onClick={() => setShowCreate((v) => !v)}
              className="inline-flex items-center gap-2 rounded-xl bg-purple-600 px-4 py-3 text-xs font-extrabold text-white hover:bg-purple-500"
            >
              <Plus className="h-4 w-4" /> Create Table
            </button>
          </div>
        </div>
      </div>

      {/* Practice Config & Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="rounded-2xl bg-[#16132d] border border-cyan-400/25 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
          <span className="inline-flex items-center gap-1.5 font-bold text-cyan-200">
            <Bot className="h-4 w-4 text-cyan-300" /> AI Practice:
          </span>
          <div className="flex items-center gap-2">
            <select
              value={practiceBots}
              onChange={(e) => setPracticeBots(Number(e.target.value))}
              className="rounded-lg bg-black/40 border border-white/15 px-2 py-1 text-white"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                <option key={n} value={n}>{n} Bots</option>
              ))}
            </select>
            <select
              value={practiceDifficulty}
              onChange={(e) => setPracticeDifficulty(e.target.value)}
              className="rounded-lg bg-black/40 border border-white/15 px-2 py-1 text-white"
            >
              <option value="EASY">Easy</option>
              <option value="MEDIUM">Medium</option>
              <option value="HARD">Hard</option>
            </select>
          </div>
        </div>

        {stats && (
          <div className="rounded-2xl bg-[#16132d] border border-purple-500/25 px-4 py-3 flex items-center justify-around text-xs">
            <div>Hands: <strong className="text-white">{stats.handsPlayed ?? 0}</strong></div>
            <div>Won: <strong className="text-emerald-300">{stats.handsWon ?? 0}</strong></div>
            <div>Win Rate: <strong className="text-amber-300">{stats.winRate ?? 0}%</strong></div>
            <div>Total Won: <strong className="text-cyan-300">{Number(stats.totalWon ?? 0).toLocaleString()}</strong></div>
          </div>
        )}
      </div>

      {/* Create Table Form */}
      {showCreate && (
        <form onSubmit={handleCreate} className="rounded-2xl bg-[#16132d] border border-purple-500/30 p-5 grid grid-cols-2 sm:grid-cols-4 gap-3 items-end">
          <div className="col-span-2">
            <label className="block text-[11px] font-bold text-slate-300 mb-1">Table Name</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-xl bg-black/30 border border-white/15 px-3 py-2 text-xs text-white" required />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-300 mb-1">Small Blind</label>
            <input type="number" min="1" value={smallBlind} onChange={(e) => setSmallBlind(e.target.value)} className="w-full rounded-xl bg-black/30 border border-white/15 px-3 py-2 text-xs text-white" />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-300 mb-1">Big Blind</label>
            <input type="number" min={smallBlind} value={bigBlind} onChange={(e) => setBigBlind(e.target.value)} className="w-full rounded-xl bg-black/30 border border-white/15 px-3 py-2 text-xs text-white" />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-300 mb-1">Min Buy-In</label>
            <input type="number" min="20" value={minBuyIn} onChange={(e) => setMinBuyIn(e.target.value)} className="w-full rounded-xl bg-black/30 border border-white/15 px-3 py-2 text-xs text-white" />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-300 mb-1">Max Buy-In</label>
            <input type="number" min={minBuyIn} value={maxBuyIn} onChange={(e) => setMaxBuyIn(e.target.value)} className="w-full rounded-xl bg-black/30 border border-white/15 px-3 py-2 text-xs text-white" />
          </div>
          <div>
            <label className="block text-[11px] font-bold text-slate-300 mb-1">Your Buy-In</label>
            <input type="number" min={minBuyIn} max={maxBuyIn} value={buyIn} onChange={(e) => setBuyIn(e.target.value)} className="w-full rounded-xl bg-black/30 border border-white/15 px-3 py-2 text-xs text-white" />
          </div>
          <div className="flex items-center gap-2">
            <select value={maxPlayers} onChange={(e) => setMaxPlayers(e.target.value)} className="rounded-xl bg-black/30 border border-white/15 px-2 py-2 text-xs text-white">
              {[2, 4, 6, 9].map((m) => <option key={m} value={m}>{m} Max</option>)}
            </select>
            <select value={matchmakingMode} onChange={(e) => setMatchmakingMode(e.target.value)} className="rounded-xl bg-black/30 border border-white/15 px-2 py-2 text-[11px] text-white">
              <option value="HUMAN_PLUS_BOTS">Human+Bots</option>
              <option value="HUMAN_ONLY">Human Only</option>
            </select>
            <label className="inline-flex items-center gap-1 text-xs text-slate-200 cursor-pointer">
              <input type="checkbox" checked={isPrivate} onChange={(e) => setIsPrivate(e.target.checked)} />
              <Lock className="h-3.5 w-3.5" />
            </label>
            <button type="submit" disabled={busy} className="rounded-xl bg-emerald-500 px-4 py-2 text-xs font-black text-slate-950">Create</button>
          </div>
        </form>
      )}

      {/* Join by Private Code */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <input
            type="text"
            placeholder="Enter Table Code (e.g. A1B2C3)"
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
            className="rounded-xl bg-[#16132d] border border-white/15 px-3.5 py-2 text-xs text-white w-56"
          />
          <button
            type="button"
            disabled={!joinCode.trim() || busy}
            onClick={() => onJoinTable(joinCode.trim())}
            className="rounded-xl bg-white/15 px-4 py-2 text-xs font-bold text-white hover:bg-white/25 disabled:opacity-40"
          >
            Join Table
          </button>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3.5 py-2 text-xs font-bold text-slate-200 hover:bg-white/20"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Refresh Tables
        </button>
      </div>

      {/* Public Tables & Guides */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-3">
          <h2 className="text-sm font-black uppercase tracking-wider text-slate-300">Public Poker Tables</h2>
          {!tables.length ? (
            <div className="rounded-2xl bg-white/5 border border-white/10 p-6 text-center text-xs text-slate-400">
              No public tables open right now. Tap Quick Play or Create Table!
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {tables.map((t) => (
                <div key={t.id} className="rounded-2xl bg-[#16132d] border border-white/10 p-4 flex items-center justify-between gap-3">
                  <div>
                    <div className="font-extrabold text-sm text-white">{t.name}</div>
                    <div className="text-[11px] text-slate-300">
                      Blinds: {t.smallBlind}/{t.bigBlind} • Buy-In: {t.minBuyIn}–{t.maxBuyIn}
                    </div>
                    <div className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-bold text-cyan-300">
                      <Users className="h-3.5 w-3.5" /> {t.seats?.length || 0}/{t.maxPlayers}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => onJoinTable(t.id)}
                    className="rounded-xl bg-amber-400 px-4 py-2 text-xs font-black text-slate-950 hover:bg-amber-300"
                  >
                    Join
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl bg-[#16132d] border border-white/10 p-4 space-y-2">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-amber-300">Poker Hand Rankings</h3>
            <ol className="space-y-1 text-[11px] text-slate-300">
              {POKER_HAND_RANKINGS.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ol>
          </div>

          <div className="rounded-2xl bg-[#16132d] border border-white/10 p-4 space-y-2">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-amber-300">Recent Hands</h3>
            {!history.length ? (
              <div className="text-xs text-slate-400">No hands completed yet.</div>
            ) : (
              history.slice(0, 4).map((h) => (
                <div key={h.id} className="rounded-xl bg-black/25 px-3 py-2 flex items-center justify-between text-[11px]">
                  <div className="flex items-center gap-2 min-w-0">
                    <Trophy className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                    <span className="text-white truncate">{h.tableName} #{h.handNumber}</span>
                  </div>
                  <span className="font-bold text-cyan-300 shrink-0">Pot {h.potTotal}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
