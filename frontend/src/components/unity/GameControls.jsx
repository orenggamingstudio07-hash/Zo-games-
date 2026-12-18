import { Volume2, VolumeX, RotateCcw, LogOut } from 'lucide-react';
import { GameFullscreen } from './GameFullscreen';

export function GameControls({
  soundEnabled,
  onToggleSound,
  onRestart,
  onExit,
  isFullscreen,
  fullscreenSupported,
  onToggleFullscreen,
  disabled = false,
}) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <button
        type="button"
        onClick={onToggleSound}
        aria-label={soundEnabled ? 'Mute Game' : 'Unmute Game'}
        title={soundEnabled ? 'Mute' : 'Unmute'}
        className="inline-flex items-center gap-1.5 rounded-xl bg-pv-card border border-pv-border p-2 sm:px-3 sm:py-2 text-xs font-bold text-white hover:bg-pv-cardHover transition"
      >
        {soundEnabled ? <Volume2 className="h-4 w-4 text-pv-gold" /> : <VolumeX className="h-4 w-4 text-pv-muted" />}
        <span className="hidden sm:inline">{soundEnabled ? 'Sound On' : 'Muted'}</span>
      </button>

      <GameFullscreen
        isFullscreen={isFullscreen}
        supported={fullscreenSupported}
        onToggle={onToggleFullscreen}
      />

      <button
        type="button"
        disabled={disabled}
        onClick={onRestart}
        aria-label="Restart Game"
        title="Restart"
        className="inline-flex items-center gap-1.5 rounded-xl bg-pv-card border border-pv-border p-2 sm:px-3 sm:py-2 text-xs font-bold text-white hover:bg-pv-cardHover disabled:opacity-50 transition"
      >
        <RotateCcw className="h-4 w-4 text-pv-diamond" />
        <span className="hidden sm:inline">Restart</span>
      </button>

      <button
        type="button"
        onClick={onExit}
        aria-label="Exit Game"
        title="Exit"
        className="inline-flex items-center gap-1.5 rounded-xl bg-red-500/20 border border-red-500/40 p-2 sm:px-3 sm:py-2 text-xs font-bold text-red-200 hover:bg-red-500/30 transition"
      >
        <LogOut className="h-4 w-4" />
        <span className="hidden sm:inline">Exit</span>
      </button>
    </div>
  );
}
