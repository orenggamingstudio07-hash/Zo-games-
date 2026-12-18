import { useEffect, useState } from 'react';
import { Maximize2, Minimize2 } from 'lucide-react';

export function requestAppFullscreen() {
  if (typeof document === 'undefined') return;
  try {
    if (document.fullscreenElement || document.webkitFullscreenElement) return;
    const el = document.documentElement;
    if (el.requestFullscreen) {
      el.requestFullscreen().catch(() => {});
    } else if (el.webkitRequestFullscreen) {
      el.webkitRequestFullscreen();
    }
  } catch {
    // Fullscreen may be blocked by browser policy
  }
}

export function exitAppFullscreen() {
  if (typeof document === 'undefined') return;
  try {
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    } else if (document.webkitFullscreenElement && document.webkitExitFullscreen) {
      document.webkitExitFullscreen();
    }
  } catch {
    // Ignore
  }
}

export function useFullscreen(targetRef, orientation = 'PORTRAIT') {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const supported = typeof document !== 'undefined' && Boolean(
    document.fullscreenEnabled || document.webkitFullscreenEnabled
  );

  useEffect(() => {
    const onChange = () => {
      const activeEl = document.fullscreenElement || document.webkitFullscreenElement;
      const fs = Boolean(activeEl);
      setIsFullscreen(fs);
      if (!fs && typeof screen !== 'undefined' && screen.orientation?.unlock) {
        try { screen.orientation.unlock(); } catch {}
      }
    };
    document.addEventListener('fullscreenchange', onChange);
    document.addEventListener('webkitfullscreenchange', onChange);
    return () => {
      document.removeEventListener('fullscreenchange', onChange);
      document.removeEventListener('webkitfullscreenchange', onChange);
    };
  }, []);

  const toggleFullscreen = async () => {
    const el = targetRef?.current;
    if (!el || !supported) return;
    try {
      if (document.fullscreenElement || document.webkitFullscreenElement) {
        if (document.exitFullscreen) await document.exitFullscreen();
        else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
      } else {
        if (el.requestFullscreen) await el.requestFullscreen();
        else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
        if (String(orientation).toUpperCase() === 'LANDSCAPE' && typeof screen !== 'undefined' && screen.orientation?.lock) {
          try { await screen.orientation.lock('landscape'); } catch {}
        }
      }
    } catch {
      // Fullscreen may be blocked by browser policy
    }
  };

  return { isFullscreen, supported, toggleFullscreen };
}

export function GameFullscreen({ isFullscreen, supported, onToggle }) {
  if (!supported) return null;
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
      title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
      className="inline-flex items-center gap-1.5 rounded-xl bg-pv-card border border-pv-border p-2 sm:px-3 sm:py-2 text-xs font-bold text-white hover:bg-pv-cardHover transition"
    >
      {isFullscreen ? <Minimize2 className="h-4 w-4 text-pv-gold" /> : <Maximize2 className="h-4 w-4 text-pv-gold" />}
      <span className="hidden sm:inline">{isFullscreen ? 'Exit Full' : 'Fullscreen'}</span>
    </button>
  );
}
