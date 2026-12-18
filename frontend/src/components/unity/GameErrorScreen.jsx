import { AlertTriangle, RotateCcw, ArrowLeft } from 'lucide-react';

export function GameErrorScreen({ title = 'Unable to Load Game', message, onRetry, onBack }) {
  return (
    <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-pv-bg/95 p-6 text-center">
      <div className="rounded-full bg-red-500/15 border border-red-500/40 p-4 mb-4">
        <AlertTriangle className="h-8 w-8 text-red-400" />
      </div>
      <h3 className="font-gaming text-xl font-extrabold text-white uppercase">{title}</h3>
      <p className="text-xs text-pv-muted max-w-sm mt-2 leading-relaxed">
        {message || 'An unexpected error occurred while initializing the Unity WebGL player.'}
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3 mt-6">
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-2 rounded-xl bg-pv-green px-5 py-2.5 text-xs font-extrabold text-pv-bg hover:brightness-110"
          >
            <RotateCcw className="h-4 w-4" /> Retry Loading
          </button>
        )}
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 rounded-xl bg-pv-card border border-pv-border px-5 py-2.5 text-xs font-bold text-white hover:bg-pv-cardHover"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Lobby
          </button>
        )}
      </div>
    </div>
  );
}
