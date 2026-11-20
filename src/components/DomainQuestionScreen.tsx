import React, { useState, useEffect } from 'react';
import { DomainId, DomainInfo, QuestionDefinition } from '../types';
import { getDomainById, getEligibleQuestionsForDomain, getTotalEligibleQuestionsCount } from '../data/domains';
import { getEffectiveQuestionTitle } from '../utils/formatters';
import { AgeGroupId } from '../config/ageGroups';
import { useLanguage } from '../i18n/LanguageContext';
import { getEffectiveQuestion } from '../i18n/questions/registry';

interface DomainQuestionScreenProps {
  selectedDomainIds: DomainId[];
  currentDomainIndex: number;
  childAgeMonths: number;
  childAgeDisplay?: string;
  ageGroupId?: AgeGroupId;
  isPrematurityAdjusted?: boolean;
  domainAnswers: Record<string, string | string[]>;
  conditionalAnswers: Record<string, string | string[]>;
  onAnswerQuestion: (questionId: string, answer: string | string[]) => void;
  onAnswerConditional: (followUpId: string, answer: string | string[]) => void;
  onNextDomain: () => void;
  onPrevDomain: () => void;
  onFinishAllDomains: () => void;
  onBackToSelection: () => void;
  editModeFromReview?: boolean;
  onReturnToReview?: () => void;
}

