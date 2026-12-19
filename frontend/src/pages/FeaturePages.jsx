import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import toast from 'react-hot-toast';
import { Bell, Check, ChevronLeft, Gem, Send, Sparkles, Trophy, Tv } from 'lucide-react';
import { api, getApiError } from '../services/api';
import { setDiamondBalance } from '../redux/store';
import { MainLayout } from '../components/layout/MainLayout';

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
    <div className="min-h-screen bg-zo-bg text-zo-text flex flex-col">
      <header className="sticky top-0 z-40 h-14 bg-zo-bg/95 backdrop-blur-md border-b border-zo-border px-4">
        <div className="mx-auto max-w-xl h-full flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => navigate(-1)}
              aria-label="Back"
              className="flex h-10 w-10 -ml-2 items-center justify-center rounded-xl text-zo-textMuted hover:text-white hover:bg-white/[0.06] zo-focus-ring"
            >
              <ChevronLeft className="h-5 w-5" strokeWidth={1.75} />
            </button>
            <h1 className="font-display text-[18px] font-bold tracking-tight text-white">
              Buy Diamonds
            </h1>
          </div>
          <div className="flex items-center gap-1.5 rounded-xl bg-[#161B36] ring-1 ring-white/[0.06] px-3 py-1.5 text-[13px] font-bold zo-numeric text-white">
            <Gem className="h-4 w-4 text-sky-400" strokeWidth={1.75} aria-hidden="true" />
            <span>{diamondBalance.toLocaleString('en-IN')}</span>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-xl flex-1 px-4 py-5 pb-28 space-y-5">
        <section className="space-y-3">
          <div className="text-[12px] font-medium text-zo-textMuted">
            Select Virtual Diamond Bundle
          </div>
          <div className="grid grid-cols-2 gap-3">
            {bundles.map((b) => {
              const isSelected = selected?.id === b.id;
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setSelectedId(b.id)}
                  className={`relative rounded-2xl p-4 text-left transition-all flex flex-col justify-between gap-3 zo-focus-ring ${
                    isSelected
                      ? 'bg-[#1D2246] ring-2 ring-zo-primary'
                      : 'bg-[#161B36] ring-1 ring-white/[0.06] hover:bg-[#1A203E]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 w-full">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.06]">
                      <Gem className="h-[18px] w-[18px] text-sky-400" strokeWidth={1.75} aria-hidden="true" />
                    </span>
                    {isSelected ? (
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-zo-primary text-white">
                        <Check className="h-3 w-3" strokeWidth={2.5} />
                      </span>
                    ) : b.badge ? (
                      <span className="rounded-md bg-white/[0.07] px-2 py-0.5 text-[10px] font-semibold text-zo-gold">
                        {b.badge}
                      </span>
                    ) : null}
                  </div>

                  <div>
                    <div className="text-[20px] font-bold text-white zo-numeric leading-tight">
                      {Number(b.diamonds).toLocaleString('en-IN')}
                    </div>
                    <div className="text-[12px] text-zo-textMuted mt-0.5">
                      Virtual Diamonds · ₹{b.priceInr}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => setShowHistory((s) => !s)}
            className="min-h-[40px] px-4 rounded-xl text-[13px] font-medium text-zo-textMuted hover:text-white hover:bg-white/[0.04] transition-colors zo-focus-ring"
          >
            {showHistory ? 'Hide Transaction History' : 'View Transaction History'}
          </button>
        </div>

        {showHistory && (
          <div className="rounded-2xl bg-[#161B36] ring-1 ring-white/[0.06] overflow-hidden">
            <div className="px-4 py-3 border-b border-white/[0.06]">
              <h2 className="text-[14px] font-semibold text-white">Transaction History</h2>
            </div>
            {txs.length === 0 ? (
              <p className="p-4 text-[13px] text-zo-textMuted">No transactions yet.</p>
            ) : (
              <div className="divide-y divide-white/[0.06]">
                {txs.map((t) => (
                  <div key={t.id} className="flex items-center justify-between gap-3 px-4 py-3 text-[13px]">
                    <div className="min-w-0">
                      <div className="font-medium text-white truncate">{t.description}</div>
                      <div className="text-[11px] text-zo-textMuted truncate">{t.transactionId} · {t.transactionType}</div>
                    </div>
                    <div className={`font-semibold zo-numeric shrink-0 ${t.amount >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {t.amount >= 0 ? `+${t.amount}` : t.amount}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {selected && (
        <div className="fixed inset-x-0 bottom-0 z-40 bg-zo-bg/95 backdrop-blur-md border-t border-zo-border p-3 pb-[max(12px,env(safe-area-inset-bottom))]">
          <div className="mx-auto max-w-xl">
            <button
              type="button"
              disabled={buying}
              onClick={handleBuy}
              className="w-full min-h-[48px] rounded-xl bg-zo-gold hover:brightness-105 py-3 text-[14px] font-bold text-[#101426] active:scale-[0.99] disabled:opacity-60 transition-all zo-focus-ring"
            >
              {buying ? 'Processing...' : `Continue · ₹${selected.priceInr}`}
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
        <div className="rounded-2xl bg-[#161B36] ring-1 ring-white/[0.06] p-4 space-y-2">
          <h2 className="zo-section-title text-white mb-2">Conversations</h2>
          {convs.length === 0 ? (
            <p className="text-[13px] text-zo-textMuted">No conversations yet.</p>
          ) : (
            convs.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setActiveId(c.id)}
                className={`w-full text-left rounded-xl p-3 text-[13px] transition-colors ${
                  activeId === c.id ? 'bg-zo-primary text-white' : 'bg-[#101426]/60 text-zo-text hover:bg-white/[0.04]'
                }`}
              >
                <div className="font-semibold">Chat Room</div>
                <div className="text-[12px] opacity-75 truncate">{c.lastMessageText || 'Start chatting...'}</div>
              </button>
            ))
          )}
        </div>

        <div className="lg:col-span-2 rounded-2xl bg-[#161B36] ring-1 ring-white/[0.06] p-4 flex flex-col justify-between">
          <div className="space-y-2 overflow-y-auto max-h-80">
            {msgs.map((m) => (
              <div key={m.id} className="rounded-xl bg-[#101426]/70 px-3.5 py-2.5 text-[13px] text-zo-text">
                {m.content}
              </div>
            ))}
          </div>
          <form onSubmit={send} className="mt-4 flex gap-2">
            <input
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Type a message..."
              className="flex-1 min-h-[44px] rounded-xl bg-[#101426] ring-1 ring-white/[0.08] px-3.5 py-2 text-[13px] text-white placeholder:text-zo-textMuted/70 focus:outline-none focus:ring-2 focus:ring-zo-primary"
            />
            <button
              type="submit"
              aria-label="Send message"
              className="min-h-[44px] px-4 rounded-xl bg-zo-primary hover:bg-zo-primaryHover text-white font-semibold zo-focus-ring"
            >
              <Send className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </form>
        </div>
      </div>
    </MainLayout>
  );
}

export function TournamentsPage() {
  const [items, setItems] = useState([]);
  useEffect(() => {
    api.get('/tournaments').then((r) => setItems(r.data?.data || [])).catch(() => {});
  }, []);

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
      <div className="space-y-5">
        <div className="flex items-center gap-2.5">
          <Trophy className="h-5 w-5 text-zo-gold" strokeWidth={1.75} aria-hidden="true" />
          <h1 className="zo-page-title text-white">Tournaments</h1>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {items.map((t) => (
            <div
              key={t.id}
              className="rounded-2xl bg-[#161B36] ring-1 ring-white/[0.06] p-4 flex flex-col justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="text-[11px] font-medium text-zo-textMuted">
                  {t.gameCode.replace(/_/g, ' ')} · {t.status}
                </div>
                <div className="text-[16px] font-bold text-white leading-snug">{t.name}</div>
                {t.description && <div className="text-[13px] text-zo-textMuted">{t.description}</div>}
                <div className="text-[13px] text-zo-gold font-semibold zo-numeric pt-1">
                  {Number(t.rewardPoolDiamonds || 0).toLocaleString()} Diamonds
                </div>
              </div>
              <button
                type="button"
                onClick={() => join(t.id)}
                className="w-full min-h-[44px] rounded-xl bg-zo-gold hover:brightness-105 text-[13px] font-bold text-[#101426] transition-all zo-focus-ring"
              >
                Join Free
              </button>
            </div>
          ))}
        </div>
      </div>
    </MainLayout>
  );
}

