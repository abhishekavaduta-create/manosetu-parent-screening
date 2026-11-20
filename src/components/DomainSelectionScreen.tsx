import React from 'react';
import { DomainId } from '../types';
import { DOMAINS, getEligibleQuestionsForDomain } from '../data/domains';
import { AgeGroupId } from '../config/ageGroups';
import { useLanguage } from '../i18n/LanguageContext';

interface DomainSelectionScreenProps {
  selectedDomainIds: DomainId[];
  childAgeMonths: number;
  childAgeDisplay?: string;
  ageGroupId?: AgeGroupId;
  isPrematurityAdjusted?: boolean;
  onContinue: () => void;
  onBack: () => void;
}

export const DomainSelectionScreen: React.FC<DomainSelectionScreenProps> = ({
  selectedDomainIds,
  childAgeMonths,
  childAgeDisplay,
  ageGroupId,
  isPrematurityAdjusted,
  onContinue,
  onBack,
}) => {
  const { t, language } = useLanguage();
  const allDomainsSelected = DOMAINS.every((domain) => selectedDomainIds.includes(domain.id));

  return (
    <main className="w-full max-w-4xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 pb-32 animate-fadeIn">
      <div className="mb-6 sm:mb-8">
        <div className="flex flex-wrap items-center gap-2 mb-2">
          <span className="text-xs uppercase tracking-wider font-bold text-[#006879] bg-[#fff1e5] px-3 py-1 rounded-full border border-[#f9dec0]">
            {t('step2.badge')}
          </span>
          {childAgeDisplay && (
            <span className="text-xs font-semibold text-[#003741] bg-[#abedff] px-3 py-1 rounded-full border border-[#20a7c1]/30">
              {t('step2.age_label')}: {childAgeDisplay} {isPrematurityAdjusted ? t('step2.corrected') : ''}
            </span>
          )}
          <span className="text-xs font-semibold text-[#783d01] bg-[#ffe4c6] px-2.5 py-0.5 rounded-full">
            {allDomainsSelected ? '10 / 10 domains included' : 'Preparing all 10 domains'}
          </span>
        </div>
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#1b1c1c] mb-2 tracking-tight">
          {t('step2.title')}
        </h1>
        <p className="text-sm sm:text-base text-[#3d494c] leading-relaxed">
          All ten developmental domains are included automatically. Your responses and any areas you wish to discuss help guide the observation journey; no domain is skipped.
        </p>
        <div className="mt-5 p-4 rounded-2xl bg-[#fff8f4] border border-[#f9dec0]">
          <span className="text-[11px] uppercase tracking-wider font-bold text-[#006879] block mb-1">
            Age-aware screening
          </span>
          <p className="text-xs text-[#3d494c]">
            Questions are selected from the relevant age group. Some domains may show future milestones when no questions are eligible for the child's current age.
          </p>
          <p className="text-xs text-[#3d494c] mt-2">
            This is a parent-reported developmental observation, not a diagnosis. All responses are intended for professional review.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
        {DOMAINS.map((domain) => {
          const eligibleQuestions = getEligibleQuestionsForDomain(domain.id, childAgeMonths, ageGroupId);
          const eligibleCount = eligibleQuestions.length;
          const localizedTitle = t(`domain.${domain.id}`) !== `domain.${domain.id}` ? t(`domain.${domain.id}`) : domain.title;
          return (
            <div
              key={domain.id}
              className="relative text-left w-full rounded-2xl border border-[#006879] bg-[#abedff]/15 p-5 sm:p-6 shadow-sm ring-1 ring-[#006879]/30"
            >
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0 bg-[#20a7c1] text-white shadow-sm">
                  <span className="material-symbols-outlined text-[26px]">{domain.icon}</span>
                </div>
                <div className="pr-6">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-display font-bold text-base sm:text-lg text-[#1b1c1c]">{localizedTitle}</h3>
                    <span className="material-symbols-outlined text-[#006879] text-lg" aria-label="Included">check_circle</span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#3d494c] leading-relaxed mb-2.5">{domain.description}</p>
                  <span className="text-[11px] font-bold text-[#006879] bg-[#abedff]/30 px-2 py-0.5 rounded-md">
                    {eligibleCount > 0
                      ? language === 'hi'
                        ? `${eligibleCount} आयु-आधारित अवलोकन`
                        : `${eligibleCount} age-matched observations`
                      : language === 'hi'
                        ? 'भावी मील का पत्थर'
                        : 'Future milestone area'}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="fixed bottom-0 left-0 w-full bg-[#fff8f4]/90 backdrop-blur-md border-t border-[#f9dec0] p-4 sm:p-5 z-50 flex justify-center shadow-lg">
        <div className="w-full max-w-md flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="px-5 py-3.5 rounded-full text-[#006879] font-display font-semibold text-sm hover:bg-[#fff1e5] active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer border border-[#bcc9cc]/50"
          >
            <span className="material-symbols-outlined text-base">arrow_back</span>
            <span>{t('btn.back')}</span>
          </button>
          <button
            type="button"
            onClick={onContinue}
            className="flex-1 font-display font-semibold text-base py-3.5 px-6 rounded-full flex items-center justify-center gap-2 transition-all duration-200 shadow-md bg-[#006879] text-white hover:bg-[#004e5c] active:scale-[0.98] cursor-pointer shadow-[#006879]/25"
          >
            <span>Continue with all 10 domains</span>
            <span className="material-symbols-outlined text-lg">arrow_forward</span>
          </button>
        </div>
      </div>
    </main>
  );
};
