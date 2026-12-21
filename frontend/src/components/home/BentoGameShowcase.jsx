import { Link } from 'react-router-dom';
import { Gamepad2, Play } from 'lucide-react';
import { GameArtwork } from '../game/GameArtwork';
import { CategoryChip, EmptyState, Skeleton } from '../ui';
import { requestAppFullscreen } from '../unity/GameFullscreen';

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
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
          {games.map((g) => {
            const isAvailable = g.engineImplemented !== false;
            return (
              <div
                key={g.id || g.gameCode}
                className="group rounded-2xl overflow-hidden bg-[#161B36] ring-1 ring-white/[0.06] flex flex-col shadow-sm hover:ring-zo-gold/45 transition-all"
              >
                <Link
                  to={`/games/${g.slug}`}
                  aria-label={g.name}
                  className="relative block aspect-[4/3] w-full overflow-hidden bg-zo-surface zo-focus-ring"
                >
                  <GameArtwork
                    gameCode={g.gameCode}
                    name={g.name}
                    thumbnail={g.thumbnail}
                    banner={g.banner}
                    className="h-full w-full group-hover:scale-[1.03] transition-transform duration-zo-fast"
                  />
                  {g.badge && (
                    <span className="absolute top-2 right-2 rounded-full bg-zo-gold px-2 py-0.5 text-[10px] font-extrabold uppercase text-[#101426] shadow">
                      {g.badge.replace('_', ' ')}
                    </span>
                  )}
                </Link>
                <div className="p-2.5 sm:p-3 flex items-center justify-between gap-2">
                  <Link to={`/games/${g.slug}`} className="min-w-0 flex-1">
                    <div className="text-[12px] sm:text-[13px] font-bold text-white truncate">{g.name}</div>
                    <div className="text-[10px] sm:text-[11px] text-zo-textMuted truncate">{g.category || 'ARCADE'}</div>
                  </Link>
                  {isAvailable ? (
                    <Link
                      to={`/play/${g.gameCode}`}
                      onClick={() => requestAppFullscreen()}
                      className="shrink-0 inline-flex items-center gap-1 rounded-lg bg-zo-gold px-2.5 sm:px-3 py-1.5 text-[11px] sm:text-[12px] font-bold text-[#101426] hover:brightness-105 active:scale-[0.97] transition"
                    >
                      <Play className="h-3 w-3 fill-current" aria-hidden="true" />
                      <span>Play</span>
                    </Link>
                  ) : (
                    <span className="shrink-0 rounded-lg bg-white/[0.06] px-2 py-1.5 text-[10px] font-semibold text-zo-textMuted">
                      Soon
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
