import { PlayingCard } from './PlayingCard';

const FAN_CLASSES = ['-rotate-6', 'translate-y-[-2px] z-10', 'rotate-6'];

export function PlayerCards({
  cards = [],
  seen = false,
  isMe = false,
  roundOver = false,
  packed = false,
  seatIndex = 0,
  dealKey = 0,
}) {
  if (packed && !roundOver) {
    return (
      <div className="h-14 sm:h-16 flex items-center justify-center">
        <span className="text-[10px] font-extrabold uppercase tracking-wider text-rose-300 bg-rose-950/75 border border-rose-400/25 px-2.5 py-0.5 rounded-full">
          Packed
        </span>
      </div>
    );
  }

  const showFaces = (isMe && seen && cards.length === 3) || (roundOver && !packed && cards.length === 3);

  return (
    <div className="flex items-center justify-center -space-x-2.5">
      {[0, 1, 2].map((i) => (
        <PlayingCard
          key={`${dealKey}-${i}`}
          card={showFaces ? cards[i] : null}
          faceDown={!showFaces}
          small={!isMe}
          delayMs={(i * 4 + seatIndex) * 55}
          fanClass={FAN_CLASSES[i] || ''}
        />
      ))}
    </div>
  );
}
