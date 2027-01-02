import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { ArrowLeft, Gem, Trophy, History, User, ShieldAlert, Info, X } from 'lucide-react';
import { api, getApiError } from '../services/api';
import { logout, setDiamondBalance, toggleSound } from '../redux/store';
import { MainLayout } from '../components/layout/MainLayout';
import { TicTacToeGame } from '../games/tic-tac-toe/TicTacToeGame';
import { MemoryMatchGame } from '../games/memory-match/MemoryMatchGame';
import { SnakesLaddersGame } from '../games/snakes-and-ladders/SnakesLaddersGame';
import { LudoGame } from '../games/ludo/LudoGame';
import { BubbleShooterGame } from '../games/bubble-shooter/BubbleShooterGame';
import { LiquidSortGame } from '../games/liquid-sort/LiquidSortGame';
import { ArrowPuzzleGame } from '../games/arrow-puzzle/ArrowPuzzleGame';
import { KnifeHitGame } from '../games/knife-hit/KnifeHitGame';
import { BlockBlastGame } from '../games/block-blast/BlockBlastGame';
import { SpiralBounceGame } from '../games/spiral-bounce/SpiralBounceGame';
import { ArcheryMasterGame } from '../games/archery-master/ArcheryMasterGame';
import { ThreePattiGame } from '../games/three-patti/ThreePattiGame';
import { PokerGame } from '../games/poker/PokerGame';
import { GamePlayer } from '../components/unity/GamePlayer';
import { GameControls } from '../components/unity/GameControls';
import { GameResultModal } from '../components/unity/GameResultModal';
import { exitAppFullscreen, useFullscreen } from '../components/unity/GameFullscreen';
import { GameSessionManager } from '../components/unity/GameSessionManager';

const INTERNAL_GAMES = new Set([
  'TIC_TAC_TOE',
  'MEMORY_MATCH',
  'SNAKES_AND_LADDERS',
  'LUDO',
  'BUBBLE_SHOOTER',
]);

