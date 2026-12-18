import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Play, MessageCircle, Clock } from 'lucide-react';
import { useSelector } from 'react-redux';
import { api } from '../services/api';
import { MainLayout } from '../components/layout/MainLayout';
import { WalletPreview } from '../components/layout/WalletPreview';
import { HeroCarousel } from '../components/home/HeroCarousel';
import { GameArtwork } from '../components/game/GameArtwork';
import { requestAppFullscreen } from '../components/unity/GameFullscreen';

function SectionHeading({ title, viewAllTo }) {
  return (
    <div className="flex items-center justify-between mb-4">
      <div className="flex items-center gap-2.5">
        <span className="h-5 w-1.5 rounded-full bg-pv-red" />
        <h2 className="font-gaming text-xl sm:text-2xl font-extrabold uppercase tracking-wider">{title}</h2>
      </div>
      {viewAllTo && (
        <Link to={viewAllTo} className="inline-flex items-center gap-1 text-xs font-bold text-pv-muted hover:text-pv-gold">
          VIEW ALL <ArrowRight className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}

export function HomePage() {
  const [home, setHome] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedCat, setSelectedCat] = useState('ALL');
  const [catGames, setCatGames] = useState([]);
  const [recentSessions, setRecentSessions] = useState([]);
  const { token, diamondBalance } = useSelector((s) => s.auth);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/home')
      .then((res) => {
        const d = res.data?.data;
        setHome(d);
        setCatGames(d?.topGames || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!token) {
      setRecentSessions([]);
      return;
    }
    api.get('/game-sessions/history')
      .then((res) => setRecentSessions((res.data?.data || []).slice(0, 4)))
      .catch(() => setRecentSessions([]));
  }, [token]);

  const handleCategory = async (code) => {
    setSelectedCat(code);
    try {
      const res = await api.get(`/games/category/${code}`);
      setCatGames(res.data?.data || []);
    } catch {
      setCatGames([]);
    }
  };

  if (loading) {
    return (
      <MainLayout>
        <div className="space-y-6">
          <div className="h-64 animate-pulse rounded-[24px] bg-pv-card" />
          <div className="grid grid-cols-3 lg:grid-cols-7 gap-4">
            {[1, 2, 3, 4, 5, 6, 7].map((i) => (
              <div key={i} className="h-44 animate-pulse rounded-2xl bg-pv-card" />
            ))}
          </div>
        </div>
      </MainLayout>
    );
  }

  const topGames = home?.topGames || [];
  const socialUsers = home?.socialUsers || [];
  const categories = home?.categories || [];

  return (
    <MainLayout>
      <div className="space-y-8">
        <HeroCarousel banners={home?.banners || []} />
        <WalletPreview authenticated={Boolean(token)} diamondBalance={diamondBalance} />

        {/* TOP GAMES (7 cards in 1 desktop row, horizontal scroll on mobile) */}
        <section>
          <SectionHeading title="TOP GAMES" viewAllTo="/games" />
          <div className="flex lg:grid lg:grid-cols-4 xl:grid-cols-5 gap-4 lg:gap-5 overflow-x-auto no-scrollbar pb-2">
            {topGames.map((g, i) => (
              <motion.div
                key={g.id || g.gameCode}
                whileHover={{ scale: 1.04, y: -3 }}
                transition={{ duration: 0.2 }}
                className="shrink-0 w-[44%] sm:w-[30%] lg:w-auto"
              >
                <Link to={`/games/${g.slug}`} className="group block">
                  <div className="relative aspect-[4/5] rounded-2xl overflow-hidden border border-pv-border bg-pv-card group-hover:shadow-[0_0_24px_rgba(139,32,232,0.65)] transition">
                    <GameArtwork gameCode={g.gameCode} name={g.name} />
                    {g.badge && (
                      <span className="absolute top-1.5 right-1.5 rounded-full bg-pv-pink text-white px-2 py-0.5 text-[9px] font-extrabold uppercase">
                        {g.badge.replace('_', ' ')}
                      </span>
                    )}
                    <span className="rank-outline font-gaming absolute -bottom-1 left-2 text-5xl sm:text-6xl font-extrabold leading-none pointer-events-none">
                      {i + 1}
                    </span>
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-pv-green text-pv-bg shadow-lg">
                        <Play className="h-5 w-5 fill-current" />
                      </span>
                    </div>
                  </div>
                  <div className="mt-2 text-xs sm:text-sm font-bold truncate text-left uppercase group-hover:text-pv-gold">
                    {g.name}
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </section>

        {/* LET'S SOCIALIZE (6 cards per desktop row, horizontal scroll on mobile) */}
        <section>
          <SectionHeading title="LET'S SOCIALIZE" viewAllTo="/friends" />
          <div className="flex lg:grid lg:grid-cols-6 gap-3 lg:gap-4 overflow-x-auto no-scrollbar pb-2">
            {socialUsers.map((u) => (
              <div
                key={u.id}
                className="shrink-0 w-[32%] sm:w-[24%] lg:w-auto rounded-2xl bg-gradient-to-b from-[#3d0e63] to-[#23063c] text-white border border-[#6c28a8]/60 p-3 hover:border-pv-purple transition flex flex-col items-center gap-2"
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <div className="relative h-14 w-14 sm:h-16 sm:w-16 mx-auto rounded-xl bg-gradient-to-br from-pv-purple to-pv-pink flex items-center justify-center text-lg font-black border-2 border-pv-gold shadow">
                    {u.username?.[0]?.toUpperCase()}
                    <span className={`absolute -bottom-1 -right-1 h-3.5 w-3.5 rounded-full border-2 border-[#23063c] ${u.online ? 'bg-pv-green' : 'bg-zinc-500'}`} />
                  </div>
                  <Link
                    to="/chat"
                    className="hidden sm:flex rounded-lg bg-white/10 p-1.5 text-white hover:bg-pv-active transition shrink-0"
                    aria-label="Chat"
                  >
                    <MessageCircle className="h-4 w-4" />
                  </Link>
                </div>
                <div className="w-full text-center text-xs font-bold truncate">
                  {u.displayName || u.username}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* GAME CATEGORIES */}
        <section>
          <SectionHeading title="GAME CATEGORIES" />
          <div className="flex gap-2.5 overflow-x-auto no-scrollbar pb-2 mb-4">
            {categories.map((c) => (
              <button
                key={c.code}
                type="button"
                onClick={() => handleCategory(c.code)}
                className={`shrink-0 rounded-xl px-4 py-2 text-xs font-bold border transition ${
                  selectedCat === c.code
                    ? 'bg-pv-active border-pv-gold text-white'
                    : 'bg-pv-card border-pv-border text-pv-muted hover:text-white'
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
            {catGames.map((g) => (
              <Link
                key={g.id || g.gameCode}
                to={`/games/${g.slug}`}
                className="group relative aspect-[3/4] rounded-2xl bg-pv-card border border-pv-border overflow-hidden shadow-lg hover:border-pv-gold hover:shadow-[0_0_24px_rgba(139,32,232,0.55)] transition"
              >
                <GameArtwork gameCode={g.gameCode} name={g.name} />
                {g.badge && (
                  <span className="absolute top-2.5 right-2.5 rounded-full bg-pv-gold px-2.5 py-0.5 text-[10px] font-black uppercase text-pv-bg shadow">
                    {g.badge.replace('_', ' ')}
                  </span>
                )}
              </Link>
            ))}
          </div>
        </section>

        {/* RANDOM GAME ARCADE PLAY SECTION */}
        {recentSessions.length > 0 && (
          <section>
            <SectionHeading title="RECENTLY PLAYED" viewAllTo="/games" />
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
              {recentSessions.map((s) => (
                <Link
                  key={s.sessionId}
                  to={`/play/${s.gameCode}`}
                  onClick={() => requestAppFullscreen()}
                  className="rounded-2xl bg-pv-surface text-white border border-pv-border p-3 flex items-center gap-3 hover:border-pv-gold transition"
                >
                  <div className="h-12 w-12 rounded-xl overflow-hidden shrink-0 border border-pv-border">
                    <GameArtwork gameCode={s.gameCode} name={s.gameCode} />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate">{s.gameCode.replace(/_/g, ' ')}</div>
                    <div className="flex items-center gap-1 text-[10px] text-pv-muted mt-0.5">
                      <Clock className="h-3 w-3" /> {s.status}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        <section className="pt-4 space-y-5">
          <div className="relative flex items-center justify-center">
            <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-[2px] bg-gradient-to-r from-cyan-500/20 via-cyan-400 to-cyan-500/20 shadow-[0_0_12px_rgba(34,211,238,0.8)]" />
            <button
              type="button"
              onClick={() => {
                const pool = (catGames.length ? catGames : topGames).filter((g) => g.engineImplemented !== false);
                const pick = pool.length ? pool[Math.floor(Math.random() * pool.length)] : topGames[0];
                if (pick?.gameCode) {
                  requestAppFullscreen();
                  navigate(`/play/${pick.gameCode}`);
                }
                else navigate('/games');
              }}
              className="relative z-10 rounded-2xl bg-gradient-to-b from-amber-300 via-orange-500 to-red-600 px-12 py-3 font-gaming text-2xl font-black uppercase tracking-wider text-white border-2 border-amber-200/80 shadow-[0_6px_0_#7f1d1d,0_0_24px_rgba(34,211,238,0.5)] active:translate-y-1 active:shadow-[0_2px_0_#7f1d1d] hover:brightness-110 transition"
            >
              PLAY
            </button>
          </div>

          <div className="flex justify-center">
            <span className="rounded-xl bg-[#180429] border border-pv-border px-5 py-2 text-[11px] sm:text-xs font-extrabold uppercase tracking-wider text-white shadow">
              PRESS THE BUTTON TO PLAY A RANDOM GAME
            </span>
          </div>

          <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-8 gap-2.5">
            {(catGames.length ? catGames : topGames).slice(0, 8).map((g) => (
              <Link
                key={`rand-${g.id || g.gameCode}`}
                to={`/games/${g.slug}`}
                className="aspect-square rounded-xl overflow-hidden border border-pv-border bg-pv-card hover:border-cyan-400 hover:scale-105 transition shadow"
                title={g.name}
              >
                <GameArtwork gameCode={g.gameCode} name={g.name} />
              </Link>
            ))}
          </div>
        </section>
      </div>
    </MainLayout>
  );
}
