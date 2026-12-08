import React from 'react';
import { DomainId, ObservationState } from '../types';
import { getDomainById, getEligibleQuestionsForDomain } from '../data/domains';
import { calculateDevelopmentalAge } from '../utils/formatters';
import { useLanguage } from '../i18n/LanguageContext';
import { getEffectiveQuestion, getLocalizedOptionLabel } from '../i18n/questions/registry';
import { ScrollReveal } from './ScrollReveal';

interface ReviewScreenProps {
  observationState: ObservationState;
  onEditDomain: (domainId: DomainId) => void;
  onEditImportantQuestion: () => void;
  onSubmitScreening: () => void;
  onViewReport?: () => void;
  onBack: () => void;
}

export const ReviewScreen: React.FC<ReviewScreenProps> = ({
  observationState,
  onEditDomain,
  onEditImportantQuestion,
  onSubmitScreening,
  onViewReport,
  onBack,
}) => {
  const { t, language } = useLanguage();
  const isReadOnlySubmitted = Boolean(observationState.isSubmitted);
  const {
    championDetails,
    selectedDomainIds,
    domainAnswers,
    oneImportantQuestion,
  } = observationState;

  const activeDomainIds: DomainId[] =
    selectedDomainIds.length > 0
      ? selectedDomainIds
      : observationState.selectedDomainId
        ? [observationState.selectedDomainId]
        : [];

  const ageData = calculateDevelopmentalAge(
    championDetails.dob,
    championDetails.prematurity,
    championDetails.weeksEarly ?? 4,
    championDetails.screeningDate
  );

  const effectiveAge = ageData.effectiveAgeMonths;
  const activeAgeGroupId = observationState.ageGroupId || ageData.ageGroupId || undefined;

  const domainReviewBlocks = activeDomainIds
    .map((domainId) => {
      const domain = getDomainById(domainId);
      if (!domain) return null;
      const eligibleQuestions = getEligibleQuestionsForDomain(
        domain.id,
        effectiveAge,
        activeAgeGroupId
      );
      const answeredQuestions = eligibleQuestions.filter((q) => Boolean(domainAnswers[q.id]));
      const localizedTitle =
        t(`domain.${domain.id}`) !== `domain.${domain.id}`
          ? t(`domain.${domain.id}`)
          : domain.title;
      return {
        domain,
        localizedTitle,
        eligibleQuestions,
        answeredQuestions,
      };
    })
    .filter((block): block is NonNullable<typeof block> => Boolean(block));

  const totalEligible = domainReviewBlocks.reduce(
    (sum, block) => sum + block.eligibleQuestions.length,
    0
  );
  const totalAnswered = domainReviewBlocks.reduce(
    (sum, block) => sum + block.answeredQuestions.length,
    0
  );
  const isComplete = totalEligible > 0 && totalAnswered >= totalEligible;

  const childDisplayLabel =
    championDetails.childName && !championDetails.isAnonymousChild
      ? championDetails.childName
      : t('step1.anonymous_champion_label');

  return (
    <main className="w-full max-w-3xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 pb-28 animate-fadeIn">
      {/* Header */}
      <div className="mb-6">
        <p className="text-xs font-bold uppercase tracking-wider text-[#006879] mb-1.5">
          {isReadOnlySubmitted ? t('review.submitted_badge') : t('review.optional_badge')}
        </p>
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#1b1c1c] mb-2 tracking-tight">
          {t('review.title')}
        </h1>
        <p className="text-sm sm:text-base text-[#3d494c] leading-relaxed">
          {isReadOnlySubmitted ? t('review.submitted_subtitle') : t('review.subtitle')}
        </p>
      </div>

      {/* Compact Child & Verified Parent Profile Summary */}
      <ScrollReveal>
        <section className="bg-white rounded-2xl p-4 sm:p-5 border border-[#f2dfd0] shadow-xs mb-6">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#006879] mb-2.5">
            {t('review.child_parent_summary')}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs text-[#3d494c]">
            <div className="p-2.5 rounded-xl bg-[#fffaf5] border border-[#f2dfd0]">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#6d797d] block">
                {t('report.child_label')}
              </span>
              <span className="font-display font-bold text-sm text-[#1b1c1c]">
                {childDisplayLabel}
              </span>
            </div>
            <div className="p-2.5 rounded-xl bg-[#fffaf5] border border-[#f2dfd0]">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#6d797d] block">
                {t('report.parent_label')}
              </span>
              <span className="font-display font-bold text-sm text-[#1b1c1c]">
                {championDetails.parentName || '—'}
              </span>
              {championDetails.phoneMasked && (
                <span className="block text-[11px] text-[#006879] font-medium">
                  {championDetails.phoneMasked}
                </span>
              )}
            </div>
            <div className="p-2.5 rounded-xl bg-[#fffaf5] border border-[#f2dfd0]">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#6d797d] block">
                {t('step3.profile_id_label')}
              </span>
              <span className="font-mono font-bold text-sm text-[#006879]">
                {championDetails.anonymousId}
              </span>
            </div>
          </div>
        </section>
      </ScrollReveal>

      {/* Selected Developmental Areas Review Cards (Single or Multiple) */}
      {domainReviewBlocks.map(({ domain, localizedTitle, eligibleQuestions, answeredQuestions }) => (
        <ScrollReveal key={domain.id}>
          <section className="bg-white rounded-3xl p-5 sm:p-6 shadow-[0_6px_28px_rgba(29,178,199,0.08)] border border-[#FCCD9C] mb-6">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 border-b border-[#FCCD9C]/70">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#fff1e5] text-[#006879] flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-xl">{domain.icon}</span>
                </div>
                <div>
                  <h2 className="font-display font-bold text-base sm:text-lg text-[#1b1c1c]">
                    {localizedTitle}
                  </h2>
                  <p className="text-xs text-[#556063]">
                    {t('review.single_area_summary', {
                      answered: answeredQuestions.length,
                      total: eligibleQuestions.length,
                    })}
                  </p>
                </div>
              </div>

              {!isReadOnlySubmitted && (
                <button
                  type="button"
                  onClick={() => onEditDomain(domain.id)}
                  className="ms-btn-secondary min-h-[40px] px-4 py-2 rounded-full bg-[#fff8f4] hover:bg-[#fff1e5] text-[#006879] border border-[#FCCD9C] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-sm">edit</span>
                  <span>{t('review.edit')}</span>
                </button>
              )}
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
        </ScrollReveal>
      ))}

      {/* Question 11 Optional Parent Input Review Card */}
      <ScrollReveal>
        <section className="bg-white rounded-3xl p-5 sm:p-6 border border-[#FCCD9C] shadow-xs mb-6">
          <div className="flex items-center justify-between gap-3 mb-3">
            <h3 className="font-display font-bold text-base text-[#1b1c1c]">
              {t('q11.title')}
            </h3>
            {!isReadOnlySubmitted && (
              <button
                type="button"
                onClick={onEditImportantQuestion}
                className="ms-btn-secondary min-h-[40px] px-4 py-2 rounded-full bg-[#fff8f4] hover:bg-[#fff1e5] text-[#006879] border border-[#FCCD9C] text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <span className="material-symbols-outlined text-sm">edit</span>
                <span>{t('review.edit')}</span>
              </button>
            )}
          </div>
          <p className="text-sm text-[#3d494c] bg-[#fffaf5] p-4 rounded-2xl border border-[#f2dfd0] leading-relaxed whitespace-pre-line">
            {oneImportantQuestion?.trim() ? oneImportantQuestion : t('review.no_note')}
          </p>
        </section>
      </ScrollReveal>

      {!isReadOnlySubmitted && !isComplete && (
        <div
          role="alert"
          className="mb-6 p-4 rounded-2xl bg-[#fff1e5] border border-[#F39157] flex items-start gap-3 text-xs sm:text-sm text-[#783d01]"
        >
          <span className="material-symbols-outlined text-xl text-[#F39157] shrink-0">error</span>
          <span className="font-semibold leading-relaxed">{t('review.incomplete_warning')}</span>
        </div>
      )}

      {/* Action Controls: Read-Only Post-Submission vs Pre-Submission */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-4 border-t border-[#f9dec0]">
        <button
          type="button"
          onClick={onBack}
          className="ms-btn-secondary min-h-[48px] px-5 py-3 rounded-full text-[#006879] bg-white font-display font-semibold text-sm hover:bg-[#fff1e5] flex items-center justify-center gap-1.5 cursor-pointer border border-[#bcc9cc] whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-base">arrow_back</span>
          <span>
            {isReadOnlySubmitted ? t('review.back_to_confirmation') : t('review.return_to_q11')}
          </span>
        </button>

        {isReadOnlySubmitted ? (
          onViewReport && (
            <button
              type="button"
              onClick={onViewReport}
              className="ms-btn-primary min-h-[48px] px-8 py-3 rounded-full bg-[#006879] hover:bg-[#004e5c] text-white font-display font-semibold text-sm sm:text-base shadow-md shadow-[#006879]/25 cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-lg">description</span>
              <span>{t('ready.view_report_btn')}</span>
            </button>
          )
        ) : (
          <button
            type="button"
            onClick={onSubmitScreening}
            disabled={!isComplete}
            className={`min-h-[48px] px-8 py-3 rounded-full font-display font-semibold text-sm sm:text-base flex items-center justify-center gap-2 whitespace-nowrap ${
              isComplete
                ? 'ms-btn-primary bg-[#006879] hover:bg-[#004e5c] text-white shadow-md shadow-[#006879]/25 cursor-pointer'
                : 'bg-[#e4e2e2] text-[#6d797d] cursor-not-allowed transition-colors'
            }`}
          >
            <span>{t('review.submit_now')}</span>
            <span className="material-symbols-outlined text-lg">check_circle</span>
          </button>
        )}
      </div>
    </main>
  );
};
