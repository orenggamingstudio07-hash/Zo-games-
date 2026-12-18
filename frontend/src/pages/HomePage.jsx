import { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { api, getApiError } from '../services/api';
import { MainLayout } from '../components/layout/MainLayout';
import { WalletPreview } from '../components/layout/WalletPreview';
import { HeroCarousel } from '../components/home/HeroCarousel';
import { QuickAccess } from '../components/home/QuickAccess';
import { ContinuePlaying } from '../components/home/ContinuePlaying';
import { FeaturedGamesSection } from '../components/home/FeaturedGamesSection';
import { TournamentSection } from '../components/home/TournamentSection';
import { CategoryDiscoverSection } from '../components/home/CategoryDiscoverSection';
import { ErrorState, Skeleton } from '../components/ui';

export function HomePage() {
  const [home, setHome] = useState(null);
  const [loading, setLoading] = useState(true);
  const [homeError, setHomeError] = useState('');
  const [selectedCat, setSelectedCat] = useState('ALL');
  const [catGames, setCatGames] = useState([]);
  const [catLoading, setCatLoading] = useState(false);
  const [recentSessions, setRecentSessions] = useState([]);
  const { token, diamondBalance } = useSelector((s) => s.auth);

  const loadHome = useCallback(() => {
    setLoading(true);
    setHomeError('');
    api.get('/home')
      .then((res) => {
        const d = res.data?.data;
        setHome(d);
        setCatGames(d?.topGames || []);
      })
      .catch((err) => {
        setHomeError(getApiError(err, 'Unable to load storefront content.'));
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadHome();
  }, [loadHome]);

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
    setCatLoading(true);
    try {
      const res = await api.get(`/games/category/${code}`);
      setCatGames(res.data?.data || []);
    } catch {
      setCatGames([]);
    } finally {
      setCatLoading(false);
    }
  };

  if (loading) {
    return (
      <MainLayout>
        <div className="space-y-5 lg:space-y-6">
          <Skeleton className="h-[196px] min-[360px]:h-[216px] sm:h-[260px] lg:h-[320px] w-full rounded-zo-lg sm:rounded-zo-hero" />
          <Skeleton className="h-[74px] w-full rounded-zo-lg" />
          <div className="grid grid-cols-4 gap-2 sm:gap-3">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-[68px] rounded-zo-std" />
            ))}
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="aspect-[4/3] w-full rounded-zo-lg" />
            ))}
          </div>
        </div>
      </MainLayout>
    );
  }

  if (homeError) {
    return (
      <MainLayout>
        <ErrorState title="Storefront Unavailable" message={homeError} onRetry={loadHome} />
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="space-y-6 lg:space-y-8">
        <HeroCarousel banners={home?.banners || []} />

        <WalletPreview authenticated={Boolean(token)} diamondBalance={diamondBalance} />

        <QuickAccess />

        <ContinuePlaying sessions={recentSessions} />

        <FeaturedGamesSection games={home?.topGames || []} />

        <TournamentSection tournaments={home?.tournaments || []} />

        <CategoryDiscoverSection
          categories={home?.categories || []}
          selectedCat={selectedCat}
          onSelectCategory={handleCategory}
          games={catGames}
          loading={catLoading}
        />
      </div>
    </MainLayout>
  );
}
