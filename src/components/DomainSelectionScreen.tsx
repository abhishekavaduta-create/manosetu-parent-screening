import React from 'react';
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
  onContinue: () => void;
  onBack: () => void;
}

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

  const shortAgeGroup = ageGroupId ? t(`age_group_short.${ageGroupId}`) : '';
  const compactChildAge = formatCompactChildAge(childAgeMonths, language);

  return (
    <main className="w-full max-w-3xl mx-auto px-3.5 sm:px-6 pt-3 sm:pt-5 pb-40 md:pb-24 animate-fadeIn">
      {/* Compact Screening Header (Single Age Line + Concise Title) */}
      <div className="mb-3.5 sm:mb-4">
        {(shortAgeGroup || compactChildAge) && (
          <div className="mb-2 pb-2 border-b border-[#f2dfd0] flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs text-[#3d494c]">
            {shortAgeGroup && (
              <span>
                <strong className="font-semibold text-[#006879]">
                  {t('screening.age_group_prefix')}:
                </strong>{' '}
                {shortAgeGroup}
              </span>
            )}
            {shortAgeGroup && compactChildAge && (
              <span className="text-[#bcc9cc]" aria-hidden="true">
                |
              </span>
            )}
            {compactChildAge && (
              <span>
                <strong className="font-semibold text-[#006879]">
                  {t('screening.child_age_prefix')}:
                </strong>{' '}
                {compactChildAge}
                {isPrematurityAdjusted ? ` ${t('step2.corrected')}` : ''}
              </span>
            )}
          </div>
        )}

        <h1 className="font-display font-bold text-lg sm:text-2xl text-[#1b1c1c] tracking-tight leading-snug">
          {t('step2.single_title')}
        </h1>
      </div>

      {/* Compact Mobile-First 2-Column Radio Grid (All 10 Areas Easy to Scan Without Excessive Scrolling) */}
      <div
        role="radiogroup"
        aria-label={t('step2.single_title')}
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

          const localizedDesc =
            t(`domain_desc.${domain.id}`) !== `domain_desc.${domain.id}`
              ? t(`domain_desc.${domain.id}`)
              : domain.description;

          return (
            <button
              key={domain.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onSelectDomain(domain.id)}
              className={`relative text-left w-full rounded-2xl border-2 p-3 sm:p-3.5 transition-all duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1DB2C7] flex flex-col justify-between min-h-[86px] sm:min-h-[92px] ${
                isSelected
                  ? 'border-[#1DB2C7] bg-[#1DB2C7]/10 shadow-[0_4px_16px_rgba(29,178,199,0.16)]'
                  : 'border-[#E6DCD2] bg-white hover:border-[#1DB2C7]/70 hover:bg-[#fffaf5]'
              }`}
            >
              <div className="flex items-start gap-2.5 pr-6">
                <div
                  className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                    isSelected
                      ? 'bg-[#006879] text-white'
                      : 'bg-[#fff1e5] text-[#006879]'
                  }`}
                >
                  <span className="material-symbols-outlined text-[20px]">
                    {domain.icon}
                  </span>
                </div>

                <div className="min-w-0 flex-1">
                  <h2 className="font-display font-bold text-xs sm:text-sm text-[#1b1c1c] leading-snug">
                    {localizedTitle}
                  </h2>
                  <p className="hidden sm:block text-xs text-[#4e5b5e] leading-snug mt-0.5 line-clamp-2">
                    {localizedDesc}
                  </p>
                </div>
              </div>

              <div className="mt-2 pt-1.5 border-t border-[#f2dfd0]/70 flex items-center justify-between text-[11px] font-semibold text-[#006879]">
                <span>{t('step2.compact_count', { count: eligibleCount })}</span>
                {isSelected && (
                  <span className="text-[#004e5c] font-bold">{t('step2.selected_tag')}</span>
                )}
              </div>

              {/* Radio Indicator */}
              <span
                className={`absolute top-3 right-3 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                  isSelected
                    ? 'border-[#006879] bg-[#006879]'
                    : 'border-[#9fb1b5] bg-white'
                }`}
              >
                {isSelected && <span className="w-2 h-2 rounded-full bg-white" />}
              </span>
            </button>
          );
        })}
      </div>

      {/* Compact Sticky Action Bar (Clears Mobile BottomNav + Respects Safe Area) */}
      <div className="fixed bottom-[60px] md:bottom-0 left-0 w-full bg-[#fff8f4]/95 backdrop-blur-md border-t border-[#f9dec0] px-4 py-2.5 md:py-3.5 md:pb-[max(0.875rem,env(safe-area-inset-bottom))] z-40 flex justify-center shadow-[0_-4px_16px_rgba(38,25,7,0.06)]">
        <div className="w-full max-w-2xl flex items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[46px] px-4 py-2.5 rounded-full text-[#006879] bg-white font-display font-semibold text-sm hover:bg-[#fff1e5] active:scale-95 transition-all flex items-center gap-1 cursor-pointer border border-[#bcc9cc] whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-base">arrow_back</span>
            <span>{t('btn.back')}</span>
          </button>

          <button
            type="button"
            onClick={onContinue}
            disabled={!selectedDomainId}
            className={`flex-1 min-h-[46px] font-display font-semibold text-sm sm:text-base py-2.5 px-5 rounded-full flex items-center justify-center gap-2 transition-all duration-150 whitespace-nowrap ${
              selectedDomainId
                ? 'bg-[#006879] text-white hover:bg-[#004e5c] active:scale-[0.98] cursor-pointer shadow-md shadow-[#006879]/20'
                : 'bg-[#e4e2e2] text-[#6d797d] cursor-not-allowed'
            }`}
          >
            <span>
              {selectedDomainId
                ? t('step2.start_10_questions')
                : t('step2.select_one_prompt')}
            </span>
            <span className="material-symbols-outlined text-lg">arrow_forward</span>
          </button>
        </div>
      </div>
    </main>
  );
};
