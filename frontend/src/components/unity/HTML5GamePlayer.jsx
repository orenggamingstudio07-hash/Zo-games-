import { useEffect, useMemo, useRef, useState } from 'react';
import { HTML5GameBridge } from './HTML5GameBridge';
import { GameLoadingScreen } from './GameLoadingScreen';
import { GameErrorScreen } from './GameErrorScreen';

const LOAD_TIMEOUT_MS = 90000;

export function HTML5GamePlayer({
  config,
  session,
  player,
  soundEnabled,
  containerRef,
  onBridgeReady,
  onBridgeConnectedChange,
  onScoreUpdate,
  onLevelComplete,
  onGameOver,
  onExit,
  onRetry,
  onBack,
}) {
  const iframeRef = useRef(null);
  const wrapperRef = useRef(null);
  const bridgeRef = useRef(null);
  const timeoutTimerRef = useRef(null);
  const fallbackTimerRef = useRef(null);
  const cleanupTimerRef = useRef(null);
  const isReadyRef = useRef(false);

  const [loadProgress, setLoadProgress] = useState(0);
  const [isReady, setIsReady] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isMobilePortrait, setIsMobilePortrait] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 1024 && window.innerHeight > window.innerWidth : false
  );
  const [bounds, setBounds] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 360,
    h: typeof window !== 'undefined' ? window.innerHeight : 640,
  }));

  const isPortrait = (config?.orientation || 'LANDSCAPE').toUpperCase() === 'PORTRAIT';

  useEffect(() => {
    const updateBounds = () => {
      setIsMobilePortrait(window.innerWidth < 1024 && window.innerHeight > window.innerWidth);
      const el = wrapperRef.current;
      if (el && el.clientWidth > 0 && el.clientHeight > 0) {
        setBounds({ w: el.clientWidth, h: el.clientHeight });
      } else {
        setBounds({
          w: Math.max(240, window.innerWidth),
          h: Math.max(320, window.innerHeight),
        });
      }
    };

    updateBounds();
    let ro = null;
    if (typeof ResizeObserver !== 'undefined' && wrapperRef.current) {
      ro = new ResizeObserver(updateBounds);
      ro.observe(wrapperRef.current);
    }
    window.addEventListener('resize', updateBounds);
    window.addEventListener('orientationchange', updateBounds);
    return () => {
      if (ro) ro.disconnect();
      window.removeEventListener('resize', updateBounds);
      window.removeEventListener('orientationchange', updateBounds);
    };
  }, []);

  const iframeSrc = useMemo(() => {
    if (!config?.gameUrl || !session?.sessionId) return '';
    const base = (import.meta.env.VITE_GAME_ORIGIN || import.meta.env.VITE_GAME_BASE_URL || '')
      .trim()
      .replace(/\/$/, '');
    const rawUrl = config.gameUrl.startsWith('http')
      ? config.gameUrl
      : base
        ? `${base}${config.gameUrl.startsWith('/') ? '' : '/'}${config.gameUrl}`
        : config.gameUrl;
    const url = new URL(rawUrl, window.location.origin);
    url.searchParams.set('sessionId', session.sessionId);
    url.searchParams.set('gameCode', config.gameCode);
    url.searchParams.set('engine', 'HTML5');
    return url.toString();
  }, [config?.gameUrl, config?.gameCode, session?.sessionId]);

  const targetOrigin = useMemo(() => {
    if (!iframeSrc) return window.location.origin;
    try {
      return new URL(iframeSrc).origin;
    } catch {
      return window.location.origin;
    }
  }, [iframeSrc]);

  const markReady = (connected = false) => {
    if (timeoutTimerRef.current) clearTimeout(timeoutTimerRef.current);
    if (fallbackTimerRef.current) clearTimeout(fallbackTimerRef.current);
    isReadyRef.current = true;
    setLoadProgress((p) => (p > 0 ? 100 : p));
    setIsReady(true);
    onBridgeConnectedChange?.(connected);
    if (connected && bridgeRef.current) {
      bridgeRef.current.initializeGame({
        gameCode: config.gameCode,
        sessionId: session.sessionId,
        practiceModeOnly: config.practiceModeOnly,
      });
      bridgeRef.current.setPlayer(player);
      bridgeRef.current.setSound(soundEnabled);
      bridgeRef.current.startGame();
    }
  };

  const handleIframeLoad = () => {
    // Allow SDK-enabled games to emit LOAD_PROGRESS/GAME_READY first; otherwise reveal standalone HTML5 game
    if (!isReadyRef.current && !fallbackTimerRef.current) {
      fallbackTimerRef.current = setTimeout(() => {
        if (!isReadyRef.current) {
          markReady(Boolean(bridgeRef.current?.bridgeConnected));
        }
      }, 1500);
    }
    try {
      iframeRef.current?.contentWindow?.focus();
    } catch {
      // Cross-origin focus ignored
    }
  };

  useEffect(() => {
    if (cleanupTimerRef.current) {
      clearTimeout(cleanupTimerRef.current);
      cleanupTimerRef.current = null;
    }

    isReadyRef.current = false;
    setIsReady(false);
    setLoadProgress(0);
    setErrorMsg('');

    if (!iframeSrc || !session?.sessionId) return;

    timeoutTimerRef.current = setTimeout(() => {
      if (!isReadyRef.current) {
        setErrorMsg('HTML5 game timed out while loading. Please check your connection and retry.');
      }
    }, LOAD_TIMEOUT_MS);

    const bridge = new HTML5GameBridge({
      iframeRef,
      sessionId: session.sessionId,
      gameCode: config?.gameCode,
      targetOrigin,
      onEvent: (evt) => {
        switch (evt.type) {
          case 'LOAD_PROGRESS': {
            const pct = Math.max(0, Math.min(100, Number(evt.progress) || 0));
            setLoadProgress(pct);
            break;
          }
          case 'GAME_READY':
            markReady(true);
            break;
          case 'GAME_STARTED':
            onBridgeConnectedChange?.(true);
            break;
          case 'SCORE_UPDATED':
            onScoreUpdate?.(Number(evt.score) || 0, Number(evt.level) || 1);
            break;
          case 'LEVEL_COMPLETED':
            onLevelComplete?.(Number(evt.score) || 0, Number(evt.level) || 1);
            break;
          case 'GAME_OVER':
          case 'GAME_COMPLETED':
            onGameOver?.(evt);
            break;
          case 'GAME_ERROR':
            if (timeoutTimerRef.current) clearTimeout(timeoutTimerRef.current);
            setErrorMsg(evt.message || 'HTML5 game reported an error.');
            break;
          case 'GAME_EXIT':
            onExit?.();
            break;
        }
      },
    });

    bridge.attach();
    bridgeRef.current = bridge;
    onBridgeReady?.(bridge);

    return () => {
      if (timeoutTimerRef.current) clearTimeout(timeoutTimerRef.current);
      if (fallbackTimerRef.current) clearTimeout(fallbackTimerRef.current);
      bridge.detach();
      bridgeRef.current = null;
      cleanupTimerRef.current = setTimeout(() => {
        bridge.exitGame();
        if (iframeRef.current) {
          iframeRef.current.src = 'about:blank';
        }
      }, 50);
    };
  }, [iframeSrc, session?.sessionId, config?.gameCode, targetOrigin]);

  useEffect(() => {
    if (isReady && bridgeRef.current) {
      bridgeRef.current.setSound(soundEnabled);
    }
  }, [soundEnabled, isReady]);

  const autoLandscape = !isPortrait && isMobilePortrait;

  useEffect(() => {
    if (!isPortrait && typeof screen !== 'undefined' && screen.orientation?.lock) {
      screen.orientation.lock('landscape').catch(() => {});
    }
    return () => {
      if (!isPortrait && typeof screen !== 'undefined' && screen.orientation?.unlock) {
        try { screen.orientation.unlock(); } catch {}
      }
    };
  }, [isPortrait]);

  const frameStyle = useMemo(() => {
    let ratio = isPortrait ? 9 / 16 : 16 / 9;
    if (config?.aspectRatio && typeof config.aspectRatio === 'string' && config.aspectRatio.includes(':')) {
      const [rw, rh] = config.aspectRatio.split(':').map(Number);
      if (rw > 0 && rh > 0) ratio = rw / rh;
    }
    const maxH = Math.max(200, autoLandscape ? bounds.w : bounds.h);
    const maxW = Math.max(160, autoLandscape ? bounds.h : bounds.w);
    let height = maxH;
    let width = height * ratio;
    if (width > maxW) {
      width = maxW;
      height = width / ratio;
    }
    return {
      width: `${Math.floor(width)}px`,
      height: `${Math.floor(height)}px`,
      flexShrink: 0,
      ...(autoLandscape ? { transform: 'rotate(90deg)' } : {}),
    };
  }, [isPortrait, autoLandscape, config?.aspectRatio, bounds]);

  return (
    <div ref={wrapperRef} className="w-full h-full flex items-center justify-center min-h-0 min-w-0 overflow-hidden">
      <div
        ref={containerRef}
        className="relative flex items-center justify-center sm:rounded-2xl bg-[#0b0012] sm:border sm:border-pv-border shadow-[0_0_40px_rgba(117,21,196,0.35)] overflow-hidden"
        style={frameStyle}
      >
        {!isReady && !errorMsg && (
          <GameLoadingScreen
            gameName={config?.name || 'HTML5 Game'}
            progress={loadProgress}
            statusText={loadProgress > 0 ? 'Loading game assets...' : 'Starting HTML5 game...'}
          />
        )}

        {errorMsg && (
          <GameErrorScreen
            title="HTML5 Game Load Failed"
            message={errorMsg}
            onRetry={onRetry}
            onBack={onBack}
          />
        )}

        {iframeSrc && !errorMsg && (
          <iframe
            ref={iframeRef}
            title={config?.name || 'HTML5 Game'}
            src={iframeSrc}
            onLoad={handleIframeLoad}
            allow="autoplay; fullscreen"
            sandbox="allow-scripts allow-same-origin allow-pointer-lock"
            className="h-full w-full border-0 bg-[#0b0012]"
          />
        )}
      </div>
    </div>
  );
}
