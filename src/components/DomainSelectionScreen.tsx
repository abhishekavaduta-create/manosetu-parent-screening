import React, { useState } from 'react';
import { DomainId } from '../types';
import { DOMAINS, getEligibleQuestionsForDomain } from '../data/domains';
import { AgeGroupId } from '../config/ageGroups';
import { formatCompactChildAge } from '../utils/formatters';
import { useLanguage } from '../i18n/LanguageContext';

interface DomainSelectionScreenProps {
  selectedDomainId: DomainId | null;
  childAgeMonths: number;
  ageGroupId?: AgeGroupId;
  isPrematurityAdjusted?: boolean;
  onSelectDomain: (domainId: DomainId) => void;
  onContinue: () => void | Promise<void>;
  onBack: () => void;
}

/**
 * Step 2 – Simplified Single Developmental Area Selection
 * Parents choose exactly ONE developmental area per screening session.
 * Cards display ONLY the icon, radio indicator (inline, zero overlap on mobile),
 * category name, and question count (e.g. "10 Questions").
 */
export const DomainSelectionScreen: React.FC<DomainSelectionScreenProps> = ({
  selectedDomainId,
  childAgeMonths,
  ageGroupId,
  isPrematurityAdjusted,
  onSelectDomain,
  onContinue,
  onBack,
}) => {
  const { t, language } = useLanguage();
  const [showMinError, setShowMinError] = useState(false);
  const [isContinuing, setIsContinuing] = useState(false);

  const compactChildAge = formatCompactChildAge(childAgeMonths, language);
  const canContinue = Boolean(selectedDomainId);

  const handleSelect = (domainId: DomainId) => {
    setShowMinError(false);
    onSelectDomain(domainId);
  };

  const handleContinueClick = async () => {
    if (!selectedDomainId) {
      setShowMinError(true);
      return;
    }

    setShowMinError(false);
    setIsContinuing(true);
    try {
      await onContinue();
    } finally {
      setIsContinuing(false);
    }
  };

  return (
    <main className="w-full max-w-3xl mx-auto px-3.5 sm:px-6 pt-4 sm:pt-5 pb-44 md:pb-24 animate-fadeIn">
      {/* Compact Step 2 Header */}
      <div className="mb-4">
        <p className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#006879] mb-1">
          {t('page2.step_indicator')}
        </p>

        {compactChildAge && (
          <p
            data-testid="step2-compact-age"
            className="text-xs sm:text-sm font-semibold text-[#3d494c] mb-1.5"
          >
            {t('step2.age_label')}: <span className="text-[#006879]">{compactChildAge}</span>
            {isPrematurityAdjusted ? ` ${t('step2.corrected')}` : ''}
          </p>
        )}

        <h1
          id="page3-noticing-heading"
          className="font-display font-bold text-xl sm:text-2xl text-[#1b1c1c] tracking-tight leading-snug"
        >
          {t('step2.single_title')}
        </h1>
      </div>

      <section aria-labelledby="page3-noticing-heading">
        {/* Inline Validation Alert when 0 Areas Selected */}
        {showMinError && !selectedDomainId && (
          <div
            role="alert"
            className="mb-3 px-3.5 py-2.5 rounded-xl bg-[#fff4f2] border border-[#ba1a1a]/35 text-xs sm:text-sm text-[#93000a] font-semibold flex items-center gap-2 animate-fadeIn"
          >
            <span className="material-symbols-outlined text-base shrink-0">error_outline</span>
            <span>{t('step2.select_min_error')}</span>
          </div>
        )}

        {/* Single-Select 2-Column Radio Grid (Icon + Name + 10 Questions, Zero Text Overlap) */}
        <div
          role="radiogroup"
          aria-label={t('step2.single_title')}
          data-testid="domain-single-select-grid"
          className="grid grid-cols-2 gap-2.5 sm:gap-3"
        >
          {DOMAINS.map((domain) => {
            const isSelected = selectedDomainId === domain.id;
            const eligibleCount = getEligibleQuestionsForDomain(
              domain.id,
              childAgeMonths,
              ageGroupId
            ).length;

            const localizedTitle =
              t(`domain.${domain.id}`) !== `domain.${domain.id}`
                ? t(`domain.${domain.id}`)
                : domain.title;

            return (
              <button
                key={domain.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                data-testid={`domain-option-${domain.id}`}
                onClick={() => handleSelect(domain.id)}
                className={`text-left w-full rounded-2xl border-2 p-3 sm:p-4 transition-[border-color,background-color,box-shadow,transform] duration-150 active:scale-[0.99] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1DB2C7] flex flex-col justify-between gap-2.5 min-h-[104px] sm:min-h-[112px] ${
                  isSelected
                    ? 'border-[#1DB2C7] bg-[#1DB2C7]/10 shadow-[0_4px_16px_rgba(29,178,199,0.16)]'
                    : 'border-[#E6DCD2] bg-white hover:border-[#1DB2C7]/70 hover:bg-[#fffaf5]'
                }`}
              >
                {/* Top Row: Category Icon + Non-Overlapping Inline Radio Indicator */}
                <div className="flex items-center justify-between gap-2 w-full">
                  <div
                    className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                      isSelected
                        ? 'bg-[#006879] text-white'
                        : 'bg-[#fff1e5] text-[#006879]'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[20px]">{domain.icon}</span>
                  </div>

                  <span
                    aria-hidden="true"
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${
                      isSelected
                        ? 'border-[#006879] bg-[#006879]'
                        : 'border-[#9fb1b5] bg-white'
                    }`}
                  >
                    {isSelected && <span className="w-2 h-2 rounded-full bg-white" />}
                  </span>
                </div>

                {/* Bottom Block: Category Name + Question Count Only */}
                <div className="min-w-0 space-y-1">
                  <h2 className="font-display font-bold text-[13px] sm:text-sm text-[#1b1c1c] leading-snug break-words">
                    {localizedTitle}
                  </h2>
                  <p className="text-[11px] sm:text-xs font-semibold text-[#006879]">
                    {t('step2.questions_count_badge', { count: eligibleCount })}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Sticky Action Bar Clearing Mobile BottomNav Cleanly */}
      <div className="fixed bottom-[64px] md:bottom-0 left-0 w-full bg-[#fff8f4]/95 backdrop-blur-md border-t border-[#f9dec0] px-4 py-2.5 md:py-3.5 md:pb-[max(0.875rem,env(safe-area-inset-bottom))] z-40 flex justify-center shadow-[0_-4px_16px_rgba(38,25,7,0.06)]">
        <div className="w-full max-w-2xl flex items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={onBack}
            className="ms-btn-secondary min-h-[46px] px-4 py-2.5 rounded-full text-[#006879] bg-white font-display font-semibold text-sm hover:bg-[#fff1e5] flex items-center gap-1 cursor-pointer border border-[#bcc9cc] whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-base">arrow_back</span>
            <span>{t('btn.back')}</span>
          </button>

          <button
            type="button"
            data-testid="domain-continue-btn"
            onClick={handleContinueClick}
            disabled={isContinuing}
            aria-disabled={!canContinue}
            className={`flex-1 min-h-[46px] font-display font-semibold text-sm sm:text-base py-2.5 px-5 rounded-full flex items-center justify-center gap-2 whitespace-nowrap ${
              canContinue && !isContinuing
                ? 'ms-btn-primary bg-[#006879] text-white hover:bg-[#004e5c] cursor-pointer shadow-md shadow-[#006879]/20'
                : 'bg-[#e4e2e2] text-[#6d797d] cursor-pointer transition-colors'
            }`}
          >
            <span>
              {canContinue ? t('step2.continue_btn') : t('step2.select_one_prompt')}
            </span>
            <span className="material-symbols-outlined text-lg">arrow_forward</span>
          </button>
        </div>
      </div>
    </main>
  );
};
