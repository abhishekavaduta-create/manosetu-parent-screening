import React from 'react';
import { ArrowLeft, Languages, RotateCcw } from 'lucide-react';
import { AppScreen } from '../../types';
import { useLanguage } from '../../i18n/LanguageContext';
import { MANOSETU_LOGO_DATA_URI } from '../../assets/manosetuLogo';

interface MobileTopBarProps {
  currentScreen: AppScreen;
  onNavigateHome: () => void;
  onBack?: () => void;
  onReset: () => void;
}

/**
 * Compact 52px sticky mobile top app bar optimized for 320px–430px viewports.
 * Includes Back navigation, original ManoSetu brand mark, instant 1-tap EN/TE toggle,
 * and subtle Reset action inside active screening flows.
 */
export const MobileTopBar: React.FC<MobileTopBarProps> = ({
  currentScreen,
  onNavigateHome,
  onBack,
  onReset,
}) => {
  const { language, setLanguage, t } = useLanguage();

  const showBack = Boolean(
    onBack && currentScreen !== 'welcome' && currentScreen !== 'processing_report'
  );
  const showReset = currentScreen !== 'welcome' && currentScreen !== 'processing_report';

  const handleToggleLanguage = () => {
    setLanguage(language === 'en' ? 'te' : 'en');
  };

  return (
    <header
      data-testid="mobile-top-bar"
      className="sticky top-0 z-40 w-full bg-[#fff8f4]/95 backdrop-blur-md border-b border-[#EFE2D3] pt-safe"
    >
      <div className="w-full max-w-[430px] mx-auto h-[52px] px-2.5 flex items-center justify-between gap-1.5">
        {/* Left: Back button + Brand lockup (truncates cleanly at 320px) */}
        <div className="flex items-center gap-1 min-w-0 flex-1">
          {showBack && (
            <button
              type="button"
              data-testid="mobile-top-back-btn"
              onClick={onBack}
              aria-label={t('btn.back')}
              className="mobile-tap w-10 h-10 -ml-1 rounded-full text-[#006879] hover:bg-[#fff1e5] flex items-center justify-center shrink-0 cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" aria-hidden="true" />
            </button>
          )}

          <button
            type="button"
            data-testid="mobile-brand-btn"
            onClick={onNavigateHome}
            className="flex items-center gap-1.5 min-w-0 text-left cursor-pointer py-1"
          >
            <img
              src={MANOSETU_LOGO_DATA_URI}
              alt="ManoSetu Logo"
              className="h-7 w-auto object-contain shrink-0"
            />
            <span className="font-display font-extrabold text-[15px] text-[#006879] tracking-tight truncate">
              {t('app.brand')}
            </span>
          </button>
        </div>

        {/* Right: 1-tap EN <-> Telugu language toggle + optional Reset */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            data-testid="mobile-lang-toggle-btn"
            onClick={handleToggleLanguage}
            aria-label={language === 'en' ? 'Switch language to Telugu' : 'Switch language to English'}
            className="mobile-tap min-h-[36px] px-2.5 py-1 rounded-full bg-white border border-[#FCCD9C] text-[#006879] text-xs font-bold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <Languages className="w-3.5 h-3.5 text-[#1DB2C7] shrink-0" aria-hidden="true" />
            <span>{language === 'en' ? 'తెలుగు' : 'English'}</span>
          </button>

          {showReset && (
            <button
              type="button"
              data-testid="mobile-reset-btn"
              onClick={onReset}
              aria-label={t('nav.reset')}
              title={t('nav.reset')}
              className="mobile-tap w-9 h-9 rounded-full text-[#556063] hover:text-[#006879] hover:bg-[#fff1e5] flex items-center justify-center shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
