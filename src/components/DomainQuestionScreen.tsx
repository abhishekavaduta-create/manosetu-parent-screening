import React, { useState, useEffect, useMemo } from 'react';
import { DomainId, DomainInfo, QuestionDefinition } from '../types';
import { getDomainById, getEligibleQuestionsForDomain } from '../data/domains';
import { AgeGroupId } from '../config/ageGroups';
import { useLanguage } from '../i18n/LanguageContext';
import { getEffectiveQuestion } from '../i18n/questions/registry';

interface DomainQuestionScreenProps {
  selectedDomainId: DomainId;
  childAgeMonths: number;
  ageGroupId?: AgeGroupId;
  domainAnswers: Record<string, string | string[]>;
  onAnswerQuestion: (questionId: string, answer: string) => void;
  onCompleteTenQuestions: () => void;
  onBackToSelection: () => void;
  editModeFromReview?: boolean;
  onReturnToReview?: () => void;
  startAtLastQuestion?: boolean;
}

export const DomainQuestionScreen: React.FC<DomainQuestionScreenProps> = ({
  selectedDomainId,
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
  const domainInfo: DomainInfo | undefined = getDomainById(selectedDomainId);

  // All 10 canonical questions for the selected developmental area and age group
  const areaQuestions: QuestionDefinition[] = useMemo(
    () =>
      domainInfo
        ? getEligibleQuestionsForDomain(selectedDomainId, childAgeMonths, ageGroupId)
        : [],
    [domainInfo, selectedDomainId, childAgeMonths, ageGroupId]
  );

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(() =>
    startAtLastQuestion && areaQuestions.length > 0 ? areaQuestions.length - 1 : 0
  );
  const [validationError, setValidationError] = useState<boolean>(false);

  // Reset to first (or last if returning from Q11) question when entering a different domain
  useEffect(() => {
    setValidationError(false);
    if (startAtLastQuestion && areaQuestions.length > 0) {
      setCurrentQuestionIndex(areaQuestions.length - 1);
    } else {
      setCurrentQuestionIndex(0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDomainId, startAtLastQuestion]);

  if (!domainInfo || areaQuestions.length === 0) {
    return (
      <main className="w-full max-w-2xl mx-auto px-4 sm:px-6 pt-6 pb-28 animate-fadeIn">
        <div className="bg-white rounded-2xl p-6 border border-[#FCCD9C] text-center space-y-4 shadow-sm">
          <p className="text-sm text-[#3d494c]">{t('question.milestones_later')}</p>
          <button
            type="button"
            onClick={onBackToSelection}
            className="min-h-[46px] px-5 py-2.5 rounded-full bg-[#006879] text-white text-sm font-semibold hover:bg-[#004e5c] cursor-pointer"
          >
            {t('btn.back')}
          </button>
        </div>
      </main>
    );
  }

  const totalQuestions = areaQuestions.length;
  const safeQuestionIndex = Math.min(currentQuestionIndex, totalQuestions - 1);
  const currentQuestion = areaQuestions[safeQuestionIndex];
  const localizedQuestion = getEffectiveQuestion(currentQuestion, language, childAgeMonths);

  // Strictly single-answer normalized state
  const rawAnswer = domainAnswers[currentQuestion.id];
  const selectedAnswerValue: string = Array.isArray(rawAnswer)
    ? rawAnswer[0] || ''
    : typeof rawAnswer === 'string'
      ? rawAnswer
      : '';
  const hasAnsweredCurrent = selectedAnswerValue.trim().length > 0;

  const isLastQuestion = safeQuestionIndex === totalQuestions - 1;
  const progressPercent = Math.round(((safeQuestionIndex + 1) / totalQuestions) * 100);

  const localizedDomainTitle =
    t(`domain.${selectedDomainId}`) !== `domain.${selectedDomainId}`
      ? t(`domain.${selectedDomainId}`)
      : domainInfo.title;

  const handleSelectOption = (value: string) => {
    setValidationError(false);
    onAnswerQuestion(currentQuestion.id, value);
  };

  const handleNext = () => {
    if (!hasAnsweredCurrent) {
      setValidationError(true);
      return;
    }
    setValidationError(false);

    if (!isLastQuestion) {
      setCurrentQuestionIndex((prev) => prev + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (editModeFromReview && onReturnToReview) {
      onReturnToReview();
    } else {
      onCompleteTenQuestions();
    }
  };

  const handlePrevious = () => {
    setValidationError(false);
    if (safeQuestionIndex > 0) {
      setCurrentQuestionIndex((prev) => Math.max(0, prev - 1));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (editModeFromReview && onReturnToReview) {
      onReturnToReview();
    } else {
      onBackToSelection();
    }
  };

  return (
    <main className="w-full max-w-2xl mx-auto px-3.5 sm:px-6 pt-3 sm:pt-5 pb-28">
      {/* Compact Combined Header: Area + Progress in One Tight Block */}
      <div className="mb-3.5">
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-7 h-7 rounded-lg bg-[#1DB2C7]/15 text-[#006879] flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-base">{domainInfo.icon}</span>
            </span>
            <span className="font-display font-bold text-xs sm:text-sm text-[#1b1c1c] truncate">
              {localizedDomainTitle}
            </span>
          </div>

          <span className="text-xs sm:text-sm font-extrabold text-[#006879] shrink-0">
            {t('question.progress_x_of_10', {
              current: safeQuestionIndex + 1,
              total: totalQuestions,
            })}
          </span>
        </div>

        {/* Smooth Progress Bar */}
        <div
          className="w-full bg-[#EFE7DE] h-2 rounded-full overflow-hidden"
          role="progressbar"
          aria-valuenow={progressPercent}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="bg-gradient-to-r from-[#1DB2C7] to-[#7DC7AB] h-full transition-all duration-300 rounded-full"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Subtle Language Fallback Notice ONLY when actual fallback occurred */}
      {language !== 'en' && localizedQuestion.isTranslationFallback && (
        <div className="mb-3 px-3 py-2 bg-[#fff1e5] border border-[#FCCD9C] rounded-xl text-xs text-[#783d01] flex items-center gap-2">
          <span className="material-symbols-outlined text-base text-[#006879] shrink-0">
            translate
          </span>
          <span className="leading-snug">{t('question.canonical_fallback_notice')}</span>
        </div>
      )}

      {/* Compact Single-Question Card (Fits Cleanly on Mobile Screens) */}
      <article
        key={currentQuestion.id}
        className="bg-white rounded-2xl p-4 sm:p-6 shadow-[0_4px_24px_rgba(29,178,199,0.08)] border border-[#FCCD9C]/80 animate-question-in"
      >
        <h1 className="font-display font-bold text-base sm:text-lg text-[#1b1c1c] leading-snug mb-3.5">
          {localizedQuestion.title}
        </h1>

        {/* Single-Select Tap-Friendly Radio Options */}
        <div
          role="radiogroup"
          aria-label={localizedQuestion.title}
          className="space-y-2"
        >
          {localizedQuestion.options.map((option) => {
            const isSelected = selectedAnswerValue === option.value;

            return (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => handleSelectOption(option.value)}
                className={`w-full min-h-[48px] text-left px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-xl border-2 transition-all flex items-center justify-between gap-3 cursor-pointer group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1DB2C7] ${
                  isSelected
                    ? 'border-[#1DB2C7] bg-[#1DB2C7]/10 shadow-[0_2px_10px_rgba(29,178,199,0.14)]'
                    : 'border-[#DCE3E5] bg-white hover:border-[#1DB2C7]/70 hover:bg-[#fffaf5]'
                }`}
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 border-2 transition-all ${
                      isSelected
                        ? 'border-[#006879] bg-[#006879]'
                        : 'border-[#9fb1b5] bg-white group-hover:border-[#1DB2C7]'
                    }`}
                  >
                    {isSelected && <span className="w-2 h-2 rounded-full bg-white" />}
                  </span>

                  <div className="min-w-0">
                    <span
                      className={`font-display font-semibold text-sm sm:text-[15px] leading-snug block transition-colors ${
                        isSelected ? 'text-[#004e5c]' : 'text-[#1b1c1c]'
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
                  <span className="material-symbols-outlined text-lg text-[#006879] shrink-0">
                    check_circle
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Inline Validation Message */}
        {validationError && !hasAnsweredCurrent && (
          <div
            role="alert"
            className="mt-3 px-3.5 py-2.5 rounded-xl bg-[#fff4f2] border border-[#ba1a1a]/40 text-xs sm:text-sm text-[#93000a] font-semibold flex items-center gap-2 animate-fadeIn"
          >
            <span className="material-symbols-outlined text-base shrink-0">error_outline</span>
            <span>{t('question.select_required_error')}</span>
          </div>
        )}
      </article>

      {/* Fixed Safe-Area Bottom Navigation Controls (Always Reachable on Mobile & Desktop) */}
      <div className="fixed bottom-0 left-0 right-0 bg-[#fff8f4]/95 backdrop-blur-md border-t border-[#f9dec0] px-4 pt-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] z-40 flex justify-center shadow-[0_-4px_16px_rgba(38,25,7,0.06)]">
        <div className="w-full max-w-2xl flex items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={handlePrevious}
            className="min-h-[46px] px-4 py-2.5 rounded-full text-[#006879] bg-white font-display font-semibold text-sm hover:bg-[#fff1e5] active:scale-95 transition-all flex items-center gap-1 cursor-pointer border border-[#bcc9cc] whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-base">arrow_back</span>
            <span>{t('btn.previous')}</span>
          </button>

          <div className="flex items-center gap-2">
            {editModeFromReview && onReturnToReview && (
              <button
                type="button"
                onClick={onReturnToReview}
                className="min-h-[46px] px-3.5 py-2.5 rounded-full bg-[#FCCD9C]/50 text-[#783d01] font-display font-semibold text-xs sm:text-sm hover:bg-[#FCCD9C]/80 active:scale-95 transition-all cursor-pointer whitespace-nowrap"
              >
                {t('btn.save_return_review')}
              </button>
            )}

            <button
              type="button"
              onClick={handleNext}
              aria-disabled={!hasAnsweredCurrent}
              className={`min-h-[46px] px-6 py-2.5 rounded-full font-display font-semibold text-sm transition-all flex items-center gap-1.5 shadow-sm whitespace-nowrap ${
                hasAnsweredCurrent
                  ? 'bg-[#006879] text-white hover:bg-[#004e5c] active:scale-95 cursor-pointer shadow-[#006879]/20'
                  : 'bg-[#e4e2e2] text-[#6d797d] cursor-not-allowed'
              }`}
            >
              <span>
                {isLastQuestion ? t('btn.continue_to_q11') : t('btn.next_question')}
              </span>
              <span className="material-symbols-outlined text-base">arrow_forward</span>
            </button>
          </div>
        </div>
      </div>
    </main>
  );
};
