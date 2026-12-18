import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import toast from 'react-hot-toast';
import { Gem, Send, Sparkles, Tv, Trophy, Bell, ChevronLeft, Check, Crown } from 'lucide-react';
import { api, getApiError } from '../services/api';
import { setDiamondBalance } from '../redux/store';
import { MainLayout } from '../components/layout/MainLayout';

function BundleArt({ type }) {
  if (type === 'GEMS') {
    return (
      <svg viewBox="0 0 64 56" className="h-12 w-14 mx-auto" aria-hidden="true">
        <polygon points="18,12 38,12 44,22 28,42 12,22" fill="#38BDF8" />
        <polygon points="18,12 28,22 12,22" fill="#BAE6FD" />
        <polygon points="28,12 38,12 28,22" fill="#7DD3FC" />
        <polygon points="12,22 28,22 28,42" fill="#0284C7" />
        <polygon points="28,22 44,22 28,42" fill="#0369A1" />
        <polygon points="40,28 52,28 56,34 46,46 36,34" fill="#38BDF8" />
        <polygon points="40,28 46,34 36,34" fill="#BAE6FD" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 64 56" className="h-12 w-14 mx-auto" aria-hidden="true">
      <polygon points="22,6 42,6 46,14 32,26 18,14" fill="#38BDF8" />
      <polygon points="22,6 32,14 18,14" fill="#BAE6FD" />
      <path d="M16 24 C12 32 14 48 22 50 H42 C50 48 52 32 48 24 C45 18 39 16 32 16 C25 16 19 18 16 24 Z" fill="#B45309" stroke="#78350F" strokeWidth="1.5" />
      <rect x="23" y="14" width="18" height="4" rx="2" fill="#F59E0B" />
      <polygon points="10,38 20,38 23,44 15,52 7,44" fill="#38BDF8" />
      <polygon points="44,38 54,38 57,44 49,52 41,44" fill="#38BDF8" />
    </svg>
  );
}

export function WalletPage() {
  const { diamondBalance } = useSelector((s) => s.auth);
  const [bundles, setBundles] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [buying, setBuying] = useState(false);
  const [txs, setTxs] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const refreshWallet = () => {
    api.get('/wallet').then((r) => dispatch(setDiamondBalance(r.data?.data?.diamondBalance ?? 100))).catch(() => {});
    api.get('/wallet/transactions').then((r) => setTxs(r.data?.data?.content || [])).catch(() => {});
  };

  useEffect(() => {
    refreshWallet();
    api.get('/wallet/bundles').then((r) => {
      const list = r.data?.data || [];
      setBundles(list);
      const popular = list.find((b) => b.badge === 'POPULAR') || list[0];
      if (popular) setSelectedId(popular.id);
    }).catch(() => {});
  }, [dispatch]);

  const selected = bundles.find((b) => b.id === selectedId) || bundles[0];

  const handleBuy = async () => {
    if (!selected || buying) return;
    setBuying(true);
    try {
      const idemKey = crypto.randomUUID ? crypto.randomUUID() : `BND-${Date.now()}`;
      const { data } = await api.post('/wallet/purchase', { bundleId: selected.id, idempotencyKey: idemKey });
      dispatch(setDiamondBalance(data?.data?.diamondBalance ?? diamondBalance));
      toast.success(`+${selected.diamonds.toLocaleString('en-IN')} Diamonds added!`);
      refreshWallet();
    } catch (err) {
      toast.error(getApiError(err, 'Failed to purchase diamonds'));
    } finally {
      setBuying(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f1f8] text-slate-900 flex flex-col">
      {/* Top Purple Header */}
      <header className="sticky top-0 z-40 bg-gradient-to-r from-[#4b0c78] to-[#36065a] text-white px-4 py-3.5 shadow-md">
        <div className="mx-auto max-w-xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate(-1)}
              aria-label="Back"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/40 hover:bg-white/10"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <h1 className="font-gaming text-lg font-extrabold tracking-wide uppercase">BUY DIAMONDS</h1>
          </div>
          <div className="flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-extrabold">
            <Gem className="h-3.5 w-3.5 text-sky-300" />
            <span>{diamondBalance.toLocaleString('en-IN')}</span>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-xl flex-1 px-3 sm:px-4 py-4 pb-28 space-y-4">
        {/* White Bundle Selector Card */}
        <section className="rounded-3xl bg-white p-4 sm:p-5 shadow-lg border border-purple-100">
          <div className="flex items-center gap-3 mb-5">
            <div className="h-px flex-1 bg-slate-200" />
            <span className="text-xs font-bold text-slate-600">Select Diamond Bundles to Purchase</span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            {bundles.map((b) => {
              const isSelected = selected?.id === b.id;
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setSelectedId(b.id)}
                  className={`relative rounded-2xl p-3 pt-4 text-center transition flex flex-col items-center justify-between gap-2 ${
                    isSelected
                      ? 'border-2 border-[#5b1594] bg-purple-50/70 shadow-md'
                      : 'border border-slate-200 bg-white hover:border-purple-300 shadow-xs'
                  }`}
                >
                  {b.badge && (
                    <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-[#ff1688] to-[#d90467] px-3 py-0.5 text-[9px] font-black uppercase tracking-wider text-white shadow whitespace-nowrap">
                      {b.badge}
                    </span>
                  )}

                  {isSelected && (
                    <span className="absolute top-2 right-2 flex h-5 w-5 items-center justify-center rounded-full bg-[#4b0c78] text-white">
                      <Check className="h-3 w-3 stroke-[3]" />
                    </span>
                  )}

                  <BundleArt type={b.iconType} />

                  <div className="text-xl font-black text-slate-800 tabular-nums">
                    {Number(b.diamonds).toLocaleString('en-IN')}
                  </div>

                  <div className="w-full rounded-xl bg-[#dceaf7] py-1.5 px-2 text-xs font-extrabold text-[#1e3a5f]">
                    <span className="text-[10px] font-bold text-slate-600 mr-1">YOU PAY</span>
                    ₹{b.priceInr}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Promotional Championship Banner */}
        <section className="rounded-2xl bg-gradient-to-r from-[#34065e] via-[#5b1594] to-[#28033e] p-4 text-white shadow-md flex items-center justify-between gap-3 overflow-hidden">
          <div className="space-y-1">
            <div className="text-[10px] font-bold uppercase tracking-wider text-purple-200">REACH THE</div>
            <div className="font-gaming text-2xl font-black italic text-amber-400 leading-none">TOP OF</div>
            <div className="font-gaming text-sm font-black uppercase text-pink-400">PLAYVERSE CHAMPIONSHIP</div>
            <div className="text-[10px] font-bold text-purple-200">PLAY WITH MORE DIAMONDS TO LEAD</div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <div className="h-14 w-11 rounded-lg bg-amber-400/20 border border-amber-400 flex flex-col items-center justify-center">
              <Crown className="h-5 w-5 text-amber-300" />
              <span className="text-[9px] font-black text-amber-200">#1</span>
            </div>
            <Gem className="h-9 w-9 text-sky-400 drop-shadow" />
          </div>
        </section>

        {/* Collapsible Transaction History */}
        <div className="text-center">
          <button
            type="button"
            onClick={() => setShowHistory((s) => !s)}
            className="text-xs font-bold text-[#5b1594] underline"
          >
            {showHistory ? 'Hide Transaction History' : 'View Transaction History'}
          </button>
        </div>

        {showHistory && (
          <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
            <h2 className="font-gaming text-base font-bold text-slate-800 mb-3">Transaction History</h2>
            {txs.length === 0 ? (
              <p className="text-xs text-slate-500">No transactions yet.</p>
            ) : (
              <div className="space-y-2">
                {txs.map((t) => (
                  <div key={t.id} className="flex justify-between rounded-xl bg-slate-50 border border-slate-100 px-3 py-2.5 text-xs">
                    <div>
                      <div className="font-bold text-slate-800">{t.description}</div>
                      <div className="text-[10px] text-slate-500">{t.transactionId} • {t.transactionType}</div>
                    </div>
                    <div className={`font-extrabold ${t.amount >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                      {t.amount >= 0 ? `+${t.amount}` : t.amount}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Bottom Sticky Green BUY Button */}
      {selected && (
        <div className="fixed inset-x-0 bottom-0 z-40 bg-white/95 backdrop-blur border-t border-slate-200 p-3 pb-[max(12px,env(safe-area-inset-bottom))]">
          <div className="mx-auto max-w-xl">
            <button
              type="button"
              disabled={buying}
              onClick={handleBuy}
              className="w-full rounded-xl bg-gradient-to-b from-[#45d100] to-[#1a9c00] py-3.5 font-gaming text-lg font-black uppercase tracking-wide text-white shadow-[0_4px_0_#0f6800] active:translate-y-0.5 hover:brightness-105 disabled:opacity-60 transition"
            >
              {buying ? 'PROCESSING...' : `BUY FOR ₹${selected.priceInr}`}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function ChatPage() {
  const [convs, setConvs] = useState([]);
  const [activeId, setActiveId] = useState(null);
  const [msgs, setMsgs] = useState([]);
  const [text, setText] = useState('');

  useEffect(() => {
    api.get('/conversations').then((r) => {
      const list = r.data?.data || [];
      setConvs(list);
      if (list[0]) setActiveId(list[0].id);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (!activeId) return;
    api.get(`/conversations/${activeId}/messages`).then((r) => setMsgs(r.data?.data || [])).catch(() => {});
  }, [activeId]);

  const send = async (e) => {
    e.preventDefault();
    if (!text.trim() || !activeId) return;
    try {
      const { data } = await api.post(`/conversations/${activeId}/messages`, { content: text });
      setMsgs((m) => [...m, data.data]);
      setText('');
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  return (
    <MainLayout>
      <div className="grid lg:grid-cols-3 gap-4 min-h-[460px]">
        <div className="rounded-2xl bg-pv-surface text-white border border-pv-border p-4">
          <h2 className="font-gaming text-xl font-bold mb-3">Conversations</h2>
          {convs.length === 0 ? <p className="text-xs text-pv-muted">No conversations yet.</p> : convs.map((c) => (
            <button key={c.id} type="button" onClick={() => setActiveId(c.id)} className={`w-full text-left rounded-xl p-3 mb-2 text-xs ${activeId === c.id ? 'bg-pv-active' : 'bg-pv-card'}`}>
              <div className="font-bold">Chat Room</div>
              <div className="text-pv-muted truncate">{c.lastMessageText || 'Start chatting...'}</div>
            </button>
          ))}
        </div>

        <div className="lg:col-span-2 rounded-2xl bg-pv-surface text-white border border-pv-border p-4 flex flex-col justify-between">
          <div className="space-y-2 overflow-y-auto max-h-80">
            {msgs.map((m) => (
              <div key={m.id} className="rounded-xl bg-pv-card px-3.5 py-2 text-xs">{m.content}</div>
            ))}
          </div>
          <form onSubmit={send} className="mt-4 flex gap-2">
            <input type="text" value={text} onChange={(e) => setText(e.target.value)} placeholder="Type a message..." className="flex-1 rounded-xl bg-pv-card border border-pv-border px-3 py-2 text-xs text-white" />
            <button type="submit" className="rounded-xl bg-pv-green px-4 py-2 text-pv-bg font-bold"><Send className="h-4 w-4" /></button>
          </form>
        </div>
      </div>
    </MainLayout>
  );
}

export function TournamentsPage() {
  const [items, setItems] = useState([]);
  useEffect(() => { api.get('/tournaments').then((r) => setItems(r.data?.data || [])).catch(() => {}); }, []);

  const join = async (id) => {
    try {
      await api.post(`/tournaments/${id}/join`);
      toast.success('Joined free tournament!');
    } catch (err) {
      toast.error(getApiError(err, 'Login required to join'));
    }
  };

  return (
    <MainLayout>
      <h1 className="font-gaming text-3xl font-extrabold uppercase mb-4 flex items-center gap-2">
        <Trophy className="h-7 w-7 text-pv-gold" /> Free Tournaments
      </h1>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((t) => (
          <div key={t.id} className="rounded-2xl bg-pv-surface text-white border border-pv-border p-5 space-y-3">
            <div className="text-xs font-bold text-pv-gold">{t.gameCode} • {t.status}</div>
            <div className="font-gaming text-xl font-bold">{t.name}</div>
            <div className="text-xs text-pv-muted">{t.description}</div>
            <div className="text-xs text-pv-diamond font-bold">Pool: {t.rewardPoolDiamonds} Diamonds</div>
            <button type="button" onClick={() => join(t.id)} className="w-full rounded-xl bg-pv-green py-2 text-xs font-extrabold text-pv-bg">
              Join Free
            </button>
          </div>
        ))}
      </div>
    </MainLayout>
  );
}

export function AstroPage() {
  const [articles, setArticles] = useState([]);
  useEffect(() => { api.get('/astro').then((r) => setArticles(r.data?.data || [])).catch(() => {}); }, []);
  return (
    <MainLayout>
      <h1 className="font-gaming text-3xl font-extrabold uppercase mb-4 flex items-center gap-2"><Sparkles className="h-7 w-7 text-pv-pink" /> Astro Zone</h1>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {articles.map((a) => (
          <div key={a.id} className="rounded-2xl bg-pv-surface text-white border border-pv-border p-5 space-y-2">
            <div className="text-xs font-bold text-pv-gold">{a.zodiacSign} • {a.period}</div>
            <div className="font-bold">{a.title}</div>
            <p className="text-xs text-pv-muted">{a.content}</p>
            <div className="text-[11px] text-pv-diamond">Lucky Color: {a.luckyColor}</div>
          </div>
        ))}
      </div>
    </MainLayout>
  );
}

export function LiveTvPage() {
  const [videos, setVideos] = useState([]);
  useEffect(() => { api.get('/videos').then((r) => setVideos(r.data?.data || [])).catch(() => {}); }, []);
  return (
    <MainLayout>
      <h1 className="font-gaming text-3xl font-extrabold uppercase mb-4 flex items-center gap-2"><Tv className="h-7 w-7 text-pv-red" /> Live TV</h1>
      <div className="grid sm:grid-cols-2 gap-4">
        {videos.map((v) => (
          <div key={v.id} className="rounded-2xl bg-pv-surface text-white border border-pv-border p-5 space-y-2">
            <div className="flex justify-between text-xs">
              <span className="font-bold text-pv-gold">{v.category}</span>
              {v.live && <span className="rounded bg-pv-red px-2 py-0.5 font-bold">LIVE • {v.viewers}</span>}
            </div>
            <div className="font-bold">{v.title}</div>
          </div>
        ))}
      </div>
    </MainLayout>
  );
}

export function SimpleInfoPage({ title, endpoint }) {
  const [items, setItems] = useState([]);
  useEffect(() => { if (endpoint) api.get(endpoint).then((r) => setItems(r.data?.data || [])).catch(() => {}); }, [endpoint]);
  return (
    <MainLayout>
      <h1 className="font-gaming text-3xl font-extrabold uppercase mb-4 flex items-center gap-2"><Bell className="h-6 w-6 text-pv-gold" /> {title}</h1>
      <div className="rounded-2xl bg-pv-surface text-white border border-pv-border p-5 space-y-2 text-xs">
        {items.length === 0 ? <p className="text-pv-muted">Everything is up to date.</p> : items.map((it, i) => (
          <div key={it.id || i} className="rounded-xl bg-pv-card p-3">{it.title || it.username || it.displayName || JSON.stringify(it)}</div>
        ))}
      </div>
    </MainLayout>
  );
}

export function ProfilePage() {
  const user = useSelector((s) => s.auth.user);
  return (
    <MainLayout>
      <div className="rounded-3xl bg-pv-surface text-white border border-pv-border p-6 space-y-4">
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 rounded-full bg-gradient-to-br from-pv-purple to-pv-pink flex items-center justify-center text-2xl font-black border-2 border-pv-gold">
            {user?.username?.[0]?.toUpperCase() || 'P'}
          </div>
          <div>
            <h1 className="font-gaming text-2xl font-extrabold">{user?.displayName || user?.username}</h1>
            <div className="text-xs text-pv-muted">{user?.playerId} • Level {user?.level || 1} ({user?.xp || 0} XP)</div>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3 text-center text-xs">
          <div className="rounded-xl bg-pv-card p-3"><div className="text-pv-muted">Games</div><strong className="text-lg">{user?.totalGames ?? 0}</strong></div>
          <div className="rounded-xl bg-pv-card p-3"><div className="text-pv-muted">Wins</div><strong className="text-lg text-pv-green">{user?.totalWins ?? 0}</strong></div>
          <div className="rounded-xl bg-pv-card p-3"><div className="text-pv-muted">Status</div><strong className="text-lg text-pv-gold">{user?.status || 'ACTIVE'}</strong></div>
        </div>
      </div>
    </MainLayout>
  );
}
