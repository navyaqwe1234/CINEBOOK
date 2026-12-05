import React from 'react';

const STARS = [
  { top: '10%', left: '8%', size: 'w-1 h-1', opacity: 'opacity-40' },
  { top: '22%', left: '88%', size: 'w-1.5 h-1.5', opacity: 'opacity-50' },
  { top: '38%', left: '15%', size: 'w-1 h-1', opacity: 'opacity-30' },
  { top: '55%', left: '82%', size: 'w-1 h-1', opacity: 'opacity-40' },
  { top: '72%', left: '12%', size: 'w-1.5 h-1.5', opacity: 'opacity-50' },
  { top: '84%', left: '90%', size: 'w-1 h-1', opacity: 'opacity-35' },
  { top: '16%', left: '68%', size: 'w-0.5 h-0.5', opacity: 'opacity-60' },
  { top: '64%', left: '26%', size: 'w-0.5 h-0.5', opacity: 'opacity-50' },
];

const AuthFrame = ({ badgeText = 'CINEBOOK MEMBER ACCESS', title = 'CineBook', subtitle, children }) => {
  return (
    <div className="relative min-h-screen flex items-center justify-center px-4 py-8 overflow-hidden bg-[#040814]">
      {/* Cosmic Radial Ambient Background */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,rgba(6,182,212,0.14),rgba(4,8,20,0.96)_62%)]" />

      {/* Subtle Starfield Dots */}
      {STARS.map((s, idx) => (
        <span
          key={idx}
          style={{ top: s.top, left: s.left }}
          className={`pointer-events-none absolute ${s.size} rounded-full bg-cyan-200 ${s.opacity} animate-pulse`}
        />
      ))}

      {/* Main Centered Frame */}
      <div className="relative z-10 w-full max-w-[430px] rounded-2xl bg-[#08101f]/90 backdrop-blur-xl border border-cyan-500/20 px-7 py-7 shadow-[0_0_55px_rgba(6,182,212,0.14)]">
        {/* Four Glowing Corner Brackets */}
        <span className="pointer-events-none absolute -top-[1px] -left-[1px] w-5 h-5 border-t-2 border-l-2 border-cyan-400 rounded-tl-xl" />
        <span className="pointer-events-none absolute -top-[1px] -right-[1px] w-5 h-5 border-t-2 border-r-2 border-cyan-400 rounded-tr-xl" />
        <span className="pointer-events-none absolute -bottom-[1px] -left-[1px] w-5 h-5 border-b-2 border-l-2 border-cyan-400 rounded-bl-xl" />
        <span className="pointer-events-none absolute -bottom-[1px] -right-[1px] w-5 h-5 border-b-2 border-r-2 border-cyan-400 rounded-br-xl" />

        {/* Brand Icon Badge */}
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-11 h-11 rounded-xl bg-[#0d1b31] border border-cyan-400/40 flex items-center justify-center shadow-[0_0_24px_rgba(34,211,238,0.28)] mb-3.5">
            <svg className="w-6 h-6 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 5v2m0 4v2m0 4v2M5 5h14a2 2 0 012 2v3a2 2 0 00-2 2 2 2 0 002 2v3a2 2 0 01-2 2H5a2 2 0 01-2-2v-3a2 2 0 002-2 2 2 0 00-2-2V7a2 2 0 012-2z"
              />
            </svg>
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-400/30 text-[10px] font-bold tracking-[0.16em] uppercase text-cyan-300 mb-2.5">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
            <span>{badgeText}</span>
          </div>

          <h1 className="text-2xl font-extrabold text-white tracking-tight">{title}</h1>
          {subtitle && <p className="text-xs text-slate-400 mt-1">{subtitle}</p>}
        </div>

        {children}
      </div>
    </div>
  );
};

export default AuthFrame;