export function AstroPage() {
  const [articles, setArticles] = useState([]);
  useEffect(() => {
    api.get('/astro').then((r) => setArticles(r.data?.data || [])).catch(() => {});
  }, []);
  return (
    <MainLayout>
      <div className="space-y-5">
        <div className="flex items-center gap-2.5">
          <Sparkles className="h-5 w-5 text-zo-textMuted" strokeWidth={1.75} aria-hidden="true" />
          <h1 className="zo-page-title text-white">Astro Zone</h1>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {articles.map((a) => (
            <div key={a.id} className="rounded-2xl bg-[#161B36] ring-1 ring-white/[0.06] p-4 space-y-2">
              <div className="text-[11px] font-medium text-zo-gold">{a.zodiacSign} · {a.period}</div>
              <div className="text-[15px] font-semibold text-white">{a.title}</div>
              <p className="text-[13px] text-zo-textMuted">{a.content}</p>
              <div className="text-[12px] text-zo-textMuted">Lucky Color: {a.luckyColor}</div>
            </div>
          ))}
        </div>
      </div>
    </MainLayout>
  );
}

export function LiveTvPage() {
  const [videos, setVideos] = useState([]);
  useEffect(() => {
    api.get('/videos').then((r) => setVideos(r.data?.data || [])).catch(() => {});
  }, []);
  return (
    <MainLayout>
      <div className="space-y-5">
        <div className="flex items-center gap-2.5">
          <Tv className="h-5 w-5 text-zo-textMuted" strokeWidth={1.75} aria-hidden="true" />
          <h1 className="zo-page-title text-white">Live TV</h1>
        </div>
        <div className="grid sm:grid-cols-2 gap-3 sm:gap-4">
          {videos.map((v) => (
            <div key={v.id} className="rounded-2xl bg-[#161B36] ring-1 ring-white/[0.06] p-4 space-y-2">
              <div className="flex justify-between text-[12px]">
                <span className="font-medium text-zo-textMuted">{v.category}</span>
                {v.live && (
                  <span className="rounded-md bg-rose-500/20 text-rose-400 px-2 py-0.5 font-semibold">
                    LIVE · {v.viewers}
                  </span>
                )}
              </div>
              <div className="text-[15px] font-semibold text-white">{v.title}</div>
            </div>
          ))}
        </div>
      </div>
    </MainLayout>
  );
}

