import React from 'react';
import { ClipboardCheck, Eye, History, Home } from 'lucide-react';
import { AppScreen } from '../../types';
import { useLanguage } from '../../i18n/LanguageContext';

interface MobileBottomNavProps {
  currentScreen: AppScreen;
  hasObservations: boolean;
  isKeyboardOpen: boolean;
  onNavigate: (screen: AppScreen) => void;
}

/**
 * Compact 56px fixed mobile bottom tab bar (Home, Observe, Review, History).
 * - Respects safe-area insets on iOS/Android
 * - Automatically hides during critical forms, focused questions, processing, or when
 *   the on-screen virtual keyboard is active so it never covers inputs or buttons.
 */
export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  currentScreen,
  hasObservations,
  isKeyboardOpen,
  onNavigate,
}) => {
  const { t } = useLanguage();

  // Hide when keyboard is open or during focused form/question/processing flows
  const shouldHide =
    isKeyboardOpen ||
    currentScreen === 'champion_details' ||
    currentScreen === 'domain_questions' ||
    currentScreen === 'important_question' ||
    currentScreen === 'processing_report';

  if (shouldHide) {
    return null;
  }

  const isHomeActive = currentScreen === 'welcome';
  const isObserveActive =
    currentScreen === 'domain_selection' || currentScreen === 'parent_summary';
  const isReviewActive = currentScreen === 'review';
  const isHistoryActive = currentScreen === 'previous_assessments';

  const tabs: Array<{
    id: string;
    label: string;
    active: boolean;
    disabled?: boolean;
    icon: React.ReactNode;
    onClick: () => void;
  }> = [
    {
      id: 'home',
      label: t('nav.home'),
      active: isHomeActive,
      icon: <Home className="w-5 h-5" aria-hidden="true" />,
      onClick: () => onNavigate('welcome'),
    },
    {
      id: 'observe',
      label: t('nav.observe'),
      active: isObserveActive,
      icon: <Eye className="w-5 h-5" aria-hidden="true" />,
      onClick: () =>
        onNavigate(currentScreen === 'parent_summary' ? 'parent_summary' : 'champion_details'),
    },
    {
      id: 'review',
      label: t('nav.review'),
      active: isReviewActive,
      disabled: !hasObservations,
      icon: <ClipboardCheck className="w-5 h-5" aria-hidden="true" />,
      onClick: () => {
        if (hasObservations) onNavigate('review');
      },
    },
    {
      id: 'history',
      label: t('nav.history'),
      active: isHistoryActive,
      icon: <History className="w-5 h-5" aria-hidden="true" />,
      onClick: () => onNavigate('previous_assessments'),
    },
  ];

  return (
    <nav
      data-testid="mobile-bottom-nav"
      aria-label="Primary Mobile Navigation"
      className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#EFE2D3] pb-[env(safe-area-inset-bottom,0px)] shadow-[0_-4px_16px_rgba(38,25,7,0.06)]"
    >
      <div className="w-full max-w-[430px] mx-auto grid grid-cols-4 h-[56px] items-center px-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            data-testid={`mobile-nav-${tab.id}`}
            disabled={tab.disabled}
            aria-current={tab.active ? 'page' : undefined}
            onClick={tab.onClick}
            className={`mobile-tap h-full min-h-[44px] flex flex-col items-center justify-center gap-0.5 px-1 transition-colors ${
              tab.active
                ? 'text-[#006879] font-extrabold'
                : tab.disabled
                  ? 'text-[#9fb0b4] opacity-60 cursor-not-allowed'
                  : 'text-[#4e5b5e] hover:text-[#006879] cursor-pointer font-semibold'
            }`}
          >
            <span
              className={`w-9 h-7 rounded-full flex items-center justify-center transition-colors ${
                tab.active ? 'bg-[#1DB2C7]/15 text-[#006879]' : ''
              }`}
            >
              {tab.icon}
            </span>
            <span className="text-[10.5px] leading-none tracking-tight truncate max-w-full">
              {tab.label}
            </span>
          </button>
        ))}
      </div>
    </nav>
  );
};
