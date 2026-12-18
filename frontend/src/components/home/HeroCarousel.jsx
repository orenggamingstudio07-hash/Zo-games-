import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Play } from 'lucide-react';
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
      <div className="h-[196px] min-[360px]:h-[216px] sm:h-[260px] lg:h-[320px] rounded-zo-lg sm:rounded-zo-hero bg-zo-navy text-white p-5 sm:p-8 flex flex-col justify-end border border-zo-border">
        <div className="zo-label text-zo-gold mb-1.5">ZO GAMES STUDIO</div>
        <h1 className="zo-display text-white">Competitive WebGL &amp; Arcade</h1>
        <p className="zo-secondary text-white/75 mt-1 max-w-md">
          Instant browser play across action, board, and survival titles.
        </p>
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
        className="relative h-[196px] min-[360px]:h-[216px] sm:h-[260px] lg:h-[320px] w-full overflow-hidden rounded-zo-lg sm:rounded-zo-hero bg-zo-navy border border-zo-border shadow-zo-elevated select-none touch-pan-y"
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
                  'linear-gradient(120deg, #0D192B 0%, #172740 55%, #2454D6 100%)',
              }}
            />
          )}

          {/* Cinematic Navy Scrim for Guaranteed Contrast */}
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, rgba(13, 25, 43, 0.92) 0%, rgba(13, 25, 43, 0.68) 52%, rgba(13, 25, 43, 0.22) 100%), linear-gradient(0deg, rgba(13, 25, 43, 0.88) 0%, rgba(13, 25, 43, 0.15) 60%)',
            }}
          />

          {/* Foreground Copy & Single Primary Action */}
          <div className={`absolute inset-0 flex flex-col justify-end sm:justify-center p-4 sm:py-8 lg:py-10 ${count > 1 ? 'sm:px-16 lg:px-20' : 'sm:px-8 lg:px-10'} max-w-xl`}>
            {banner.badgeText && (
              <span className="self-start rounded-full bg-zo-gold text-zo-navy px-2.5 py-0.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider mb-1.5 shadow-sm">
                {banner.badgeText}
              </span>
            )}
            <h1 className="font-sans text-[20px] min-[360px]:text-[22px] sm:text-[28px] lg:text-[32px] font-extrabold text-white leading-tight tracking-tight line-clamp-1">
              {banner.title}
            </h1>
            {banner.subtitle && (
              <p className="text-[12px] sm:text-[14px] text-white/80 mt-0.5 line-clamp-1 sm:line-clamp-2">
                {banner.subtitle}
              </p>
            )}
            <div className="mt-3">
              <span className="inline-flex items-center gap-1.5 min-h-[38px] sm:min-h-[44px] rounded-zo-std bg-zo-primary hover:bg-zo-primaryHover px-4 sm:px-5 py-2 text-[13px] font-semibold text-white shadow-zo-surface transition-colors duration-zo-fast">
                <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                <span>{banner.ctaText || 'Play Now'}</span>
              </span>
            </div>
          </div>
        </Link>

        {count > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous banner"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                prev();
              }}
              className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 h-[44px] w-[44px] items-center justify-center rounded-full bg-[#0D192B]/80 text-white hover:bg-zo-navy border border-white/25 zo-focus-ring z-10"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Next banner"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                next();
              }}
              className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 h-[44px] w-[44px] items-center justify-center rounded-full bg-[#0D192B]/80 text-white hover:bg-zo-navy border border-white/25 zo-focus-ring z-10"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </>
        )}
      </div>

      {count > 1 && (
        <div className="flex items-center justify-center gap-1.5" role="tablist" aria-label="Featured banners">
          {banners.map((b, i) => {
            const active = i === activeIdx;
            return (
              <button
                key={b.id || i}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`Show banner ${i + 1}: ${b.title || 'Featured'}`}
                onClick={() => setIdx(i)}
                className="min-h-[28px] px-1 flex items-center justify-center zo-focus-ring rounded-full"
              >
                <span
                  className={`block h-1.5 rounded-full transition-all duration-zo-std ${
                    active ? 'w-5 bg-zo-primary' : 'w-1.5 bg-zo-borderStrong'
                  }`}
                />
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