export function SimpleInfoPage({ title, endpoint }) {
  const [items, setItems] = useState([]);
  useEffect(() => {
    if (endpoint) api.get(endpoint).then((r) => setItems(r.data?.data || [])).catch(() => {});
  }, [endpoint]);
  return (
    <MainLayout>
      <div className="space-y-4">
        <div className="flex items-center gap-2.5">
          <Bell className="h-5 w-5 text-zo-textMuted" strokeWidth={1.75} aria-hidden="true" />
          <h1 className="zo-page-title text-white">{title}</h1>
        </div>
        <div className="rounded-2xl bg-[#161B36] ring-1 ring-white/[0.06] divide-y divide-white/[0.06] overflow-hidden">
          {items.length === 0 ? (
            <p className="p-4 text-[13px] text-zo-textMuted">Everything is up to date.</p>
          ) : (
            items.map((it, i) => (
              <div key={it.id || i} className="p-4 text-[13px] text-zo-text">
                {it.title || it.username || it.displayName || JSON.stringify(it)}
              </div>
            ))
          )}
        </div>
      </div>
    </MainLayout>
  );
}

export function ProfilePage() {
  const user = useSelector((s) => s.auth.user);
  return (
    <MainLayout>
      <div className="rounded-2xl bg-[#161B36] ring-1 ring-white/[0.06] p-5 sm:p-6 space-y-5">
        <div className="flex items-center gap-4">
          <div className="h-14 w-14 rounded-2xl bg-zo-primary flex items-center justify-center text-[20px] font-bold text-white shrink-0">
            {user?.username?.[0]?.toUpperCase() || 'P'}
          </div>
          <div className="min-w-0">
            <h1 className="font-display text-[22px] font-bold text-white truncate">
              {user?.displayName || user?.username}
            </h1>
            <div className="text-[13px] text-zo-textMuted truncate">
              {user?.playerId} · Level {user?.level || 1} ({user?.xp || 0} XP)
            </div>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="rounded-xl bg-[#101426]/60 ring-1 ring-white/[0.05] p-3">
            <div className="text-[11px] text-zo-textMuted">Games</div>
            <strong className="text-[18px] font-bold text-white zo-numeric">{user?.totalGames ?? 0}</strong>
          </div>
          <div className="rounded-xl bg-[#101426]/60 ring-1 ring-white/[0.05] p-3">
            <div className="text-[11px] text-zo-textMuted">Wins</div>
            <strong className="text-[18px] font-bold text-emerald-400 zo-numeric">{user?.totalWins ?? 0}</strong>
          </div>
          <div className="rounded-xl bg-[#101426]/60 ring-1 ring-white/[0.05] p-3">
            <div className="text-[11px] text-zo-textMuted">Status</div>
            <strong className="text-[15px] font-bold text-zo-gold">{user?.status || 'ACTIVE'}</strong>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
