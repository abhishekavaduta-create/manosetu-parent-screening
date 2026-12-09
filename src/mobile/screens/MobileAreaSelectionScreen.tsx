import React, { useState } from 'react';
import { AlertCircle, ArrowRight } from 'lucide-react';
import { DomainId } from '../../types';
import { DOMAINS, getEligibleQuestionsForDomain } from '../../data/domains';
import { AgeGroupId } from '../../config/ageGroups';
import { formatCompactChildAge } from '../../utils/formatters';
import { useLanguage } from '../../i18n/LanguageContext';
import { MobileDomainIcon } from '../utils/mobileIcons';

interface MobileAreaSelectionScreenProps {
  selectedDomainId: DomainId | null;
  childAgeMonths: number;
  ageGroupId?: AgeGroupId;
  isPrematurityAdjusted?: boolean;
  onSelectDomain: (domainId: DomainId) => void;
  onContinue: () => void | Promise<void>;
}

/**
 * Screen 3 – Single Developmental Area Selection (Mobile-First)
 * - Strictly ONE developmental area per screening
 * - Compact 2-column touch-friendly cards optimized for 320px–430px widths
 * - Clearly shows selected area & explains another area can be screened separately
 */
export const MobileAreaSelectionScreen: React.FC<MobileAreaSelectionScreenProps> = ({
  selectedDomainId,
  childAgeMonths,
  ageGroupId,
  isPrematurityAdjusted,
  onSelectDomain,
  onContinue,
}) => {
  const { t, language } = useLanguage();
  const [showError, setShowError] = useState(false);
  const [isContinuing, setIsContinuing] = useState(false);

  const compactChildAge = formatCompactChildAge(childAgeMonths, language);
  const selectedDomain = selectedDomainId
    ? DOMAINS.find((d) => d.id === selectedDomainId)
    : undefined;
  const selectedLabel = selectedDomainId
    ? t(`domain.${selectedDomainId}`) !== `domain.${selectedDomainId}`
      ? t(`domain.${selectedDomainId}`)
      : selectedDomain?.title || selectedDomainId
    : '';

  const separateAreaHint =
    language === 'te'
      ? 'ఒక్కసారికి ఒక విభాగాన్ని ఎంచుకోండి. తర్వాత మరో విభాగానికి వేరే స్క్రీనింగ్ చేయవచ్చు.'
      : 'Select one area for this screening. You can complete a separate screening for another area anytime.';

  const handleContinue = async () => {
    if (!selectedDomainId) {
      setShowError(true);
      return;
    }
    setShowError(false);
    setIsContinuing(true);
    try {
      await onContinue();
    } finally {
      setIsContinuing(false);
    }
  };

  return (
    <main
      data-testid="mobile-area-selection-screen"
      className="flex-1 w-full max-w-[430px] mx-auto px-3.5 pt-4 pb-24 mobile-enter"
    >
      {/* Compact Header */}
      <div className="mb-3 space-y-1">
        <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
          <span className="text-[#006879]">{t('page2.step_indicator')}</span>
          {compactChildAge && (
            <span data-testid="step2-compact-age" className="text-[#4e5b5e] truncate">
              {compactChildAge}
              {isPrematurityAdjusted ? ` (${t('step2.corrected')})` : ''}
            </span>
          )}
        </div>
        <h1 className="font-display font-extrabold text-xl text-[#1b1c1c] leading-snug">
          {t('step2.single_title')}
        </h1>
        <p className="text-xs text-[#4e5b5e] leading-relaxed">{separateAreaHint}</p>
      </div>

      {/* Selected Area Confirmation Line */}
      {selectedLabel && (
        <div
          data-testid="mobile-selected-area-summary"
          className="mb-3 px-3 py-2 rounded-xl bg-[#f4fbfd] border border-[#1DB2C7]/45 flex items-center justify-between gap-2 text-xs"
        >
          <span className="text-[#4e5b5e] font-semibold">
            {language === 'te' ? 'ఎంచుకున్న విభాగం:' : 'Selected:'}
          </span>
          <span className="font-display font-bold text-[#006879] truncate">{selectedLabel}</span>
        </div>
      )}

      {showError && !selectedDomainId && (
        <div
          role="alert"
          className="mb-3 px-3 py-2 rounded-xl bg-[#fff4f2] border border-[#ba1a1a]/35 text-xs text-[#93000a] font-semibold flex items-center gap-1.5"
        >
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{t('step2.select_min_error')}</span>
        </div>
      )}

      {/* Compact Single-Select 2-Column Touch Grid */}
      <div
        role="radiogroup"
        aria-label={t('step2.single_title')}
        data-testid="domain-single-select-grid"
        className="grid grid-cols-2 gap-2.5"
      >
        {DOMAINS.map((domain) => {
          const isSelected = selectedDomainId === domain.id;
          const count = getEligibleQuestionsForDomain(domain.id, childAgeMonths, ageGroupId).length;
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
              onClick={() => {
                setShowError(false);
                onSelectDomain(domain.id);
              }}
              className={`mobile-tap text-left w-full rounded-2xl border-2 p-3 flex flex-col justify-between gap-2 min-h-[96px] cursor-pointer ${
                isSelected
                  ? 'border-[#1DB2C7] bg-[#eef8fa] shadow-[0_3px_12px_rgba(29,178,199,0.16)]'
                  : 'border-[#EFE2D3] bg-white hover:border-[#1DB2C7]/60'
              }`}
            >
              <div className="flex items-center justify-between gap-1.5 w-full">
                <span
                  className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                    isSelected ? 'bg-[#006879] text-white' : 'bg-[#fff1e5] text-[#006879]'
                  }`}
                >
                  <MobileDomainIcon domainId={domain.id} className="w-4 h-4" />
                </span>
                <span
                  aria-hidden="true"
                  className={`w-4.5 h-4.5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                    isSelected ? 'border-[#006879] bg-[#006879]' : 'border-[#9fb1b5] bg-white'
                  }`}
                >
                  {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                </span>
              </div>

              <div className="min-w-0 space-y-0.5">
                <h2 className="font-display font-bold text-[12.5px] min-[360px]:text-[13px] text-[#1b1c1c] leading-snug break-words">
                  {localizedTitle}
                </h2>
                <p className="text-[11px] font-semibold text-[#006879] tabular-nums">
                  {t('step2.questions_count_badge', { count })}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Primary Continue CTA */}
      <div className="mt-4">
        <button
          type="button"
          data-testid="domain-continue-btn"
          onClick={handleContinue}
          disabled={isContinuing}
          aria-disabled={!selectedDomainId}
          className={`w-full min-h-[50px] px-5 py-3 rounded-full font-display font-bold text-[15px] flex items-center justify-center gap-2 ${
            selectedDomainId && !isContinuing
              ? 'mobile-tap bg-[#006879] hover:bg-[#004e5c] text-white shadow-md shadow-[#006879]/20 cursor-pointer'
              : 'bg-[#e4e2e2] text-[#6d797d] cursor-pointer'
          }`}
        >
          <span>{selectedDomainId ? t('step2.continue_btn') : t('step2.select_one_prompt')}</span>
          <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
        </button>
      </div>
    </main>
  );
};
