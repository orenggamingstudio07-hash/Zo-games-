import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Play, Heart } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { api, getApiError } from '../services/api';
import { setAuth } from '../redux/store';
import { MainLayout } from '../components/layout/MainLayout';
import { GameArtwork } from '../components/game/GameArtwork';
import { requestAppFullscreen } from '../components/unity/GameFullscreen';

export function GamesPage() {
  const [games, setGames] = useState([]);
  const [params] = useSearchParams();
  const q = params.get('q') || '';
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { token, user } = useSelector((s) => s.auth);
  const favorites = new Set(user?.favoriteGameCodes || []);

  useEffect(() => {
    const req = q
      ? api.get(`/search?q=${encodeURIComponent(q)}`).then((r) => r.data?.data?.games || [])
      : api.get('/games').then((r) => r.data?.data || []);
    req.then(setGames).catch(() => setGames([]));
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
      <h1 className="font-gaming text-3xl font-extrabold uppercase mb-5">
        {q ? `Search: "${q}"` : 'All Games'}
      </h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {games.map((g) => {
          const isFav = favorites.has(g.gameCode);
          const isAvailable = g.enabled && !g.maintenance && g.engineImplemented;
          return (
            <div
              key={g.id || g.gameCode}
              className="rounded-2xl bg-pv-card text-white border border-pv-border overflow-hidden hover:border-pv-purple transition flex flex-col"
            >
              <Link to={`/games/${g.slug}`} className="relative aspect-[4/3] block">
                <GameArtwork gameCode={g.gameCode} name={g.name} />
                <span
                  className={`absolute top-2.5 left-2.5 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase ${
                    isAvailable ? 'bg-pv-green text-pv-bg' : 'bg-pv-surface/90 text-pv-gold border border-pv-gold/40'
                  }`}
                >
                  {isAvailable ? 'ACTIVE' : 'COMING SOON'}
                </span>
              </Link>
              <div className="p-4 flex flex-col flex-1 justify-between gap-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <Link to={`/games/${g.slug}`} className="font-bold text-base truncate block hover:text-pv-gold">
                      {g.name}
                    </Link>
                    <div className="text-[11px] text-pv-muted mt-0.5">{g.category}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleFavorite(g.gameCode)}
                    aria-label={isFav ? 'Remove from favorites' : 'Add to favorites'}
                    className={`rounded-xl p-2 border transition shrink-0 ${
                      isFav ? 'bg-pv-pink/20 border-pv-pink text-pv-pink' : 'bg-pv-surface border-pv-border text-pv-muted hover:text-white'
                    }`}
                  >
                    <Heart className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`} />
                  </button>
                </div>

                {isAvailable ? (
                  <Link
                    to={`/play/${g.gameCode}`}
                    onClick={() => requestAppFullscreen()}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-pv-green py-2.5 text-xs font-extrabold uppercase text-pv-bg hover:brightness-110 transition"
                  >
                    <Play className="h-4 w-4 fill-current" /> Play Now
                  </Link>
                ) : (
                  <Link
                    to={`/games/${g.slug}`}
                    className="inline-flex items-center justify-center rounded-xl bg-pv-surface border border-pv-border py-2.5 text-xs font-bold text-pv-muted"
                  >
                    View Details
                  </Link>
                )}
              </div>
            </div>
          );
        })}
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
    return <MainLayout><div className="h-64 animate-pulse rounded-2xl bg-pv-card" /></MainLayout>;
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
      <div className="rounded-3xl bg-pv-surface text-white border border-pv-border overflow-hidden shadow-2xl">
        <div className="h-56 sm:h-72 relative">
          <GameArtwork gameCode={game.gameCode} name={game.name} />
          <div className="absolute inset-0 bg-gradient-to-t from-pv-surface via-transparent to-transparent" />
        </div>
        <div className="p-6 sm:p-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="font-gaming text-3xl sm:text-4xl font-extrabold uppercase">{game.name}</h1>
              <p className="text-sm text-pv-muted mt-1">{game.description}</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={toggleFavorite}
                aria-label={isFav ? 'Remove from favorites' : 'Add to favorites'}
                className={`rounded-2xl p-3.5 border transition ${
                  isFav ? 'bg-pv-pink/20 border-pv-pink text-pv-pink' : 'bg-pv-card border-pv-border text-pv-muted hover:text-white'
                }`}
              >
                <Heart className={`h-5 w-5 ${isFav ? 'fill-current' : ''}`} />
              </button>
              {game.engineImplemented ? (
                <Link
                  to={`/play/${game.gameCode}`}
                  onClick={() => requestAppFullscreen()}
                  className="inline-flex items-center gap-2 rounded-2xl bg-pv-green px-7 py-3.5 text-sm font-extrabold uppercase text-pv-bg shadow-lg hover:brightness-110"
                >
                  <Play className="h-5 w-5 fill-current" /> Play Now
                </Link>
              ) : (
                <span className="rounded-2xl bg-pv-card border border-pv-gold/40 px-5 py-3 text-xs font-bold text-pv-gold">
                  COMING SOON
                </span>
              )}
            </div>
          </div>

          <div className="rounded-2xl bg-pv-card p-4 border border-pv-border text-xs space-y-2">
            <div className="font-bold text-pv-gold uppercase">How to Play</div>
            <p className="text-pv-muted">{game.instructions}</p>
            <div className="flex flex-wrap gap-2 pt-2">
              {(game.supportedModes || []).map((m) => (
                <span key={m} className="rounded-full bg-pv-active/60 px-3 py-1 font-semibold">{m.replace('_', ' ')}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
