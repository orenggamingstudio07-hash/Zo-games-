export function NavHomeIcon({ className = 'h-7 w-7' }) {
  return (
    <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
      <circle cx="18" cy="18" r="13" fill="none" stroke="#FFFFFF" strokeWidth="4.5" />
      <path d="M16 12.5 L22.5 18 L16 23.5" fill="none" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function NavAstroIcon({ className = 'h-7 w-7' }) {
  return (
    <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="astroSun" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFE57F" />
          <stop offset="100%" stopColor="#D97706" />
        </radialGradient>
      </defs>
      <circle cx="18" cy="16" r="11" fill="url(#astroSun)" opacity="0.3" />
      <circle cx="18" cy="16" r="9.5" fill="none" stroke="#FBBF24" strokeWidth="1.5" strokeDasharray="2 2" />
      <circle cx="18" cy="11.5" r="3" fill="#FDE68A" />
      <path d="M12.5 23 C12.5 18.5 15 16 18 16 C21 16 23.5 18.5 23.5 23 Z" fill="#F59E0B" />
      <path d="M10.5 24.5 Q18 27 25.5 24.5" fill="none" stroke="#FBBF24" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export function NavChatIcon({ className = 'h-7 w-7' }) {
  return (
    <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="chatBlue" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#60A5FA" />
          <stop offset="100%" stopColor="#1D4ED8" />
        </linearGradient>
      </defs>
      <rect x="6" y="7" width="24" height="19" rx="5" fill="url(#chatBlue)" stroke="#93C5FD" strokeWidth="1" />
      <polygon points="12,25 12,31 19,25" fill="#1D4ED8" />
      <line x1="11" y1="13" x2="25" y2="13" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
      <line x1="11" y1="17" x2="25" y2="17" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
      <line x1="11" y1="21" x2="19" y2="21" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function NavGamesIcon({ className = 'h-7 w-7' }) {
  return (
    <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="padBlue" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#93C5FD" />
          <stop offset="100%" stopColor="#2563EB" />
        </linearGradient>
      </defs>
      <path d="M10 12 C6.5 12 4.5 16 4 22 C3.7 25.5 6 27 8.5 25 L12 21.5 H24 L27.5 25 C30 27 32.3 25.5 32 22 C31.5 16 29.5 12 26 12 Z" fill="url(#padBlue)" stroke="#DBEAFE" strokeWidth="1" />
      <path d="M10 15.5 V20.5 M7.5 18 H12.5" stroke="#1E3A8A" strokeWidth="2" strokeLinecap="round" />
      <circle cx="24" cy="16" r="1.3" fill="#FACC15" />
      <circle cx="26.5" cy="18.2" r="1.3" fill="#4ADE80" />
      <circle cx="21.5" cy="18.2" r="1.3" fill="#F43F5E" />
      <circle cx="24" cy="20.4" r="1.3" fill="#38BDF8" />
    </svg>
  );
}

export function NavTvIcon({ className = 'h-7 w-7' }) {
  return (
    <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="tvRed" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FB923C" />
          <stop offset="100%" stopColor="#DC2626" />
        </linearGradient>
      </defs>
      <path d="M13 6 L18 11 L23 6" fill="none" stroke="#FDBA74" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="6" y="11" width="24" height="17" rx="4" fill="url(#tvRed)" stroke="#FED7AA" strokeWidth="1" />
      <rect x="9" y="14" width="14" height="11" rx="2.5" fill="#F8FAFC" />
      <circle cx="26.2" cy="16.5" r="1.4" fill="#FEF08A" />
      <circle cx="26.2" cy="21" r="1.4" fill="#FEF08A" />
      <line x1="10" y1="28" x2="9" y2="30.5" stroke="#991B1B" strokeWidth="2" strokeLinecap="round" />
      <line x1="26" y1="28" x2="27" y2="30.5" stroke="#991B1B" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function NavDiamondIcon({ className = 'h-6 w-6' }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <polygon points="7,6 25,6 30,13 16,28 2,13" fill="#38BDF8" />
      <polygon points="7,6 16,13 2,13" fill="#BAE6FD" />
      <polygon points="16,6 25,6 16,13" fill="#7DD3FC" />
      <polygon points="2,13 16,13 16,28" fill="#0284C7" />
      <polygon points="16,13 30,13 16,28" fill="#0369A1" />
      <polygon points="16,6 22,13 16,13 10,13" fill="#E0F2FE" />
    </svg>
  );
}

export function NavPassBadge() {
  return (
    <div className="relative flex flex-col items-center">
      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 border-2 border-pv-gold shadow-md">
        <span className="font-gaming text-sm font-black text-white drop-shadow">PV</span>
      </div>
      <span className="-mt-1.5 rounded-full bg-gradient-to-r from-[#2e0b4f] to-[#581A83] px-2 py-[1px] text-[8px] font-black tracking-wider text-pv-gold border border-pv-gold/80 shadow">
        PV PASS
      </span>
    </div>
  );
}
