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
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
            {games.map((g) => (
              <Link
                key={g.id || g.gameCode}
                to={`/games/${g.slug}`}
                aria-label={g.name}
                className="group relative block aspect-[3/4] w-full rounded-2xl overflow-hidden bg-zo-surface ring-1 ring-white/[0.06] shadow-sm hover:scale-[1.02] hover:ring-zo-gold/45 active:scale-[0.98] transition-all duration-zo-fast zo-focus-ring"
              >
                <GameArtwork
                  gameCode={g.gameCode}
                  name={g.name}
                  thumbnail={g.thumbnail}
                  banner={g.banner}
                  className="h-full w-full"
                />
                {g.badge && (
                  <span className="absolute top-2 right-2 rounded-full bg-zo-gold px-2 py-0.5 text-[10px] font-extrabold uppercase text-[#101426] shadow">
                    {g.badge.replace('_', ' ')}
                  </span>
                )}
                <span className="sr-only">{g.name}</span>
              </Link>
            ))}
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
      <div className="rounded-3xl bg-[#161B36] ring-1 ring-white/[0.08] text-white overflow-hidden shadow-2xl">
        {/* Hero Header with Blurred Backdrop + Uncropped Poster */}
        <div className="relative overflow-hidden bg-[#101426] p-5 sm:p-8">
          <div aria-hidden="true" className="absolute inset-0 pointer-events-none overflow-hidden">
            <div className="h-full w-full scale-110 blur-2xl opacity-35">
              <GameArtwork
                gameCode={game.gameCode}
                name={game.name}
                thumbnail={game.thumbnail}
                banner={game.banner}
                className="h-full w-full"
              />
            </div>
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, rgba(16,20,38,0.45) 0%, rgba(22,27,54,0.92) 75%, #161B36 100%)',
              }}
            />
          </div>

          <div className="relative z-10 flex flex-col sm:flex-row items-center sm:items-end gap-5 sm:gap-7">
            {/* Crisp Uncropped 3:4 Poster */}
            <div className="w-40 sm:w-48 aspect-[3/4] shrink-0 rounded-2xl overflow-hidden bg-zo-surface ring-2 ring-white/15 shadow-2xl">
              <GameArtwork
                gameCode={game.gameCode}
                name={game.name}
                thumbnail={game.thumbnail}
                banner={game.banner}
                className="h-full w-full"
              />
            </div>

            {/* Title, Metadata & Actions */}
            <div className="flex-1 min-w-0 text-center sm:text-left space-y-3">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                {game.category && (
                  <span className="rounded-full bg-purple-500/20 border border-purple-400/30 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-purple-200">
                    {game.category}
                  </span>
                )}
                {game.badge && (
                  <span className="rounded-full bg-zo-gold px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-[#101426]">
                    {game.badge.replace('_', ' ')}
                  </span>
                )}
              </div>

              <h1 className="font-display text-[26px] sm:text-[34px] font-extrabold tracking-tight text-white leading-tight">
                {game.name}
              </h1>

              {game.description && (
                <p className="text-[14px] text-zo-textMuted max-w-2xl leading-relaxed">
                  {game.description}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 pt-1">
                {game.engineImplemented ? (
                  <Link
                    to={`/play/${game.gameCode}`}
                    onClick={() => requestAppFullscreen()}
                    className="min-h-[46px] inline-flex items-center gap-2 rounded-xl bg-zo-gold px-7 text-[15px] font-extrabold text-[#101426] shadow-lg hover:brightness-105 active:scale-[0.98] transition-all zo-focus-ring"
                  >
                    <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                    <span>Play Now</span>
                  </Link>
                ) : (
                  <span className="min-h-[46px] inline-flex items-center rounded-xl bg-white/[0.06] px-5 text-[13px] font-semibold text-zo-textMuted">
                    Coming Soon
                  </span>
                )}

                <button
                  type="button"
                  onClick={toggleFavorite}
                  aria-label={isFav ? 'Remove from favorites' : 'Add to favorites'}
                  className={`h-[46px] w-[46px] inline-flex items-center justify-center rounded-xl transition zo-focus-ring ${
                    isFav
                      ? 'bg-rose-500/20 text-rose-400 ring-1 ring-rose-500/40'
                      : 'bg-white/[0.08] text-zo-textMuted hover:text-white hover:bg-white/[0.14]'
                  }`}
                >
                  <Heart className={`h-5 w-5 ${isFav ? 'fill-current' : ''}`} />
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="px-5 pb-6 sm:px-8 sm:pb-8 space-y-5">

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
