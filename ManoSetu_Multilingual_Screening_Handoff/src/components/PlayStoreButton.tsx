import React from 'react';
import { MANOSETU_PLAY_STORE_URL } from '../config/constants';

export { MANOSETU_PLAY_STORE_URL };

interface PlayStoreButtonProps {
  className?: string;
  variant?: 'badge' | 'card' | 'compact';
}

export const PlayStoreButton: React.FC<PlayStoreButtonProps> = ({
  className = '',
  variant = 'badge',
}) => {
  if (variant === 'card') {
    return (
      <div
        className={`bg-gradient-to-br from-[#003844] to-[#001f26] text-white rounded-3xl p-5 sm:p-6 border border-[#20a7c1]/40 shadow-xl shadow-[#003844]/20 flex flex-col sm:flex-row items-center justify-between gap-4 ${className}`}
      >
        <div className="flex items-center gap-4 text-center sm:text-left">
          <div className="w-13 h-13 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center shrink-0 border border-white/15 p-2 shadow-inner">
            <svg className="w-8 h-8" viewBox="0 0 512 512" fill="none">
              <path
                d="M96 52.8C96 46.1 99.6 39.9 105.4 36.6C111.2 33.3 118.4 33.4 124.1 36.9L426.3 226.7C431.5 230 434.7 235.8 434.7 242C434.7 248.2 431.5 254 426.3 257.3L124.1 447.1C118.4 450.6 111.2 450.7 105.4 447.4C99.6 444.1 96 437.9 96 431.2V52.8Z"
                fill="url(#playGradCard)"
              />
              <defs>
                <linearGradient
                  id="playGradCard"
                  x1="96"
                  y1="34"
                  x2="434"
                  y2="257"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop stopColor="#00E676" />
                  <stop offset="0.35" stopColor="#00D2FF" />
                  <stop offset="0.7" stopColor="#FFD000" />
                  <stop offset="1" stopColor="#FF3B30" />
                </linearGradient>
              </defs>
            </svg>
          </div>
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#20a7c1]/20 text-[#abedff] text-[11px] font-bold tracking-wide uppercase mb-1">
              <span className="material-symbols-outlined text-xs">stars</span>
              More Content &amp; Daily Guidance
            </div>
            <h3 className="font-display font-bold text-base sm:text-lg text-white">
              Download the ManoSetu App
            </h3>
            <p className="text-xs sm:text-sm text-[#abedff]/80 max-w-md">
              Access age-appropriate home stimulation games, developmental milestones, and expert parenting content.
            </p>
          </div>
        </div>

        <a
          href={MANOSETU_PLAY_STORE_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Download ManoSetu App on Google Play Store"
          className="shrink-0 bg-white hover:bg-[#abedff] text-[#001f26] font-display font-bold text-sm px-6 py-3.5 rounded-2xl transition-all shadow-md active:scale-95 flex items-center gap-2.5 group no-underline"
        >
          <svg
            className="w-5 h-5 transition-transform group-hover:scale-110"
            viewBox="0 0 24 24"
            fill="none"
          >
            <path
              d="M3.609 1.814L13.793 12 3.61 22.186A2.215 2.215 0 0 1 3 20.615V3.385c0-.62.233-1.187.609-1.571z"
              fill="#00D2FF"
            />
            <path
              d="M17.186 8.607L4.415.753A2.217 2.217 0 0 0 3.61 1.814L13.793 12l3.393-3.393z"
              fill="#00E676"
            />
            <path
              d="M3.61 22.186c.245.228.536.388.805.474l12.771-7.854L13.793 12 3.61 22.186z"
              fill="#FF3B30"
            />
            <path
              d="M21.196 11.085l-4.01-2.478L13.793 12l3.393 3.393 4.01-2.478c.95-.586.95-1.542 0-2.228v-.002z"
              fill="#FFD000"
            />
          </svg>
          <div className="text-left leading-tight">
            <div className="text-[10px] uppercase font-bold tracking-wider opacity-75">
              Get it on
            </div>
            <div className="text-xs font-black">Google Play</div>
          </div>
        </a>
      </div>
    );
  }

  if (variant === 'compact') {
    return (
      <a
        href={MANOSETU_PLAY_STORE_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Download ManoSetu App on Google Play Store"
        className={`inline-flex items-center gap-2.5 bg-[#001f26] hover:bg-[#003844] text-white px-4 py-2 rounded-xl border border-white/15 transition-all shadow-sm active:scale-95 no-underline ${className}`}
      >
        <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none">
          <path
            d="M3.609 1.814L13.793 12 3.61 22.186A2.215 2.215 0 0 1 3 20.615V3.385c0-.62.233-1.187.609-1.571z"
            fill="#00D2FF"
          />
          <path
            d="M17.186 8.607L4.415.753A2.217 2.217 0 0 0 3.61 1.814L13.793 12l3.393-3.393z"
            fill="#00E676"
          />
          <path
            d="M3.61 22.186c.245.228.536.388.805.474l12.771-7.854L13.793 12 3.61 22.186z"
            fill="#FF3B30"
          />
          <path
            d="M21.196 11.085l-4.01-2.478L13.793 12l3.393 3.393 4.01-2.478c.95-.586.95-1.542 0-2.228v-.002z"
            fill="#FFD000"
          />
        </svg>
        <div className="text-left leading-none">
          <span className="text-[9px] uppercase tracking-wider text-gray-300 block">
            Get it on
          </span>
          <span className="text-xs font-bold text-white block">Google Play</span>
        </div>
      </a>
    );
  }

  // Default standard Google Play Store badge link
  return (
    <a
      href={MANOSETU_PLAY_STORE_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Download ManoSetu App on Google Play Store"
      className={`group relative inline-flex items-center gap-3 bg-[#0a0f12] hover:bg-[#001f26] text-white px-5 py-3 rounded-2xl border border-white/15 transition-all shadow-md shadow-black/20 hover:shadow-lg active:scale-95 no-underline ${className}`}
    >
      <svg
        className="w-6 h-6 shrink-0 transition-transform group-hover:scale-110"
        viewBox="0 0 24 24"
        fill="none"
      >
        <path
          d="M3.609 1.814L13.793 12 3.61 22.186A2.215 2.215 0 0 1 3 20.615V3.385c0-.62.233-1.187.609-1.571z"
          fill="#00D2FF"
        />
        <path
          d="M17.186 8.607L4.415.753A2.217 2.217 0 0 0 3.61 1.814L13.793 12l3.393-3.393z"
          fill="#00E676"
        />
        <path
          d="M3.61 22.186c.245.228.536.388.805.474l12.771-7.854L13.793 12 3.61 22.186z"
          fill="#FF3B30"
        />
        <path
          d="M21.196 11.085l-4.01-2.478L13.793 12l3.393 3.393 4.01-2.478c.95-.586.95-1.542 0-2.228v-.002z"
          fill="#FFD000"
        />
      </svg>
      <div className="text-left leading-tight">
        <span className="text-[10px] uppercase font-bold tracking-widest text-slate-300 block">
          GET IT ON
        </span>
        <span className="text-sm font-bold text-white tracking-wide block">
          Google Play
        </span>
      </div>
    </a>
  );
};
