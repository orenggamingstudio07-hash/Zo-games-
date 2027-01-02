import { PlayingCard } from './PlayingCard';

export function PlayerCards({ cards = [], isMe = false, showdown = false, folded = false, seatIndex = 0, handNumber = 1 }) {
  if (folded && !showdown) {
    return (
      <div className="h-12 sm:h-14 flex items-center justify-center">
        <span className="rounded-full bg-rose-950/75 border border-rose-400/30 px-2.5 py-0.5 text-[9px] font-extrabold uppercase text-rose-300">
          Folded
        </span>
      </div>
    );
  }

  const showFaces = (isMe && cards.length === 2) || (showdown && !folded && cards.length === 2);

  return (
    <div className="flex items-center justify-center -space-x-2">
      {[0, 1].map((i) => (
        <PlayingCard
          key={`${handNumber}-${i}`}
          card={showFaces ? cards[i] : null}
          faceDown={!showFaces}
          small={!isMe}
          delayMs={(i * 3 + seatIndex) * 45}
        />
      ))}
    </div>
  );
}
