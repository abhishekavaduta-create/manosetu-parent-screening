import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, ArrowLeft, ArrowRight, CheckCircle2, Languages } from 'lucide-react';
import { DomainId, DomainInfo, QuestionDefinition } from '../../types';
import { getDomainById, getEligibleQuestionsForDomain } from '../../data/domains';
import { AgeGroupId } from '../../config/ageGroups';
import { useLanguage } from '../../i18n/LanguageContext';
import { getEffectiveQuestion } from '../../i18n/questions/registry';
import { MobileDomainIcon } from '../utils/mobileIcons';

interface MobileQuestionScreenProps {
  selectedDomainIds: DomainId[];
  editDomainId?: DomainId | null;
  childAgeMonths: number;
  ageGroupId?: AgeGroupId;
  domainAnswers: Record<string, string | string[]>;
  onAnswerQuestion: (questionId: string, answer: string, domainId?: DomainId) => void;
  onCompleteTenQuestions: () => void;
  onBackToSelection: () => void;
  editModeFromReview?: boolean;
  onReturnToReview?: () => void;
  startAtLastQuestion?: boolean;
}

interface QuestionEntry {
  domainId: DomainId;
  domainInfo: DomainInfo;
  question: QuestionDefinition;
  questionIndexInDomain: number;
  domainTotalQuestions: number;
}

/**
 * Screen 4 – Mobile Developmental Questions (One Question at a Time)
 * - Preserves 100% of canonical question wording, answer options, and age-group mapping
 * - Large touch-friendly radio cards (min 50px height)
 * - Clean pinned Previous / Next bar with safe-area padding
 */