export const DomainQuestionScreen: React.FC<DomainQuestionScreenProps> = ({
  selectedDomainIds,
  currentDomainIndex,
  childAgeMonths,
  childAgeDisplay,
  ageGroupId,
  isPrematurityAdjusted,
  domainAnswers,
  conditionalAnswers,
  onAnswerQuestion,
  onAnswerConditional,
  onNextDomain,
  onPrevDomain,
  onFinishAllDomains,
  onBackToSelection,
  editModeFromReview = false,
  onReturnToReview,
}) => {
  const { t, language } = useLanguage();
  const currentDomainId = selectedDomainIds[currentDomainIndex];
  const domainInfo: DomainInfo | undefined = getDomainById(currentDomainId);

  // Local question index within the active domain
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(0);
  const [otherTextInputs, setOtherTextInputs] = useState<Record<string, string>>({});
  const [deepDiveRequested, setDeepDiveRequested] = useState<boolean>(false);
  const [probesUnlockedByUser, setProbesUnlockedByUser] = useState<boolean>(false);

  // Reset question index and adaptive state only if domain ID changes, NOT when language switches!
  useEffect(() => {
    setCurrentQuestionIndex(0);
    setDeepDiveRequested(false);
    setProbesUnlockedByUser(false);
  }, [currentDomainId]);

  if (!domainInfo) {
    return (
      <div className="p-8 text-center">
        <p className="text-red-600">Domain not found.</p>
        <button
          onClick={onBackToSelection}
          className="mt-4 px-4 py-2 bg-[#006879] text-white rounded-full text-sm"
        >
          Return to selection
        </button>
      </div>
    );
  }

  // Filter questions strictly by developmental age group eligibility
  const eligibleQuestions: QuestionDefinition[] = getEligibleQuestionsForDomain(
    currentDomainId,
    childAgeMonths,
    ageGroupId
  );

  // If no questions are eligible for this domain at this developmental age
  if (eligibleQuestions.length === 0) {
    const isLastDomain = currentDomainIndex === selectedDomainIds.length - 1;
    return (
      <main className="w-full max-w-3xl mx-auto px-4 sm:px-6 pt-8 pb-32 animate-fadeIn">
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#f9dec0] text-center space-y-4 shadow-sm">
          <div className="w-16 h-16 rounded-2xl bg-[#fff1e5] text-[#006879] mx-auto flex items-center justify-center">
            <span className="material-symbols-outlined text-3xl">{domainInfo.icon}</span>
          </div>
          <span className="text-xs uppercase tracking-wider font-bold text-[#8e4e14] bg-[#ffdcc4] px-3 py-1 rounded-full inline-block">
            {t('question.milestones_later')}
          </span>
          <h2 className="font-display font-bold text-2xl text-[#1b1c1c]">
            {t(`domain.${currentDomainId}`) !== `domain.${currentDomainId}` ? t(`domain.${currentDomainId}`) : domainInfo.title}
          </h2>
          <p className="text-sm text-[#3d494c] max-w-md mx-auto leading-relaxed">
            {t('question.milestones_later_desc', { age: childAgeDisplay || `${childAgeMonths}m` })}
          </p>
          <div className="pt-4 flex justify-center gap-3">
            <button
              type="button"
              onClick={currentDomainIndex > 0 ? onPrevDomain : onBackToSelection}
              className="px-5 py-2.5 rounded-full border border-[#bcc9cc] text-[#006879] text-sm font-semibold hover:bg-[#fff1e5]"
            >
              {t('btn.previous')}
            </button>
            <button
              type="button"
              onClick={isLastDomain ? onFinishAllDomains : onNextDomain}
              className="px-6 py-2.5 rounded-full bg-[#006879] text-white text-sm font-semibold hover:bg-[#004e5c] shadow-sm"
            >
              {isLastDomain
                ? (language === 'hi' ? 'मुख्य चिंता की ओर बढ़ें' : 'Proceed to Primary Concern')
                : (language === 'hi' ? 'अगला विकासात्मक क्षेत्र' : 'Next Focus Area')}
            </button>
          </div>
        </div>
      </main>
    );
  }

  // Adaptive Engine: Evaluate Core Anchor Questions (first 2 questions)
  const coreQuestions = eligibleQuestions.slice(0, 2);
  let hasCoreSignal = false;
  let coreAnsweredCount = 0;

  coreQuestions.forEach((q) => {
    const ans = domainAnswers[q.id];
    if (ans) {
      coreAnsweredCount++;
      const val = Array.isArray(ans) ? ans[0] : ans;
      const opt = q.options.find((o) => o.value === val);
      // A domain may only take the short demonstration path when every
      // anchor has an explicit strength mapping. Treat all other values
      // (including neutral/unmapped) as a reason to ask follow-up questions.
      if (opt?.interpretation !== 'strength') hasCoreSignal = true;
    }
  });

  const coreAllAnswered = coreAnsweredCount >= coreQuestions.length;
  const coreAllStrengths = coreAllAnswered && !hasCoreSignal;

  // Determine active question set based on adaptive branching
  let activeQuestions: QuestionDefinition[];
  let activeTier: 'core' | 'probes' | 'deep_dive';

  if (deepDiveRequested) {
    activeQuestions = eligibleQuestions;
    activeTier = 'deep_dive';
  } else if (hasCoreSignal || probesUnlockedByUser) {
    activeQuestions = eligibleQuestions.slice(0, Math.min(5, eligibleQuestions.length));
    activeTier = 'probes';
  } else {
    activeQuestions = coreQuestions;
    activeTier = 'core';
  }

  const safeQuestionIndex = Math.min(currentQuestionIndex, activeQuestions.length - 1);
  const currentQuestion: QuestionDefinition = activeQuestions[safeQuestionIndex] || activeQuestions[0];

  const localizedQuestion = getEffectiveQuestion(currentQuestion, language, childAgeMonths);
  const effectiveQuestionTitle = localizedQuestion.title;

  // Current answer state
  const currentAnswer = domainAnswers[currentQuestion.id];
  const hasAnsweredCurrent =
    currentAnswer !== undefined &&
    currentAnswer !== '' &&
    (Array.isArray(currentAnswer) ? currentAnswer.length > 0 : true);

  // Total questions count across active domain
  const totalQuestionsInDomain = activeQuestions.length;
  const isLastQuestionInDomain = safeQuestionIndex === totalQuestionsInDomain - 1;
  const isLastDomain = currentDomainIndex === selectedDomainIds.length - 1;

  // Calculate overall progress
  const currentOverallStepNumber = safeQuestionIndex + 1;
  const overallProgressPercent = Math.min(
    100,
    Math.round((currentOverallStepNumber / totalQuestionsInDomain) * 100)
  );

  const handleSelectOption = (value: string) => {
    if (currentQuestion.type === 'multi_choice') {
      const prev = Array.isArray(currentAnswer) ? [...currentAnswer] : [];
      if (prev.includes(value)) {
        onAnswerQuestion(currentQuestion.id, prev.filter((v) => v !== value));
      } else {
        onAnswerQuestion(currentQuestion.id, [...prev, value]);
      }
    } else {
      onAnswerQuestion(currentQuestion.id, value);
    }
  };

  const handleMarkUnobserved = () => {
    onAnswerQuestion(currentQuestion.id, 'unobserved');
  };

  const handleConditionalMultiToggle = (followUpId: string, value: string) => {
    const prev = Array.isArray(conditionalAnswers[followUpId])
      ? [...(conditionalAnswers[followUpId] as string[])]
      : [];
    if (prev.includes(value)) {
      onAnswerConditional(followUpId, prev.filter((v) => v !== value));
    } else {
      onAnswerConditional(followUpId, [...prev, value]);
    }
  };

  const handleNext = () => {
    if (!hasAnsweredCurrent) return;

    if (editModeFromReview && onReturnToReview) {
      if (isLastQuestionInDomain) {
        onReturnToReview();
        return;
      }
    }

    if (!isLastQuestionInDomain) {
      setCurrentQuestionIndex((prev) => prev + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      if (isLastDomain) {
        onFinishAllDomains();
      } else {
        setCurrentQuestionIndex(0);
        onNextDomain();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };


  const handleBack = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex((prev) => prev - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      if (currentDomainIndex > 0) {
        const prevDomainId = selectedDomainIds[currentDomainIndex - 1];
        const prevDomainEligible = getEligibleQuestionsForDomain(prevDomainId, childAgeMonths, ageGroupId);
        if (prevDomainEligible.length > 0) {
          setCurrentQuestionIndex(prevDomainEligible.length - 1);
        }
        onPrevDomain();
      } else {
        onBackToSelection();
      }
    }
  };

  // Follow-up evaluation
  const followUp = localizedQuestion.conditionalFollowUp || currentQuestion.conditionalFollowUp;
  const isFollowUpActive =
    followUp &&
    Array.isArray(followUp.triggerValues) &&
    (Array.isArray(currentAnswer)
      ? currentAnswer.some((val) => followUp.triggerValues.includes(val))
      : followUp.triggerValues.includes(currentAnswer as string));

  const localizedDomainTitle = t(`domain.${currentDomainId}`) !== `domain.${currentDomainId}`
    ? t(`domain.${currentDomainId}`)
    : domainInfo.title;

  const nextDomainId = !isLastDomain ? selectedDomainIds[currentDomainIndex + 1] : null;
  const nextDomainTitle = nextDomainId
    ? (t(`domain.${nextDomainId}`) !== `domain.${nextDomainId}` ? t(`domain.${nextDomainId}`) : (getDomainById(nextDomainId)?.title || 'Next Area'))
    : '';

  return (
    <main className="w-full max-w-3xl mx-auto px-4 sm:px-6 pt-5 sm:pt-6 pb-32 animate-fadeIn">
      {/* Top Domain Context Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 mb-4 pb-3 border-b border-[#f9dec0]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#fff1e5] text-[#006879] flex items-center justify-center shrink-0 border border-[#f9dec0]">
            <span className="material-symbols-outlined text-xl">{domainInfo.icon}</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#783d01]">
                {t('question.area_progress', { current: currentDomainIndex + 1, total: selectedDomainIds.length })}
              </span>
              <span className="text-[11px] text-[#6d797d]">•</span>
              <span className="text-[11px] font-medium text-[#006879]">
                {childAgeDisplay ? `${t('step2.age_label')}: ${childAgeDisplay}` : `${childAgeMonths}m`}
                {isPrematurityAdjusted ? ` ${t('step2.corrected')}` : ''}
              </span>
            </div>
            <h2 className="font-display font-bold text-lg sm:text-xl text-[#1b1c1c] leading-tight">
              {localizedDomainTitle}
            </h2>
          </div>
        </div>

        {/* Progress Counters */}
        <div className="flex items-center sm:flex-col sm:items-end justify-between sm:justify-center">
          <div className="text-right">
            <span className="text-xs font-bold text-[#006879]">
              {t('question.question_progress', { current: currentQuestionIndex + 1, total: totalQuestionsInDomain })}
            </span>
            <span className="text-[11px] text-[#6d797d] ml-2 sm:ml-0 sm:block">
              {t('question.overall_progress', { percent: overallProgressPercent })}
            </span>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-[#e4e2e2] h-2 rounded-full overflow-hidden mb-4">
        <div
          className="bg-[#006879] h-full transition-all duration-300 rounded-full"
          style={{ width: `${overallProgressPercent}%` }}
        />
      </div>

      {/* Reassuring note for active language when viewing clinical English baseline */}
      {language !== 'en' && (
        <div className="mb-4 px-3.5 py-2.5 bg-[#fff1e5] border border-[#f9dec0] rounded-2xl text-xs text-[#783d01] flex items-center gap-2 animate-fadeIn">
          <span className="material-symbols-outlined text-base text-[#006879] shrink-0">translate</span>
          <span className="leading-relaxed">
            {localizedQuestion.isTranslationFallback
              ? t('question.canonical_fallback_notice')
              : t('question.bilingual_notice')}
          </span>
        </div>
      )}

      {/* Question Card */}
      <div className="bg-white rounded-3xl p-5 sm:p-7 shadow-[0_4px_24px_rgba(29,166,194,0.06)] border border-[#f9dec0] relative">
        {/* Category Tag & Age Band Indicator */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            {activeTier === 'core' && (
              <span className="bg-[#abedff] text-[#003741] text-xs font-bold px-3 py-1 rounded-full border border-[#20a7c1]/40 flex items-center gap-1">
                <span className="material-symbols-outlined text-xs">anchor</span>
                <span>Core Anchor {safeQuestionIndex + 1} of 2</span>
              </span>
            )}
            {activeTier === 'probes' && (
              <span className="bg-[#ffdcc4] text-[#783d01] text-xs font-bold px-3 py-1 rounded-full border border-[#ffab69]/40 flex items-center gap-1">
                <span className="material-symbols-outlined text-xs">search_check</span>
                <span>Adaptive Probe {safeQuestionIndex + 1} of {totalQuestionsInDomain}</span>
              </span>
            )}
            {activeTier === 'deep_dive' && (
              <span className="bg-[#e8ddff] text-[#381e72] text-xs font-bold px-3 py-1 rounded-full border border-[#cfbcff] flex items-center gap-1">
                <span className="material-symbols-outlined text-xs">all_inclusive</span>
                <span>Complete Exploration {safeQuestionIndex + 1} of 10</span>
              </span>
            )}
            {currentQuestion.categoryTag && (
              <span className="bg-[#fff1e5] text-[#783d01] text-xs font-bold px-3 py-1 rounded-full border border-[#f9dec0]">
                {currentQuestion.categoryTag}
              </span>
            )}
          </div>
          {currentQuestion.ageBand && (
            <span className="text-[11px] font-medium text-[#006879] bg-[#abedff]/30 px-2.5 py-0.5 rounded-full border border-[#20a7c1]/20">
              {t('question.eligible_band', { band: currentQuestion.ageBand })}
            </span>
          )}
        </div>

        {/* Adaptive Early Completion Banner if Core is Achieved */}
        {activeTier === 'core' && safeQuestionIndex === 1 && hasAnsweredCurrent && coreAllStrengths && (
          <div className="mb-5 p-4 rounded-2xl bg-[#b1f0d2]/40 border border-[#69a58a]/40 text-xs text-[#003927] space-y-2 animate-fadeIn">
            <div className="flex items-center gap-2 font-bold text-sm text-[#003927]">
              <span className="material-symbols-outlined text-lg text-[#006879]">verified</span>
              <span>Initial Responses Indicate No Immediate Follow-up</span>
            </div>
            <p className="leading-relaxed">
              Both initial answers were recorded as strengths in this demonstration pathway. This is not a clinical clearance or a validated screening result. You can continue to the next area or explore the follow-up questions for a fuller picture.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={handleNext}
                className="px-4 py-2 bg-[#006879] text-white hover:bg-[#004e5c] rounded-full font-bold shadow-xs cursor-pointer flex items-center gap-1.5"
              >
                <span>Continue to Next Area</span>
                <span className="material-symbols-outlined text-sm">arrow_forward</span>
              </button>
              <button
                type="button"
                onClick={() => setProbesUnlockedByUser(true)}
                className="px-4 py-2 bg-white text-[#006879] hover:bg-[#fff1e5] border border-[#006879] rounded-full font-bold cursor-pointer"
              >
                <span>Explore 3 Probe Questions</span>
              </button>
            </div>
          </div>
        )}

        {/* Adaptive Probe Unlocked Notice if Signal Detected */}
        {activeTier === 'probes' && hasCoreSignal && (
          <div className="mb-4 p-3 rounded-xl bg-[#fff8f4] border border-[#ffab69]/60 text-xs text-[#783d01] flex items-center gap-2 animate-fadeIn">
            <span className="material-symbols-outlined text-base text-[#006879] shrink-0">insights</span>
            <span>
              <strong>Additional questions:</strong> Your answers indicate that more context is useful. Three follow-up questions are now available in this demonstration pathway.
            </span>
          </div>
        )}

        {/* Question Title */}
        <h1 className="font-display font-bold text-lg sm:text-xl text-[#1b1c1c] leading-snug mb-2">
          {effectiveQuestionTitle}
        </h1>

        {/* Helper Guidance Text */}
        {localizedQuestion.helperText && (
          <p className="text-xs sm:text-sm text-[#3d494c] leading-relaxed mb-6 bg-[#fff8f4] p-3.5 rounded-xl border border-[#f9dec0]/60">
            {localizedQuestion.helperText}
          </p>
        )}

        {/* Options List */}
        <div className="space-y-3">
          {localizedQuestion.options.map((option) => {
            const isOptionSelected =
              currentQuestion.type === 'multi_choice'
                ? Array.isArray(currentAnswer) && currentAnswer.includes(option.value)
                : currentAnswer === option.value;

            return (
              <button
                key={option.value}
                type="button"
                onClick={() => handleSelectOption(option.value)}
                className={`w-full text-left p-4 rounded-xl border-2 transition-all flex items-start justify-between gap-3 cursor-pointer group ${
                  isOptionSelected
                    ? 'border-[#006879] bg-[#abedff]/20 shadow-[0_2px_12px_rgba(0,104,121,0.1)]'
                    : 'border-[#bcc9cc]/70 bg-white hover:border-[#20a7c1] hover:bg-[#fff8f4]'
                }`}
              >
                <div className="flex items-start gap-3.5">
                  {option.icon && (
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                        isOptionSelected
                          ? 'bg-[#006879] text-white'
                          : 'bg-[#fff1e5] text-[#006879] group-hover:bg-[#20a7c1]/20'
                      }`}
                    >
                      <span className="material-symbols-outlined text-lg">
                        {option.icon}
                      </span>
                    </div>
                  )}
                  <div>
                    <h3
                      className={`font-display font-semibold text-sm sm:text-base leading-tight mb-1 transition-colors ${
                        isOptionSelected ? 'text-[#006879]' : 'text-[#1b1c1c]'
                      }`}
                    >
                      {option.label}
                    </h3>
                    {option.subLabel && (
                      <p className="text-xs sm:text-sm text-[#3d494c] leading-relaxed">
                        {option.subLabel}
                      </p>
                    )}
                  </div>
                </div>
                <div
                  className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-1 transition-all ${
                    isOptionSelected
                      ? 'bg-[#006879] text-white'
                      : 'border border-[#bcc9cc] bg-white opacity-40'
                  }`}
                >
                  <span className="material-symbols-outlined text-xs font-bold">check</span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Explicit Unobserved Option Button */}
        {currentQuestion.allowsUnobserved && (
          <div className="mt-4 pt-3 border-t border-[#f9dec0]/50 flex items-center justify-between">
            <button
              type="button"
              onClick={handleMarkUnobserved}
              className={`text-xs font-medium px-3.5 py-2 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
                currentAnswer === 'unobserved'
                  ? 'bg-[#f0d6b8] text-[#783d01] font-bold border border-[#ffab69]'
                  : 'text-[#6d797d] hover:text-[#006879] hover:bg-[#fff1e5]'
              }`}
            >
              <span className="material-symbols-outlined text-sm">visibility_off</span>
              <span>{t('question.unobserved_btn')}</span>
            </button>
            {currentAnswer === 'unobserved' && (
              <span className="text-[11px] text-[#783d01] italic">
                {t('question.unobserved_marked')}
              </span>
            )}
          </div>
        )}

        {/* Conditional Follow-up Section (if triggered) */}
        {isFollowUpActive && followUp && (
          <div className="mt-6 pt-5 border-t border-[#f9dec0] animate-fadeIn bg-[#fff8f4] p-4 sm:p-5 rounded-xl border border-[#f9dec0]">
            <div className="flex items-center gap-2 mb-2 text-[#006879]">
              <span className="material-symbols-outlined text-base">subdirectory_arrow_right</span>
              <h4 className="font-display font-bold text-sm sm:text-base">
                {followUp.title}
              </h4>
            </div>
            {followUp.helperText && (
              <p className="text-xs text-[#3d494c] mb-3">{followUp.helperText}</p>
            )}

            {followUp.type === 'multi_choice' && followUp.options && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {followUp.options.map((opt) => {
                  const selectedFollowUps = (conditionalAnswers[followUp.questionId] as string[]) || [];
                  const isChecked = selectedFollowUps.includes(opt.value);
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => handleConditionalMultiToggle(followUp.questionId, opt.value)}
                      className={`p-3 rounded-lg border text-xs sm:text-sm flex items-center justify-between cursor-pointer transition-all text-left ${
                        isChecked
                          ? 'border-[#006879] bg-[#abedff]/25 text-[#006879] font-semibold'
                          : 'border-[#bcc9cc] bg-white hover:bg-[#fff1e5] text-[#1b1c1c]'
                      }`}
                    >
                      <span>{opt.label}</span>
                      <span
                        className={`material-symbols-outlined text-sm ${
                          isChecked ? 'text-[#006879] opacity-100 font-bold' : 'opacity-0'
                        }`}
                      >
                        check
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {followUp.type === 'text' && (
              <input
                type="text"
                placeholder={followUp.placeholder || 'Describe details here...'}
                value={(conditionalAnswers[followUp.questionId] as string) || ''}
                onChange={(e) => onAnswerConditional(followUp.questionId, e.target.value)}
                className="w-full rounded-xl border border-[#bcc9cc] bg-white px-4 py-2.5 text-sm text-[#1b1c1c] focus:border-[#006879] focus:ring-1 focus:ring-[#006879] outline-none"
              />
            )}
          </div>
        )}

        {/* Free text field if 'other' was selected */}
        {currentAnswer === 'other' && (
          <div className="mt-4 p-4 bg-[#fff8f4] rounded-xl border border-[#f9dec0] animate-fadeIn">
            <label className="block text-xs font-semibold text-[#1b1c1c] mb-1.5">
              {t('question.other_share')}
            </label>
            <input
              type="text"
              placeholder={t('question.other_placeholder')}
              value={otherTextInputs[currentQuestion.id] || ''}
              onChange={(e) => {
                const val = e.target.value;
                setOtherTextInputs({ ...otherTextInputs, [currentQuestion.id]: val });
                onAnswerConditional(`${currentQuestion.id}_other_note`, val);
              }}
              className="w-full rounded-xl border border-[#bcc9cc] bg-white px-4 py-2.5 text-sm text-[#1b1c1c] focus:border-[#006879] focus:ring-1 focus:ring-[#006879] outline-none"
            />
          </div>
        )}
      </div>

      {/* Navigation Controls (Back & Next) */}
      <div className="w-full flex items-center justify-between mt-6 pt-2">
        <button
          type="button"
          onClick={handleBack}
          className="px-5 py-3 rounded-full text-[#006879] font-display font-semibold text-sm hover:bg-[#fff1e5] active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer border border-[#bcc9cc]/50"
        >
          <span className="material-symbols-outlined text-base">arrow_back</span>
          <span>{t('btn.previous')}</span>
        </button>

        <div className="flex items-center gap-2">
          {editModeFromReview && onReturnToReview && (
            <button
              type="button"
              onClick={onReturnToReview}
              className="px-5 py-3 rounded-full bg-[#ffebd5] text-[#783d01] font-display font-semibold text-sm hover:bg-[#ffe4c6] active:scale-95 transition-all cursor-pointer"
            >
              {t('btn.save_return_review')}
            </button>
          )}

          <button
            type="button"
            onClick={handleNext}
            disabled={!hasAnsweredCurrent}
            className={`px-7 py-3 rounded-full font-display font-semibold text-sm transition-all flex items-center gap-2 shadow-sm ${
              hasAnsweredCurrent
                ? 'bg-[#006879] text-white hover:bg-[#004e5c] active:scale-95 cursor-pointer shadow-[#006879]/20'
                : 'bg-[#e4e2e2] text-[#6d797d] cursor-not-allowed opacity-60'
            }`}
          >
            <span>
              {isLastQuestionInDomain
                ? isLastDomain
                  ? t('btn.complete_continue')
                  : t('btn.next_area', { title: nextDomainTitle })
                : t('btn.next_question')}
            </span>
            <span className="material-symbols-outlined text-base">arrow_forward</span>
          </button>
        </div>
      </div>

      {/* Adaptive Deep Dive Option */}
      {!deepDiveRequested && eligibleQuestions.length > activeQuestions.length && (
        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={() => setDeepDiveRequested(true)}
            className="text-xs text-[#006879] hover:underline font-semibold inline-flex items-center gap-1 cursor-pointer"
          >
            <span className="material-symbols-outlined text-sm">menu_book</span>
            <span>Optional: Explore all {eligibleQuestions.length} questions in this developmental area</span>
          </button>
        </div>
      )}
    </main>
  );
};
