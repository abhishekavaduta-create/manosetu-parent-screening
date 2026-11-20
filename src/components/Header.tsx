import React, { useState, useRef, useEffect } from 'react';
import { AppScreen } from '../types';
import { useLanguage } from '../i18n/LanguageContext';

interface HeaderProps {
  currentScreen: AppScreen;
  onNavigate: (screen: AppScreen) => void;
  onBack?: () => void;
  onLoadDemo: () => void;
  onLoadScenario?: (scenarioId: 1 | 2 | 3) => void;
  onReset: () => void;
  hasObservations: boolean;
  isSubmitted?: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  currentScreen,
  onNavigate,
  onBack,
  onLoadDemo,
  onLoadScenario,
  onReset,
  hasObservations,
  isSubmitted = false,
}) => {
  const { language, currentLanguage, direction, setLanguage, supportedLanguages, t } = useLanguage();
  const [isLanguageOpen, setIsLanguageOpen] = useState(false);
  const [isScenarioOpen, setIsScenarioOpen] = useState(false);
  const languageMenuRef = useRef<HTMLDivElement>(null);
  const scenarioMenuRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click or escape key
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node;
      if (languageMenuRef.current && !languageMenuRef.current.contains(target)) {
        setIsLanguageOpen(false);
      }
      if (scenarioMenuRef.current && !scenarioMenuRef.current.contains(target)) {
        setIsScenarioOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsLanguageOpen(false);
        setIsScenarioOpen(false);
      }
    };

    if (isLanguageOpen || isScenarioOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('touchstart', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isLanguageOpen, isScenarioOpen]);

  const isTransactional =
    currentScreen !== 'welcome' &&
    currentScreen !== 'final_confirmation';

  return (
    <header className="w-full top-0 sticky bg-[#fff8f4]/95 backdrop-blur-md shadow-xs border-b border-[#bcc9cc]/30 z-50 transition-all">
      <div className="flex justify-between items-center px-4 sm:px-6 py-3 max-w-7xl mx-auto">
        {/* Left Side: Back action (when transactional) + ManoSetu Website Brand Logo */}
        <div className="flex items-center gap-2">
          {onBack && isTransactional && (
            <button
              onClick={onBack}
              aria-label="Go back"
              className="p-2 -ml-2 rounded-full text-[#006879] hover:bg-[#fff1e5] active:scale-95 transition-all flex items-center justify-center cursor-pointer shrink-0"
            >
              <span className="material-symbols-outlined text-2xl">arrow_back</span>
            </button>
          )}

          <button
            onClick={() => onNavigate('welcome')}
            className="flex items-center gap-2.5 cursor-pointer group text-left"
          >
            <img
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuBhpmdfcJBOR_vET17B86Y43lUIrHRPMxtT7GIGhBI9_gqyJot1pQl9txC8geSOs9yyI6HyMZRob5oPU0Zp_TFapKK4baY1U1gs550kCz063M7LA-i70YRYf79QDcqFmspnKCyhZkDsmmVkfuxU1QfDqbpSEOsj6BhdkHxwtpb0ynhE5miItojvMZXAmQmvN-NDrCGZcs47-iQPe0kTdg_RzymByLYP0QA__HcRiqZekylu8Jx7jOz4t2ENRgvW6Mc1"
              alt="ManoSetu Logo"
              className="h-8 sm:h-9 object-contain"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
            <div className="flex flex-col">
              <span className="font-display font-bold text-xl sm:text-2xl text-[#006879] tracking-tight leading-none">
                {t('app.brand')}
              </span>
              <span className="text-[10px] font-semibold text-[#8e4e14] hidden sm:inline-block tracking-wider uppercase">
                {t('app.tagline')}
              </span>
            </div>
          </button>
        </div>

        {/* Center / Navigation Links (Desktop) */}
        <nav className="hidden md:flex items-center gap-5 text-sm font-medium">
          <button
            onClick={() => onNavigate('welcome')}
            className={`transition-colors cursor-pointer ${
              currentScreen === 'welcome'
                ? 'text-[#006879] font-bold border-b-2 border-[#006879] pb-0.5'
                : 'text-[#3d494c] hover:text-[#006879]'
            }`}
          >
            {t('nav.home')}
          </button>

          <button
            onClick={() => onNavigate('champion_details')}
            className={`transition-colors cursor-pointer ${
              currentScreen === 'champion_details' ||
              currentScreen === 'domain_selection' ||
              currentScreen === 'domain_questions' ||
              currentScreen === 'important_question'
                ? 'text-[#006879] font-bold border-b-2 border-[#006879] pb-0.5'
                : 'text-[#3d494c] hover:text-[#006879]'
            }`}
          >
            {t('nav.observe')}
          </button>

          {hasObservations && (
            <button
              onClick={() => onNavigate('review')}
              className={`transition-colors cursor-pointer ${
                currentScreen === 'review' || currentScreen === 'champion_profile'
                  ? 'text-[#006879] font-bold border-b-2 border-[#006879] pb-0.5'
                  : 'text-[#3d494c] hover:text-[#006879]'
              }`}
            >
              {t('nav.review')}
            </button>
          )}

          {(isSubmitted || hasObservations) && (
            <button
              onClick={() => onNavigate('parent_summary')}
              className={`transition-colors cursor-pointer flex items-center gap-1 ${
                currentScreen === 'parent_summary'
                  ? 'text-[#006879] font-bold border-b-2 border-[#006879] pb-0.5'
                  : 'text-[#3d494c] hover:text-[#006879]'
              }`}
            >
              <span>{t('nav.summary')}</span>
            </button>
          )}

          <button
            onClick={() => onNavigate('previous_assessments')}
            className={`transition-colors cursor-pointer flex items-center gap-1.5 ${
              currentScreen === 'previous_assessments'
                ? 'text-[#006879] font-bold border-b-2 border-[#006879] pb-0.5'
                : 'text-[#3d494c] hover:text-[#006879]'
            }`}
          >
            <span className="material-symbols-outlined text-base">history_edu</span>
            <span>{t('nav.previous_assessments')}</span>
          </button>
        </nav>

        {/* Right Side Actions */}
        <div className="flex items-center gap-2">
          {/* Scalable Multilingual Language Selector */}
          <div className="relative" ref={languageMenuRef}>
            <button
              type="button"
              onClick={() => setIsLanguageOpen((prev) => !prev)}
              aria-expanded={isLanguageOpen}
              aria-haspopup="listbox"
              aria-label={`${t('lang.select')}: ${currentLanguage.nativeName}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-[#fff1e5] hover:bg-[#ffe6d3] text-[#006879] border border-[#f9dec0] shadow-xs active:scale-95 transition-all cursor-pointer"
            >
              <span className="text-sm">🌐</span>
              <span className="font-medium">{currentLanguage.nativeName}</span>
              <span
                className={`material-symbols-outlined text-sm transition-transform duration-200 ${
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
                className={`absolute top-full mt-2 w-64 bg-white/98 backdrop-blur-md rounded-2xl shadow-xl border border-[#bcc9cc]/40 py-2 z-50 ${
                  direction === 'rtl' ? 'left-0' : 'right-0'
                }`}
              >
                <div className="px-3.5 py-1.5 border-b border-[#f1f3f4] flex items-center justify-between text-[11px] font-semibold text-[#6d797d]">
                  <span>{t('lang.select_language')}</span>
                  <span className="text-[10px] text-[#006879] font-bold tracking-wider">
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
                        className={`w-full px-3.5 py-2 flex items-center justify-between text-left transition-colors ${
                          isSelected
                            ? 'bg-[#006879]/10 text-[#006879] font-bold'
                            : isAvailable
                            ? 'text-[#2a3437] hover:bg-[#fff1e5] cursor-pointer'
                            : 'text-[#8c9497] bg-gray-50/40 cursor-not-allowed opacity-75'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="font-medium text-sm truncate"
                            dir={langItem.direction}
                          >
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
                            <span className="text-[10px] bg-amber-50 text-amber-800 font-medium px-2 py-0.5 rounded-full border border-amber-200/80">
                              {t('lang.coming_soon')}
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
                <div className="px-3.5 pt-2 pb-1 border-t border-[#f1f3f4] text-[10px] text-[#6d797d] leading-tight">
                  {t('lang.in_clinical_review')}
                </div>
              </div>
            )}
          </div>

          {/* Quick Demo & Scenarios Dropdown */}
          <div className="relative" ref={scenarioMenuRef}>
            <button
              type="button"
              onClick={() => setIsScenarioOpen((prev) => !prev)}
              aria-expanded={isScenarioOpen}
              aria-haspopup="menu"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-[#b1f0d2] text-[#003927] hover:bg-[#96d3b7] active:scale-95 transition-all cursor-pointer border border-[#69a58a]/40 shadow-xs"
              title="Select demonstration scenarios or load instant screening data"
            >
              <span className="material-symbols-outlined text-sm">auto_fix_high</span>
              <span>Scenarios</span>
              <span
                className={`material-symbols-outlined text-xs transition-transform duration-200 ${
                  isScenarioOpen ? 'rotate-180' : ''
                }`}
              >
                expand_more
              </span>
            </button>

            {isScenarioOpen && (
              <div
                role="menu"
                className={`absolute top-full mt-2 w-80 bg-white/98 backdrop-blur-md rounded-2xl shadow-xl border border-[#bcc9cc]/40 py-2 z-50 ${
                  direction === 'rtl' ? 'left-0' : 'right-0'
                }`}
              >
                <div className="px-3.5 py-1.5 border-b border-[#f1f3f4] flex items-center justify-between text-[11px] font-semibold text-[#6d797d]">
                  <span className="flex items-center gap-1 font-bold text-[#006879]">
                    <span className="material-symbols-outlined text-sm text-[#006879]">science</span>
                    Adaptive Demonstration Scenarios
                  </span>
                  <span className="text-[10px] bg-[#abedff]/40 text-[#004e5c] px-2 py-0.5 rounded-full font-bold">
                    Synthetic
                  </span>
                </div>

                <div className="py-1 text-xs">
                  {onLoadScenario && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          onLoadScenario(1);
                          setIsScenarioOpen(false);
                        }}
                        className="w-full px-3.5 py-2.5 text-left hover:bg-[#fff1e5] transition-colors cursor-pointer flex flex-col gap-0.5 border-b border-[#f1f3f4]/70"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-[#006879] flex items-center gap-1">
                            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                            Scenario 1: All Expected
                          </span>
                          <span className="text-[10px] text-[#6d797d]">Aarav (24m)</span>
                        </div>
                        <span className="text-[11px] text-[#556063]">
                          All core milestones reported as positive strengths; domains complete after 2 questions.
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          onLoadScenario(2);
                          setIsScenarioOpen(false);
                        }}
                        className="w-full px-3.5 py-2.5 text-left hover:bg-[#fff1e5] transition-colors cursor-pointer flex flex-col gap-0.5 border-b border-[#f1f3f4]/70"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-[#783d01] flex items-center gap-1">
                            <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                            Scenario 2: Single-Domain Signals
                          </span>
                          <span className="text-[10px] text-[#6d797d]">Ananya (36m)</span>
                        </div>
                        <span className="text-[11px] text-[#556063]">
                          Speech & language concerns trigger 3 adaptive probe follow-ups (5 questions).
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          onLoadScenario(3);
                          setIsScenarioOpen(false);
                        }}
                        className="w-full px-3.5 py-2.5 text-left hover:bg-[#fff1e5] transition-colors cursor-pointer flex flex-col gap-0.5 border-b border-[#f1f3f4]/70"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-[#ba1a1a] flex items-center gap-1">
                            <span className="w-2 h-2 rounded-full bg-rose-500"></span>
                            Scenario 3: Multi-Domain & Safety
                          </span>
                          <span className="text-[10px] text-[#6d797d]">Kabir (42m Preterm)</span>
                        </div>
                        <span className="text-[11px] text-[#556063]">
                          Sensory/social exploration needed + milestone regression alert priority override.
                        </span>
                      </button>
                    </>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      onLoadDemo();
                      setIsScenarioOpen(false);
                    }}
                    className="w-full px-3.5 py-2 text-left hover:bg-[#b1f0d2]/30 transition-colors cursor-pointer flex items-center justify-between"
                  >
                    <span className="font-semibold text-[#003927] flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-sm">assignment_turned_in</span>
                      Classic Complete Demo (Nitin 36m)
                    </span>
                    <span className="text-[10px] text-[#69a58a] font-bold">Standard</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Reset button */}
          <button
            onClick={onReset}
            className="p-2 rounded-full text-[#6d797d] hover:text-[#ba1a1a] hover:bg-[#ffdad6]/40 transition-colors cursor-pointer"
            title={t('nav.reset')}
            aria-label={t('nav.reset')}
          >
            <span className="material-symbols-outlined text-xl">restart_alt</span>
          </button>

          {/* Previous Assessments quick icon */}
          <button
            onClick={() => onNavigate('previous_assessments')}
            className={`p-2 rounded-full transition-colors cursor-pointer ${
              currentScreen === 'previous_assessments'
                ? 'bg-[#006879] text-white'
                : 'text-[#006879] hover:bg-[#fff1e5]'
            }`}
            title={t('nav.previous_assessments')}
            aria-label={t('nav.previous_assessments')}
          >
            <span className="material-symbols-outlined text-xl">folder_shared</span>
          </button>
        </div>
      </div>
    </header>
  );
};
