import React from 'react';
import { motion } from 'framer-motion';
import { getLiquidStyle } from './colors';

export const LiquidBottle = React.forwardRef(function LiquidBottle(
  {
    index,
    layers = [],
    selected = false,
    isHintSource = false,
    isHintTarget = false,
    isValidTarget = false,
    isPouringOut = false,
    isReceiving = false,
    pourOffset = null,
    onClick,
  },
  ref
) {
  const isSolvedBottle = layers.length === 4 && layers.every((c) => c === layers[0]);
  const unitHeight = 34;
  const baseBottomY = 198;

  return (
    <motion.button
      ref={ref}
      type="button"
      onClick={() => onClick(index)}
      aria-label={`Bottle ${index + 1}`}
      data-testid={`bottle-${index}`}
      animate={{
        x: isPouringOut && pourOffset ? pourOffset.x : 0,
        y: isPouringOut && pourOffset ? pourOffset.y : selected ? -16 : 0,
        rotate: isPouringOut ? (pourOffset?.rotate ?? 48) : 0,
        scale: isPouringOut ? 1.06 : isReceiving ? 1.05 : selected ? 1.04 : 1,
      }}
      whileHover={isPouringOut ? undefined : { scale: 1.04 }}
      whileTap={isPouringOut ? undefined : { scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 220, damping: 24 }}
      style={{ zIndex: isPouringOut ? 30 : isReceiving ? 20 : selected ? 10 : 1 }}
      className={`relative flex flex-col items-center focus:outline-none select-none p-1 rounded-2xl transition-shadow ${
        isHintSource
          ? 'ring-4 ring-amber-400 shadow-[0_0_24px_rgba(255,211,42,0.8)]'
          : isHintTarget
          ? 'ring-4 ring-cyan-400 shadow-[0_0_24px_rgba(0,229,212,0.8)]'
          : selected
          ? 'ring-2 ring-sky-400 shadow-[0_0_22px_rgba(0,200,255,0.65)]'
          : isValidTarget
          ? 'ring-2 ring-emerald-400/75'
          : ''
      }`}
    >
      <svg
        viewBox="0 0 100 220"
        className="w-14 h-32 sm:w-20 sm:h-44 md:w-24 md:h-48 drop-shadow-[0_12px_18px_rgba(0,0,0,0.45)]"
      >
        <defs>
          <clipPath id={`ls-bottle-clip-${index}`}>
            <path d="M32 24 L32 48 C20 56 16 70 16 86 L16 178 C16 196 30 206 50 206 C70 206 84 196 84 178 L84 86 C84 70 80 56 68 48 L68 24 Z" />
          </clipPath>
          <linearGradient id={`ls-glass-sheen-${index}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.45)" />
            <stop offset="22%" stopColor="rgba(255,255,255,0.08)" />
            <stop offset="80%" stopColor="rgba(255,255,255,0.04)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0.32)" />
          </linearGradient>
        </defs>

        <path
          d="M32 24 L32 48 C20 56 16 70 16 86 L16 178 C16 196 30 206 50 206 C70 206 84 196 84 178 L84 86 C84 70 80 56 68 48 L68 24 Z"
          fill="rgba(255,255,255,0.09)"
        />

        <g clipPath={`url(#ls-bottle-clip-${index})`}>
          {isPouringOut && pourOffset ? (
            <g transform={`rotate(${-pourOffset.rotate} 50 115)`}>
              {layers.map((colorKey, layerIdx) => {
                const style = getLiquidStyle(colorKey);
                const tiltedUnit = 14;
                const y = 148 - (layerIdx + 1) * tiltedUnit;
                return (
                  <g key={`tilted-${layerIdx}-${colorKey}`}>
                    <defs>
                      <linearGradient id={`ls-tilt-${index}-${layerIdx}`} x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stopColor={style.top} />
                        <stop offset="100%" stopColor={style.bottom} />
                      </linearGradient>
                    </defs>
                    <rect x="-140" y={y} width="380" height={tiltedUnit + 2} fill={`url(#ls-tilt-${index}-${layerIdx})`} />
                  </g>
                );
              })}
            </g>
          ) : (
            layers.map((colorKey, layerIdx) => {
              const style = getLiquidStyle(colorKey);
              const y = baseBottomY - (layerIdx + 1) * unitHeight;
              const isTopLayer = layerIdx === layers.length - 1;
              return (
                <g key={`${layerIdx}-${colorKey}`}>
                  <defs>
                    <linearGradient id={`ls-liq-${index}-${layerIdx}`} x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor={style.top} />
                      <stop offset="100%" stopColor={style.bottom} />
                    </linearGradient>
                  </defs>
                  <motion.rect
                    initial={{ height: 0, y: baseBottomY - layerIdx * unitHeight }}
                    animate={{ height: unitHeight + 2, y }}
                    transition={{ duration: 0.34, ease: 'easeInOut' }}
                    x="14"
                    width="72"
                    fill={`url(#ls-liq-${index}-${layerIdx})`}
                  />
                  {isTopLayer && <ellipse cx="50" cy={y + 2} rx="34" ry="4.5" fill={style.top} opacity="0.92" />}
                </g>
              );
            })
          )}
        </g>

        <path
          d="M32 24 L32 48 C20 56 16 70 16 86 L16 178 C16 196 30 206 50 206 C70 206 84 196 84 178 L84 86 C84 70 80 56 68 48 L68 24 Z"
          fill={`url(#ls-glass-sheen-${index})`}
          stroke="rgba(255,255,255,0.65)"
          strokeWidth="2.5"
        />

        <rect
          x="27"
          y="16"
          width="46"
          height="9"
          rx="4.5"
          fill="rgba(255,255,255,0.28)"
          stroke="rgba(255,255,255,0.8)"
          strokeWidth="2"
        />

        <path d="M25 84 L25 174" stroke="rgba(255,255,255,0.48)" strokeWidth="3.5" strokeLinecap="round" />

        {isSolvedBottle && <circle cx="50" cy="12" r="5" fill="#FFD32A" />}
      </svg>
    </motion.button>
  );
});
