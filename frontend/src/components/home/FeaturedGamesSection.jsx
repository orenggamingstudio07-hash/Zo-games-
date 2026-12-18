import { Link } from 'react-router-dom';
import { GameArtwork } from '../game/GameArtwork';
import { GameCardFoundation, SectionHeading } from '../ui';
import { requestAppFullscreen } from '../unity/GameFullscreen';

function formatCategory(cat) {
  if (!cat) return '';
  return cat.charAt(0).toUpperCase() + cat.slice(1).toLowerCase();
}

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
                className="w-full min-h-[44px] inline-flex items-center justify-center rounded-zo-md bg-zo-primary text-white text-[13px] font-semibold hover:bg-zo-primaryHover transition-colors duration-zo-fast zo-focus-ring"
              >
                Play
              </Link>
            }
          />
        ))}
      </div>
    </section>
  );
}
