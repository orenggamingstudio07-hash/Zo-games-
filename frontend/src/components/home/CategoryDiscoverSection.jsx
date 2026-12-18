import { Link } from 'react-router-dom';
import { Gamepad2 } from 'lucide-react';
import { GameArtwork } from '../game/GameArtwork';
import { CategoryChip, EmptyState, GameCardFoundation, SectionHeading, Skeleton } from '../ui';
import { requestAppFullscreen } from '../unity/GameFullscreen';

function formatCategory(cat) {
  if (!cat) return '';
  return cat.charAt(0).toUpperCase() + cat.slice(1).toLowerCase();
}

export function CategoryDiscoverSection({
  categories = [],
  selectedCat = 'ALL',
  onSelectCategory,
  games = [],
  loading = false,
}) {
  return (
    <section aria-label="Discover games by category" className="zo-section">
      <SectionHeading title="Discover Games" subtitle="Browse by genre" viewAllTo="/games" />

      {categories.length > 0 && (
        <div className="zo-scroll-row pb-1" role="tablist" aria-label="Game categories">
          {categories.map((c) => (
            <CategoryChip
              key={c.code}
              label={c.name}
              active={selectedCat === c.code}
              onClick={() => onSelectCategory(c.code)}
            />
          ))}
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="rounded-zo-lg bg-zo-surface border border-zo-border p-3 space-y-2.5">
              <Skeleton className="w-full aspect-[4/3] rounded-zo-md" />
              <Skeleton className="h-4 w-3/4 rounded-zo-sm" />
              <Skeleton className="h-[44px] w-full rounded-zo-md" />
            </div>
          ))}
        </div>
      ) : games.length === 0 ? (
        <EmptyState
          icon={<Gamepad2 className="h-6 w-6" />}
          title="No Games in This Category"
          description="Select another category or view the full game catalogue."
          action={
            <Link
              to="/games"
              className="min-h-[44px] px-4 inline-flex items-center justify-center rounded-zo-std border border-zo-border bg-zo-surface text-[13px] font-semibold text-zo-text hover:bg-zo-surfaceMuted zo-focus-ring"
            >
              Browse All Games
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {games.slice(0, 8).map((g) => (
            <GameCardFoundation
              key={g.id || g.gameCode}
              title={g.name}
              category={
                g.practiceModeOnly
                  ? `${formatCategory(g.category)} • Practice`
                  : formatCategory(g.category)
              }
              artwork={
                <Link to={`/games/${g.slug}`} className="block h-full w-full">
                  <GameArtwork gameCode={g.gameCode} name={g.name} preset="cover" />
                </Link>
              }
              titleLinkTo={`/games/${g.slug}`}
              action={
                <Link
                  to={`/play/${g.gameCode}`}
                  onClick={() => requestAppFullscreen()}
                  className="w-full min-h-[44px] inline-flex items-center justify-center rounded-zo-md border border-zo-border bg-zo-surface text-zo-text text-[13px] font-semibold hover:bg-zo-primary hover:text-white hover:border-zo-primary transition-colors duration-zo-fast zo-focus-ring"
                >
                  Play Now
                </Link>
              }
            />
          ))}
        </div>
      )}
    </section>
  );
}