export const MobileQuestionScreen: React.FC<MobileQuestionScreenProps> = ({
  selectedDomainIds,
  editDomainId = null,
  childAgeMonths,
  ageGroupId,
  domainAnswers,
  onAnswerQuestion,
  onCompleteTenQuestions,
  onBackToSelection,
  editModeFromReview = false,
  onReturnToReview,
  startAtLastQuestion = false,
}) => {
  const { t, language } = useLanguage();

  const activeDomainIds = useMemo(
    () => (editModeFromReview && editDomainId ? [editDomainId] : selectedDomainIds),
    [editModeFromReview, editDomainId, selectedDomainIds]
  );

  const queue: QuestionEntry[] = useMemo(() => {
    const entries: QuestionEntry[] = [];
    activeDomainIds.forEach((id) => {
      const info = getDomainById(id);
      if (!info) return;
      const qs = getEligibleQuestionsForDomain(id, childAgeMonths, ageGroupId);
      qs.forEach((q, idx) => {
        entries.push({
          domainId: id,
          domainInfo: info,
          question: q,
          questionIndexInDomain: idx,
          domainTotalQuestions: qs.length,
        });
      });
    });
    return entries;
  }, [activeDomainIds, childAgeMonths, ageGroupId]);

  const queueKey = activeDomainIds.join(',');
  const [stepIndex, setStepIndex] = useState(() =>
    startAtLastQuestion && queue.length > 0 ? queue.length - 1 : 0
  );
  const [showRequiredError, setShowRequiredError] = useState(false);

  useEffect(() => {
    setShowRequiredError(false);
    setStepIndex(startAtLastQuestion && queue.length > 0 ? queue.length - 1 : 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queueKey, startAtLastQuestion]);

  if (queue.length === 0) {
    return (
      <main className="flex-1 w-full max-w-[430px] mx-auto px-4 pt-6 pb-20">
        <div className="bg-white rounded-2xl p-5 border border-[#EFE2D3] text-center space-y-3">
          <p className="text-sm text-[#3d494c]">{t('question.milestones_later')}</p>
          <button
            type="button"
            onClick={onBackToSelection}
            className="mobile-tap min-h-[46px] px-5 rounded-full bg-[#006879] text-white text-sm font-bold cursor-pointer"
          >
            {t('btn.back')}
          </button>
        </div>
      </main>
    );
  }

  const safeIndex = Math.min(stepIndex, queue.length - 1);
  const entry = queue[safeIndex];
  const { domainId, domainInfo, question } = entry;
  const localizedQ = getEffectiveQuestion(question, language, childAgeMonths);

  const rawAnswer = domainAnswers[question.id];
  const selectedValue = Array.isArray(rawAnswer)
    ? rawAnswer[0] || ''
    : typeof rawAnswer === 'string'
      ? rawAnswer
      : '';
  const hasAnswered = selectedValue.trim().length > 0;
  const isLastStep = safeIndex === queue.length - 1;
  const progressPct = Math.round(((safeIndex + 1) / queue.length) * 100);

  const localizedDomainTitle =
    t(`domain.${domainId}`) !== `domain.${domainId}` ? t(`domain.${domainId}`) : domainInfo.title;

  const handleNext = () => {
    if (!hasAnswered) {
      setShowRequiredError(true);
      return;
    }
    setShowRequiredError(false);
    if (!isLastStep) {
      setStepIndex((prev) => prev + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (editModeFromReview && onReturnToReview) {
      onReturnToReview();
    } else {
      onCompleteTenQuestions();
    }
  };

  const handlePrevious = () => {
    setShowRequiredError(false);
    if (safeIndex > 0) {
      setStepIndex((prev) => Math.max(0, prev - 1));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (editModeFromReview && onReturnToReview) {
      onReturnToReview();
    } else {
      onBackToSelection();
    }
  };

  return (
    <main
      data-testid="mobile-question-screen"
      className="flex-1 w-full max-w-[430px] mx-auto px-3.5 pt-3.5 pb-28"
    >
      {/* Compact Progress Header */}
      <div className="mb-3 space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="w-7 h-7 rounded-lg bg-[#eef8fa] text-[#006879] flex items-center justify-center shrink-0">
              <MobileDomainIcon domainId={domainId} className="w-4 h-4" />
            </span>
            <span className="font-display font-bold text-xs text-[#1b1c1c] truncate">
              {localizedDomainTitle}
            </span>
          </div>

          <span
            data-testid="mobile-question-progress-label"
            className="text-xs font-extrabold text-[#006879] whitespace-nowrap tabular-nums shrink-0"
          >
            {t('question.progress_x_of_10', {
              current: entry.questionIndexInDomain + 1,
              total: entry.domainTotalQuestions,
            })}
          </span>
        </div>

        <div
          className="w-full h-2 bg-[#EFE7DE] rounded-full overflow-hidden"
          role="progressbar"
          aria-valuenow={progressPct}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#1DB2C7] to-[#7DC7AB] transition-[width] duration-200"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Translation Fallback Notice if applicable */}
      {language !== 'en' && localizedQ.isTranslationFallback && (
        <div className="mb-2.5 px-3 py-2 rounded-xl bg-[#fff1e5] border border-[#FCCD9C] text-[11.5px] text-[#783d01] flex items-center gap-1.5">
          <Languages className="w-4 h-4 text-[#006879] shrink-0" aria-hidden="true" />
          <span className="leading-snug">{t('question.canonical_fallback_notice')}</span>
        </div>
      )}

      {/* Single Question Card */}
      <article
        key={question.id}
        className="bg-white rounded-2xl p-4 border border-[#EFE2D3] shadow-[0_3px_16px_rgba(29,178,199,0.06)] mobile-enter"
      >
        <h1 className="font-display font-bold text-[15.5px] min-[360px]:text-base text-[#1b1c1c] leading-snug mb-3.5">
          {localizedQ.title}
        </h1>

        <div role="radiogroup" aria-label={localizedQ.title} className="space-y-2">
          {localizedQ.options.map((option, idx) => {
            const isSelected = selectedValue === option.value;
            const isUnobserved =
              option.choiceLetter === 'E' || option.interpretation === 'unobserved';
            const prevOption = idx > 0 ? localizedQ.options[idx - 1] : undefined;
            const prevUnobserved =
              prevOption?.choiceLetter === 'E' || prevOption?.interpretation === 'unobserved';
            const showDivider = isUnobserved && idx > 0 && !prevUnobserved;

            return (
              <React.Fragment key={option.value}>
                {showDivider && (
                  <div className="py-1" aria-hidden="true">
                    <div className="h-px bg-[#EFE7DE]" />
                  </div>
                )}
                <button
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => {
                    setShowRequiredError(false);
                    onAnswerQuestion(question.id, option.value, domainId);
                  }}
                  className={`mobile-tap w-full min-h-[50px] text-left px-3.5 py-2.5 rounded-xl border-2 flex items-center justify-between gap-2.5 cursor-pointer ${
                    isSelected
                      ? 'border-[#1DB2C7] bg-[#eef8fa]'
                      : isUnobserved
                        ? 'border-[#E6EBEB] bg-[#FAFBFB]'
                        : 'border-[#DCE3E5] bg-white hover:border-[#1DB2C7]/60'
                  }`}
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <span
                      aria-hidden="true"
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5 ${
                        isSelected ? 'border-[#006879] bg-[#006879]' : 'border-[#9fb1b5] bg-white'
                      }`}
                    >
                      {isSelected && <span className="w-2 h-2 rounded-full bg-white" />}
                    </span>
                    <div className="min-w-0">
                      <span
                        className={`font-display font-semibold text-[13.5px] min-[360px]:text-sm leading-snug block ${
                          isSelected
                            ? 'text-[#004e5c]'
                            : isUnobserved
                              ? 'text-[#4e5b5e]'
                              : 'text-[#1b1c1c]'
                        }`}
                      >
                        {option.label}
                      </span>
                      {option.subLabel && (
                        <span className="text-xs text-[#4e5b5e] leading-snug block mt-0.5">
                          {option.subLabel}
                        </span>
                      )}
                    </div>
                  </div>
                  {isSelected && (
                    <CheckCircle2 className="w-4.5 h-4.5 text-[#006879] shrink-0" aria-hidden="true" />
                  )}
                </button>
              </React.Fragment>
            );
          })}
        </div>

        {showRequiredError && !hasAnswered && (
          <div
            role="alert"
            className="mt-3 px-3 py-2 rounded-xl bg-[#fff4f2] border border-[#ba1a1a]/35 text-xs text-[#93000a] font-semibold flex items-center gap-1.5"
          >
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t('question.select_required_error')}</span>
          </div>
        )}
      </article>

      {/* Pinned Safe-Area Previous / Next Controls */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-[#fff8f4]/95 backdrop-blur-md border-t border-[#EFE2D3] px-3.5 pt-2.5 pb-safe shadow-[0_-4px_14px_rgba(38,25,7,0.06)]">
        <div className="w-full max-w-[430px] mx-auto flex items-center justify-between gap-2">
          <button
            type="button"
            data-testid="mobile-question-prev-btn"
            onClick={handlePrevious}
            className="mobile-tap min-h-[46px] px-3.5 py-2 rounded-full bg-white border border-[#bcc9cc] text-[#006879] font-display font-semibold text-xs min-[360px]:text-sm inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t('btn.previous')}</span>
          </button>

          <button
            type="button"
            data-testid="mobile-question-next-btn"
            onClick={handleNext}
            aria-disabled={!hasAnswered}
            className={`flex-1 min-h-[46px] px-4 py-2 rounded-full font-display font-bold text-xs min-[360px]:text-sm inline-flex items-center justify-center gap-1.5 whitespace-nowrap ${
              hasAnswered
                ? 'mobile-tap bg-[#006879] hover:bg-[#004e5c] text-white shadow-sm cursor-pointer'
                : 'bg-[#e4e2e2] text-[#6d797d] cursor-not-allowed'
            }`}
          >
            <span className="truncate">
              {editModeFromReview && isLastStep
                ? t('btn.save_return_review')
                : isLastStep
                  ? t('btn.continue_to_q11')
                  : t('btn.next_question')}
            </span>
            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
        </div>
      </div>
    </main>
  );
};
