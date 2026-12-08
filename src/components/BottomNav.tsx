import React from 'react';
import { AppScreen } from '../types';
import { useLanguage } from '../i18n/LanguageContext';

interface BottomNavProps {
  currentScreen: AppScreen;
  onNavigate: (screen: AppScreen) => void;
  hasObservations: boolean;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  currentScreen,
  onNavigate,
  hasObservations,
}) => {
  const { t } = useLanguage();

  // Hide bottom nav during focused question answering to avoid accidental jumps
  if (
    currentScreen === 'domain_questions' ||
    currentScreen === 'final_confirmation'
  ) {
    return null;
  }

  return (
    <nav className="md:hidden fixed bottom-0 left-0 w-full z-40 bg-[#fff1e5]/95 backdrop-blur-md border-t border-[#bcc9cc]/40 pt-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] px-3 flex justify-around items-center shadow-lg">
      <button
        type="button"
        onClick={() => onNavigate('welcome')}
        className={`flex flex-col items-center py-1 px-2.5 rounded-full transition-[background-color,color,transform] duration-150 active:scale-95 cursor-pointer ${
          currentScreen === 'welcome'
            ? 'bg-[#20a7c1] text-white font-semibold shadow-sm'
            : 'text-[#3d494c] hover:text-[#006879]'
        }`}
      >
        <span className="material-symbols-outlined text-xl">home</span>
        <span className="text-[11px] mt-0.5">{t('nav.home')}</span>
      </button>

      <button
        type="button"
        onClick={() => onNavigate('champion_details')}
        className={`flex flex-col items-center py-1 px-2.5 rounded-full transition-[background-color,color,transform] duration-150 active:scale-95 cursor-pointer ${
          currentScreen === 'champion_details' ||
          currentScreen === 'domain_selection' ||
          currentScreen === 'important_question'
            ? 'bg-[#20a7c1] text-white font-semibold shadow-sm'
            : 'text-[#3d494c] hover:text-[#006879]'
        }`}
      >
        <span className="material-symbols-outlined text-xl">visibility</span>
        <span className="text-[11px] mt-0.5">{t('nav.observe')}</span>
      </button>

      {hasObservations && (
        <button
          type="button"
          onClick={() => onNavigate('review')}
          className={`flex flex-col items-center py-1 px-2.5 rounded-full transition-[background-color,color,transform] duration-150 active:scale-95 cursor-pointer ${
            currentScreen === 'review' || currentScreen === 'champion_profile'
              ? 'bg-[#20a7c1] text-white font-semibold shadow-sm'
              : 'text-[#3d494c] hover:text-[#006879]'
          }`}
        >
          <span className="material-symbols-outlined text-xl">fact_check</span>
          <span className="text-[11px] mt-0.5">{t('nav.review')}</span>
        </button>
      )}

      <button
        type="button"
        onClick={() => onNavigate('previous_assessments')}
        className={`flex flex-col items-center py-1 px-2.5 rounded-full transition-[background-color,color,transform] duration-150 active:scale-95 cursor-pointer ${
          currentScreen === 'previous_assessments'
            ? 'bg-[#20a7c1] text-white font-semibold shadow-sm'
            : 'text-[#3d494c] hover:text-[#006879]'
        }`}
      >
        <span className="material-symbols-outlined text-xl">history_edu</span>
        <span className="text-[11px] mt-0.5">{t('nav.history')}</span>
      </button>
    </nav>
  );
};
