import { Swords } from 'lucide-react';

export function SideShowModal({ sideShow, myUserId, busy, onRespond }) {
  if (!sideShow || sideShow.status !== 'PENDING' || sideShow.toUserId !== myUserId) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
      <div className="w-full max-w-sm rounded-3xl bg-[#16132d] border border-purple-500/40 p-6 text-center space-y-4">
        <Swords className="mx-auto h-10 w-10 text-amber-400" />
        <h3 className="text-lg font-black text-white">Side Show Request</h3>
        <p className="text-xs text-slate-300">
          <strong className="text-white">{sideShow.fromUsername}</strong> challenges you to a Side Show. Accept to compare hands (loser packs).
        </p>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => onRespond(true)}
            className="rounded-xl bg-emerald-500 py-2.5 text-xs font-black text-slate-950 hover:bg-emerald-400"
          >
            Accept
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => onRespond(false)}
            className="rounded-xl bg-rose-600 py-2.5 text-xs font-bold text-white hover:bg-rose-500"
          >
            Reject
          </button>
        </div>
      </div>
    </div>
  );
}
