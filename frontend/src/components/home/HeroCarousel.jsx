import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Mic, Trophy } from 'lucide-react';
import { requestAppFullscreen } from '../unity/GameFullscreen';

export function HeroCarousel({ banners = [] }) {
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [dragX, setDragX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [animatingOut, setAnimatingOut] = useState(0); // 1 swiped left (next), -1 swiped right (prev), 0 idle
  const [suppressTransition, setSuppressTransition] = useState(false);
  const startXRef = useRef(null);
  const startYRef = useRef(null);
  const startTimeRef = useRef(0);
  const dragXRef = useRef(0);
  const axisLockRef = useRef(null); // 'x' | 'y' | null
  const swipedRef = useRef(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (paused || isDragging || banners.length <= 1) return;
    const t = setInterval(() => setIdx((i) => (i + 1) % banners.length), 5000);
    return () => clearInterval(t);
  }, [paused, isDragging, banners.length]);

  if (!banners.length) return null;

  const next = () => setIdx((i) => (i + 1) % banners.length);
  const prev = () => setIdx((i) => (i - 1 + banners.length) % banners.length);

  const commitSwipe = (direction) => {
    // direction: 1 -> next (swiped left), -1 -> prev (swiped right)
    setAnimatingOut(direction);
    setTimeout(() => {
      setSuppressTransition(true);
      if (direction === 1) next();
      else prev();
      dragXRef.current = 0;
      setDragX(0);
      setAnimatingOut(0);
      setIsDragging(false);
      setPaused(false);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => setSuppressTransition(false));
      });
    }, 200);
  };

  const beginDrag = (clientX, clientY) => {
    if (banners.length <= 1 || animatingOut !== 0) return;
    setPaused(true);
    setIsDragging(true);
    swipedRef.current = false;
    axisLockRef.current = null;
    startXRef.current = clientX;
    startYRef.current = clientY;
    startTimeRef.current = Date.now();
    dragXRef.current = 0;
    setDragX(0);
  };

  const moveDrag = (clientX, clientY, e) => {
    if (startXRef.current == null) return;
    const dx = clientX - startXRef.current;
    const dy = clientY - (startYRef.current ?? clientY);

    if (axisLockRef.current === null) {
      if (Math.abs(dx) > 6 || Math.abs(dy) > 6) {
        axisLockRef.current = Math.abs(dx) >= Math.abs(dy) ? 'x' : 'y';
      }
    }

    if (axisLockRef.current === 'y') {
      return;
    }

    if (Math.abs(dx) > 6) swipedRef.current = true;
    dragXRef.current = dx;
    setDragX(dx);
  };

  const endDrag = () => {
    if (startXRef.current == null) return;
    const dx = dragXRef.current;
    const elapsed = Math.max(Date.now() - startTimeRef.current, 1);
    const velocity = Math.abs(dx) / elapsed; // px/ms
    const isFlick = velocity > 0.35 && Math.abs(dx) > 20;

    startXRef.current = null;
    startYRef.current = null;
    axisLockRef.current = null;

    if (dx < -40 || (isFlick && dx < 0)) {
      commitSwipe(1);
    } else if (dx > 40 || (isFlick && dx > 0)) {
      commitSwipe(-1);
    } else {
      dragXRef.current = 0;
      setDragX(0);
      setIsDragging(false);
      setPaused(false);
    }
  };

  const onTouchStart = (e) => {
    const t = e.touches[0];
    beginDrag(t.clientX, t.clientY);
  };

  const onTouchMove = (e) => {
    const t = e.touches[0];
    moveDrag(t.clientX, t.clientY, e);
  };

  const onTouchEnd = () => endDrag();
  const onTouchCancel = () => endDrag();

  const onMouseDown = (e) => {
    if (e.button !== 0) return;
    beginDrag(e.clientX, e.clientY);
  };

  const onMouseMove = (e) => moveDrag(e.clientX, e.clientY);
  const onMouseUp = () => endDrag();

  const renderCardContent = (banner) => {
    const hasImageBanner = Boolean(banner.desktopImageUrl || banner.mobileImageUrl);
    if (hasImageBanner) {
      return (
        <>
          <img
            src={banner.desktopImageUrl || banner.mobileImageUrl}
            alt={banner.title || 'Featured Game Banner'}
            draggable={false}
            className="hidden lg:block w-full h-auto max-h-[340px] object-cover select-none"
          />
          <img
            src={banner.mobileImageUrl || banner.desktopImageUrl}
            alt={banner.title || 'Featured Game Banner'}
            draggable={false}
            className="lg:hidden w-full h-auto object-cover select-none"
          />
        </>
      );
    }

    return (
      <div
        className="relative min-h-[210px] sm:min-h-[240px] lg:min-h-[260px] flex items-center"
        style={{
          background:
            banner.gradientCss ||
            'linear-gradient(115deg, #0055ff 0%, #0077ff 45%, #07194b 100%)',
        }}
      >
        <span className="absolute top-0 left-0 rounded-br-2xl bg-gradient-to-r from-[#581A83] to-[#8B20E8] px-4 py-1.5 text-[11px] sm:text-xs font-extrabold uppercase tracking-wider text-white shadow">
          {banner.badgeText || 'FREE TO PLAY'}
        </span>
        <span className="absolute top-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[10px] sm:text-xs font-extrabold uppercase text-[#07266b] shadow">
          <Mic className="h-3.5 w-3.5 text-sky-600" /> VOICE GAME
        </span>
        <div className="relative z-10 flex w-full flex-col justify-center px-5 sm:px-10 lg:px-14 pt-10 pb-6 max-w-2xl">
          <h1 className="font-gaming text-3xl sm:text-4xl lg:text-5xl font-extrabold uppercase tracking-wide text-pv-gold drop-shadow-[0_3px_0_rgba(0,0,0,0.65)]">
            {banner.title}
          </h1>
          <p className="mt-1.5 text-xs sm:text-sm text-white/90 max-w-md flex items-center gap-1.5">
            <Trophy className="h-4 w-4 text-pv-gold shrink-0" />
            <span>{banner.subtitle}</span>
          </p>
          <div className="mt-4">
            <span className="inline-flex items-center rounded-xl bg-pv-green px-7 py-2.5 text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#082400] shadow-[0_4px_0_#368200]">
              {banner.ctaText || 'FREE PLAY'}
            </span>
          </div>
        </div>
      </div>
    );
  };

  // Order up to 3 stacked cards: active (offset 0), next (+1), next+1 (+2)
  const stackOffsets = banners.length > 2 ? [2, 1, 0] : banners.length === 2 ? [1, 0] : [0];
  const dragProgress = animatingOut !== 0 ? 1 : Math.min(Math.abs(dragX) / 140, 1);
  const activeTranslateX = animatingOut !== 0 ? animatingOut * -420 : dragX;
  const activeRotate = animatingOut !== 0 ? animatingOut * -6 : dragX * 0.015;
  const activeOpacity = animatingOut !== 0 ? 0 : 1 - Math.min(Math.abs(dragX) / 480, 0.35);

  return (
    <div className="space-y-3 overflow-x-clip">
      <div
        ref={containerRef}
        className={`relative select-none touch-pan-y ${banners.length > 1 ? 'pr-4 sm:pr-5 cursor-grab active:cursor-grabbing' : ''}`}
        style={{ touchAction: 'pan-y' }}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => {
          setPaused(false);
          if (startXRef.current != null) onMouseUp();
        }}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        onTouchCancel={onTouchCancel}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
      >
        {/* Background stacked cards peeking behind the right edge */}
        {stackOffsets
          .filter((offset) => offset > 0)
          .map((offset) => {
            const b = banners[(idx + offset) % banners.length];
            const effectiveOffset = Math.max(0, offset - dragProgress);
            const shiftPx = effectiveOffset * 10;
            const scaleVal = 1 - effectiveOffset * 0.045;
            return (
              <div
                key={`stack-${b.id || offset}`}
                aria-hidden="true"
                className="absolute inset-y-0 left-0 right-4 sm:right-5 overflow-hidden rounded-[22px] lg:rounded-[26px] border border-white/15 shadow-xl pointer-events-none"
                style={{
                  transform: `translateX(${shiftPx}px) scaleY(${scaleVal})`,
                  transformOrigin: 'right center',
                  zIndex: 10 - offset,
                  opacity: offset === 1 ? 0.85 + dragProgress * 0.15 : 0.65 + dragProgress * 0.2,
                  transition: suppressTransition || (isDragging && animatingOut === 0)
                    ? 'none'
                    : 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease',
                }}
              >
                {renderCardContent(b)}
              </div>
            );
          })}

        {/* Active top swipeable card */}
        <Link
          to={banners[idx % banners.length].redirectPath || '/games'}
          draggable={false}
          onDragStart={(e) => e.preventDefault()}
          onClick={(e) => {
            if (swipedRef.current) {
              e.preventDefault();
              return;
            }
            const target = banners[idx % banners.length]?.redirectPath || '';
            if (target.startsWith('/play/')) requestAppFullscreen();
          }}
          className="relative z-20 block overflow-hidden rounded-[22px] lg:rounded-[26px] border border-sky-400/35 shadow-2xl will-change-transform"
          style={{
            transform: `translateX(${activeTranslateX}px) rotate(${activeRotate}deg)`,
            opacity: activeOpacity,
            transition: suppressTransition || (isDragging && animatingOut === 0)
              ? 'none'
              : 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1), opacity 200ms ease',
          }}
        >
          {renderCardContent(banners[idx % banners.length])}
        </Link>

        {banners.length > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous banner"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                prev();
              }}
              className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 h-9 w-9 items-center justify-center rounded-full bg-black/45 hover:bg-black/70 z-30"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              aria-label="Next banner"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                next();
              }}
              className="hidden sm:flex absolute right-7 top-1/2 -translate-y-1/2 h-9 w-9 items-center justify-center rounded-full bg-black/45 hover:bg-black/70 z-30"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
      </div>

      {banners.length > 1 && (
        <div className="flex justify-center gap-2">
          {banners.map((b, i) => (
            <button
              key={b.id || i}
              type="button"
              aria-label={`Banner ${i + 1}`}
              onClick={() => setIdx(i)}
              className={`h-2 rounded-full transition-all ${i === idx ? 'w-3.5 bg-pv-purple' : 'w-2 bg-white/35'}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
