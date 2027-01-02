export function ActionHistory({ log = [] }) {
  if (!log.length) return null;
  return (
    <div className="rounded-xl bg-black/35 border border-white/10 px-3 py-2 text-[11px] text-slate-300 max-h-24 overflow-y-auto space-y-0.5">
      {log.slice(-5).map((entry, idx) => (
        <div key={idx} className="truncate">
          • {entry}
        </div>
      ))}
    </div>
  );
}
