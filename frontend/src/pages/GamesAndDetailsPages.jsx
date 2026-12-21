import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Play, Heart } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { api, getApiError } from '../services/api';
import { setAuth } from '../redux/store';
import { MainLayout } from '../components/layout/MainLayout';
import { GameArtwork } from '../components/game/GameArtwork';
import { GameCardFoundation, Skeleton } from '../components/ui';
import { requestAppFullscreen } from '../components/unity/GameFullscreen';

export function GamesPage() {
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [params] = useSearchParams();
  const q = params.get('q') || '';
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { token, user } = useSelector((s) => s.auth);
  const favorites = new Set(user?.favoriteGameCodes || []);

  useEffect(() => {
    setLoading(true);
    const req = q
      ? api.get(`/search?q=${encodeURIComponent(q)}`).then((r) => r.data?.data?.games || [])
      : api.get('/games').then((r) => r.data?.data || []);
    req.then(setGames).catch(() => setGames([])).finally(() => setLoading(false));
  }, [q]);

  const toggleFavorite = async (gameCode) => {
    if (!token) {
      toast.error('Sign in to save favorite games');
      navigate('/login');
      return;
    }
    try {
      const { data } = await api.post(`/games/${gameCode}/favorite`);
      const nextFavs = data?.data?.favoriteGameCodes || [];
      dispatch(
        setAuth({
          accessToken: token,
          refreshToken: localStorage.getItem('pv_refresh_token') || '',
          user: { ...user, favoriteGameCodes: nextFavs },
        })
      );
      toast.success(data?.data?.favorited ? 'Added to favorites' : 'Removed from favorites');
    } catch (err) {
      toast.error(getApiError(err, 'Could not update favorite'));
    }
  };

  return (
    <MainLayout>
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-3">
          <h1 className="zo-page-title text-white truncate">
            {q ? `Search: "${q}"` : 'All Games'}
          </h1>
          {!loading && (
            <span className="text-[12px] font-medium text-zo-textMuted zo-numeric shrink-0">
              {games.length} titles
            </span>
          )}
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Skeleton key={i} className="aspect-[4/3] w-full rounded-2xl" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {games.map((g) => {
              const isAvailable = g.engineImplemented !== false;
              return (
                <div
                  key={g.id || g.gameCode}
                  className="group rounded-2xl overflow-hidden bg-[#161B36] ring-1 ring-white/[0.06] flex flex-col shadow-sm hover:ring-zo-gold/40 transition-all"
                >
                  <Link
                    to={`/games/${g.slug}`}
                    aria-label={g.name}
                    className="block aspect-[4/3] w-full overflow-hidden bg-zo-surface zo-focus-ring"
                  >
                    <GameArtwork
                      gameCode={g.gameCode}
                      name={g.name}
                      thumbnail={g.thumbnail}
                      banner={g.banner}
                      className="h-full w-full group-hover:scale-[1.03] transition-transform duration-zo-fast"
                    />
                  </Link>
                  <div className="p-3 flex items-center justify-between gap-2">
                    <Link to={`/games/${g.slug}`} className="min-w-0 flex-1">
                      <div className="text-[13px] font-bold text-white truncate">{g.name}</div>
                      <div className="text-[11px] text-zo-textMuted truncate">{g.category || 'ARCADE'}</div>
                    </Link>
                    {isAvailable ? (
                      <Link
                        to={`/play/${g.gameCode}`}
                        onClick={() => requestAppFullscreen()}
                        className="shrink-0 inline-flex items-center gap-1 rounded-lg bg-zo-gold px-3 py-1.5 text-[12px] font-bold text-[#101426] hover:brightness-105 active:scale-[0.97] transition"
                      >
                        <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                        <span>Play</span>
                      </Link>
                    ) : (
                      <span className="shrink-0 rounded-lg bg-white/[0.06] px-2.5 py-1.5 text-[11px] font-semibold text-zo-textMuted">
                        Soon
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </MainLayout>
  );
}

export function GameDetailsPage() {
  const { slug } = useParams();
  const [game, setGame] = useState(null);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { token, user } = useSelector((s) => s.auth);
  const favorites = new Set(user?.favoriteGameCodes || []);

  useEffect(() => {
    api.get(`/games/${slug}`).then((r) => setGame(r.data?.data)).catch(() => {});
  }, [slug]);

  if (!game) {
    return (
      <MainLayout>
        <Skeleton className="h-64 w-full rounded-2xl" />
      </MainLayout>
    );
  }

  const isFav = favorites.has(game.gameCode);
  const toggleFavorite = async () => {
    if (!token) {
      toast.error('Sign in to save favorite games');
      navigate('/login');
      return;
    }
    try {
      const { data } = await api.post(`/games/${game.gameCode}/favorite`);
      const nextFavs = data?.data?.favoriteGameCodes || [];
      dispatch(
        setAuth({
          accessToken: token,
          refreshToken: localStorage.getItem('pv_refresh_token') || '',
          user: { ...user, favoriteGameCodes: nextFavs },
        })
      );
      toast.success(data?.data?.favorited ? 'Added to favorites' : 'Removed from favorites');
    } catch (err) {
      toast.error(getApiError(err, 'Could not update favorite'));
    }
  };

  return (
    <MainLayout>
      <div className="rounded-2xl bg-[#161B36] ring-1 ring-white/[0.06] text-white overflow-hidden">
        <div className="h-52 sm:h-64 relative overflow-hidden bg-zo-surfaceMuted">
          <GameArtwork
            gameCode={game.gameCode}
            name={game.name}
            thumbnail={game.thumbnail}
            banner={game.banner}
            className="h-full w-full"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{ background: 'linear-gradient(180deg, rgba(22,27,54,0) 40%, #161B36 100%)' }}
          />
        </div>
        <div className="p-5 sm:p-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0">
              <h1 className="font-display text-[26px] sm:text-[32px] font-bold tracking-tight text-white">
                {game.name}
              </h1>
              {game.description && (
                <p className="text-[14px] text-zo-textMuted mt-1 max-w-2xl">{game.description}</p>
              )}
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={toggleFavorite}
                aria-label={isFav ? 'Remove from favorites' : 'Add to favorites'}
                className={`h-[44px] w-[44px] inline-flex items-center justify-center rounded-xl transition zo-focus-ring ${
                  isFav
                    ? 'bg-rose-500/15 text-rose-400 ring-1 ring-rose-500/30'
                    : 'bg-white/[0.06] text-zo-textMuted hover:text-white'
                }`}
              >
                <Heart className={`h-5 w-5 ${isFav ? 'fill-current' : ''}`} />
              </button>
              {game.engineImplemented ? (
                <Link
                  to={`/play/${game.gameCode}`}
                  onClick={() => requestAppFullscreen()}
                  className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-zo-gold px-6 text-[14px] font-bold text-[#101426] hover:brightness-105 active:scale-[0.98] transition-all zo-focus-ring"
                >
                  <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                  <span>Play</span>
                </Link>
              ) : (
                <span className="min-h-[44px] inline-flex items-center rounded-xl bg-white/[0.06] px-4 text-[12px] font-semibold text-zo-textMuted">
                  Coming Soon
                </span>
              )}
            </div>
          </div>

          {game.instructions && (
            <div className="rounded-xl bg-[#101426]/60 ring-1 ring-white/[0.05] p-4 text-[13px] space-y-2">
              <div className="font-semibold text-white">How to Play</div>
              <p className="text-zo-textMuted leading-relaxed">{game.instructions}</p>
              {(game.supportedModes || []).length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {game.supportedModes.map((m) => (
                    <span
                      key={m}
                      className="rounded-full bg-white/[0.06] px-3 py-1 text-[11px] font-medium text-zo-textMuted"
                    >
                      {m.replace(/_/g, ' ')}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
}
