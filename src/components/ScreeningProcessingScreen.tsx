import React, { useEffect, useRef, useState } from 'react';
import { ObservationState, ScreeningScoringResult } from '../types';
import { useLanguage } from '../i18n/LanguageContext';
import { calculateScreeningScoringResult } from '../utils/scoringEngine';
import { generateParentOutcomeReport } from '../utils/observationInterpreter';
import {
  AiParentReport,
  generateAiParentReport,
  generateSafeDeterministicReport,
} from '../services/aiReportService';
import { screeningService } from '../services/screeningService';
import { getDomainById } from '../data/domains';

interface ScreeningProcessingScreenProps {
  observationState: ObservationState;
  /** Minimum visible preparation duration in ms (defaults to 15000ms = 15 seconds) */
  minDurationMs?: number;
  onComplete: (
    submittedState: ObservationState,
    scoringResult: ScreeningScoringResult,
    aiReport: AiParentReport
  ) => void;
}

/**
 * Calm ~15-second report preparation screen with a clean progress indicator.
 * Runs the real scoring engine, parent observation analysis, and report persistence
 * in parallel, then navigates directly to the redesigned Result Landing Page.
 */
export const ScreeningProcessingScreen: React.FC<ScreeningProcessingScreenProps> = ({
  observationState,
  minDurationMs = 15_000,
  onComplete,
}) => {
  const { t, language } = useLanguage();
  const [activeMessageIndex, setActiveMessageIndex] = useState<0 | 1>(0);
  const [progressPercent, setProgressPercent] = useState<number>(8);
  const completedRef = useRef<boolean>(false);

  useEffect(() => {
    let isCancelled = false;
    completedRef.current = false;
    const startedAt = Date.now();
    setActiveMessageIndex(0);
    setProgressPercent(8);

    // Smooth visual progress bar advancing steadily over minDurationMs
    const progressIntervalId = window.setInterval(() => {
      if (isCancelled) return;
      const elapsed = Date.now() - startedAt;
      const ratio = Math.min(0.96, elapsed / Math.max(1000, minDurationMs));
      setProgressPercent(Math.max(8, Math.round(ratio * 100)));
    }, 250);

    // Transition calmly from Message 1 to Message 2 halfway through
    const messageSwitchDelay = Math.max(1500, Math.round(minDurationMs * 0.45));
    const messageTimerId = window.setTimeout(() => {
      if (!isCancelled) {
        setActiveMessageIndex(1);
      }
    }, messageSwitchDelay);

    const runRealProcessingPipeline = async () => {
      const allSelectedDomainIds =
        observationState.selectedDomainIds.length > 0
          ? observationState.selectedDomainIds
          : observationState.selectedDomainId
            ? [observationState.selectedDomainId]
            : [];
      const selectedDomainId = allSelectedDomainIds[0];
      const domainInfo = selectedDomainId ? getDomainById(selectedDomainId) : undefined;
      const localizedDomainName =
        allSelectedDomainIds.length > 1
          ? allSelectedDomainIds
              .map((id) =>
                t(`domain.${id}`) !== `domain.${id}`
                  ? t(`domain.${id}`)
                  : getDomainById(id)?.title || id
              )
              .join(', ')
          : selectedDomainId
            ? t(`domain.${selectedDomainId}`) !== `domain.${selectedDomainId}`
              ? t(`domain.${selectedDomainId}`)
              : domainInfo?.title
            : undefined;

      // 1. Real answer-level & domain-wise scoring calculation (explicit A=0, B=25, C=50, D=100, E=0)
      const scoringResult = calculateScreeningScoringResult({
        ...observationState,
        selectedDomainId,
        selectedDomainIds: allSelectedDomainIds,
      });
      const screeningId =
        observationState.screeningId || screeningService.generateScreeningId();
      const parentId =
        observationState.parentId || screeningService.getOrCreateParentId();
      const submittedAt = new Date().toISOString();

      const preparedState: ObservationState = {
        ...observationState,
        screeningId,
        parentId,
        selectedDomainId,
        selectedDomainIds: allSelectedDomainIds,
        language,
        isSubmitted: true,
        submittedAt,
        answerScores: scoringResult.answerScores,
        scoringResult,
      };

      const scoredDomains = scoringResult.domainSummaries.filter(
        (d) => typeof d.averageScore === 'number'
      );
      const primarySummaryScore =
        scoredDomains.length === 1
          ? scoredDomains[0].averageScore
          : scoredDomains.length > 1
            ? Math.round(
                scoredDomains.reduce((acc, d) => acc + (d.averageScore ?? 0), 0) /
                  scoredDomains.length
              )
            : null;

      // 2. Real outcome interpretation & personalized non-diagnostic combined summary (with Q11 analysis)
      const outcomeReport = generateParentOutcomeReport(preparedState);
      const reportOptions = {
        scoringResult,
        conditionalAnswers: preparedState.conditionalAnswers,
      };
      const resolvedAiReport = await generateAiParentReport(
        outcomeReport,
        language,
        localizedDomainName,
        primarySummaryScore,
        reportOptions
      ).catch(() =>
        generateSafeDeterministicReport(
          outcomeReport,
          language,
          localizedDomainName,
          primarySummaryScore,
          reportOptions
        )
      );

      const finalSubmittedState: ObservationState = {
        ...preparedState,
        generatedReport: {
          summaryScore: primarySummaryScore,
          summaryExplanation: resolvedAiReport.executiveSummary,
          generatedAt: resolvedAiReport.generatedAt,
          language,
          isAiGenerated: resolvedAiReport.isAiGenerated,
          parentObservationAnalysis: resolvedAiReport.parentObservationAnalysis,
        },
      };

      // 3. Persist this screening as its own separate assessment record & clear onboarding draft
      await screeningService.submitObservation(finalSubmittedState).catch(() => null);
      screeningService.clearOnboardingDraft();

      if (isCancelled) return;

      // 4. Honor the calm ~15-second preparation window if real processing finished early
      const remainingMs = Math.max(0, minDurationMs - (Date.now() - startedAt));
      if (remainingMs > 0) {
        await new Promise<void>((resolve) => {
          window.setTimeout(resolve, remainingMs);
        });
      }

      if (!isCancelled && !completedRef.current) {
        completedRef.current = true;
        setProgressPercent(100);
        onComplete(finalSubmittedState, scoringResult, resolvedAiReport);
      }
    };

    runRealProcessingPipeline();

    return () => {
      isCancelled = true;
      window.clearInterval(progressIntervalId);
      window.clearTimeout(messageTimerId);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [observationState, minDurationMs, onComplete]);

  return (
    <main className="flex-grow flex items-center justify-center w-full max-w-lg mx-auto px-4 sm:px-6 py-12 sm:py-16 min-h-[70vh] animate-fadeIn">
      <section
        data-testid="screening-processing-screen"
        className="w-full bg-white rounded-3xl px-6 py-10 sm:px-9 sm:py-12 shadow-[0_8px_30px_-8px_rgba(29,178,199,0.12)] border border-[#FCCD9C]/80 text-center space-y-6"
        aria-live="polite"
        aria-busy="true"
      >
        {/* Clean Brand Icon Indicator */}
        <div className="w-16 h-16 rounded-2xl bg-[#eef8fa] border border-[#1DB2C7]/40 text-[#006879] mx-auto flex items-center justify-center">
          <span className="material-symbols-outlined text-3xl animate-pulse">
            insights
          </span>
        </div>

        {/* Calm Parent-Facing Message */}
        <div className="min-h-[68px] flex items-center justify-center max-w-md mx-auto">
          {activeMessageIndex === 0 ? (
            <h1
              key="msg-1"
              className="font-display font-extrabold text-xl sm:text-2xl text-[#006879] leading-snug animate-fadeIn"
            >
              {t('processing.msg_1')}
            </h1>
          ) : (
            <p
              key="msg-2"
              className="font-display font-bold text-base sm:text-lg text-[#006879] leading-relaxed animate-fadeIn"
            >
              {t('processing.msg_2')}
            </p>
          )}
        </div>

        {/* Clean Progress Bar */}
        <div className="max-w-xs mx-auto space-y-2">
          <div
            role="progressbar"
            aria-label={t('processing.title')}
            aria-valuenow={progressPercent}
            aria-valuemin={0}
            aria-valuemax={100}
            className="w-full h-2.5 bg-[#f2e8dc] rounded-full overflow-hidden"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#1DB2C7] to-[#7DC7AB] transition-[width] duration-300 ease-out"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <p className="text-xs font-semibold text-[#556063] tabular-nums">
            {t('processing.preparing_short')}
          </p>
        </div>
      </section>
    </main>
  );
};
