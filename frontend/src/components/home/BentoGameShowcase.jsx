import { Link } from 'react-router-dom';
import { Gamepad2 } from 'lucide-react';
import { GameArtwork } from '../game/GameArtwork';
import { CategoryChip, EmptyState, Skeleton } from '../ui';

export function BentoGameShowcase({
  categories = [],
  selectedCat = 'ALL',
  onSelectCategory,
  games = [],
  firstBannerPath = '',
  loading = false,
}) {
  const ordered =
    selectedCat === 'ALL' && firstBannerPath && games.length > 1
      ? [
          ...games.filter((g) => !firstBannerPath.toLowerCase().includes((g.slug || '').toLowerCase()) && !firstBannerPath.toUpperCase().includes((g.gameCode || '').toUpperCase())),
          ...games.filter((g) => firstBannerPath.toLowerCase().includes((g.slug || '').toLowerCase()) || firstBannerPath.toUpperCase().includes((g.gameCode || '').toUpperCase())),
        ]
      : games;
  const lead = selectedCat === 'ALL' && ordered.length >= 5 ? ordered[0] : null;
  const sideTiles = lead ? ordered.slice(1, 5) : [];
  const restGames = lead ? ordered.slice(5) : ordered;

  return (
    <section aria-label="Games catalog" className="zo-section">
      {categories.length > 0 && (
        <div className="zo-scroll-row pb-1" role="tablist" aria-label="Game categories">
          {categories.map((c) => (
            <CategoryChip
              key={c.code}
              label={c.name.replace(' Games', '')}
              active={selectedCat === c.code}
              onClick={() => onSelectCategory(c.code)}
            />
          ))}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2.5 sm:gap-3.5">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
            <Skeleton key={i} className="w-full aspect-[4/3] rounded-2xl" />
          ))}
        </div>
      ) : games.length === 0 ? (
        <EmptyState
          icon={<Gamepad2 className="h-6 w-6" />}
          title="No Games Found"
          action={
            <button
              type="button"
              onClick={() => onSelectCategory('ALL')}
              className="min-h-[40px] px-4 rounded-full bg-white text-[#0B0E14] text-[13px] font-semibold zo-focus-ring"
            >
              Show All
            </button>
          }
        />
      ) : (
        <div className="space-y-3 sm:space-y-4">
          {lead && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3.5">
              {/* Spotlight Lead Tile */}
              <Link
                to={`/games/${lead.slug}`}
                aria-label={lead.name}
                className="group relative col-span-2 lg:row-span-2 aspect-[16/10] lg:aspect-auto lg:h-full w-full rounded-2xl overflow-hidden bg-zo-surface shadow-md hover:scale-[1.01] active:scale-[0.99] transition-transform duration-zo-fast zo-focus-ring"
              >
                <GameArtwork gameCode={lead.gameCode} name={lead.name} preset="cover" />
                <span className="sr-only">{lead.name}</span>
              </Link>

              {/* 4 Companion Tiles */}
              {sideTiles.map((g) => (
                <Link
                  key={g.id || g.gameCode}
                  to={`/games/${g.slug}`}
                  aria-label={g.name}
                  className="group relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-zo-surface shadow-sm hover:scale-[1.02] active:scale-[0.98] transition-transform duration-zo-fast zo-focus-ring"
                >
                  <GameArtwork gameCode={g.gameCode} name={g.name} preset="cover" />
                  <span className="sr-only">{g.name}</span>
                </Link>
              ))}
            </div>
          )}

          {restGames.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2.5 sm:gap-3.5">
              {restGames.map((g) => (
                <Link
                  key={g.id || g.gameCode}
                  to={`/games/${g.slug}`}
                  aria-label={g.name}
                  className="group relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-zo-surface shadow-sm hover:scale-[1.02] active:scale-[0.98] transition-transform duration-zo-fast zo-focus-ring"
                >
                  <GameArtwork gameCode={g.gameCode} name={g.name} preset="cover" />
                  <span className="sr-only">{g.name}</span>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
