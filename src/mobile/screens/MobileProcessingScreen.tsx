import React, { useEffect, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { ObservationState, ScreeningScoringResult } from '../../types';
import { useLanguage } from '../../i18n/LanguageContext';
import { calculateScreeningScoringResult } from '../../utils/scoringEngine';
import { generateParentOutcomeReport } from '../../utils/observationInterpreter';
import {
  AiParentReport,
  generateAiParentReport,
  generateSafeDeterministicReport,
} from '../../services/aiReportService';
import { screeningService } from '../../services/screeningService';
import { getDomainById } from '../../data/domains';

interface MobileProcessingScreenProps {
  observationState: ObservationState;
  minDurationMs?: number;
  onComplete: (
    submittedState: ObservationState,
    scoringResult: ScreeningScoringResult,
    aiReport: AiParentReport
  ) => void;
}

/**
 * Lightweight, smooth mobile preparation screen.
 * Executes the exact approved scoring engine, Question 11 analysis, report generation,
 * and localStorage assessment persistence before opening the Screening Result screen.
 */
export const MobileProcessingScreen: React.FC<MobileProcessingScreenProps> = ({
  observationState,
  minDurationMs = 2200,
  onComplete,
}) => {
  const { t, language } = useLanguage();
  const [progress, setProgress] = useState(12);
  const completedRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    completedRef.current = false;
    const startedAt = Date.now();

    const intervalId = window.setInterval(() => {
      if (cancelled) return;
      const ratio = Math.min(0.95, (Date.now() - startedAt) / Math.max(800, minDurationMs));
      setProgress(Math.max(12, Math.round(ratio * 100)));
    }, 120);

    const runPipeline = async () => {
      const allSelectedDomainIds =
        observationState.selectedDomainIds.length > 0
          ? observationState.selectedDomainIds
          : observationState.selectedDomainId
            ? [observationState.selectedDomainId]
            : [];
      const selectedDomainId = allSelectedDomainIds[0];
      const domainInfo = selectedDomainId ? getDomainById(selectedDomainId) : undefined;
      const localizedDomainName = selectedDomainId
        ? t(`domain.${selectedDomainId}`) !== `domain.${selectedDomainId}`
          ? t(`domain.${selectedDomainId}`)
          : domainInfo?.title
        : undefined;

      // Exact unchanged scoring engine (A=0, B=25, C=50, D=100, E=0)
      const scoringResult = calculateScreeningScoringResult({
        ...observationState,
        selectedDomainId,
        selectedDomainIds: allSelectedDomainIds,
      });

      const screeningId = observationState.screeningId || screeningService.generateScreeningId();
      const parentId = observationState.parentId || screeningService.getOrCreateParentId();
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

      // Exact unchanged report & Question 11 analysis pipeline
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

      await screeningService.submitObservation(finalSubmittedState).catch(() => null);
      screeningService.clearOnboardingDraft();

      if (cancelled) return;

      const remaining = Math.max(0, minDurationMs - (Date.now() - startedAt));
      if (remaining > 0) {
        await new Promise<void>((resolve) => window.setTimeout(resolve, remaining));
      }

      if (!cancelled && !completedRef.current) {
        completedRef.current = true;
        setProgress(100);
        onComplete(finalSubmittedState, scoringResult, resolvedAiReport);
      }
    };

    runPipeline();

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [observationState, minDurationMs, onComplete]);

  return (
    <main
      data-testid="mobile-processing-screen"
      className="flex-1 w-full max-w-[430px] mx-auto px-4 py-12 flex items-center justify-center mobile-enter"
    >
      <section
        aria-live="polite"
        aria-busy="true"
        className="w-full bg-white rounded-3xl px-5 py-8 border border-[#EFE2D3] shadow-[0_6px_24px_rgba(29,178,199,0.08)] text-center space-y-5"
      >
        <div className="w-14 h-14 rounded-2xl bg-[#eef8fa] border border-[#1DB2C7]/40 text-[#006879] mx-auto flex items-center justify-center">
          <Sparkles className="w-7 h-7 animate-pulse" aria-hidden="true" />
        </div>

        <h1 className="font-display font-extrabold text-lg text-[#006879] leading-snug">
          {t('processing.msg_1')}
        </h1>

        <div className="space-y-1.5 max-w-[260px] mx-auto">
          <div
            role="progressbar"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
            className="w-full h-2 bg-[#EFE7DE] rounded-full overflow-hidden"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#1DB2C7] to-[#7DC7AB] transition-[width] duration-200"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-xs font-semibold text-[#556063]">{t('processing.preparing_short')}</p>
        </div>
      </section>
    </main>
  );
};
