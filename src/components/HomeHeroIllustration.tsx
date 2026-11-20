import React from 'react';

/**
 * Parent-friendly SVG vector illustration for the ManoSetu Home Hero.
 * Communicates: OBSERVATION → UNDERSTANDING → PROFESSIONAL REVIEW → REPORT
 * Purely non-clinical, warm, modern, and aligned with ManoSetu brand colors.
 */
export const HomeHeroIllustration: React.FC = () => {
  return (
    <div className="w-full max-w-2xl mx-auto my-6 px-2">
      <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-4 sm:p-6 border border-[#f9dec0] shadow-[0_6px_28px_rgba(29,166,194,0.08)]">
        {/* Visual 4-Step Diagram */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 relative">
          {/* Step 1: Observation */}
          <div className="flex flex-col items-center text-center p-3 rounded-2xl bg-[#fff8f4] border border-[#f9dec0]/80 group hover:border-[#20a7c1] transition-all">
            <div className="w-12 h-12 rounded-2xl bg-[#abedff]/40 text-[#006879] flex items-center justify-center mb-2 shadow-xs group-hover:scale-105 transition-transform">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
                <path d="M11 8v6M8 11h6" stroke="#20a7c1" />
              </svg>
            </div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#006879] bg-[#abedff]/30 px-2 py-0.5 rounded-full mb-1">
              Step 1
            </span>
            <p className="font-display font-bold text-xs sm:text-sm text-[#1b1c1c] mb-0.5">
              Observation
            </p>
            <p className="text-[11px] text-[#6d797d] leading-tight">
              Everyday home moments
            </p>
          </div>

          {/* Step 2: Understanding */}
          <div className="flex flex-col items-center text-center p-3 rounded-2xl bg-[#fff8f4] border border-[#f9dec0]/80 group hover:border-[#20a7c1] transition-all">
            <div className="w-12 h-12 rounded-2xl bg-[#ffebd5] text-[#783d01] flex items-center justify-center mb-2 shadow-xs group-hover:scale-105 transition-transform">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="7" height="7" rx="1.5" />
                <rect x="14" y="3" width="7" height="7" rx="1.5" fill="#ffab69" fillOpacity="0.4" />
                <rect x="14" y="14" width="7" height="7" rx="1.5" />
                <rect x="3" y="14" width="7" height="7" rx="1.5" fill="#20a7c1" fillOpacity="0.4" />
              </svg>
            </div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#783d01] bg-[#ffe4c6] px-2 py-0.5 rounded-full mb-1">
              Step 2
            </span>
            <p className="font-display font-bold text-xs sm:text-sm text-[#1b1c1c] mb-0.5">
              Structured
            </p>
            <p className="text-[11px] text-[#6d797d] leading-tight">
              Organized milestones
            </p>
          </div>

          {/* Step 3: Professional Review */}
          <div className="flex flex-col items-center text-center p-3 rounded-2xl bg-[#fff8f4] border border-[#f9dec0]/80 group hover:border-[#006879] transition-all">
            <div className="w-12 h-12 rounded-2xl bg-[#006879]/10 text-[#006879] flex items-center justify-center mb-2 shadow-xs group-hover:scale-105 transition-transform">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <polyline points="16 11 18 13 22 9" stroke="#2d6952" strokeWidth="2.5" />
              </svg>
            </div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#006879] bg-[#abedff]/40 px-2 py-0.5 rounded-full mb-1">
              Step 3
            </span>
            <p className="font-display font-bold text-xs sm:text-sm text-[#1b1c1c] mb-0.5">
              Specialist Review
            </p>
            <p className="text-[11px] text-[#6d797d] leading-tight">
              Human clinical care
            </p>
          </div>

          {/* Step 4: Report */}
          <div className="flex flex-col items-center text-center p-3 rounded-2xl bg-[#fff8f4] border border-[#f9dec0]/80 group hover:border-[#2d6952] transition-all">
            <div className="w-12 h-12 rounded-2xl bg-[#b1f0d2]/40 text-[#003927] flex items-center justify-center mb-2 shadow-xs group-hover:scale-105 transition-transform">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" stroke="#2d6952" />
                <line x1="16" y1="17" x2="8" y2="17" stroke="#2d6952" />
                <polyline points="10 9 9 9 8 9" />
              </svg>
            </div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#003927] bg-[#b1f0d2] px-2 py-0.5 rounded-full mb-1">
              Step 4
            </span>
            <p className="font-display font-bold text-xs sm:text-sm text-[#1b1c1c] mb-0.5">
              Clear Guidance
            </p>
            <p className="text-[11px] text-[#6d797d] leading-tight">
              Affirmative home report
            </p>
          </div>
        </div>

        {/* Metaphor tagline */}
        <div className="mt-3.5 pt-3 border-t border-[#f9dec0]/60 flex items-center justify-center gap-2 text-center text-xs text-[#783d01] font-semibold">
          <span className="material-symbols-outlined text-sm text-[#ffab69]">extension</span>
          <span>"Every observation is one piece of the bigger picture."</span>
        </div>
      </div>
    </div>
  );
};
