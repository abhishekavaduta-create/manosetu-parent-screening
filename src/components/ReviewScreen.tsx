import React from 'react';
import { DomainId, ObservationState } from '../types';
import { getDomainById, getEligibleQuestionsForDomain } from '../data/domains';
import { calculateDevelopmentalAge } from '../utils/formatters';
import { useLanguage } from '../i18n/LanguageContext';
import { getEffectiveQuestion, getLocalizedOptionLabel } from '../i18n/questions/registry';

interface ReviewScreenProps {
  observationState: ObservationState;
  onEditDomain: (domainId: DomainId) => void;
  onEditImportantQuestion: () => void;
  onSubmitScreening: () => void;
  onBack: () => void;
}

export const ReviewScreen: React.FC<ReviewScreenProps> = ({
  observationState,
  onEditDomain,
  onEditImportantQuestion,
  onSubmitScreening,
  onBack,
}) => {
  const { t, language } = useLanguage();
  const {
    championDetails,
    selectedDomainIds,
    domainAnswers,
    oneImportantQuestion,
  } = observationState;

  const activeDomainId = observationState.selectedDomainId || selectedDomainIds[0];
  const domain = activeDomainId ? getDomainById(activeDomainId) : undefined;

  const ageData = calculateDevelopmentalAge(
    championDetails.dob,
    championDetails.prematurity,
    championDetails.weeksEarly ?? 4,
    championDetails.screeningDate
  );

  const effectiveAge = ageData.effectiveAgeMonths;
  const activeAgeGroupId = observationState.ageGroupId || ageData.ageGroupId || undefined;

  const eligibleQuestions = domain
    ? getEligibleQuestionsForDomain(domain.id, effectiveAge, activeAgeGroupId)
    : [];
  const answeredQuestions = eligibleQuestions.filter((q) => Boolean(domainAnswers[q.id]));
  const isComplete = eligibleQuestions.length > 0 && answeredQuestions.length >= eligibleQuestions.length;

  const localizedDomainTitle = domain
    ? t(`domain.${domain.id}`) !== `domain.${domain.id}`
      ? t(`domain.${domain.id}`)
      : domain.title
    : '';

  return (
    <main className="w-full max-w-3xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 pb-28 animate-fadeIn">
      {/* Header */}
      <div className="mb-6">
        <p className="text-xs font-bold uppercase tracking-wider text-[#006879] mb-1.5">
          {t('review.optional_badge')}
        </p>
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#1b1c1c] mb-2 tracking-tight">
          {t('review.title')}
        </h1>
        <p className="text-sm sm:text-base text-[#3d494c] leading-relaxed">
          {t('review.subtitle')}
        </p>
      </div>

      {/* Single Selected Area Answers Card */}
      {domain && (
        <section className="bg-white rounded-3xl p-5 sm:p-6 shadow-[0_6px_28px_rgba(29,178,199,0.08)] border border-[#FCCD9C] mb-6">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 border-b border-[#FCCD9C]/70">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#fff1e5] text-[#006879] flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-xl">{domain.icon}</span>
              </div>
              <div>
                <h2 className="font-display font-bold text-base sm:text-lg text-[#1b1c1c]">
                  {localizedDomainTitle}
                </h2>
                <p className="text-xs text-[#556063]">
                  {t('review.single_area_summary', {
                    answered: answeredQuestions.length,
                    total: eligibleQuestions.length,
                  })}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onEditDomain(domain.id)}
              className="min-h-[40px] px-4 py-2 rounded-full bg-[#fff8f4] hover:bg-[#fff1e5] text-[#006879] border border-[#FCCD9C] text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <span className="material-symbols-outlined text-sm">edit</span>
              <span>{t('review.edit')}</span>
            </button>
          </div>

          <div className="space-y-3">
            {eligibleQuestions.map((q, index) => {
              const rawVal = domainAnswers[q.id];
              const valStr = Array.isArray(rawVal) ? rawVal[0] : rawVal;
              const locQ = getEffectiveQuestion(q, language, effectiveAge);
              const answerLabel = valStr
                ? getLocalizedOptionLabel(q, String(valStr), language)
                : t('review.not_answered_yet');

              return (
                <div
                  key={q.id}
                  className="p-3.5 rounded-2xl bg-[#fffaf5] border border-[#f2dfd0]"
                >
                  <p className="font-semibold text-[#1b1c1c] text-xs sm:text-sm mb-1">
                    <span className="text-[#006879] font-bold mr-1.5">{index + 1}.</span>
                    {locQ.title}
                  </p>
                  <p
                    className={`text-xs sm:text-sm font-medium flex items-start gap-1.5 ${
                      valStr ? 'text-[#006879]' : 'text-[#93000a]'
                    }`}
                  >
                    <span className="material-symbols-outlined text-sm mt-0.5 text-[#1DB2C7]">
                      arrow_right
                    </span>
                    <span>{answerLabel}</span>
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Question 11 Optional Parent Input Review Card */}
      <section className="bg-white rounded-3xl p-5 sm:p-6 border border-[#FCCD9C] shadow-xs mb-6">
        <div className="flex items-center justify-between gap-3 mb-3">
          <h3 className="font-display font-bold text-base text-[#1b1c1c]">
            {t('q11.title')}
          </h3>
          <button
            type="button"
            onClick={onEditImportantQuestion}
            className="min-h-[40px] px-4 py-2 rounded-full bg-[#fff8f4] hover:bg-[#fff1e5] text-[#006879] border border-[#FCCD9C] text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shrink-0"
          >
            <span className="material-symbols-outlined text-sm">edit</span>
            <span>{t('review.edit')}</span>
          </button>
        </div>
        <p className="text-sm text-[#3d494c] bg-[#fffaf5] p-4 rounded-2xl border border-[#f2dfd0] leading-relaxed">
          {oneImportantQuestion?.trim() ? oneImportantQuestion : t('review.no_note')}
        </p>
      </section>

      {!isComplete && (
        <div
          role="alert"
          className="mb-6 p-4 rounded-2xl bg-[#fff1e5] border border-[#F39157] flex items-start gap-3 text-xs sm:text-sm text-[#783d01]"
        >
          <span className="material-symbols-outlined text-xl text-[#F39157] shrink-0">error</span>
          <span className="font-semibold leading-relaxed">{t('review.incomplete_warning')}</span>
        </div>
      )}

      {/* Action Controls: Back to Q11 + Direct Submit */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-4 border-t border-[#f9dec0]">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[48px] px-5 py-3 rounded-full text-[#006879] bg-white font-display font-semibold text-sm hover:bg-[#fff1e5] active:scale-95 transition-all flex items-center justify-center gap-1.5 cursor-pointer border border-[#bcc9cc] whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-base">arrow_back</span>
          <span>{t('review.return_to_q11')}</span>
        </button>

        <button
          type="button"
          onClick={onSubmitScreening}
          disabled={!isComplete}
          className={`min-h-[48px] px-8 py-3 rounded-full font-display font-semibold text-sm sm:text-base transition-all flex items-center justify-center gap-2 whitespace-nowrap ${
            isComplete
              ? 'bg-[#006879] hover:bg-[#004e5c] text-white shadow-md shadow-[#006879]/25 active:scale-[0.98] cursor-pointer'
              : 'bg-[#e4e2e2] text-[#6d797d] cursor-not-allowed'
          }`}
        >
          <span>{t('review.submit_now')}</span>
          <span className="material-symbols-outlined text-lg">check_circle</span>
        </button>
      </div>
    </main>
  );
};
