import React from 'react';

/**
 * Reusable background element featuring scattered, softly floating ManoSetu puzzle shapes.
 * Metaphor: "Every observation is one piece of the bigger picture."
 * Kept strictly within 5-12% opacity, non-interactive, and fully respects prefers-reduced-motion.
 */
export const PuzzleBackground: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden select-none"
    >
      {/* Piece 1: Top-Left (Deep Teal) */}
      <div className="absolute -top-4 -left-4 sm:top-10 sm:left-8 opacity-[0.08] animate-puzzle-float-1">
        <svg width="130" height="130" viewBox="0 0 100 100" fill="#006879">
          <path d="M20 20 H40 C40 10, 60 10, 60 20 H80 V40 C90 40, 90 60, 80 60 V80 H60 C60 70, 40 70, 40 80 H20 V60 C30 60, 30 40, 20 40 Z" />
        </svg>
      </div>

      {/* Piece 2: Top-Right (Bright Cyan) */}
      <div className="absolute top-12 right-2 sm:top-20 sm:right-16 opacity-[0.09] animate-puzzle-float-2">
        <svg width="140" height="140" viewBox="0 0 100 100" fill="#20a7c1">
          <path d="M20 20 H40 C30 30, 30 50, 40 60 H20 V80 H40 C50 70, 70 70, 80 80 H80 V60 C70 50, 70 30, 80 20 H60 C50 30, 30 30, 20 20 Z" />
        </svg>
      </div>

      {/* Piece 3: Mid-Left (Accent Orange) */}
      <div className="absolute top-1/3 -left-6 sm:left-10 opacity-[0.07] animate-puzzle-drift">
        <svg width="105" height="105" viewBox="0 0 100 100" fill="#ffab69">
          <path d="M25 25 H45 C45 35, 65 35, 65 25 H75 V45 C85 45, 85 65, 75 65 V75 H55 C55 85, 35 85, 35 75 H25 V55 C15 55, 15 35, 25 35 Z" />
        </svg>
      </div>

      {/* Piece 4: Mid-Center Floating Accent (Soft Cyan) */}
      <div className="hidden md:block absolute top-2/5 left-1/2 -translate-x-1/2 opacity-[0.05] animate-puzzle-float-2">
        <svg width="120" height="120" viewBox="0 0 100 100" fill="#20a7c1">
          <path d="M20 20 H45 C45 10, 65 10, 65 20 H80 V45 C90 45, 90 65, 80 65 V80 H55 C55 90, 35 90, 35 80 H20 V55 C10 55, 10 35, 20 35 Z" />
        </svg>
      </div>

      {/* Piece 5: Mid-Right (Deep Teal) */}
      <div className="absolute top-1/2 -right-10 sm:right-10 opacity-[0.07] animate-puzzle-float-1">
        <svg width="150" height="150" viewBox="0 0 100 100" fill="#006879">
          <path d="M20 20 H40 C40 10, 60 10, 60 20 H80 V40 C70 50, 70 70, 80 80 H60 C60 90, 40 90, 40 80 H20 V60 C10 50, 10 30, 20 20 Z" />
        </svg>
      </div>

      {/* Piece 6: Lower-Left (Peach / Warm Orange) */}
      <div className="absolute bottom-28 left-4 sm:left-24 opacity-[0.08] animate-puzzle-float-2">
        <svg width="115" height="115" viewBox="0 0 100 100" fill="#ffab69">
          <path d="M20 20 H40 C40 30, 60 30, 60 20 H80 V40 C90 40, 90 60, 80 60 V80 H60 C50 70, 30 70, 20 80 V60 C10 60, 10 40, 20 40 Z" />
        </svg>
      </div>

      {/* Piece 7: Bottom-Right (Bright Cyan) */}
      <div className="absolute -bottom-6 right-4 sm:bottom-16 sm:right-24 opacity-[0.08] animate-puzzle-drift">
        <svg width="135" height="135" viewBox="0 0 100 100" fill="#20a7c1">
          <path d="M20 20 H50 C50 10, 70 10, 70 20 H80 V50 C90 50, 90 70, 80 70 V80 H50 C50 90, 30 90, 30 80 H20 V50 C10 50, 10 30, 20 20 Z" />
        </svg>
      </div>

      {/* Soft Ambient Radial Lights (Warm Sand & Cyan Tone) */}
      <div className="absolute top-1/4 left-1/3 w-96 h-96 bg-[#20a7c1]/5 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#ffab69]/5 rounded-full blur-3xl" />
    </div>
  );
};
