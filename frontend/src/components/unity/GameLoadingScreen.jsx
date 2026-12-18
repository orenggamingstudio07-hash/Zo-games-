export function GameLoadingScreen({ gameName, progress = 0, statusText = 'Loading Unity WebGL...' }) {
  const clamped = Math.max(0, Math.min(100, Math.round(progress)));

  return (
    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-gradient-to-b from-pv-surface to-pv-bg p-6 text-center">
      <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-pv-purple to-pv-pink flex items-center justify-center shadow-[0_0_24px_rgba(139,32,232,0.55)] mb-4 animate-pulse">
        <span className="font-gaming text-2xl font-extrabold text-pv-gold">PV</span>
      </div>
      <h3 className="font-gaming text-xl font-extrabold text-white uppercase tracking-wide">{gameName}</h3>
      <p className="text-xs text-pv-muted mt-1 mb-5">{statusText}</p>

      <div className="w-full max-w-xs h-3 rounded-full bg-pv-card border border-pv-border overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-pv-purple via-pv-pink to-pv-gold transition-all duration-200"
          style={{ width: `${clamped}%` }}
        />
      </div>
      <div className="mt-2 text-xs font-bold tabular-nums text-pv-gold">{clamped}%</div>
    </div>
  );
}
