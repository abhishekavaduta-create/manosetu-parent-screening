import React from 'react';
import { DOMAINS, getEligibleQuestionsForDomain } from '../data/domains';
import { DomainId } from '../types';
import { AgeGroupId } from '../config/ageGroups';
import { useLanguage } from '../i18n/LanguageContext';

interface DomainSelectionScreenProps {
  selectedDomainIds: DomainId[];
  childAgeMonths: number;
  childAgeDisplay?: string;
  ageGroupId?: AgeGroupId;
  isPrematurityAdjusted?: boolean;
  onToggleDomain: (domainId: DomainId) => void;
  onSelectAll?: () => void;
  onContinue: () => void;
  onBack: () => void;
}

export const DomainSelectionScreen: React.FC<DomainSelectionScreenProps> = ({
  selectedDomainIds,
  childAgeMonths,
  childAgeDisplay,
  ageGroupId,
  isPrematurityAdjusted,
  onToggleDomain,
  onSelectAll,
  onContinue,
  onBack,
}) => {
  const { t, language } = useLanguage();
  const selectedCount = selectedDomainIds.length;
  const allSelected = selectedCount === DOMAINS.length;

  return (
    <main className="w-full max-w-4xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 pb-32 animate-fadeIn">
      {/* Header Section */}
      <div className="mb-6 sm:mb-8">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2">
            <span className="text-xs uppercase tracking-wider font-bold text-[#006879] bg-[#fff1e5] px-3 py-1 rounded-full border border-[#f9dec0]">
              {t('step2.badge')}
            </span>
            {childAgeDisplay && (
              <span className="text-xs font-semibold text-[#003741] bg-[#abedff] px-3 py-1 rounded-full border border-[#20a7c1]/30">
                {t('step2.age_label')}: {childAgeDisplay} {isPrematurityAdjusted ? t('step2.corrected') : ''}
              </span>
            )}
          </div>
          <div className="flex items-center gap-3">
            {onSelectAll && (
              <button
                type="button"
                onClick={onSelectAll}
                className="text-xs font-bold text-[#006879] hover:underline cursor-pointer"
              >
                {allSelected ? t('step2.clear_all') : t('step2.select_all')}
              </button>
            )}
            <span className="text-xs font-semibold text-[#783d01] bg-[#ffe4c6] px-2.5 py-0.5 rounded-full">
              {selectedCount > 0
                ? t('step2.selected_count', { count: selectedCount, total: DOMAINS.length })
                : t('step2.select_min')}
            </span>
          </div>
        </div>
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#1b1c1c] mb-2 tracking-tight">
          {t('step2.title')}
        </h1>
        <p className="text-sm sm:text-base text-[#3d494c] leading-relaxed">
          {t('step2.subtitle')}
        </p>
      </div>

      {/* Grid of Domain Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
        {DOMAINS.map((domain) => {
          const isSelected = selectedDomainIds.includes(domain.id);
          const eligibleQuestions = getEligibleQuestionsForDomain(domain.id, childAgeMonths, ageGroupId);
          const eligibleCount = eligibleQuestions.length;
          const localizedTitle = t(`domain.${domain.id}`) !== `domain.${domain.id}` ? t(`domain.${domain.id}`) : domain.title;

          return (
            <button
              key={domain.id}
              type="button"
              onClick={() => onToggleDomain(domain.id)}
              className={`relative text-left w-full rounded-2xl border p-5 sm:p-6 transition-all duration-200 cursor-pointer focus:outline-none flex flex-col justify-between ${
                isSelected
                  ? 'border-[#006879] bg-[#abedff]/15 shadow-[0_4px_20px_rgba(0,104,121,0.12)] ring-1 ring-[#006879]'
                  : 'border-[#bcc9cc]/70 bg-white hover:border-[#20a7c1] hover:bg-[#fff8f4] shadow-sm'
              }`}
            >
              <div className="flex items-start gap-4">
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                    isSelected
                      ? 'bg-[#20a7c1] text-white shadow-sm'
                      : 'bg-[#fff1e5] text-[#006879]'
                  }`}
                >
                  <span className="material-symbols-outlined text-[26px]">
                    {domain.icon}
                  </span>
                </div>
                <div className="pr-6">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-display font-bold text-base sm:text-lg text-[#1b1c1c]">
                      {localizedTitle}
                    </h3>
                  </div>
                  <p className="text-xs sm:text-sm text-[#3d494c] line-clamp-2 leading-relaxed mb-2.5">
                    {domain.description}
                  </p>
                  <div className="flex items-center gap-2">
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

              {/* Selection Check Indicator in Corner */}
              <div
                className={`absolute top-4 right-4 w-6 h-6 rounded-full flex items-center justify-center transition-all ${
                  isSelected
                    ? 'bg-[#006879] text-white opacity-100 scale-100 shadow-sm'
                    : 'border border-[#bcc9cc] bg-white opacity-0 scale-50'
                }`}
              >
                <span className="material-symbols-outlined text-sm font-bold">check</span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Sticky Footer CTA */}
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
            disabled={selectedCount === 0}
            className={`flex-1 font-display font-semibold text-base py-3.5 px-6 rounded-full flex items-center justify-center gap-2 transition-all duration-200 shadow-md ${
              selectedCount > 0
                ? 'bg-[#006879] text-white hover:bg-[#004e5c] active:scale-[0.98] cursor-pointer shadow-[#006879]/25'
                : 'bg-[#e4e2e2] text-[#6d797d] cursor-not-allowed opacity-70'
            }`}
          >
            <span>
              {selectedCount > 0
                ? language === 'hi'
                  ? `${selectedCount} क्षेत्रों के साथ जारी रखें`
                  : `Continue with ${selectedCount} Area${selectedCount > 1 ? 's' : ''}`
                : t('step2.select_min')}
            </span>
            <span className="material-symbols-outlined text-lg">arrow_forward</span>
          </button>
        </div>
      </div>
    </main>
  );
};