export function PlayGamePage() {
  const { gameCode } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { token, user, diamondBalance, soundEnabled } = useSelector((s) => s.auth);

  const code = (gameCode || '').toUpperCase();
  const isInternal = INTERNAL_GAMES.has(code);
  const isLiquidSort = code === 'LIQUID_SORT';
  const isArrowPuzzle = code === 'ARROW_PUZZLE';
  const isKnifeHit = code === 'KNIFE_HIT';
  const isBlockBlast = code === 'BLOCK_BLAST';
  const isSpiralBounce = code === 'SPIRAL_BOUNCE';
  const isArcheryMaster = code === 'ARCHERY_MASTER';
  const isThreePatti = code === 'THREE_PATTI';
  const isPoker = code === 'POKER';

  // Internal React game state
  const [internalResult, setInternalResult] = useState(null);
  const [resetKey, setResetKey] = useState(0);

  // Unity WebGL / HTML5 game state
  const [unityConfig, setUnityConfig] = useState(null);
  const [unitySession, setUnitySession] = useState(null);
  const [unityError, setUnityError] = useState('');
  const [loadingSession, setLoadingSession] = useState(!isInternal && !isLiquidSort && !isArrowPuzzle && !isKnifeHit && !isBlockBlast && !isSpiralBounce && !isArcheryMaster && !isThreePatti && !isPoker);
  const [liveScore, setLiveScore] = useState(0);
  const [liveLevel, setLiveLevel] = useState(1);
  const [bridgeConnected, setBridgeConnected] = useState(false);
  const [unityResult, setUnityResult] = useState(null);
  const [leaderboard, setLeaderboard] = useState({ entries: [], practiceModeOnly: true });
  const [history, setHistory] = useState([]);
  const [showDrawer, setShowDrawer] = useState(false);

  const playerContainerRef = useRef(null);
  const bridgeRef = useRef(null);
  const sessionMgrRef = useRef(null);
  const initInFlightRef = useRef(false);
  const exitTimerRef = useRef(null);
  const { isFullscreen, supported: fullscreenSupported, toggleFullscreen } = useFullscreen(
    playerContainerRef,
    unityConfig?.orientation || 'PORTRAIT'
  );

  const loadSideData = useCallback(async (mgr) => {
    try {
      const [lb, hist] = await Promise.all([
        mgr.fetchLeaderboard(),
        token ? mgr.fetchHistory() : Promise.resolve([]),
      ]);
      setLeaderboard(lb);
      setHistory(Array.isArray(hist) ? hist.slice(0, 6) : []);
    } catch {
      // Non-fatal
    }
  }, [token]);

  const initUnitySession = useCallback(async (force = false) => {
    if (isInternal || isLiquidSort || isArrowPuzzle || isKnifeHit || isBlockBlast || isSpiralBounce || isArcheryMaster || isThreePatti) return;
    if (!token) {
      setLoadingSession(false);
      return;
    }
    if (!force && (initInFlightRef.current || sessionMgrRef.current?.sessionId)) {
      return;
    }
    initInFlightRef.current = true;

    setLoadingSession(true);
    setUnityError('');
    setUnityResult(null);
    setLiveScore(0);
    setLiveLevel(1);
    setBridgeConnected(false);

    if (sessionMgrRef.current) {
      sessionMgrRef.current.dispose();
    }
    const mgr = new GameSessionManager(code);
    sessionMgrRef.current = mgr;

    try {
      const cfg = await mgr.fetchConfig();
      setUnityConfig(cfg);
      const sess = await mgr.startSession();
      setUnitySession(sess);
      mgr.startHeartbeat();
      await loadSideData(mgr);
    } catch (err) {
      sessionMgrRef.current = null;
      if (err?.response?.status === 401) {
        dispatch(logout());
      }
      setUnityError(getApiError(err, 'Failed to start Unity game session.'));
    } finally {
      initInFlightRef.current = false;
      setLoadingSession(false);
    }
  }, [code, isInternal, token, loadSideData]);

  useEffect(() => {
    if (exitTimerRef.current) {
      clearTimeout(exitTimerRef.current);
      exitTimerRef.current = null;
    }
    if (!isInternal) {
      initUnitySession(false);
    }
    return () => {
      exitTimerRef.current = setTimeout(() => {
        if (sessionMgrRef.current) {
          sessionMgrRef.current.exitSession();
          sessionMgrRef.current.dispose();
          sessionMgrRef.current = null;
        }
      }, 50);
    };
  }, [code, isInternal, initUnitySession]);

  const handleInternalFinish = async (won, score) => {
    setInternalResult({ won, score });
    if (!token) return;
    try {
      await api.post('/matches/complete', {
        gameCode: code,
        won,
        score,
        idempotencyKey: crypto.randomUUID(),
      });
      const w = await api.get('/wallet');
      dispatch(setDiamondBalance(w.data?.data?.diamondBalance ?? 100));
      toast.success(won ? '+20 Diamonds earned!' : '+5 Diamonds participation reward!');
    } catch {
      // Guest play still shows local result
    }
  };

  const handleUnityGameOver = async (evt) => {
    const mgr = sessionMgrRef.current;
    if (!mgr) return;
    try {
      const confirmed = await mgr.finishSession({
        score: evt.score,
        level: evt.level,
        durationSeconds: evt.durationSeconds,
        result: evt.result || (evt.type === 'GAME_COMPLETED' ? 'WIN' : 'LOSS'),
      });
      if (confirmed) {
        setUnityResult(confirmed);
        if (confirmed.rewardedDiamonds > 0) {
          const w = await api.get('/wallet');
          dispatch(setDiamondBalance(w.data?.data?.diamondBalance ?? diamondBalance));
          toast.success(`+${confirmed.rewardedDiamonds} Diamonds earned!`);
        }
        loadSideData(mgr);
      }
    } catch (err) {
      toast.error(getApiError(err, 'Could not save game result.'));
    }
  };

  const handleUnityRestart = async () => {
    setUnityResult(null);
    if (bridgeRef.current) {
      bridgeRef.current.restartGame();
    }
    await initUnitySession(true);
  };

  const handleUnityExit = async () => {
    exitAppFullscreen();
    if (bridgeRef.current) {
      bridgeRef.current.exitGame();
    }
    if (sessionMgrRef.current) {
      await sessionMgrRef.current.exitSession();
    }
    navigate(-1);
  };

  const renderInternalGame = () => {
    switch (code) {
      case 'TIC_TAC_TOE':
        return <TicTacToeGame key={resetKey} soundEnabled={soundEnabled} onFinish={handleInternalFinish} />;
      case 'MEMORY_MATCH':
        return <MemoryMatchGame key={resetKey} soundEnabled={soundEnabled} onFinish={handleInternalFinish} />;
      case 'SNAKES_AND_LADDERS':
        return <SnakesLaddersGame key={resetKey} soundEnabled={soundEnabled} onFinish={handleInternalFinish} />;
      case 'LUDO':
        return <LudoGame key={resetKey} soundEnabled={soundEnabled} onFinish={handleInternalFinish} />;
      case 'BUBBLE_SHOOTER':
        return <BubbleShooterGame key={resetKey} soundEnabled={soundEnabled} onFinish={handleInternalFinish} />;
      default:
        return <div className="text-sm text-pv-muted">This game engine is coming soon!</div>;
    }
  };

  if (isLiquidSort) {
    return <LiquidSortGame onExit={() => navigate(-1)} />;
  }

  if (isArrowPuzzle) {
    return <ArrowPuzzleGame onExit={() => navigate(-1)} />;
  }

  if (isKnifeHit) {
    return <KnifeHitGame onExit={() => navigate(-1)} />;
  }

  if (isBlockBlast) {
    return <BlockBlastGame onExit={() => navigate(-1)} />;
  }

  if (isSpiralBounce) {
    return <SpiralBounceGame onExit={() => navigate(-1)} />;
  }

  if (isArcheryMaster) {
    return <ArcheryMasterGame onExit={() => navigate(-1)} />;
  }

  if (isThreePatti) {
    return <ThreePattiGame onExit={() => navigate(-1)} />;
  }

  if (isPoker) {
    return <PokerGame onExit={() => navigate(-1)} />;
  }

  if (isInternal) {
    return (
      <MainLayout>
        <div className="mx-auto max-w-2xl rounded-3xl bg-pv-surface border border-pv-border p-5 sm:p-8 flex flex-col items-center gap-6">
          <div className="flex w-full items-center justify-between">
            <h1 className="font-gaming text-2xl font-extrabold text-pv-gold">{code.replace(/_/g, ' ')}</h1>
            <button type="button" onClick={() => navigate(-1)} className="rounded-xl bg-pv-card border border-pv-border px-3 py-1.5 text-xs font-bold">
              Exit
            </button>
          </div>
          {renderInternalGame()}
          {internalResult && (
            <div className="w-full rounded-2xl bg-pv-card border border-pv-gold p-5 text-center space-y-3">
              <div className="font-gaming text-2xl font-extrabold text-pv-gold">
                {internalResult.won ? 'VICTORY!' : 'GOOD TRY!'}
              </div>
              <div className="text-xs text-pv-muted">Score: {internalResult.score}</div>
              <button
                type="button"
                onClick={() => { setInternalResult(null); setResetKey((k) => k + 1); }}
                className="rounded-xl bg-pv-green px-6 py-2.5 text-xs font-extrabold text-pv-bg"
              >
                Play Again
              </button>
            </div>
          )}
        </div>
      </MainLayout>
    );
  }

  // Require login for Unity WebGL authenticated sessions
  if (!token) {
    return (
      <MainLayout>
        <div className="mx-auto max-w-md rounded-3xl bg-pv-surface border border-pv-border p-8 text-center space-y-4">
          <h1 className="font-gaming text-2xl font-extrabold text-pv-gold">Sign In to Play</h1>
          <p className="text-xs text-pv-muted">
            Sign in to your ZO Games account to start a verified game session and track your scores.
          </p>
          <div className="flex gap-3 justify-center">
            <Link to="/login" className="rounded-xl bg-pv-green px-6 py-2.5 text-xs font-extrabold text-pv-bg">
              Sign In
            </Link>
            <button type="button" onClick={() => navigate(-1)} className="rounded-xl bg-pv-card border border-pv-border px-5 py-2.5 text-xs font-bold">
              Back
            </button>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <div className="fixed inset-0 h-[100dvh] w-screen bg-[#080010] text-white flex flex-col overflow-hidden">
      {/* Compact Non-Overlapping Top Controls */}
      <div className="shrink-0 z-30 flex items-center justify-between gap-2 bg-[#140024]/95 border-b border-pv-border/60 px-2.5 sm:px-4 py-1 sm:py-1.5">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
          <button
            type="button"
            onClick={handleUnityExit}
            className="rounded-lg sm:rounded-xl bg-pv-card p-2 sm:px-3 sm:py-2 border border-pv-border shrink-0 inline-flex items-center gap-1.5 text-xs font-bold hover:bg-pv-cardHover"
            aria-label="Back"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Back</span>
          </button>
          <div className="min-w-0">
            <h1 className="font-gaming text-sm sm:text-lg font-extrabold text-pv-gold uppercase truncate">
              {unityConfig?.name || code.replace(/_/g, ' ')}
            </h1>
            <div className="text-[10px] sm:text-[11px] text-pv-muted truncate">
              {bridgeConnected ? (
                <>
                  Score: <span className="text-white font-bold">{liveScore}</span> • Level{' '}
                  <span className="text-pv-gold font-bold">{liveLevel}</span>
                </>
              ) : (
                <span>Standalone Mode</span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <GameControls
            soundEnabled={soundEnabled}
            onToggleSound={() => dispatch(toggleSound())}
            onRestart={handleUnityRestart}
            onExit={handleUnityExit}
            isFullscreen={isFullscreen}
            fullscreenSupported={fullscreenSupported}
            onToggleFullscreen={toggleFullscreen}
            disabled={loadingSession}
          />

          <button
            type="button"
            onClick={() => setShowDrawer((v) => !v)}
            aria-label="Game Info & Leaderboard"
            title="Info & Ranks"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-pv-card border border-pv-border px-3 py-2 text-xs font-bold hover:bg-pv-cardHover"
          >
            <Info className="h-4 w-4 text-pv-gold" />
            <span className="hidden md:inline">Ranks</span>
          </button>

          <div className="hidden lg:flex items-center gap-2">
            <div className="flex items-center gap-1.5 rounded-full bg-pv-card border border-pv-border px-3 py-1.5 text-xs font-bold">
              <User className="h-3.5 w-3.5 text-pv-gold" />
              <span>{user?.displayName || user?.username || 'Player'}</span>
            </div>
            <div className="flex items-center gap-1.5 rounded-full bg-pv-card border border-pv-border px-3 py-1.5 text-xs font-bold">
              <Gem className="h-3.5 w-3.5 text-pv-diamond" />
              <span>{diamondBalance.toLocaleString()}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Full-View Unity Game Area */}
      <div className="flex-1 w-full flex items-center justify-center min-h-0">
        {unityError ? (
          <div className="w-full max-w-md rounded-2xl bg-red-950/50 border border-red-500/40 p-6 text-center space-y-3">
            <div className="text-sm font-bold text-red-200">{unityError}</div>
            <button type="button" onClick={() => initUnitySession(true)} className="rounded-xl bg-pv-green px-5 py-2 text-xs font-extrabold text-pv-bg">
              Retry
            </button>
          </div>
        ) : !loadingSession && unityConfig && unitySession ? (
          <GamePlayer
            config={unityConfig}
            session={unitySession}
            player={user}
            soundEnabled={soundEnabled}
            containerRef={playerContainerRef}
            onBridgeReady={(b) => { bridgeRef.current = b; }}
            onBridgeConnectedChange={setBridgeConnected}
            onScoreUpdate={(s, l) => {
              setLiveScore(s);
              setLiveLevel(l);
              sessionMgrRef.current?.updateProgress(s, l);
            }}
            onLevelComplete={(s, l) => {
              setLiveScore(s);
              setLiveLevel(l);
              sessionMgrRef.current?.updateProgress(s, l);
            }}
            onGameOver={handleUnityGameOver}
            onExit={handleUnityExit}
            onRetry={() => initUnitySession(true)}
            onBack={handleUnityExit}
          />
        ) : (
          <div className="h-full max-h-[540px] aspect-[9/16] rounded-2xl bg-pv-surface border border-pv-border animate-pulse" />
        )}
      </div>

      {/* Collapsible Info, Leaderboard & Recent Results Drawer */}
      {showDrawer && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-xs" onClick={() => setShowDrawer(false)}>
          <aside
            className="h-full w-full max-w-sm bg-pv-surface border-l border-pv-border p-5 overflow-y-auto space-y-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="font-gaming text-lg font-extrabold text-pv-gold uppercase">Game Details &amp; Ranks</h2>
              <button type="button" onClick={() => setShowDrawer(false)} className="rounded-lg bg-pv-card p-1.5">
                <X className="h-4 w-4" />
              </button>
            </div>

            {unityConfig?.instructions && (
              <div className="rounded-2xl bg-pv-card border border-pv-border p-4 text-xs">
                <div className="font-bold text-pv-gold uppercase mb-1">Instructions</div>
                <p className="text-pv-muted leading-relaxed">{unityConfig.instructions}</p>
              </div>
            )}

            <div className="rounded-2xl bg-pv-card border border-pv-border p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="flex items-center gap-2 font-gaming text-sm font-extrabold text-pv-gold uppercase">
                  <Trophy className="h-4 w-4" /> Leaderboard
                </h3>
                {leaderboard.practiceModeOnly && (
                  <span className="rounded-full bg-amber-500/15 border border-amber-400/30 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                    Practice Mode
                  </span>
                )}
              </div>
              {leaderboard.entries?.length ? (
                <div className="space-y-2 text-xs">
                  {leaderboard.entries.map((e) => (
                    <div key={e.userId} className="flex items-center justify-between rounded-xl bg-pv-surface px-3 py-2">
                      <span className="font-semibold">#{e.rank} {e.displayName}</span>
                      <span className="font-bold text-pv-gold tabular-nums">{e.score}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex items-start gap-2 text-[11px] text-pv-muted">
                  <ShieldAlert className="h-4 w-4 shrink-0 text-amber-400" />
                  <span>No verified competitive scores yet.</span>
                </div>
              )}
            </div>

            <div className="rounded-2xl bg-pv-card border border-pv-border p-4 space-y-3">
              <h3 className="flex items-center gap-2 font-gaming text-sm font-extrabold text-white uppercase">
                <History className="h-4 w-4 text-pv-diamond" /> Recent Results
              </h3>
              {history.length ? (
                <div className="space-y-2 text-xs">
                  {history.map((h) => (
                    <div key={h.sessionId} className="flex items-center justify-between rounded-xl bg-pv-surface px-3 py-2">
                      <div>
                        <div className="font-bold text-white">Score: {h.validatedScore || h.reportedScore}</div>
                        <div className="text-[10px] text-pv-muted">Lvl {h.level || 1} • {h.status}</div>
                      </div>
                      <span className="text-[11px] text-pv-muted">{h.durationSeconds}s</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-[11px] text-pv-muted">No recent sessions recorded yet.</p>
              )}
            </div>
          </aside>
        </div>
      )}

      <GameResultModal
        result={unityResult}
        onPlayAgain={handleUnityRestart}
        onBackToLobby={() => navigate('/')}
      />
    </div>
  );
}
