import { Link } from 'react-router-dom';
import { SectionHeading } from '../ui';
import { GameArtwork } from '../game/GameArtwork';
import { requestAppFullscreen } from '../unity/GameFullscreen';

export function ContinuePlaying({ sessions = [] }) {
  const eligible = sessions.filter(
    (s) => s.status === 'COMPLETED' || s.status === 'PLAYING' || s.validatedScore > 0
  );
  const list = (eligible.length ? eligible : sessions.filter((s) => s.status !== 'EXPIRED')).slice(0, 4);
  if (!list.length) return null;

  return (
    <section aria-label="Continue playing" className="zo-section">
      <SectionHeading title="Continue Playing" viewAllTo="/history" />
      <div className="zo-scroll-row pb-1">
        {list.map((s) => {
          const label = s.gameCode.replace(/_/g, ' ');
          return (
            <Link
              key={s.sessionId}
              to={`/play/${s.gameCode}`}
              onClick={() => requestAppFullscreen()}
              aria-label={`Play ${label}`}
              className="relative shrink-0 w-[124px] sm:w-[144px] aspect-[4/3] rounded-2xl overflow-hidden bg-zo-surface shadow-sm hover:scale-[1.02] active:scale-[0.98] transition-transform duration-zo-fast zo-focus-ring"
            >
              <GameArtwork gameCode={s.gameCode} name={label} preset="cover" />
              <span className="sr-only">{label}</span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
