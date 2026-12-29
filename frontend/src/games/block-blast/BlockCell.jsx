import { Gem } from 'lucide-react';

const COLOR_MAP = {
  PURPLE: 'bg-gradient-to-br from-[#C066FF] to-[#7200CC] border-[#E0B0FF]',
  RED: 'bg-gradient-to-br from-[#FF6B6B] to-[#C81E1E] border-[#FCA5A5]',
  YELLOW: 'bg-gradient-to-br from-[#FFE066] to-[#EAB308] border-[#FEF08A]',
  BLUE: 'bg-gradient-to-br from-[#38BDF8] to-[#1D4ED8] border-[#93C5FD]',
};

export function BlockCell({ cell, previewState, isClearing, onClick }) {
  const colorClass = cell?.occupied ? (COLOR_MAP[cell.color] || COLOR_MAP.PURPLE) : '';

  let previewClass = '';
  if (previewState === 'valid') {
    previewClass = 'ring-2 ring-emerald-400 bg-emerald-400/35';
  } else if (previewState === 'invalid') {
    previewClass = 'ring-2 ring-red-400 bg-red-500/35';
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className={`aspect-square w-full rounded-lg border transition-all duration-150 flex items-center justify-center relative ${
        cell?.occupied
          ? `${colorClass} shadow-inner`
          : 'bg-[#172A58]/90 border-[#668CEB]/35'
      } ${previewClass} ${isClearing ? 'scale-110 brightness-150 animate-pulse' : ''}`}
    >
      {cell?.occupied && cell?.diamond && (
        <Gem className="w-4 h-4 sm:w-5 sm:h-5 text-[#00CFFF] fill-[#00CFFF]/40 drop-shadow-[0_0_6px_rgba(0,207,255,0.9)]" />
      )}
    </button>
  );
}
