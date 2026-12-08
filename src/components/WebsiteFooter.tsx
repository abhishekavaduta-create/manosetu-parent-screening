import React from 'react';
import { AppScreen } from '../types';
import { useLanguage } from '../i18n/LanguageContext';
import { MANOSETU_LOGO_DATA_URI } from '../assets/manosetuLogo';

interface WebsiteFooterProps {
  onNavigate: (screen: AppScreen) => void;
  hasObservations: boolean;
}

export const WebsiteFooter: React.FC<WebsiteFooterProps> = ({
  onNavigate,
  hasObservations,
}) => {
  const { t } = useLanguage();

  return (
    <footer
      data-testid="website-footer"
      className="w-full bg-[#fff1e5]/65 border-t border-[#f2dfd0] text-[#3d494c] mt-auto relative z-20 pb-24 md:pb-5"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Brand */}
          <button
            type="button"
            onClick={() => onNavigate('welcome')}
            className="flex items-center gap-2 cursor-pointer text-left w-fit"
          >
            <img
              src={MANOSETU_LOGO_DATA_URI}
              alt="ManoSetu Logo"
              className="h-6 object-contain"
            />
            <span className="font-display font-bold text-base text-[#006879] tracking-tight">
              {t('app.brand')}
            </span>
          </button>

          {/* Essential Navigation Links */}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs sm:text-sm font-medium text-[#006879]">
            <button
              type="button"
              onClick={() => onNavigate('welcome')}
              className="hover:underline cursor-pointer"
            >
              {t('nav.home')}
            </button>
            <button
              type="button"
              onClick={() => onNavigate('champion_details')}
              className="hover:underline cursor-pointer"
            >
              {t('welcome.clean_cta')}
            </button>
            {hasObservations && (
              <button
                type="button"
                onClick={() => onNavigate('review')}
                className="hover:underline cursor-pointer"
              >
                {t('nav.review')}
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('previous_assessments')}
              className="hover:underline cursor-pointer"
            >
              {t('nav.previous_assessments')}
            </button>
          </div>
        </div>

        {/* Concise Non-Diagnostic Disclaimer & Copyright */}
        <div className="mt-3 pt-3 border-t border-[#f2dfd0] flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 text-[11px] sm:text-xs text-[#6d797d]">
          <p className="max-w-2xl leading-relaxed">{t('footer.disclaimer')}</p>
          <p className="shrink-0">{t('footer.rights')}</p>
        </div>
      </div>
    </footer>
  );
};
