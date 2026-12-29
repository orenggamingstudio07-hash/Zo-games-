import { useCallback, useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Bomb,
  Gem,
  Grid3X3,
  Hammer,
  Info,
  Lock,
  RotateCcw,
  Shuffle,
  Trophy,
  Undo2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { api, getApiError } from '../../services/api';
import { setDiamondBalance, toggleSound } from '../../redux/store';
import { canPlacePiece, getPreviewCells } from './placementValidator';
import { SoundFX } from './sound';
import { PuzzleBoard } from './PuzzleBoard';
import { BlockPieceTray, PieceMiniGrid } from './BlockPieceTray';
import { exitAppFullscreen } from '../../components/unity/GameFullscreen';

export function BlockBlastGame({ onExit }) {
  const dispatch = useDispatch();
  const { token, diamondBalance, soundEnabled } = useSelector((s) => s.auth);

  const [game, setGame] = useState(null);
  const [levelsData, setLevelsData] = useState(null);
  const [showLevels, setShowLevels] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [dragging, setDragging] = useState(null);
  const [hoverAnchor, setHoverAnchor] = useState(null);
  const [activeTool, setActiveTool] = useState(null);
  const [clearing, setClearing] = useState({ rows: [], cols: [] });
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(true);
  const boardRef = useRef(null);

  const syncDiamonds = useCallback(
    (val) => {
      if (val != null) dispatch(setDiamondBalance(val));
    },
    [dispatch]
  );

  const fetchLevels = useCallback(async () => {
    try {
      const { data } = await api.get('/block-blast/levels?page=1&size=60');
      const payload = data?.data;
      setLevelsData(payload);
      syncDiamonds(payload?.diamonds);
      return payload;
    } catch {
      return null;
    }
  }, [syncDiamonds]);

  const startLevel = useCallback(
    async (lvlNum) => {
      setLoading(true);
      setErrorMsg('');
      setActiveTool(null);
      try {
        const { data } = await api.post('/block-blast/start', { levelNumber: Number(lvlNum) });
        const d = data?.data;
        setGame(d);
        syncDiamonds(d?.diamonds);
      } catch (err) {
        setErrorMsg(getApiError(err, 'Unable to start Block Blast level.'));
      } finally {
        setLoading(false);
      }
    },
    [syncDiamonds]
  );

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    let mounted = true;
    (async () => {
      const lvls = await fetchLevels();
      if (!mounted) return;
      const initialLvl = lvls?.highestUnlockedLevel || 1;
      await startLevel(initialLvl);
    })();
    return () => {
      mounted = false;
    };
  }, [token, fetchLevels, startLevel]);

  const computeBoardCell = (clientX, clientY, isTouch) => {
    if (!boardRef.current) return null;
    const rect = boardRef.current.getBoundingClientRect();
    const effectiveY = isTouch ? clientY - 70 : clientY;
    if (clientX < rect.left || clientX > rect.right || effectiveY < rect.top || effectiveY > rect.bottom) {
      return null;
    }
    const col = Math.floor(((clientX - rect.left) / rect.width) * 8);
    const row = Math.floor(((effectiveY - rect.top) / rect.height) * 8);
    if (row < 0 || row > 7 || col < 0 || col > 7) return null;
    return { row, col };
  };

  useEffect(() => {
    if (!dragging) return;

    const onMove = (e) => {
      const x = e.clientX;
      const y = e.clientY;
      setDragging((prev) => (prev ? { ...prev, x, y } : null));
      setHoverAnchor(computeBoardCell(x, y, dragging.isTouch));
    };

    const onUp = async (e) => {
      const cell = computeBoardCell(e.clientX, e.clientY, dragging.isTouch);
      const piece = dragging.piece;
      setDragging(null);
      setHoverAnchor(null);

      if (!cell || !game) return;
      if (!canPlacePiece(game.boardState, piece, cell.row, cell.col)) {
        SoundFX.error(soundEnabled);
        return;
      }

      try {
        SoundFX.place(soundEnabled);
        const { data } = await api.post(`/block-blast/${game.gameId}/place`, {
          pieceId: piece.id,
          row: cell.row,
          col: cell.col,
        });
        const d = data?.data;
        if (d.clearedRows?.length || d.clearedCols?.length) {
          SoundFX.clear(soundEnabled);
          setClearing({ rows: d.clearedRows || [], cols: d.clearedCols || [] });
          setTimeout(() => setClearing({ rows: [], cols: [] }), 350);
        }
        if (d.diamondsCollected > game.diamondsCollected) {
          SoundFX.diamond(soundEnabled);
        }
        if (d.status === 'COMPLETED') {
          SoundFX.win(soundEnabled);
          fetchLevels();
        }
        setGame(d);
        syncDiamonds(d?.diamonds);
      } catch (err) {
        SoundFX.error(soundEnabled);
        setErrorMsg(getApiError(err, 'Invalid move.'));
      }
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [dragging, game, soundEnabled, fetchLevels, syncDiamonds]);

  const handleStartDrag = (piece, e) => {
    if (!game || game.status !== 'IN_PROGRESS' || activeTool) return;
    const isTouch = e.pointerType === 'touch';
    setDragging({ piece, x: e.clientX, y: e.clientY, isTouch });
  };

  const handleBoardCellClick = async (row, col) => {
    if (!activeTool || !game) return;
    setErrorMsg('');
    try {
      const endpoint = activeTool === 'HAMMER' ? 'hammer' : 'bomb';
      const { data } = await api.post(`/block-blast/${game.gameId}/${endpoint}`, { row, col });
      const d = data?.data;
      setGame(d);
      syncDiamonds(d?.diamonds);
      setActiveTool(null);
      SoundFX.clear(soundEnabled);
      if (d?.status === 'COMPLETED') {
        SoundFX.win(soundEnabled);
        fetchLevels();
      }
    } catch (err) {
      SoundFX.error(soundEnabled);
      setErrorMsg(getApiError(err, 'Tool could not be applied to that cell.'));
      setActiveTool(null);
    }
  };

  const handlePowerUp = async (action) => {
    if (!game || game.status !== 'IN_PROGRESS') return;
    setErrorMsg('');
    try {
      const { data } = await api.post(`/block-blast/${game.gameId}/${action}`);
      const d = data?.data;
      setGame(d);
      syncDiamonds(d?.diamonds);
    } catch (err) {
      setErrorMsg(getApiError(err, `Unable to ${action}.`));
    }
  };

  const handleExit = async () => {
    await exitAppFullscreen();
    onExit?.();
  };

  if (!token) {
    return (
      <div className="min-h-screen bg-[#090a12] flex items-center justify-center p-4">
        <div className="max-w-sm w-full rounded-3xl bg-[#131129] border border-purple-500/25 p-7 text-center space-y-4">
          <h2 className="text-xl font-black text-white">Block Blast</h2>
          <p className="text-xs text-slate-300">Please sign in to play and save your level progress &amp; diamond rewards.</p>
          <div className="flex gap-2 justify-center">
            <Link to="/login" className="rounded-xl bg-amber-400 px-5 py-2.5 text-xs font-extrabold text-slate-950">
              Sign In
            </Link>
            <button
              type="button"
              onClick={handleExit}
              className="rounded-xl bg-white/10 px-4 py-2.5 text-xs font-bold text-white"
            >
              Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  const previewCells =
    dragging && hoverAnchor ? getPreviewCells(dragging.piece, hoverAnchor.row, hoverAnchor.col) : [];
  const previewValid =
    dragging && hoverAnchor && game
      ? canPlacePiece(game.boardState, dragging.piece, hoverAnchor.row, hoverAnchor.col)
      : false;

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0b0a18] via-[#120e29] to-[#090a12] text-white flex flex-col">
      {/* Top Bar */}
      <header className="bg-gradient-to-r from-[#2e1065] via-[#4c1d95] to-[#1e1b4b] border-b border-purple-400/20 px-3 sm:px-5 py-2.5 shadow-lg">
        <div className="mx-auto max-w-3xl flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExit}
              className="rounded-xl bg-white/10 p-2 hover:bg-white/20 transition"
              aria-label="Exit game"
            >
              <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
            </button>
            <button
              type="button"
              onClick={() => {
                fetchLevels();
                setShowLevels(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-2.5 py-2 text-xs font-bold hover:bg-white/20 transition"
            >
              <Grid3X3 className="h-4 w-4 text-purple-200" />
              <span className="hidden sm:inline">Levels</span>
            </button>
          </div>

          <div className="text-center">
            <div className="text-[11px] font-extrabold tracking-widest text-purple-200 uppercase">
              Level #{game?.levelNumber ?? 1}
            </div>
            <div className="flex items-center justify-center gap-2 text-xs font-extrabold">
              <span className="text-amber-300">Score: {game?.score ?? 0}</span>
              <span className="text-cyan-300 inline-flex items-center gap-1">
                <Gem className="h-3.5 w-3.5" /> {game?.diamondsCollected ?? 0}/{game?.diamondTarget ?? 6}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <div className="inline-flex items-center gap-1 rounded-xl bg-black/30 border border-cyan-400/25 px-2.5 py-1.5 text-xs font-extrabold text-cyan-300">
              <Gem className="h-3.5 w-3.5 text-cyan-400" />
              <span>{diamondBalance ?? 0}</span>
            </div>
            <button
              type="button"
              onClick={() => dispatch(toggleSound())}
              className="rounded-xl bg-white/10 p-2 hover:bg-white/20 transition"
              aria-label="Toggle sound"
            >
              {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4 text-slate-400" />}
            </button>
            <button
              type="button"
              onClick={() => setInfoOpen(true)}
              className="rounded-xl bg-white/10 p-2 hover:bg-white/20 transition"
              aria-label="How to play"
            >
              <Info className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Board & Tray */}
      <main className="mx-auto w-full max-w-2xl flex-1 p-3 sm:p-4 flex flex-col justify-between gap-3">
        {errorMsg && (
          <div className="rounded-2xl bg-rose-500/15 border border-rose-400/30 px-4 py-2 text-xs font-bold text-rose-200">
            {errorMsg}
          </div>
        )}

        {activeTool && (
          <div className="rounded-xl bg-amber-400/20 border border-amber-300/40 px-3 py-2 text-center text-xs font-extrabold text-amber-200">
            Tap any occupied cell on the board to use {activeTool}!{' '}
            <button type="button" onClick={() => setActiveTool(null)} className="underline ml-2">
              Cancel
            </button>
          </div>
        )}

        <div className="flex-1 flex flex-col items-center justify-center gap-3">
          {loading ? (
            <div className="py-20 text-sm font-bold text-purple-200">Loading Board...</div>
          ) : (
            <>
              <PuzzleBoard
                board={game?.boardState || []}
                boardRef={boardRef}
                previewCells={previewCells}
                previewValid={previewValid}
                clearingRows={clearing.rows}
                clearingCols={clearing.cols}
                activeTool={activeTool}
                onCellClick={handleBoardCellClick}
              />
              <BlockPieceTray
                pieces={game?.availablePieces || []}
                draggingId={dragging?.piece?.id}
                onStartDrag={handleStartDrag}
              />
            </>
          )}
        </div>

        {/* Bottom Power-ups */}
        <div className="rounded-2xl bg-[#16132d] border border-purple-500/25 p-2.5 sm:p-3 shadow-xl flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-1.5">
            <button
              type="button"
              disabled={!game?.canUndo}
              onClick={() => handlePowerUp('undo')}
              className="inline-flex items-center gap-1 rounded-xl bg-white/10 px-2.5 py-2 text-xs font-bold text-white hover:bg-white/20 disabled:opacity-40"
            >
              <Undo2 className="h-4 w-4" /> Undo
            </button>
            <button
              type="button"
              onClick={() => handlePowerUp('shuffle')}
              className="inline-flex items-center gap-1 rounded-xl bg-white/10 px-2.5 py-2 text-xs font-bold text-white hover:bg-white/20"
            >
              <Shuffle className="h-4 w-4" /> Shuffle
            </button>
            <button
              type="button"
              onClick={() => setActiveTool((t) => (t === 'HAMMER' ? null : 'HAMMER'))}
              className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-2 text-xs font-bold ${
                activeTool === 'HAMMER' ? 'bg-amber-400 text-slate-950' : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              <Hammer className="h-4 w-4" /> Hammer
            </button>
            <button
              type="button"
              onClick={() => setActiveTool((t) => (t === 'BOMB' ? null : 'BOMB'))}
              className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-2 text-xs font-bold ${
                activeTool === 'BOMB' ? 'bg-rose-500 text-white' : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              <Bomb className="h-4 w-4" /> Bomb
            </button>
          </div>

          <button
            type="button"
            onClick={() => startLevel(game?.levelNumber || 1)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-purple-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-purple-500 transition"
          >
            <RotateCcw className="h-4 w-4" /> Restart
          </button>
        </div>
      </main>

      {/* Floating Drag Ghost */}
      {dragging && (
        <div
          className="fixed pointer-events-none z-50"
          style={{
            left: dragging.x,
            top: dragging.isTouch ? dragging.y - 70 : dragging.y,
            transform: 'translate(-50%, -50%) scale(1.1)',
          }}
        >
          <PieceMiniGrid piece={dragging.piece} cellSize={28} />
        </div>
      )}

      {/* Level Completed Modal */}
      {game?.status === 'COMPLETED' && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-3xl bg-[#16132d] border border-emerald-400/35 p-7 text-center space-y-4">
            <Trophy className="mx-auto h-12 w-12 text-amber-400" />
            <h2 className="text-2xl font-black text-white">Level #{game.levelNumber} Complete!</h2>
            <div className="rounded-2xl bg-emerald-500/15 border border-emerald-400/25 p-4 text-xs space-y-1.5 text-emerald-100">
              <div>
                Score: <strong className="text-emerald-300">{game.score}</strong> • Diamonds:{' '}
                <strong className="text-cyan-300">{game.diamondsCollected}/{game.diamondTarget}</strong>
              </div>
              {game.diamondsEarned > 0 && (
                <div className="font-extrabold text-cyan-300">+{game.diamondsEarned} Diamonds Earned!</div>
              )}
            </div>
            {game.levelNumber < 300 ? (
              <button
                type="button"
                onClick={() => startLevel(game.levelNumber + 1)}
                className="w-full rounded-xl bg-emerald-500 py-3 text-sm font-black text-slate-950 hover:bg-emerald-400"
              >
                Next Level
              </button>
            ) : (
              <div className="text-xs font-bold text-amber-300">All 300 levels completed!</div>
            )}
            <div className="grid grid-cols-2 gap-2">
              <button type="button" onClick={() => startLevel(game.levelNumber)} className="rounded-xl bg-white/10 py-2.5 text-xs font-bold text-white">
                Replay
              </button>
              <button type="button" onClick={handleExit} className="rounded-xl bg-white/10 py-2.5 text-xs font-bold text-white">
                Exit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Game Over Modal */}
      {game?.status === 'GAME_OVER' && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="w-full max-w-sm rounded-3xl bg-[#16132d] border border-rose-500/35 p-7 text-center space-y-4">
            <h2 className="text-2xl font-black text-rose-400">No Moves Left!</h2>
            <p className="text-xs text-slate-300">Score: {game.score} • Try again to reach the diamond target.</p>
            <button type="button" onClick={() => startLevel(game.levelNumber)} className="w-full rounded-xl bg-purple-600 py-3 text-sm font-bold text-white">
              Retry Level
            </button>
            <button type="button" onClick={handleExit} className="w-full rounded-xl bg-white/10 py-2.5 text-xs font-bold text-white">
              Exit
            </button>
          </div>
        </div>
      )}

      {/* Levels Picker Modal */}
      {showLevels && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4" onClick={() => setShowLevels(false)}>
          <div
            className="w-full max-w-md max-h-[80vh] overflow-y-auto rounded-3xl bg-[#16132d] border border-purple-500/30 p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black text-white">Select Level (1–60)</h3>
              <button type="button" onClick={() => setShowLevels(false)} className="rounded-lg bg-white/10 p-1.5">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {(levelsData?.levels || []).map((lvl) => (
                <button
                  key={lvl.levelNumber}
                  type="button"
                  disabled={!lvl.unlocked}
                  onClick={() => {
                    setShowLevels(false);
                    startLevel(lvl.levelNumber);
                  }}
                  className={`rounded-xl py-2 text-xs font-extrabold flex flex-col items-center justify-center gap-0.5 border transition ${
                    lvl.levelNumber === game?.levelNumber
                      ? 'bg-purple-600 border-purple-300 text-white'
                      : lvl.completed
                        ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200'
                        : lvl.unlocked
                          ? 'bg-white/10 border-white/15 text-white hover:bg-white/20'
                          : 'bg-black/30 border-white/5 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  {lvl.unlocked ? lvl.levelNumber : <Lock className="h-3.5 w-3.5" />}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Info Modal */}
      {infoOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4" onClick={() => setInfoOpen(false)}>
          <div
            className="w-full max-w-sm rounded-3xl bg-[#16132d] border border-purple-500/30 p-6 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-black text-white">How to Play Block Blast</h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              Drag any of the 3 pieces onto the 8×8 board. Fill complete rows or columns to blast them clear and collect sparkling diamonds. Use Undo, Shuffle, Hammer, or Bomb anytime!
            </p>
            <button type="button" onClick={() => setInfoOpen(false)} className="w-full rounded-xl bg-purple-600 py-2.5 text-xs font-bold text-white">
              Got It
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
