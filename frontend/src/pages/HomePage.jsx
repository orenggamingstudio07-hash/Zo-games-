import { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { api, getApiError } from '../services/api';
import { MainLayout } from '../components/layout/MainLayout';
import { HeroCarousel } from '../components/home/HeroCarousel';
import { ContinuePlaying } from '../components/home/ContinuePlaying';
import { BentoGameShowcase } from '../components/home/BentoGameShowcase';
import { TournamentSection } from '../components/home/TournamentSection';
import { ErrorState, Skeleton } from '../components/ui';

export function HomePage() {
  const [home, setHome] = useState(null);
  const [loading, setLoading] = useState(true);
  const [homeError, setHomeError] = useState('');
  const [selectedCat, setSelectedCat] = useState('ALL');
  const [catGames, setCatGames] = useState([]);
  const [catLoading, setCatLoading] = useState(false);
  const [recentSessions, setRecentSessions] = useState([]);
  const { token } = useSelector((s) => s.auth);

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
      .then((res) => setRecentSessions((res.data?.data || []).slice(0, 6)))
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
        <div className="space-y-4 lg:space-y-6">
          <Skeleton className="aspect-[4/3] lg:aspect-[3/1] w-full rounded-2xl lg:rounded-3xl" />
          <div className="flex gap-2">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-9 w-20 rounded-full" />
            ))}
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5">
            <Skeleton className="col-span-2 lg:row-span-2 aspect-[16/10] lg:aspect-auto lg:h-full rounded-2xl" />
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="aspect-[4/3] w-full rounded-2xl" />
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
      <div className="min-w-0 w-full space-y-5 lg:space-y-7">
        <HeroCarousel banners={home?.banners || []} />

        <ContinuePlaying sessions={recentSessions} />

        <BentoGameShowcase
          categories={home?.categories || []}
          selectedCat={selectedCat}
          onSelectCategory={handleCategory}
          games={catGames}
          firstBannerPath={home?.banners?.[0]?.redirectPath || ''}
          loading={catLoading}
        />

        <TournamentSection tournaments={home?.tournaments || []} />
      </div>
    </MainLayout>
  );
}
