import { Gem } from 'lucide-react';

const COLOR_MAP = {
  PURPLE: 'bg-gradient-to-br from-[#C066FF] to-[#7200CC] border-[#E0B0FF]',
  RED: 'bg-gradient-to-br from-[#FF6B6B] to-[#C81E1E] border-[#FCA5A5]',
  YELLOW: 'bg-gradient-to-br from-[#FFE066] to-[#EAB308] border-[#FEF08A]',
  BLUE: 'bg-gradient-to-br from-[#38BDF8] to-[#1D4ED8] border-[#93C5FD]',
};

export function PieceMiniGrid({ piece, cellSize = 20, responsive = false }) {
  const maxR = Math.max(...piece.cells.map(([r]) => r));
  const maxC = Math.max(...piece.cells.map(([, c]) => c));
  const cellMap = new Map(piece.cells.map(([r, c], idx) => [`${r},${c}`, idx]));
  const diamondSet = new Set(piece.diamondIndices || []);
  const colorClass = COLOR_MAP[piece.color] || COLOR_MAP.PURPLE;

  const gridStyle = responsive
    ? {
        gridTemplateRows: `repeat(${maxR + 1}, minmax(0, 1fr))`,
        gridTemplateColumns: `repeat(${maxC + 1}, minmax(0, 1fr))`,
      }
    : {
        gridTemplateRows: `repeat(${maxR + 1}, ${cellSize}px)`,
        gridTemplateColumns: `repeat(${maxC + 1}, ${cellSize}px)`,
      };

  return (
    <div className="grid gap-0.5 sm:gap-1" style={gridStyle}>
      {Array.from({ length: maxR + 1 }).map((_, r) =>
        Array.from({ length: maxC + 1 }).map((__, c) => {
          const idx = cellMap.get(`${r},${c}`);
          if (idx === undefined) {
            return (
              <div
                key={`${r}-${c}`}
                className={responsive ? 'w-3.5 h-3.5 sm:w-[18px] sm:h-[18px]' : ''}
              />
            );
          }
          return (
            <div
              key={`${r}-${c}`}
              className={`${responsive ? 'w-3.5 h-3.5 sm:w-[18px] sm:h-[18px]' : ''} rounded-md border ${colorClass} shadow-inner flex items-center justify-center`}
            >
              {diamondSet.has(idx) && <Gem className="w-2.5 h-2.5 sm:w-3 sm:h-3 text-[#00CFFF] fill-[#00CFFF]/40" />}
            </div>
          );
        })
      )}
    </div>
  );
}

export function BlockPieceTray({ pieces = [], draggingId, onStartDrag }) {
  return (
    <div className="w-full max-w-[410px] mx-auto grid grid-cols-3 gap-2 sm:gap-3 items-center justify-items-center min-h-[82px] sm:min-h-[100px] px-1">
      {pieces.map((piece) => (
        <div
          key={piece.id}
          onPointerDown={(e) => onStartDrag(piece, e)}
          data-testid={`piece-${piece.id}`}
          className={`w-full p-2 sm:p-3 rounded-2xl bg-white/5 border border-white/15 cursor-grab active:cursor-grabbing touch-none select-none flex items-center justify-center min-h-[78px] sm:min-h-[90px] overflow-hidden transition ${
            draggingId === piece.id ? 'opacity-25 scale-90' : 'hover:bg-white/10'
          }`}
        >
          <PieceMiniGrid piece={piece} responsive />
        </div>
      ))}
    </div>
  );
}
