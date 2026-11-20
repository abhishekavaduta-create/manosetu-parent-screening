import React from 'react';
import { AppScreen } from '../types';
import { PlayStoreButton } from './PlayStoreButton';
import { useLanguage } from '../i18n/LanguageContext';

interface WebsiteFooterProps {
  onNavigate: (screen: AppScreen) => void;
  hasObservations: boolean;
}

export const WebsiteFooter: React.FC<WebsiteFooterProps> = ({
  onNavigate,
  hasObservations,
}) => {
  const { t, language } = useLanguage();

  return (
    <footer className="w-full bg-[#fff1e5]/90 border-t border-[#f9dec0] text-[#3d494c] mt-auto relative z-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12">
          {/* Brand Identity & Mission */}
          <div className="md:col-span-5 space-y-3.5">
            <button
              type="button"
              onClick={() => onNavigate('welcome')}
              className="flex items-center gap-2.5 cursor-pointer text-left group"
            >
              <img
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuBhpmdfcJBOR_vET17B86Y43lUIrHRPMxtT7GIGhBI9_gqyJot1pQl9txC8geSOs9yyI6HyMZRob5oPU0Zp_TFapKK4baY1U1gs550kCz063M7LA-i70YRYf79QDcqFmspnKCyhZkDsmmVkfuxU1QfDqbpSEOsj6BhdkHxwtpb0ynhE5miItojvMZXAmQmvN-NDrCGZcs47-iQPe0kTdg_RzymByLYP0QA__HcRiqZekylu8Jx7jOz4t2ENRgvW6Mc1"
                alt="ManoSetu Brand"
                className="h-8 sm:h-9 object-contain"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
              <div className="flex flex-col">
                <span className="font-display font-bold text-xl text-[#006879] tracking-tight leading-none">
                  {t('app.brand')}
                </span>
                <span className="text-[10px] font-semibold text-[#8e4e14] tracking-wider uppercase">
                  {t('app.tagline')}
                </span>
              </div>
            </button>

            <p className="text-xs sm:text-sm text-[#5a6568] leading-relaxed max-w-sm">
              {language === 'hi'
                ? 'प्रत्येक बच्चे के लिए सौम्य, अवलोकन-आधारित विकासात्मक समझ और संरचित विशेषज्ञ समीक्षा के साथ अभिभावकों को सशक्त बनाना।'
                : 'Empowering parents with gentle, observation-led developmental understanding and structured specialist review for every child.'}
            </p>

            <div className="pt-1">
              <PlayStoreButton variant="compact" />
            </div>
          </div>

          {/* Quick Navigation Links */}
          <div className="md:col-span-3 space-y-3">
            <h4 className="font-display font-bold text-xs uppercase tracking-wider text-[#006879]">
              {language === 'hi' ? 'विकासात्मक अवलोकन' : 'Developmental Screening'}
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('welcome')}
                  className="hover:text-[#006879] transition-colors cursor-pointer text-left"
                >
                  {language === 'hi' ? 'स्क्रीनिंग अवलोकन' : 'Screening Overview'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('champion_details')}
                  className="hover:text-[#006879] transition-colors cursor-pointer text-left"
                >
                  {language === 'hi' ? 'अवलोकन शुरू करें' : 'Start Observation'}
                </button>
              </li>
              {hasObservations && (
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('review')}
                    className="hover:text-[#006879] transition-colors cursor-pointer text-left"
                  >
                    {language === 'hi' ? 'प्रतिक्रियाओं की समीक्षा' : 'Review Responses'}
                  </button>
                </li>
              )}
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('therapist_process')}
                  className="hover:text-[#006879] transition-colors cursor-pointer text-left"
                >
                  {language === 'hi' ? 'विशेषज्ञ कैसे समीक्षा करते हैं' : 'How Specialists Review'}
                </button>
              </li>
            </ul>
          </div>

          {/* Clinical & Privacy Reassurance */}
          <div className="md:col-span-4 space-y-3">
            <h4 className="font-display font-bold text-xs uppercase tracking-wider text-[#006879]">
              {language === 'hi' ? 'सुरक्षा एवं गोपनीयता मानक' : 'Safety & Privacy Standards'}
            </h4>
            <div className="bg-[#fff8f4] border border-[#f9dec0] rounded-2xl p-3.5 space-y-2 text-xs text-[#5a6568]">
              <div className="flex items-center gap-2 text-[#783d01] font-bold">
                <span className="material-symbols-outlined text-base">verified_user</span>
                <span>{language === 'hi' ? 'अवलोकन-प्रथम पद्धति' : 'Observation-First Methodology'}</span>
              </div>
              <p className="text-[11px] leading-relaxed">
                {language === 'hi'
                  ? 'मनोसेतु संरचित अभिभावक अवलोकनों की सुविधा प्रदान करता है। यह कोई स्वचालित नैदानिक निदान या चिकित्सा वर्गीकरण प्रदान नहीं करता है।'
                  : 'ManoSetu facilitates structured parent observations. It does not provide automated clinical diagnosis or medical classification.'}
              </p>
            </div>
          </div>
        </div>

        {/* Bottom copyright and legal disclaimer */}
        <div className="mt-8 pt-6 border-t border-[#f9dec0] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#6d797d]">
          <p>© 2026 ManoSetu. All rights reserved.</p>
          <p className="text-[11px] text-center sm:text-right">
            {language === 'hi'
              ? 'प्रत्येक बच्चा विशिष्ट रूप से विकसित होता है। नैदानिक प्रश्नों के लिए हमेशा अपने बाल रोग विशेषज्ञ से परामर्श लें।'
              : 'Every child develops uniquely. Always consult your pediatrician for clinical questions.'}
          </p>
        </div>
      </div>
    </footer>
  );
};
