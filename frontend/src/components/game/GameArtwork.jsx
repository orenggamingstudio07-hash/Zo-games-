const ARTWORK_MAP = {
  SNAKES_AND_LADDERS: { bg: 'from-amber-500 via-emerald-600 to-purple-900', shape: 'ladders' },
  LUDO: { bg: 'from-rose-500 via-amber-500 to-indigo-800', shape: 'ludo' },
  MYSTERY_SPY: { bg: 'from-sky-600 via-indigo-900 to-purple-950', shape: 'spy' },
  BUBBLE_SHOOTER: { bg: 'from-fuchsia-500 via-purple-600 to-cyan-500', shape: 'bubbles' },
  CARROM: { bg: 'from-amber-700 via-orange-800 to-stone-900', shape: 'carrom' },
  CRICKET: { bg: 'from-emerald-500 via-teal-700 to-slate-900', shape: 'cricket' },
  FRUIT_SLICE: { bg: 'from-red-500 via-orange-500 to-yellow-500', shape: 'slice' },
  TIC_TAC_TOE: { bg: 'from-violet-500 via-purple-700 to-pink-600', shape: 'ttt' },
  MEMORY_MATCH: { bg: 'from-cyan-500 via-blue-700 to-purple-900', shape: 'memory' },
  MONSTER_SURVIVAL: { bg: 'from-purple-900 via-fuchsia-700 to-orange-600', shape: 'monster', img: '/games/monster-survival/banner.jpg' },
  ROAD_CROSS_ULTRA: { bg: 'from-emerald-600 via-slate-800 to-amber-500', shape: 'road', img: '/games/road-cross-ultra/banner.jpg' },
  FLY_FOR_FUN: { bg: 'from-sky-500 via-blue-600 to-indigo-900', shape: 'fly', img: '/games/fly-for-fun/banner.jpg' },
  CAREER_RUSH: { bg: 'from-amber-600 via-rose-700 to-purple-950', shape: 'career', img: '/games/career-rush/banner.jpg' },
  FRUIT_NINJA: { bg: 'from-red-500 via-orange-500 to-lime-500', shape: 'slice', img: '/games/fruit-ninja/banner.jpg' },
  BALLOON_POPPING: { bg: 'from-sky-400 via-pink-500 to-purple-700', shape: 'bubbles', img: '/games/balloon-popping/banner.jpg' },
  ZODIAC_RUNNER: { bg: 'from-sky-500 via-indigo-700 to-purple-900', shape: 'default', img: '/games/zodiac-runner/banner.jpg' },
  SUBWAY_SURF: { bg: 'from-amber-400 via-sky-500 to-indigo-900', shape: 'default', img: '/games/subway-surf/banner.jpg' },
  LUDO_ONLINE: { bg: 'from-rose-500 via-amber-500 to-indigo-800', shape: 'ludo', img: '/games/ludo-online/banner.jpg' },
  LOTTERY_NUMBERS: { bg: 'from-emerald-600 via-amber-500 to-purple-900', shape: 'default', img: '/games/lottery-numbers/banner.jpg' },
  SLOT: { bg: 'from-amber-500 via-purple-700 to-fuchsia-950', shape: 'ludo', img: '/games/Slot/banner.jpg' },
  LUCKY_WHEELS: { bg: 'from-amber-500 via-rose-600 to-purple-900', shape: 'default', img: '/games/lucky-wheels/banner.jpg' },
  BIKE_HILL_RACING: { bg: 'from-sky-500 via-amber-600 to-stone-900', shape: 'default', img: '/games/bike-hill-racing/banner.jpg' },
  LIQUID_SORT: { bg: 'from-fuchsia-600 via-purple-700 to-cyan-500', shape: 'bubbles', img: '/images/games/liquid-sort.jpg' },
  ARROW_PUZZLE: { bg: 'from-violet-600 via-purple-700 to-indigo-900', shape: 'arrows', img: '/images/games/arrow-puzzle.jpg' },
  KNIFE_HIT: { bg: 'from-amber-600 via-rose-700 to-purple-950', shape: 'knife', img: '/images/games/knife-hit.jpg' },
  BLOCK_BLAST: { bg: 'from-blue-600 via-indigo-700 to-purple-900', shape: 'blocks', img: '/images/games/block-blast.jpg' },
  SPIRAL_BOUNCE: { bg: 'from-purple-600 via-fuchsia-700 to-amber-500', shape: 'spiral', img: '/images/games/spiral-bounce.jpg' },
  ARCHERY_MASTER: { bg: 'from-emerald-600 via-green-800 to-teal-950', shape: 'archery', img: '/images/games/archery-master.jpg' },
  THREE_PATTI: { bg: 'from-emerald-700 via-purple-800 to-amber-600', shape: 'cards' },
};

