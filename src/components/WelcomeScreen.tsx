import React from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import { MANOSETU_LOGO_DATA_URI } from '../assets/manosetuLogo';

interface WelcomeScreenProps {
  onStart: () => void;
  onViewPreviousAssessments?: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  onStart,
  onViewPreviousAssessments,
}) => {
  const { t } = useLanguage();

  return (
    <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-10 sm:py-16 pb-28 md:pb-16 animate-fadeIn relative z-10">
      <div className="w-full max-w-3xl mx-auto">
        <section className="relative bg-white rounded-3xl px-6 py-10 sm:px-12 sm:py-14 border border-[#FCCD9C] shadow-[0_12px_40px_-10px_rgba(29,178,199,0.12)] text-center overflow-hidden">
          {/* Subtle ManoSetu Brand Accent Bar */}
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#1DB2C7] via-[#7DC7AB] to-[#F39157]" />

          {/* ManoSetu Brand Mark */}
          <div className="flex justify-center mb-6">
            <img
              src={MANOSETU_LOGO_DATA_URI}
              alt="ManoSetu Logo"
              className="h-14 sm:h-16 object-contain"
            />
          </div>

          {/* Concise Parent-Friendly Headline */}
          <h1 className="font-display font-extrabold uppercase text-2xl sm:text-3xl md:text-[38px] text-[#1b1c1c] tracking-[0.02em] leading-[1.24] mb-5 max-w-2xl mx-auto text-balance">
            {t('welcome.clean_headline')}
          </h1>

          {/* Calm Supporting Text */}
          <p className="font-sans text-base sm:text-lg text-[#3d494c] leading-relaxed max-w-xl mx-auto mb-9">
            {t('welcome.clean_subtitle')}
          </p>

          {/* Primary Call to Action */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <button
              type="button"
              onClick={onStart}
              className="group ms-btn-primary w-full sm:w-auto min-h-[54px] bg-[#006879] hover:bg-[#004e5c] text-white font-display font-bold text-base sm:text-lg px-10 py-3.5 rounded-full shadow-md shadow-[#006879]/25 flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <span>{t('welcome.clean_cta')}</span>
              <span className="material-symbols-outlined text-xl transition-transform duration-150 group-hover:translate-x-0.5">arrow_forward</span>
            </button>

            {onViewPreviousAssessments && (
              <button
                type="button"
                onClick={onViewPreviousAssessments}
                className="ms-btn-secondary w-full sm:w-auto min-h-[54px] bg-[#fffaf5] hover:bg-[#fff1e5] text-[#006879] font-display font-semibold text-sm sm:text-base px-6 py-3.5 rounded-full border border-[#FCCD9C] flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-lg">history_edu</span>
                <span>{t('nav.previous_assessments')}</span>
              </button>
            )}
          </div>

          {/* Small Supporting Line */}
          <p className="mt-8 pt-6 border-t border-[#f2dfd0] text-xs sm:text-sm font-medium text-[#556063]">
            {t('welcome.clean_supporting')}
          </p>
        </section>
      </div>
    </main>
  );
};
