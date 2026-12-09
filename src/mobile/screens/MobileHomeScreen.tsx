import React from 'react';
import { ArrowRight, History, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { MANOSETU_LOGO_DATA_URI } from '../../assets/manosetuLogo';

interface MobileHomeScreenProps {
  savedCount: number;
  onStart: () => void;
  onViewPreviousAssessments: () => void;
}

/**
 * Screen 1 – Mobile Home
 * Fits cleanly above the fold on 320px–430px smartphones with one clear primary CTA,
 * brand logo, short required headline, brief explanation, and Previous Assessments option.
 */
export const MobileHomeScreen: React.FC<MobileHomeScreenProps> = ({
  savedCount,
  onStart,
  onViewPreviousAssessments,
}) => {
  const { t, language } = useLanguage();

  const headline =
    language === 'te'
      ? t('welcome.clean_headline')
      : 'Early Screening. Better Understanding. Brighter Futures.';

  return (
    <main
      data-testid="mobile-home-screen"
      className="flex-1 w-full max-w-[430px] mx-auto px-4 pt-5 pb-24 flex flex-col justify-center mobile-enter"
    >
      <section className="relative bg-white rounded-3xl px-5 py-7 border border-[#EFE2D3] shadow-[0_8px_28px_rgba(29,178,199,0.08)] overflow-hidden text-center">
        {/* Subtle Brand Gradient Top Strip */}
        <div
          aria-hidden="true"
          className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#1DB2C7] via-[#7DC7AB] to-[#F39157]"
        />

        {/* ManoSetu Brand Logo & Name */}
        <div className="flex flex-col items-center mb-4">
          <img
            src={MANOSETU_LOGO_DATA_URI}
            alt="ManoSetu Logo"
            className="h-12 w-auto object-contain mb-1.5"
          />
          <p className="font-display font-extrabold text-sm text-[#006879] tracking-tight">
            {t('app.brand')} · {t('app.nav_descriptor')}
          </p>
        </div>

        {/* Short Clear Headline */}
        <h1 className="font-display font-extrabold text-[22px] min-[360px]:text-[24px] text-[#1b1c1c] leading-[1.24] tracking-tight text-balance mb-3">
          {headline}
        </h1>

        {/* Brief Parent-Friendly Explanation */}
        <p className="text-sm text-[#3d494c] leading-relaxed mb-6">
          {t('welcome.clean_subtitle')}
        </p>

        {/* Primary Action + Secondary History Action */}
        <div className="space-y-2.5">
          <button
            type="button"
            data-testid="mobile-start-screening-btn"
            onClick={onStart}
            className="mobile-tap w-full min-h-[50px] px-5 py-3 rounded-full bg-[#006879] hover:bg-[#004e5c] text-white font-display font-bold text-[15px] shadow-md shadow-[#006879]/20 flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>{t('welcome.clean_cta')}</span>
            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>

          <button
            type="button"
            data-testid="mobile-home-history-btn"
            onClick={onViewPreviousAssessments}
            className="mobile-tap w-full min-h-[46px] px-5 py-2.5 rounded-full bg-[#fffaf5] hover:bg-[#fff1e5] text-[#006879] border border-[#FCCD9C] font-display font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <History className="w-4 h-4 text-[#1DB2C7] shrink-0" aria-hidden="true" />
            <span>
              {t('nav.previous_assessments')}
              {savedCount > 0 ? ` (${savedCount})` : ''}
            </span>
          </button>
        </div>

        {/* Concise Non-Diagnostic Reassurance */}
        <p className="mt-5 pt-4 border-t border-[#f2dfd0] text-[11.5px] text-[#556063] flex items-center justify-center gap-1.5 leading-snug">
          <ShieldCheck className="w-3.5 h-3.5 text-[#7DC7AB] shrink-0" aria-hidden="true" />
          <span>{t('welcome.clean_supporting')}</span>
        </p>
      </section>
    </main>
  );
};
