import React, { useState, useRef, useEffect } from 'react';
import { AppScreen } from '../types';
import { useLanguage } from '../i18n/LanguageContext';
import { MANOSETU_LOGO_DATA_URI } from '../assets/manosetuLogo';

interface HeaderProps {
  currentScreen: AppScreen;
  onNavigate: (screen: AppScreen) => void;
  onBack?: () => void;
  onReset: () => void;
  hasObservations: boolean;
  isSubmitted?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  currentScreen,
  onNavigate,
  onBack,
  onReset,
  hasObservations,
  isSubmitted = false,
}) => {
  const { language, currentLanguage, direction, setLanguage, supportedLanguages, t } = useLanguage();
  const [isLanguageOpen, setIsLanguageOpen] = useState(false);
  const languageMenuRef = useRef<HTMLDivElement>(null);

  // Close language dropdown on outside click or escape key
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node;
      if (languageMenuRef.current && !languageMenuRef.current.contains(target)) {
        setIsLanguageOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsLanguageOpen(false);
      }
    };

    if (isLanguageOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('touchstart', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isLanguageOpen]);

  const isTransactional =
    currentScreen !== 'welcome' &&
    currentScreen !== 'final_confirmation';

  return (
    <header className="w-full top-0 sticky bg-[#fff8f4]/95 backdrop-blur-md shadow-xs border-b border-[#f2dfd0] z-50 transition-all">
      <div className="flex justify-between items-center px-2.5 sm:px-6 h-16 max-w-6xl mx-auto gap-1.5 sm:gap-3">
        {/* Left: Back arrow (when inside flow) + ManoSetu Brand Logo */}
        <div className="flex items-center gap-1 sm:gap-2 min-w-0 flex-1">
          {onBack && isTransactional && (
            <button
              type="button"
              onClick={onBack}
              aria-label={t('btn.back')}
              className="ms-btn-icon min-w-[36px] min-h-[36px] sm:min-w-[44px] sm:min-h-[44px] -ml-1 sm:-ml-2 rounded-full text-[#006879] hover:bg-[#fff1e5] flex items-center justify-center cursor-pointer shrink-0"
            >
              <span className="material-symbols-outlined text-xl sm:text-2xl">arrow_back</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onNavigate('welcome')}
            data-testid="nav-brand-identity"
            className="flex items-center gap-1.5 sm:gap-2.5 cursor-pointer group text-left min-w-0 overflow-hidden"
          >
            <img
              src={MANOSETU_LOGO_DATA_URI}
              alt="ManoSetu Logo"
              className="h-7 sm:h-9 w-auto object-contain shrink-0"
            />
            <span className="flex flex-col justify-center min-w-0 overflow-hidden">
              <span className="font-display font-extrabold text-[15px] sm:text-[21px] text-[#006879] tracking-tight leading-tight truncate">
                {t('app.brand')}
              </span>
              <span
                data-testid="nav-brand-descriptor"
                className="font-display font-semibold text-[10px] sm:text-xs text-[#4e5b5e] tracking-tight leading-tight truncate"
              >
                {t('app.nav_descriptor')}
              </span>
            </span>
          </button>
        </div>

        {/* Center: Clean Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('welcome')}
            className={`transition-colors cursor-pointer whitespace-nowrap py-1 ${
              currentScreen === 'welcome'
                ? 'text-[#006879] font-bold border-b-2 border-[#006879]'
                : 'text-[#3d494c] hover:text-[#006879]'
            }`}
          >
            {t('nav.home')}
          </button>

          <button
            type="button"
            onClick={() => onNavigate('champion_details')}
            className={`transition-colors cursor-pointer whitespace-nowrap py-1 ${
              currentScreen === 'champion_details' ||
              currentScreen === 'domain_selection' ||
              currentScreen === 'domain_questions' ||
              currentScreen === 'important_question'
                ? 'text-[#006879] font-bold border-b-2 border-[#006879]'
                : 'text-[#3d494c] hover:text-[#006879]'
            }`}
          >
            {t('nav.observe')}
          </button>

          {(isSubmitted || hasObservations) && (
            <button
              type="button"
              onClick={() => onNavigate('parent_summary')}
              className={`transition-colors cursor-pointer whitespace-nowrap py-1 ${
                currentScreen === 'parent_summary'
                  ? 'text-[#006879] font-bold border-b-2 border-[#006879]'
                  : 'text-[#3d494c] hover:text-[#006879]'
              }`}
            >
              {t('nav.summary')}
            </button>
          )}

          <button
            type="button"
            onClick={() => onNavigate('previous_assessments')}
            className={`transition-colors cursor-pointer whitespace-nowrap py-1 ${
              currentScreen === 'previous_assessments'
                ? 'text-[#006879] font-bold border-b-2 border-[#006879]'
                : 'text-[#3d494c] hover:text-[#006879]'
            }`}
          >
            {t('nav.previous_assessments')}
          </button>
        </nav>

        {/* Right: Language Selector & Utility Actions */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          {/* Multilingual Language Selector */}
          <div className="relative" ref={languageMenuRef}>
            <button
              type="button"
              onClick={() => setIsLanguageOpen((prev) => !prev)}
              aria-expanded={isLanguageOpen}
              aria-haspopup="listbox"
              aria-label={`${t('lang.select')}: ${currentLanguage.nativeName}`}
              className="ms-btn-secondary inline-flex items-center gap-1 sm:gap-1.5 min-h-[36px] sm:min-h-[40px] px-2 sm:px-3.5 py-1 sm:py-1.5 rounded-full text-[11px] sm:text-sm font-semibold bg-white hover:bg-[#fff1e5] text-[#006879] border border-[#FCCD9C] cursor-pointer whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[15px] sm:text-base text-[#1DB2C7]">translate</span>
              <span>{currentLanguage.nativeName}</span>
              <span
                className={`material-symbols-outlined text-[15px] sm:text-base transition-transform duration-200 ${
                  isLanguageOpen ? 'rotate-180' : ''
                }`}
              >
                expand_more
              </span>
            </button>

            {isLanguageOpen && (
              <div
                role="listbox"
                aria-label={t('lang.select_language')}
                className={`animate-fadeIn absolute top-full mt-2 w-64 bg-white backdrop-blur-md rounded-2xl shadow-xl border border-[#f2dfd0] py-2 z-50 ${
                  direction === 'rtl' ? 'left-0' : 'right-0'
                }`}
              >
                <div className="px-3.5 py-1.5 border-b border-[#f2dfd0] flex items-center justify-between text-[11px] font-semibold text-[#556063]">
                  <span>{t('lang.select_language')}</span>
                  <span className="text-[10px] text-[#006879] font-bold">
                    {supportedLanguages.length} {t('lang.languages_count')}
                  </span>
                </div>

                <div className="max-h-72 overflow-y-auto py-1">
                  {supportedLanguages.map((langItem) => {
                    const isSelected = langItem.code === language;
                    const isAvailable = langItem.status === 'available';

                    return (
                      <button
                        key={langItem.code}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        disabled={!isAvailable}
                        title={
                          !isAvailable
                            ? `${langItem.label}: ${t('lang.in_clinical_review')}`
                            : `${langItem.nativeName} (${langItem.label})`
                        }
                        onClick={() => {
                          if (isAvailable) {
                            setLanguage(langItem.code);
                            setIsLanguageOpen(false);
                          }
                        }}
                        className={`w-full px-3.5 py-2.5 flex items-center justify-between text-left transition-colors ${
                          isSelected
                            ? 'bg-[#1DB2C7]/12 text-[#006879] font-bold'
                            : isAvailable
                            ? 'text-[#1b1c1c] hover:bg-[#fff8f4] cursor-pointer'
                            : 'text-[#8c9497] bg-gray-50/40 cursor-not-allowed opacity-70'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="font-medium text-sm truncate" dir={langItem.direction}>
                            {langItem.nativeName}
                          </span>
                          <span className="text-xs text-[#6d797d] truncate">
                            ({langItem.label})
                          </span>
                        </div>

                        <div className="flex items-center gap-1 shrink-0 ml-2">
                          {isAvailable ? (
                            isSelected && (
                              <span className="material-symbols-outlined text-base text-[#006879] font-bold">
                                check
                              </span>
                            )
                          ) : (
                            <span className="text-[10px] text-[#783d01] font-medium">
                              {t('lang.coming_soon')}
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Subtle Reset Session Button (shown only when inside an active session) */}
          {currentScreen !== 'welcome' && (
            <button
              type="button"
              onClick={onReset}
              className="ms-btn-icon min-w-[36px] min-h-[36px] sm:min-w-[40px] sm:min-h-[40px] rounded-full text-[#556063] hover:text-[#006879] hover:bg-[#fff1e5] flex items-center justify-center cursor-pointer shrink-0"
              title={t('nav.reset')}
              aria-label={t('nav.reset')}
            >
              <span className="material-symbols-outlined text-lg sm:text-xl">restart_alt</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
