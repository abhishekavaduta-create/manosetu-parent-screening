import React from 'react';
import { AlertCircle, ArrowLeft, CheckCircle2, FileText, Pencil } from 'lucide-react';
import { DomainId, ObservationState } from '../../types';
import { getDomainById, getEligibleQuestionsForDomain } from '../../data/domains';
import { calculateDevelopmentalAge } from '../../utils/formatters';
import { useLanguage } from '../../i18n/LanguageContext';
import { getEffectiveQuestion, getLocalizedOptionLabel } from '../../i18n/questions/registry';
import { MobileDomainIcon } from '../utils/mobileIcons';

interface MobileReviewScreenProps {
  observationState: ObservationState;
  onEditDomain: (domainId: DomainId) => void;
  onEditImportantQuestion: () => void;
  onSubmitScreening: () => void;
  onViewReport?: () => void;
  onBack: () => void;
}

/**
 * Screen 5 – Mobile Review & Submission
 * Compact, easy-to-scan answer review with 1-tap Edit controls and clear Submit CTA.
 * Automatically switches to read-only review after submission.
 */
export const MobileReviewScreen: React.FC<MobileReviewScreenProps> = ({
  observationState,
  onEditDomain,
  onEditImportantQuestion,
  onSubmitScreening,
  onViewReport,
  onBack,
}) => {
  const { t, language } = useLanguage();
  const isReadOnly = Boolean(observationState.isSubmitted);
  const { championDetails, selectedDomainIds, domainAnswers, oneImportantQuestion } =
    observationState;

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

  const blocks = activeDomainIds
    .map((domainId) => {
      const domain = getDomainById(domainId);
      if (!domain) return null;
      const eligibleQuestions = getEligibleQuestionsForDomain(
        domain.id,
        effectiveAge,
        activeAgeGroupId
      );
      const answeredCount = eligibleQuestions.filter((q) => Boolean(domainAnswers[q.id])).length;
      const localizedTitle =
        t(`domain.${domain.id}`) !== `domain.${domain.id}` ? t(`domain.${domain.id}`) : domain.title;
      return { domain, localizedTitle, eligibleQuestions, answeredCount };
    })
    .filter((b): b is NonNullable<typeof b> => Boolean(b));

  const totalEligible = blocks.reduce((acc, b) => acc + b.eligibleQuestions.length, 0);
  const totalAnswered = blocks.reduce((acc, b) => acc + b.answeredCount, 0);
  const isComplete = totalEligible > 0 && totalAnswered >= totalEligible;

  const childDisplay =
    championDetails.childName && !championDetails.isAnonymousChild
      ? championDetails.childName
      : t('step1.anonymous_champion_label');

  return (
    <main
      data-testid="mobile-review-screen"
      className="flex-1 w-full max-w-[430px] mx-auto px-3.5 pt-4 pb-24 mobile-enter"
    >
      <div className="mb-3.5 space-y-1">
        <p className="text-[11px] font-bold text-[#006879]">
          {isReadOnly ? t('review.submitted_badge') : t('review.optional_badge')}
        </p>
        <h1 className="font-display font-extrabold text-xl text-[#1b1c1c] leading-snug">
          {t('review.title')}
        </h1>
        <p className="text-xs text-[#4e5b5e] leading-relaxed">
          {isReadOnly ? t('review.submitted_subtitle') : t('review.subtitle')}
        </p>
      </div>

      {/* Compact Child & Parent Info Strip */}
      <section className="bg-white rounded-2xl p-3.5 border border-[#EFE2D3] mb-3.5 grid grid-cols-2 gap-2.5 text-xs">
        <div className="min-w-0">
          <span className="text-[10.5px] font-semibold text-[#6d797d] block">
            {t('report.child_label')}
          </span>
          <span className="font-display font-bold text-sm text-[#1b1c1c] block truncate">
            {childDisplay}
          </span>
        </div>
        <div className="min-w-0">
          <span className="text-[10.5px] font-semibold text-[#6d797d] block">
            {t('report.parent_label')}
          </span>
          <span className="font-display font-bold text-sm text-[#1b1c1c] block truncate">
            {championDetails.parentName || '—'}
          </span>
          {championDetails.phoneMasked && (
            <span className="text-[11px] text-[#006879] font-medium block truncate tabular-nums">
              {championDetails.phoneMasked}
            </span>
          )}
        </div>
      </section>

      {/* Compact Answers List */}
      {blocks.map(({ domain, localizedTitle, eligibleQuestions, answeredCount }) => (
        <section
          key={domain.id}
          className="bg-white rounded-2xl p-4 border border-[#EFE2D3] shadow-[0_2px_14px_rgba(29,178,199,0.05)] mb-3.5"
        >
          <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b border-[#f2dfd0]">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-8 h-8 rounded-xl bg-[#fff1e5] text-[#006879] flex items-center justify-center shrink-0">
                <MobileDomainIcon domainId={domain.id} className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <h2 className="font-display font-bold text-sm text-[#1b1c1c] truncate">
                  {localizedTitle}
                </h2>
                <p className="text-[11px] text-[#556063] tabular-nums">
                  {answeredCount} / {eligibleQuestions.length}
                </p>
              </div>
            </div>

            {!isReadOnly && (
              <button
                type="button"
                data-testid={`mobile-review-edit-${domain.id}`}
                onClick={() => onEditDomain(domain.id)}
                className="mobile-tap min-h-[36px] px-3 py-1 rounded-full bg-[#fffaf5] border border-[#FCCD9C] text-[#006879] text-xs font-bold inline-flex items-center gap-1 cursor-pointer shrink-0"
              >
                <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t('review.edit')}</span>
              </button>
            )}
          </div>

          <div className="divide-y divide-[#f2dfd0]">
            {eligibleQuestions.map((q, idx) => {
              const rawVal = domainAnswers[q.id];
              const valStr = Array.isArray(rawVal) ? rawVal[0] : rawVal;
              const locQ = getEffectiveQuestion(q, language, effectiveAge);
              const answerLabel = valStr
                ? getLocalizedOptionLabel(q, String(valStr), language)
                : t('review.not_answered_yet');

              return (
                <div key={q.id} className="py-2.5 first:pt-0 last:pb-0 space-y-0.5">
                  <p className="text-xs font-semibold text-[#1b1c1c] leading-snug">
                    <span className="text-[#006879] font-bold mr-1 tabular-nums">{idx + 1}.</span>
                    {locQ.title}
                  </p>
                  <p
                    className={`text-xs font-medium leading-snug ${
                      valStr ? 'text-[#006879]' : 'text-[#93000a]'
                    }`}
                  >
                    {answerLabel}
                  </p>
                </div>
              );
            })}
          </div>
        </section>
      ))}

      {/* Question 11 Review */}
      <section className="bg-white rounded-2xl p-4 border border-[#EFE2D3] mb-4">
        <div className="flex items-center justify-between gap-2 mb-2">
          <h3 className="font-display font-bold text-sm text-[#1b1c1c]">{t('q11.title')}</h3>
          {!isReadOnly && (
            <button
              type="button"
              data-testid="mobile-review-edit-q11"
              onClick={onEditImportantQuestion}
              className="mobile-tap min-h-[34px] px-3 py-1 rounded-full bg-[#fffaf5] border border-[#FCCD9C] text-[#006879] text-xs font-bold inline-flex items-center gap-1 cursor-pointer shrink-0"
            >
              <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t('review.edit')}</span>
            </button>
          )}
        </div>
        <p className="text-xs text-[#3d494c] bg-[#fffaf5] p-3 rounded-xl border border-[#f2dfd0] leading-relaxed whitespace-pre-line">
          {oneImportantQuestion?.trim() ? oneImportantQuestion : t('review.no_note')}
        </p>
      </section>

      {!isReadOnly && !isComplete && (
        <div
          role="alert"
          className="mb-3.5 p-3 rounded-xl bg-[#fff1e5] border border-[#F39157] text-xs text-[#783d01] font-semibold flex items-start gap-2"
        >
          <AlertCircle className="w-4 h-4 text-[#F39157] shrink-0 mt-0.5" aria-hidden="true" />
          <span>{t('review.incomplete_warning')}</span>
        </div>
      )}

      {/* Primary Action */}
      <div className="space-y-2.5">
        {isReadOnly ? (
          onViewReport && (
            <button
              type="button"
              data-testid="mobile-review-view-result-btn"
              onClick={onViewReport}
              className="mobile-tap w-full min-h-[50px] px-5 py-3 rounded-full bg-[#006879] hover:bg-[#004e5c] text-white font-display font-bold text-[15px] shadow-md shadow-[#006879]/20 flex items-center justify-center gap-2 cursor-pointer"
            >
              <FileText className="w-4.5 h-4.5 shrink-0" aria-hidden="true" />
              <span>{t('ready.view_report_btn')}</span>
            </button>
          )
        ) : (
          <button
            type="button"
            data-testid="mobile-review-submit-btn"
            onClick={onSubmitScreening}
            disabled={!isComplete}
            className={`w-full min-h-[50px] px-5 py-3 rounded-full font-display font-bold text-[15px] flex items-center justify-center gap-2 ${
              isComplete
                ? 'mobile-tap bg-[#006879] hover:bg-[#004e5c] text-white shadow-md shadow-[#006879]/20 cursor-pointer'
                : 'bg-[#e4e2e2] text-[#6d797d] cursor-not-allowed'
            }`}
          >
            <span>{t('review.submit_now')}</span>
            <CheckCircle2 className="w-4.5 h-4.5 shrink-0" aria-hidden="true" />
          </button>
        )}

        <button
          type="button"
          onClick={onBack}
          className="mobile-tap w-full min-h-[44px] px-4 py-2 rounded-full bg-white border border-[#bcc9cc] text-[#006879] font-display font-semibold text-sm flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{isReadOnly ? t('review.back_to_confirmation') : t('review.return_to_q11')}</span>
        </button>
      </div>
    </main>
  );
};
