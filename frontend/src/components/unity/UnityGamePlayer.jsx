import { useEffect, useMemo, useRef, useState } from 'react';
import { UnityBridge } from './UnityBridge';
import { GameLoadingScreen } from './GameLoadingScreen';
import { GameErrorScreen } from './GameErrorScreen';

export function isWebGLSupported() {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

const LOAD_TIMEOUT_MS = 90000;

export function UnityGamePlayer({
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
  const pollTimerRef = useRef(null);
  const timeoutTimerRef = useRef(null);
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

  const webglOk = useMemo(() => isWebGLSupported(), []);
  const isPortrait = (config?.orientation || 'PORTRAIT').toUpperCase() === 'PORTRAIT';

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
    const base = (import.meta.env.VITE_GAME_BASE_URL || '').trim().replace(/\/$/, '');
    const rawUrl = config.gameUrl.startsWith('http')
      ? config.gameUrl
      : base
        ? `${base}${config.gameUrl.startsWith('/') ? '' : '/'}${config.gameUrl}`
        : config.gameUrl;
    const url = new URL(rawUrl, window.location.origin);
    url.searchParams.set('sessionId', session.sessionId);
    url.searchParams.set('gameCode', config.gameCode);
    url.searchParams.set('loader', config.unityLoaderType || 'UNITY_2019');
    if (config.version) {
      url.searchParams.set('v', config.version);
    }
    return url.toString();
  }, [config?.gameUrl, config?.gameCode, config?.unityLoaderType, config?.version, session?.sessionId]);

  const targetOrigin = useMemo(() => {
    if (!iframeSrc) return window.location.origin;
    try {
      return new URL(iframeSrc).origin;
    } catch {
      return window.location.origin;
    }
  }, [iframeSrc]);

  const resetLoadTimeout = () => {
    if (timeoutTimerRef.current) clearTimeout(timeoutTimerRef.current);
    if (isReadyRef.current) return;
    timeoutTimerRef.current = setTimeout(() => {
      if (!isReadyRef.current) {
        setErrorMsg('Unity WebGL build timed out while loading. Please check your network and retry.');
      }
    }, LOAD_TIMEOUT_MS);
  };

  const stopPolling = () => {
    if (pollTimerRef.current) {
      clearInterval(pollTimerRef.current);
      pollTimerRef.current = null;
    }
    if (timeoutTimerRef.current) {
      clearTimeout(timeoutTimerRef.current);
      timeoutTimerRef.current = null;
    }
  };

  const markGameReady = (bridge, bridgeConnected) => {
    if (isReadyRef.current) return;
    isReadyRef.current = true;
    stopPolling();
    setLoadProgress(100);
    setIsReady(true);
    onBridgeConnectedChange?.(Boolean(bridgeConnected));

    if (bridgeConnected && bridge) {
      bridge.initializeGame({
        sessionId: session.sessionId,
        gameCode: config.gameCode,
        mode: session.mode || 'PRACTICE',
        username: player?.displayName || player?.username || 'Player',
        version: config.version,
        soundEnabled,
      });
      if (player) {
        const profilePayload = {
          playerId: player.playerId || player.id || '',
          displayName: player.displayName || player.username || 'Player',
          username: player.username || player.displayName || 'Player',
          avatarUrl: player.avatarUrl || '',
        };
        bridge.setPlayer(profilePayload);
        bridge.setPlayerProfile(profilePayload);
      }
      bridge.startGame();
    }
  };

  // Fallback observer for same-origin Unity exports that don't postMessage
  const handleIframeLoad = () => {
    if (isReadyRef.current || errorMsg) return;
    stopPolling();
    resetLoadTimeout();

    pollTimerRef.current = setInterval(() => {
      if (isReadyRef.current) {
        stopPolling();
        return;
      }
      try {
        const win = iframeRef.current?.contentWindow;
        const doc = win?.document;
        if (!doc) return;

        const fullBar = doc.querySelector('.progress .full');
        if (fullBar && fullBar.style?.width) {
          const pct = parseFloat(fullBar.style.width);
          if (Number.isFinite(pct) && pct > 0) {
            setLoadProgress((prev) => {
              const next = Math.min(100, Math.round(pct));
              if (next > prev) resetLoadTimeout();
              return Math.max(prev, next);
            });
          }
        }

        const canvas = doc.querySelector('canvas');
        const progressEl = doc.querySelector('.progress');
        const progressHidden = !progressEl || progressEl.style.display === 'none';
        if (canvas && canvas.width > 0 && canvas.height > 0 && progressHidden) {
          markGameReady(bridgeRef.current, false);
        }
      } catch {
        // Cross-origin iframe relies on postMessage
      }
    }, 250);
  };

  useEffect(() => {
    if (cleanupTimerRef.current) {
      clearTimeout(cleanupTimerRef.current);
      cleanupTimerRef.current = null;
    }

    if (!webglOk) {
      setErrorMsg('WebGL is not supported or disabled in this browser.');
      return;
    }
    if (!iframeSrc || !session?.sessionId) return;

    isReadyRef.current = false;
    setIsReady(false);
    setLoadProgress(0);
    setErrorMsg('');
    onBridgeConnectedChange?.(false);
    resetLoadTimeout();

    const bridge = new UnityBridge({
      iframeRef,
      targetOrigin,
      sessionId: session.sessionId,
      gameCode: config.gameCode,
      onEvent: (evt) => {
        switch (evt.type) {
          case 'LOAD_PROGRESS':
            setLoadProgress((prev) => {
              if (evt.progress > prev) resetLoadTimeout();
              return Math.max(prev, evt.progress);
            });
            break;
          case 'GAME_READY':
            markGameReady(bridge, evt.bridgeConnected);
            break;
          case 'GAME_STARTED':
            onBridgeConnectedChange?.(true);
            break;
          case 'SCORE_UPDATED':
            onBridgeConnectedChange?.(true);
            onScoreUpdate?.(evt.score, evt.level);
            break;
          case 'LEVEL_COMPLETED':
            onBridgeConnectedChange?.(true);
            onLevelComplete?.(evt.score, evt.level);
            break;
          case 'GAME_OVER':
          case 'GAME_COMPLETED':
            onBridgeConnectedChange?.(true);
            onGameOver?.(evt);
            break;
          case 'GAME_ERROR':
            stopPolling();
            setErrorMsg(evt.message || 'Unity WebGL reported an error.');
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
      stopPolling();
      bridge.detach();
      bridgeRef.current = null;
      // Defer iframe teardown so React 18 StrictMode's synchronous remount cancels it without reloading Unity
      cleanupTimerRef.current = setTimeout(() => {
        bridge.exitGame();
        if (iframeRef.current) {
          iframeRef.current.src = 'about:blank';
        }
      }, 50);
    };
  }, [iframeSrc, session?.sessionId, config?.gameCode, targetOrigin, webglOk]);

  useEffect(() => {
    if (isReady && bridgeRef.current) {
      bridgeRef.current.setSound(soundEnabled);
    }
  }, [soundEnabled, isReady]);

  // Automatically rotate landscape games into landscape on mobile portrait screens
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

  // Preserve exact aspect ratio from config (e.g. 9:16, 16:10, 16:9) without stretching/cropping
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
            gameName={config?.name || 'Unity Game'}
            progress={loadProgress}
            statusText={loadProgress > 0 ? 'Downloading & initializing WebGL...' : 'Connecting to game build...'}
          />
        )}

        {errorMsg && (
          <GameErrorScreen
            title="WebGL Load Failed"
            message={errorMsg}
            onRetry={onRetry}
            onBack={onBack}
          />
        )}

        {iframeSrc && !errorMsg && (
          <iframe
            ref={iframeRef}
            title={config?.name || 'Unity WebGL Game'}
            src={iframeSrc}
            onLoad={handleIframeLoad}
            allow="autoplay; fullscreen"
            sandbox="allow-scripts allow-same-origin allow-pointer-lock"
            className="h-full w-full border-0 bg-[#100019]"
          />
        )}
      </div>
    </div>
  );
}
