import { Link } from 'react-router-dom';
import { Gamepad2 } from 'lucide-react';
import { GameArtwork } from '../game/GameArtwork';
import { CategoryChip, EmptyState, Skeleton } from '../ui';

export function BentoGameShowcase({
  categories = [],
  selectedCat = 'ALL',
  onSelectCategory,
  games = [],
  loading = false,
}) {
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
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => (
            <Skeleton key={i} className="w-full aspect-[3/4] rounded-2xl" />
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
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
          {games.map((g) => (
            <Link
              key={g.id || g.gameCode}
              to={`/games/${g.slug}`}
              aria-label={g.name}
              className="group relative aspect-[3/4] w-full rounded-2xl overflow-hidden bg-zo-surface ring-1 ring-white/[0.06] shadow-sm hover:scale-[1.02] hover:ring-zo-gold/45 active:scale-[0.98] transition-all duration-zo-fast zo-focus-ring"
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
    </section>
  );
}
