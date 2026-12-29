import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';

const CELL = 52;

function getUnitDelta(dir) {
  switch ((dir || 'RIGHT').toUpperCase()) {
    case 'UP':
      return [0, -1];
    case 'DOWN':
      return [0, 1];
    case 'LEFT':
      return [-1, 0];
    case 'RIGHT':
    default:
      return [1, 0];
  }
}

export function slicePolyline(points, startDist, endDist) {
  if (!points || points.length < 2) return points || [];
  const cum = [0];
  for (let i = 1; i < points.length; i++) {
    const dx = points[i][0] - points[i - 1][0];
    const dy = points[i][1] - points[i - 1][1];
    cum.push(cum[i - 1] + Math.hypot(dx, dy));
  }
  const maxD = cum[cum.length - 1];
  const s = Math.max(0, Math.min(startDist, maxD));
  const e = Math.max(s, Math.min(endDist, maxD));

  const pointAt = (d) => {
    for (let i = 1; i < points.length; i++) {
      if (d <= cum[i] || i === points.length - 1) {
        const segLen = cum[i] - cum[i - 1];
        const t = segLen > 0 ? (d - cum[i - 1]) / segLen : 0;
        return [
          points[i - 1][0] + (points[i][0] - points[i - 1][0]) * t,
          points[i - 1][1] + (points[i][1] - points[i - 1][1]) * t,
        ];
      }
    }
    return points[points.length - 1];
  };

  const result = [pointAt(s)];
  for (let i = 1; i < points.length - 1; i++) {
    if (cum[i] > s && cum[i] < e) {
      result.push(points[i]);
    }
  }
  result.push(pointAt(e));
  return result;
}

function polylineLength(points) {
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    total += Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]);
  }
  return total;
}

function arrowHeadPoints(hx, hy, dir) {
  const cx = hx * CELL + CELL / 2;
  const cy = hy * CELL + CELL / 2;
  const s = 11;
  switch ((dir || 'RIGHT').toUpperCase()) {
    case 'UP':
      return `${cx},${cy - s} ${cx - s * 0.85},${cy + s * 0.6} ${cx + s * 0.85},${cy + s * 0.6}`;
    case 'DOWN':
      return `${cx},${cy + s} ${cx - s * 0.85},${cy - s * 0.6} ${cx + s * 0.85},${cy - s * 0.6}`;
    case 'LEFT':
      return `${cx - s},${cy} ${cx + s * 0.6},${cy - s * 0.85} ${cx + s * 0.6},${cy + s * 0.85}`;
    case 'RIGHT':
    default:
      return `${cx + s},${cy} ${cx - s * 0.6},${cy - s * 0.85} ${cx - s * 0.6},${cy + s * 0.85}`;
  }
}

export function ArrowBoard({
  gridWidth = 6,
  gridHeight = 6,
  arrows = [],
  blockedArrowId = null,
  escapingArrowId = null,
  hintArrowId = null,
  zoom = 1,
  disabled = false,
  onSelectArrow,
}) {
  const widthPx = gridWidth * CELL;
  const heightPx = gridHeight * CELL;
  const [escapeProgress, setEscapeProgress] = useState(0);

  useEffect(() => {
    if (!escapingArrowId) {
      setEscapeProgress(0);
      return;
    }
    let rafId;
    const duration = 420;
    const start = performance.now();

    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      setEscapeProgress(eased);
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [escapingArrowId]);

  const gridDots = useMemo(() => {
    const pts = [];
    for (let y = 0; y < gridHeight; y++) {
      for (let x = 0; x < gridWidth; x++) {
        pts.push({ x, y });
      }
    }
    return pts;
  }, [gridWidth, gridHeight]);

  return (
    <div className="w-full overflow-hidden flex items-center justify-center rounded-2xl sm:rounded-3xl bg-white border border-purple-400/30 shadow-2xl p-3 sm:p-5 min-h-[260px] sm:min-h-[340px]">
      <div
        className="w-full flex items-center justify-center"
        style={{
          maxWidth: `${Math.round(widthPx * zoom)}px`,
          transition: 'max-width 200ms ease',
        }}
      >
        <svg
          viewBox={`0 0 ${widthPx} ${heightPx}`}
          overflow="visible"
          style={{ aspectRatio: `${gridWidth} / ${gridHeight}` }}
          className="w-full h-auto max-h-[56vh] select-none touch-manipulation overflow-visible"
          role="img"
          aria-label="Arrow puzzle board"
        >
          {gridDots.map((d) => (
            <circle
              key={`${d.x}-${d.y}`}
              cx={d.x * CELL + CELL / 2}
              cy={d.y * CELL + CELL / 2}
              r="2.2"
              fill="#CBD5E1"
            />
          ))}

          {arrows
            .filter((a) => a.status === 'ACTIVE')
            .map((a) => {
              const dir = (a.direction || 'RIGHT').toUpperCase();
              const [dx, dy] = getUnitDelta(dir);
              const isBlocked = blockedArrowId === a.id;
              const isEscaping = escapingArrowId === a.id;
              const isHint = hintArrowId === a.id;
              const stroke = isBlocked
                ? '#F0445E'
                : isEscaping
                  ? '#7C3AED'
                  : isHint
                    ? '#10B981'
                    : '#171A35';

              let renderPath = a.path;
              if (isEscaping && a.path.length >= 2) {
                const len = polylineLength(a.path);
                const [hx, hy] = a.path[a.path.length - 1];
                const runDist = len + Math.max(gridWidth, gridHeight) + 2;
                const extended = [...a.path, [hx + dx * runDist, hy + dy * runDist]];
                const travel = escapeProgress * runDist;
                renderPath = slicePolyline(extended, travel, travel + len);
              }

              const pts = renderPath
                .map(([px, py]) => `${px * CELL + CELL / 2},${py * CELL + CELL / 2}`)
                .join(' ');
              const [hx, hy] = renderPath[renderPath.length - 1];

              return (
                <motion.g
                  key={a.id}
                  onClick={() => !disabled && onSelectArrow?.(a.id)}
                  initial={false}
                  animate={
                    isBlocked
                      ? {
                          x: [0, dx * 12, -dx * 6, dx * 6, -4, 4, 0],
                          y: [0, dy * 12, -dy * 6, dy * 6, 0],
                        }
                      : {
                          x: 0,
                          y: 0,
                          opacity: isEscaping && escapeProgress > 0.85 ? 1 - (escapeProgress - 0.85) / 0.15 : 1,
                        }
                  }
                  transition={{ duration: isBlocked ? 0.35 : 0 }}
                  style={{ cursor: disabled ? 'not-allowed' : 'pointer' }}
                  data-testid={`arrow-${a.id}`}
                >
                  <polyline
                    points={pts}
                    fill="none"
                    stroke="transparent"
                    strokeWidth="28"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <polyline
                    points={pts}
                    fill="none"
                    stroke={stroke}
                    strokeWidth={isHint ? '10' : '8'}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <polygon points={arrowHeadPoints(hx, hy, a.direction)} fill={stroke} />
                </motion.g>
              );
            })}
        </svg>
      </div>
    </div>
  );
}
