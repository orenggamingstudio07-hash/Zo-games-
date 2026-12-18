import { Link } from 'react-router-dom';
import { GameArtwork } from '../game/GameArtwork';
import { Badge, GameCardFoundation, SectionHeading } from '../ui';
import { requestAppFullscreen } from '../unity/GameFullscreen';

export function FeaturedGamesSection({ games = [] }) {
  if (!games.length) return null;

  return (
    <section aria-label="Featured games" className="zo-section">
      <SectionHeading title="Featured Games" subtitle="Instant browser play" viewAllTo="/games" />
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
        {games.slice(0, 6).map((g) => (
          <GameCardFoundation
            key={g.id || g.gameCode}
            title={g.name}
            category={g.category}
            badge={g.practiceModeOnly ? 'Practice' : g.badge ? g.badge.replace('_', ' ') : undefined}
            artwork={
              <Link to={`/games/${g.slug}`} className="block h-full w-full">
                <GameArtwork gameCode={g.gameCode} name={g.name} preset="cover" />
              </Link>
            }
            action={
              <div className="flex items-center gap-2">
                <Link
                  to={`/play/${g.gameCode}`}
                  onClick={() => requestAppFullscreen()}
                  className="flex-1 min-h-[44px] inline-flex items-center justify-center rounded-zo-md bg-zo-primary text-white text-[13px] font-semibold hover:bg-zo-primaryHover transition-colors duration-zo-fast zo-focus-ring"
                >
                  Play
                </Link>
                <Link
                  to={`/games/${g.slug}`}
                  aria-label={`Details for ${g.name}`}
                  className="min-h-[44px] px-3 inline-flex items-center justify-center rounded-zo-md border border-zo-border bg-zo-surface text-[12px] font-semibold text-zo-textMuted hover:text-zo-text hover:bg-zo-surfaceMuted zo-focus-ring"
                >
                  Info
                </Link>
              </div>
            }
          />
        ))}
      </div>
    </section>
  );
}
