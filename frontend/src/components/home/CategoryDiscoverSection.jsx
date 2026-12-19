import { Link } from 'react-router-dom';
import { Gamepad2 } from 'lucide-react';
import { GameArtwork } from '../game/GameArtwork';
import { CategoryChip, EmptyState, SectionHeading, Skeleton } from '../ui';

export function CategoryDiscoverSection({
  categories = [],
  selectedCat = 'ALL',
  onSelectCategory,
  games = [],
  featuredCodes = [],
  loading = false,
}) {
  const featuredSet = new Set(featuredCodes);
  const displayGames =
    selectedCat === 'ALL' && games.length > 6
      ? games.filter((g) => !featuredSet.has(g.gameCode)).slice(0, 8)
      : games.slice(0, 8);

  return (
    <section aria-label="Discover games by category" className="zo-section">
      <SectionHeading title="Discover" viewAllTo="/games" />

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
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="w-full aspect-[4/3] rounded-2xl" />
          ))}
        </div>
      ) : displayGames.length === 0 ? (
        <EmptyState
          icon={<Gamepad2 className="h-6 w-6" />}
          title="No Games Found"
          action={
            <Link
              to="/games"
              className="min-h-[44px] px-4 inline-flex items-center justify-center rounded-xl border border-white/[0.08] bg-zo-surface text-[13px] font-semibold text-zo-text hover:bg-zo-surfaceMuted zo-focus-ring"
            >
              All Games
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {displayGames.map((g) => (
            <Link
              key={g.id || g.gameCode}
              to={`/games/${g.slug}`}
              aria-label={g.name}
              className="group relative block aspect-[4/3] w-full rounded-2xl overflow-hidden bg-zo-surface shadow-sm hover:scale-[1.02] active:scale-[0.98] transition-transform duration-zo-fast zo-focus-ring"
            >
              <GameArtwork gameCode={g.gameCode} name={g.name} preset="cover" />
              <span className="sr-only">{g.name}</span>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