export const ARTWORK_PRESETS = {
  hero: 'aspect-[16/9] sm:aspect-[21/9]',
  cover: 'aspect-[4/3]',
  thumb: 'aspect-square',
  promo: 'aspect-video',
};

export function GameArtwork({
  gameCode,
  name,
  thumbnail,
  banner,
  preset,
  objectPosition = 'center',
  className = '',
}) {
  const art = ARTWORK_MAP[gameCode] || { bg: 'from-pv-purple via-pv-card to-pv-bg', shape: 'default' };
  const imgSrc = art.img || thumbnail || banner;
  const presetCls = preset ? ARTWORK_PRESETS[preset] || '' : 'h-full';

  if (imgSrc) {
    return (
      <div className={`relative w-full ${presetCls} bg-gradient-to-br ${art.bg} overflow-hidden ${className}`}>
        <img
          src={imgSrc}
          alt={name || gameCode}
          loading="lazy"
          decoding="async"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
          style={{ objectPosition }}
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  return (
    <div className={`relative w-full ${presetCls} bg-gradient-to-br ${art.bg} flex items-center justify-center overflow-hidden ${className}`}>
      <svg viewBox="0 0 120 120" className="h-20 w-20 opacity-90 drop-shadow-lg" aria-hidden="true">
        {art.shape === 'ludo' && (
          <g>
            <rect x="14" y="14" width="42" height="42" rx="6" fill="#FF1838" />
            <rect x="64" y="14" width="42" height="42" rx="6" fill="#65DC00" />
            <rect x="14" y="64" width="42" height="42" rx="6" fill="#00BFFF" />
            <rect x="64" y="64" width="42" height="42" rx="6" fill="#FFD700" />
            <circle cx="60" cy="60" r="14" fill="#FFFFFF" />
          </g>
        )}
        {art.shape === 'bubbles' && (
          <g>
            <circle cx="38" cy="40" r="18" fill="#FF1688" stroke="#fff" strokeWidth="2" />
            <circle cx="78" cy="36" r="16" fill="#00BFFF" stroke="#fff" strokeWidth="2" />
            <circle cx="58" cy="70" r="19" fill="#FFD700" stroke="#fff" strokeWidth="2" />
            <circle cx="90" cy="74" r="13" fill="#65DC00" stroke="#fff" strokeWidth="2" />
          </g>
        )}
        {art.shape === 'ttt' && (
          <g stroke="#fff" strokeWidth="6" strokeLinecap="round">
            <line x1="42" y1="18" x2="42" y2="102" />
            <line x1="78" y1="18" x2="78" y2="102" />
            <line x1="18" y1="42" x2="102" y2="42" />
            <line x1="18" y1="78" x2="102" y2="78" />
            <circle cx="28" cy="28" r="7" fill="none" stroke="#FFD700" strokeWidth="4" />
            <path d="M84 84 L98 98 M98 84 L84 98" stroke="#00BFFF" strokeWidth="4" />
          </g>
        )}
        {art.shape === 'memory' && (
          <g>
            <rect x="20" y="22" width="38" height="54" rx="8" fill="#fff" opacity="0.9" />
            <rect x="62" y="42" width="38" height="54" rx="8" fill="#FFD700" stroke="#fff" strokeWidth="2" />
            <polygon points="81,56 86,68 98,68 88,75 92,87 81,80 70,87 74,75 64,68 76,68" fill="#581A83" />
          </g>
        )}
        {art.shape === 'ladders' && (
          <g stroke="#fff" strokeWidth="5" strokeLinecap="round">
            <line x1="34" y1="20" x2="54" y2="100" />
            <line x1="56" y1="16" x2="76" y2="96" />
            <line x1="38" y1="40" x2="60" y2="35" />
            <line x1="43" y1="60" x2="65" y2="55" />
            <line x1="48" y1="80" x2="70" y2="75" />
            <path d="M86 24 C66 44, 102 64, 80 96" fill="none" stroke="#FFD700" strokeWidth="6" />
          </g>
        )}
        {art.shape === 'monster' && (
          <g>
            <circle cx="60" cy="60" r="34" fill="#28033E" stroke="#FFD700" strokeWidth="3" />
            <circle cx="46" cy="52" r="6" fill="#FF1838" />
            <circle cx="74" cy="52" r="6" fill="#FF1838" />
            <path d="M42 74 Q60 88 78 74" fill="none" stroke="#65DC00" strokeWidth="4" strokeLinecap="round" />
            <polygon points="34,36 44,24 48,38" fill="#FFD700" />
            <polygon points="86,36 76,24 72,38" fill="#FFD700" />
          </g>
        )}
        {art.shape === 'road' && (
          <g>
            <rect x="20" y="16" width="80" height="88" rx="10" fill="#1e293b" stroke="#FFD700" strokeWidth="3" />
            <line x1="60" y1="24" x2="60" y2="38" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
            <line x1="60" y1="52" x2="60" y2="66" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
            <line x1="60" y1="80" x2="60" y2="94" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
            <rect x="28" y="34" width="24" height="14" rx="4" fill="#FF1838" />
            <rect x="68" y="66" width="24" height="14" rx="4" fill="#65DC00" />
          </g>
        )}
        {art.shape === 'fly' && (
          <g>
            <circle cx="60" cy="60" r="40" fill="rgba(255,255,255,0.12)" stroke="#38BDF8" strokeWidth="3" />
            <polygon points="22,64 96,40 72,64 88,82 54,68" fill="#FFD700" stroke="#FFFFFF" strokeWidth="2.5" strokeLinejoin="round" />
            <line x1="20" y1="80" x2="46" y2="74" stroke="#65DC00" strokeWidth="4" strokeLinecap="round" />
          </g>
        )}
        {art.shape === 'arrows' && (
          <g stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none">
            <line x1="24" y1="40" x2="82" y2="40" />
            <polyline points="68,26 84,40 68,54" />
            <line x1="96" y1="80" x2="38" y2="80" stroke="#FFD700" />
            <polyline points="52,66 36,80 52,94" stroke="#FFD700" />
          </g>
        )}
        {art.shape === 'knife' && (
          <g>
            <circle cx="60" cy="48" r="26" fill="#9B6838" stroke="#F7C94A" strokeWidth="4" />
            <circle cx="60" cy="48" r="16" fill="#D8B77D" />
            <polygon points="60,64 66,86 54,86" fill="#D7E2EA" />
            <rect x="52" y="86" width="16" height="4" fill="#F7C94A" />
            <rect x="56" y="90" width="8" height="14" rx="2" fill="#1E293B" />
          </g>
        )}
        {art.shape === 'blocks' && (
          <g>
            <rect x="24" y="24" width="22" height="22" rx="4" fill="#C066FF" stroke="#E0B0FF" strokeWidth="2" />
            <rect x="49" y="24" width="22" height="22" rx="4" fill="#38BDF8" stroke="#93C5FD" strokeWidth="2" />
            <rect x="24" y="49" width="22" height="22" rx="4" fill="#FFE066" stroke="#FEF08A" strokeWidth="2" />
            <rect x="49" y="49" width="22" height="22" rx="4" fill="#FF6B6B" stroke="#FCA5A5" strokeWidth="2" />
            <rect x="74" y="49" width="22" height="22" rx="4" fill="#C066FF" stroke="#E0B0FF" strokeWidth="2" />
            <rect x="74" y="74" width="22" height="22" rx="4" fill="#38BDF8" stroke="#93C5FD" strokeWidth="2" />
          </g>
        )}
        {art.shape === 'spiral' && (
          <g>
            <rect x="52" y="18" width="16" height="84" rx="6" fill="#E2E8F0" />
            <ellipse cx="60" cy="46" rx="34" ry="10" fill="#FFCA05" stroke="#FF8A00" strokeWidth="2" />
            <ellipse cx="60" cy="70" rx="34" ry="10" fill="#FF8A00" stroke="#171717" strokeWidth="2" />
            <circle cx="60" cy="28" r="10" fill="#00BFFF" stroke="#FFFFFF" strokeWidth="2" />
          </g>
        )}
        {art.shape === 'archery' && (
          <g>
            <circle cx="66" cy="60" r="32" fill="#F8FAFC" stroke="#78350F" strokeWidth="4" />
            <circle cx="66" cy="60" r="22" fill="#0EA5E9" />
            <circle cx="66" cy="60" r="13" fill="#EF4444" />
            <circle cx="66" cy="60" r="6" fill="#FACC15" />
            <line x1="20" y1="60" x2="66" y2="60" stroke="#F59E0B" strokeWidth="3.5" strokeLinecap="round" />
            <polygon points="66,60 56,55 56,65" fill="#E2E8F0" />
          </g>
        )}
        {art.shape === 'cards' && (
          <g>
            <rect x="22" y="28" width="34" height="50" rx="6" fill="#FFFFFF" stroke="#FFD700" strokeWidth="2.5" transform="rotate(-10 39 53)" />
            <rect x="44" y="22" width="34" height="50" rx="6" fill="#FFFFFF" stroke="#FFD700" strokeWidth="2.5" />
            <rect x="66" y="28" width="34" height="50" rx="6" fill="#FFFFFF" stroke="#FFD700" strokeWidth="2.5" transform="rotate(10 83 53)" />
            <text x="61" y="54" textAnchor="middle" fill="#E11D48" fontSize="22" fontWeight="bold">♠</text>
          </g>
        )}
        {art.shape === 'career' && (
          <g>
            <rect x="20" y="20" width="80" height="80" rx="14" fill="#1e1b4b" stroke="#FFD700" strokeWidth="3" />
            <circle cx="60" cy="60" r="14" fill="#FF1838" stroke="#fff" strokeWidth="2" />
            <circle cx="40" cy="40" r="8" fill="#FFD700" />
            <circle cx="80" cy="80" r="8" fill="#65DC00" />
          </g>
        )}
        {art.shape === 'slice' && (
          <g>
            <circle cx="56" cy="64" r="28" fill="#65DC00" stroke="#fff" strokeWidth="3" />
            <circle cx="56" cy="64" r="21" fill="#FF1838" />
            <line x1="20" y1="92" x2="100" y2="26" stroke="#FFD700" strokeWidth="5" strokeLinecap="round" />
          </g>
        )}
        {!['ludo', 'bubbles', 'ttt', 'memory', 'ladders', 'monster', 'road', 'fly', 'career', 'slice'].includes(art.shape) && (
          <g>
            <circle cx="60" cy="60" r="36" fill="rgba(255,255,255,0.18)" stroke="#FFD700" strokeWidth="3" />
            <polygon points="50,42 84,60 50,78" fill="#FFFFFF" />
          </g>
        )}
      </svg>
      <span className="sr-only">{name}</span>
    </div>
  );
}
