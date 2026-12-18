import { Trophy, Gem, Clock, Award, RotateCcw, ArrowLeft, ShieldAlert } from 'lucide-react';

export function GameResultModal({ result, onPlayAgain, onBackToLobby }) {
  if (!result) return null;

  const isWin = result.result === 'WIN' || result.result === 'GAME_COMPLETED';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-3xl bg-pv-surface border border-pv-gold/50 p-6 shadow-2xl space-y-5">
        <div className="text-center space-y-1">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-pv-purple to-pv-pink border border-pv-gold shadow-lg">
            <Trophy className="h-7 w-7 text-pv-gold" />
          </div>
          <h2 className="font-gaming text-2xl font-extrabold uppercase text-pv-gold pt-2">
            {isWin ? 'VICTORY!' : 'GAME OVER'}
          </h2>
          <p className="text-xs text-pv-muted">
            {result.playerName} • {result.gameName}
          </p>
        </div>

        {result.practiceMode && (
          <div className="flex items-start gap-2 rounded-2xl bg-amber-500/10 border border-amber-400/30 p-3 text-[11px] text-amber-200">
            <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5 text-amber-400" />
            <span>
              Practice Mode: Scores are saved to your personal history, while competitive rankings and diamond rewards require server-side verification.
            </span>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3 text-center">
          <div className="rounded-2xl bg-pv-card border border-pv-border p-3">
            <div className="text-[11px] text-pv-muted">Final Score</div>
            <div className="font-gaming text-2xl font-extrabold text-white tabular-nums">{result.score ?? 0}</div>
          </div>
          <div className="rounded-2xl bg-pv-card border border-pv-border p-3">
            <div className="text-[11px] text-pv-muted">Level Reached</div>
            <div className="font-gaming text-2xl font-extrabold text-pv-gold tabular-nums">{result.level ?? 1}</div>
          </div>
          <div className="rounded-2xl bg-pv-card border border-pv-border p-3">
            <div className="flex items-center justify-center gap-1 text-[11px] text-pv-muted">
              <Clock className="h-3.5 w-3.5" /> Time Played
            </div>
            <div className="text-base font-bold text-white tabular-nums mt-0.5">{result.durationSeconds ?? 0}s</div>
          </div>
          <div className="rounded-2xl bg-pv-card border border-pv-border p-3">
            <div className="flex items-center justify-center gap-1 text-[11px] text-pv-muted">
              <Award className="h-3.5 w-3.5" /> Personal Best
            </div>
            <div className="text-base font-bold text-pv-green tabular-nums mt-0.5">{result.personalBest ?? result.score ?? 0}</div>
          </div>
        </div>

        <div className="flex items-center justify-between rounded-2xl bg-pv-card border border-pv-border px-4 py-3 text-xs">
          <div>
            <span className="text-pv-muted">Leaderboard Rank: </span>
            <span className="font-bold text-white">
              {result.leaderboardPosition ? `#${result.leaderboardPosition}` : 'Unranked (Practice)'}
            </span>
          </div>
          <div className="flex items-center gap-1.5 font-extrabold text-pv-diamond">
            <Gem className="h-4 w-4" />
            <span>+{result.rewardedDiamonds ?? 0}</span>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={onPlayAgain}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl bg-pv-green py-3 text-xs font-extrabold uppercase text-pv-bg hover:brightness-110"
          >
            <RotateCcw className="h-4 w-4" /> Play Again
          </button>
          <button
            type="button"
            onClick={onBackToLobby}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-2xl bg-pv-card border border-pv-border py-3 text-xs font-bold uppercase text-white hover:bg-pv-cardHover"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Lobby
          </button>
        </div>
      </div>
    </div>
  );
}
