import { Link } from 'react-router-dom';
import { GameArtwork } from '../game/GameArtwork';
import { SectionHeading } from '../ui';

export function FeaturedGamesSection({ games = [] }) {
  if (!games.length) return null;

  return (
    <section aria-label="Featured games" className="zo-section">
      <SectionHeading title="Featured Games" viewAllTo="/games" />
      <div className="zo-scroll-row pb-1">
        {games.slice(0, 6).map((g) => (
          <Link
            key={g.id || g.gameCode}
            to={`/games/${g.slug}`}
            aria-label={g.name}
            className="group relative shrink-0 w-[68%] sm:w-[240px] lg:w-[260px] aspect-[16/10] rounded-2xl overflow-hidden bg-zo-surface shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-transform duration-zo-fast zo-focus-ring"
          >
            <GameArtwork gameCode={g.gameCode} name={g.name} preset="cover" />
            <span className="sr-only">{g.name}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
