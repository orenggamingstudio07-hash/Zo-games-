import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { requestAppFullscreen } from '../unity/GameFullscreen';

export function HeroCarousel({ banners = [] }) {
  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const startXRef = useRef(null);
  const startYRef = useRef(null);
  const swipedRef = useRef(false);

  const count = banners.length;
  const activeIdx = count > 0 ? idx % count : 0;

  useEffect(() => {
    if (paused || count <= 1) return;
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return;
    }
    const t = setInterval(() => setIdx((i) => (i + 1) % count), 5500);
    return () => clearInterval(t);
  }, [paused, count]);

  if (!count) {
    return (
      <div className="aspect-[4/3] lg:aspect-[3/1] w-full rounded-2xl lg:rounded-3xl bg-zo-surface text-white p-5 sm:p-8 flex flex-col justify-end">
        <div className="zo-label text-zo-gold mb-1.5">ZO GAMES STUDIO</div>
        <h1 className="zo-display text-white">Competitive WebGL &amp; Arcade</h1>
      </div>
    );
  }

  const banner = banners[activeIdx];
  const next = () => setIdx((i) => (i + 1) % count);
  const prev = () => setIdx((i) => (i - 1 + count) % count);

  const onTouchStart = (e) => {
    startXRef.current = e.touches[0].clientX;
    startYRef.current = e.touches[0].clientY;
    swipedRef.current = false;
    setPaused(true);
  };

  const onTouchMove = (e) => {
    if (startXRef.current == null) return;
    const dx = e.touches[0].clientX - startXRef.current;
    const dy = e.touches[0].clientY - (startYRef.current ?? e.touches[0].clientY);
    if (Math.abs(dx) > 10 && Math.abs(dx) > Math.abs(dy)) {
      swipedRef.current = true;
    }
  };

  const onTouchEnd = (e) => {
    if (startXRef.current == null) return;
    const dx = e.changedTouches[0].clientX - startXRef.current;
    startXRef.current = null;
    startYRef.current = null;
    if (dx < -40) next();
    else if (dx > 40) prev();
    setPaused(false);
  };

  const hasImg = Boolean(banner.desktopImageUrl || banner.mobileImageUrl);

  return (
    <section aria-label="Featured showcase" className="space-y-2.5">
      <div
        className="relative aspect-[4/3] lg:aspect-[3/1] w-full overflow-hidden rounded-2xl lg:rounded-3xl bg-zo-surface shadow-[0_14px_36px_rgba(0,0,0,0.45)] select-none touch-pan-y"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        <Link
          to={banner.redirectPath || '/games'}
          aria-label={banner.title || 'Featured game'}
          onClick={(e) => {
            if (swipedRef.current) {
              e.preventDefault();
              return;
            }
            if ((banner.redirectPath || '').startsWith('/play/')) {
              requestAppFullscreen();
            }
          }}
          className="relative block h-full w-full zo-focus-ring"
        >
          {hasImg ? (
            <>
              <img
                src={banner.desktopImageUrl || banner.mobileImageUrl}
                alt={banner.title || 'Featured game'}
                loading="eager"
                decoding="async"
                className="hidden lg:block h-full w-full object-cover object-center"
              />
              <img
                src={banner.mobileImageUrl || banner.desktopImageUrl}
                alt={banner.title || 'Featured game'}
                loading="eager"
                decoding="async"
                className="lg:hidden h-full w-full object-cover object-center"
              />
            </>
          ) : (
            <div
              className="h-full w-full"
              style={{
                background:
                  banner.gradientCss ||
                  'linear-gradient(135deg, #141923 0%, #1C2333 60%, #0B0E14 100%)',
              }}
            />
          )}
          <span className="sr-only">{banner.title}</span>
          <span className="sr-only">{banner.ctaText || 'Play'}</span>
        </Link>

        {count > 1 && (
          <>
            <button
              type="button"
              onClick={prev}
              aria-label="Previous slide"
              className="hidden lg:flex absolute left-3 top-1/2 -translate-y-1/2 h-9 w-9 items-center justify-center rounded-full bg-black/40 backdrop-blur-md text-white hover:bg-black/65 transition-colors zo-focus-ring"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next slide"
              className="hidden lg:flex absolute right-3 top-1/2 -translate-y-1/2 h-9 w-9 items-center justify-center rounded-full bg-black/40 backdrop-blur-md text-white hover:bg-black/65 transition-colors zo-focus-ring"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </>
        )}
      </div>

      {count > 1 && (
        <div className="flex items-center justify-center gap-1.5" role="tablist" aria-label="Hero slides">
          {banners.map((b, i) => (
            <button
              key={b.id || i}
              type="button"
              role="tab"
              aria-selected={i === activeIdx}
              aria-label={`Slide ${i + 1}`}
              onClick={() => setIdx(i)}
              className={`h-1.5 rounded-full transition-all duration-zo-fast zo-focus-ring ${
                i === activeIdx ? 'w-5 bg-white' : 'w-1.5 bg-white/25 hover:bg-white/45'
              }`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
