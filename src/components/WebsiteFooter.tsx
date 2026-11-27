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
    <footer className="w-full bg-[#fff1e5]/70 border-t border-[#f2dfd0] text-[#3d494c] mt-auto relative z-20 pb-20 md:pb-0">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
          {/* Brand & Tagline */}
          <div className="space-y-2 max-w-md">
            <button
              type="button"
              onClick={() => onNavigate('welcome')}
              className="flex items-center gap-2 cursor-pointer text-left"
            >
              <img
                src={MANOSETU_LOGO_DATA_URI}
                alt="ManoSetu Logo"
                className="h-7 object-contain"
              />
              <span className="font-display font-bold text-lg text-[#006879] tracking-tight">
                {t('app.brand')}
              </span>
            </button>
            <p className="text-xs sm:text-sm text-[#556063] leading-relaxed">
              {t('footer.tagline')}
            </p>
          </div>

          {/* Concise Navigation Links */}
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm font-medium text-[#006879]">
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

        {/* Non-Diagnostic Disclaimer & Copyright */}
        <div className="mt-6 pt-5 border-t border-[#f2dfd0] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#6d797d]">
          <p className="max-w-2xl leading-relaxed">{t('footer.disclaimer')}</p>
          <p className="shrink-0">{t('footer.rights')}</p>
        </div>
      </div>
    </footer>
  );
};
