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
  /** Minimum visible preparation duration in ms (defaults to 60000ms = 1 minute) */
  minDurationMs?: number;
  onComplete: (
    submittedState: ObservationState,
    scoringResult: ScreeningScoringResult,
    aiReport: AiParentReport
  ) => void;
}

const PROCESSING_STAGE_KEYS = [
  'processing.stage_1',
  'processing.stage_2',
  'processing.stage_3',
  'processing.stage_4',
  'processing.stage_5',
] as const;

export const ScreeningProcessingScreen: React.FC<ScreeningProcessingScreenProps> = ({
  observationState,
  minDurationMs = 60_000,
  onComplete,
}) => {
  const { t, language } = useLanguage();
  const [elapsedMs, setElapsedMs] = useState<number>(0);
  const [backendDone, setBackendDone] = useState<boolean>(false);
  const completedRef = useRef<boolean>(false);

  useEffect(() => {
    let isCancelled = false;
    completedRef.current = false;
    const startedAt = Date.now();

    // Smooth visual countdown and progress timer (updates every 250ms)
    const intervalId = window.setInterval(() => {
      if (!isCancelled) {
        setElapsedMs(Date.now() - startedAt);
      }
    }, 250);

    const runRealProcessingPipeline = async () => {
      const selectedDomainId =
        observationState.selectedDomainId || observationState.selectedDomainIds[0];
      const domainInfo = selectedDomainId ? getDomainById(selectedDomainId) : undefined;
      const localizedDomainName = selectedDomainId
        ? t(`domain.${selectedDomainId}`) !== `domain.${selectedDomainId}`
          ? t(`domain.${selectedDomainId}`)
          : domainInfo?.title
        : undefined;

      // 1. Real answer-level & single-area scoring calculation (0–100 engine)
      const scoringResult = calculateScreeningScoringResult(observationState);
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
        selectedDomainIds: selectedDomainId
          ? [selectedDomainId]
          : observationState.selectedDomainIds,
        language,
        isSubmitted: true,
        submittedAt,
        answerScores: scoringResult.answerScores,
        scoringResult,
      };

      // 2. Real outcome interpretation & AI/deterministic parent report generation
      const outcomeReport = generateParentOutcomeReport(preparedState);
      const resolvedAiReport = await generateAiParentReport(
        outcomeReport,
        language,
        localizedDomainName
      ).catch(() =>
        generateSafeDeterministicReport(outcomeReport, language, localizedDomainName)
      );

      const primarySummaryScore =
        scoringResult.domainSummaries.find((d) => d.domainId === selectedDomainId)
          ?.averageScore ??
        scoringResult.domainSummaries[0]?.averageScore ??
        null;

      const finalSubmittedState: ObservationState = {
        ...preparedState,
        generatedReport: {
          summaryScore: primarySummaryScore,
          summaryExplanation: resolvedAiReport.executiveSummary,
          generatedAt: resolvedAiReport.generatedAt,
          language,
          isAiGenerated: resolvedAiReport.isAiGenerated,
        },
      };

      // 3. Persist this screening as its own separate assessment record
      await screeningService.submitObservation(finalSubmittedState).catch(() => null);

      if (isCancelled) return;
      setBackendDone(true);

      // 4. Honor the full 1-minute (60s) processing window if real processing finished early.
      //    If real processing exceeded 60s, transition immediately now that real data is ready.
      const remainingMs = Math.max(0, minDurationMs - (Date.now() - startedAt));
      if (remainingMs > 0) {
        await new Promise<void>((resolve) => {
          window.setTimeout(resolve, remainingMs);
        });
      }

      if (!isCancelled && !completedRef.current) {
        completedRef.current = true;
        setElapsedMs(minDurationMs);
        onComplete(finalSubmittedState, scoringResult, resolvedAiReport);
      }
    };

    runRealProcessingPipeline();

    return () => {
      isCancelled = true;
      window.clearInterval(intervalId);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [observationState, minDurationMs, onComplete]);

  const clampedRatio = Math.min(1, elapsedMs / minDurationMs);
  // Hold at 97% if the 60s timer completes while real backend work is still finishing
  const progressPercent =
    clampedRatio >= 1 && !backendDone
      ? 97
      : Math.max(4, Math.min(100, Math.round(clampedRatio * 100)));

  const secondsRemaining = Math.max(0, Math.ceil((minDurationMs - elapsedMs) / 1000));
  const activeStageIndex = Math.min(
    PROCESSING_STAGE_KEYS.length - 1,
    Math.floor(clampedRatio * PROCESSING_STAGE_KEYS.length)
  );

  // SVG circular ring math
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progressPercent / 100) * circumference;

  return (
    <main className="w-full max-w-2xl mx-auto px-4 sm:px-6 pt-8 sm:pt-12 pb-28 animate-fadeIn">
      <section className="bg-white rounded-3xl p-6 sm:p-10 shadow-[0_12px_40px_-8px_rgba(29,178,199,0.16)] border border-[#FCCD9C] text-center relative overflow-hidden">
        {/* Brand Top Accent */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#1DB2C7] via-[#7DC7AB] to-[#F39157]" />

        {/* Animated ManoSetu 4-Piece Puzzle Logo + Circular Progress Ring */}
        <div className="relative w-36 h-36 mx-auto mb-6 flex items-center justify-center">
          <svg
            className="w-36 h-36 -rotate-90 absolute inset-0"
            viewBox="0 0 132 132"
            aria-hidden="true"
          >
            <circle
              cx="66"
              cy="66"
              r={radius}
              fill="none"
              stroke="#FFF1E5"
              strokeWidth="8"
            />
            <circle
              cx="66"
              cy="66"
              r={radius}
              fill="none"
              stroke="url(#manosetuProgressGrad)"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="transition-all duration-300 ease-out"
            />
            <defs>
              <linearGradient id="manosetuProgressGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#1DB2C7" />
                <stop offset="55%" stopColor="#7DC7AB" />
                <stop offset="100%" stopColor="#F39157" />
              </linearGradient>
            </defs>
          </svg>

          {/* Interlocking 4-piece ManoSetu Puzzle Assembly */}
          <svg
            className="w-20 h-20 relative z-10"
            viewBox="0 0 100 100"
            role="img"
            aria-label="ManoSetu puzzle pieces assembling"
          >
            <path
              className="animate-puzzle-tl"
              d="M16 20 C16 17.8 17.8 16 20 16 H46 V24 C50 24 52 26.5 52 29.5 C52 32.5 50 35 46 35 V48 H35 C35 44 32.5 42 29.5 42 C26.5 42 24 44 24 48 H16 Z"
              fill="#1DB2C7"
            />
            <path
              className="animate-puzzle-tr"
              d="M50 16 H80 C82.2 16 84 17.8 84 20 V48 H76 C76 52 73.5 54 70.5 54 C67.5 54 65 52 65 48 H50 V35 C54 35 56 32.5 56 29.5 C56 26.5 54 24 50 24 Z"
              fill="#7DC7AB"
            />
            <path
              className="animate-puzzle-bl"
              d="M16 52 H24 C24 48 26.5 46 29.5 46 C32.5 46 35 48 35 52 H48 V65 C44 65 42 67.5 42 70.5 C42 73.5 44 76 48 76 V84 H20 C17.8 84 16 82.2 16 80 Z"
              fill="#FCCD9C"
            />
            <path
              className="animate-puzzle-br"
              d="M52 52 H65 C65 56 67.5 58 70.5 58 C73.5 58 76 56 76 52 H84 V80 C84 82.2 82.2 84 80 84 H52 V76 C48 76 46 73.5 46 70.5 C46 67.5 48 65 52 65 Z"
              fill="#F39157"
            />
          </svg>
        </div>

        {/* Exact Required Wait Message */}
        <h1 className="font-display font-extrabold text-xl sm:text-2xl text-[#006879] mb-2 leading-snug max-w-lg mx-auto">
          {t('processing.wait_headline')}
        </h1>
        <p className="text-sm text-[#3d494c] max-w-md mx-auto leading-relaxed mb-6">
          {t('processing.wait_subheadline')}
        </p>

        {/* Progress Bar + Visible Countdown */}
        <div className="max-w-md mx-auto mb-6">
          <div className="flex items-center justify-between text-xs font-bold text-[#006879] mb-1.5">
            <span>
              {secondsRemaining > 0
                ? t('processing.countdown_remaining', { seconds: secondsRemaining })
                : t('processing.countdown_finalizing')}
            </span>
            <span>{progressPercent}%</span>
          </div>
          <div className="w-full h-2.5 bg-[#FFF1E5] rounded-full overflow-hidden border border-[#FCCD9C]/60">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#1DB2C7] via-[#7DC7AB] to-[#F39157] transition-all duration-300 ease-out"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>

        {/* 5 Animated Processing Stages */}
        <ol className="max-w-md mx-auto text-left space-y-2.5 mb-6" aria-live="polite">
          {PROCESSING_STAGE_KEYS.map((key, idx) => {
            const isCompleted = idx < activeStageIndex || (progressPercent === 100 && backendDone);
            const isCurrent = idx === activeStageIndex && !isCompleted;

            return (
              <li
                key={key}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-2xl border transition-all duration-300 ${
                  isCompleted
                    ? 'bg-[#7DC7AB]/15 border-[#7DC7AB]/50 text-[#003927]'
                    : isCurrent
                      ? 'bg-[#1DB2C7]/10 border-[#1DB2C7] text-[#006879]'
                      : 'bg-[#fffaf5] border-[#f2dfd0] text-[#6d797d] opacity-75'
                }`}
              >
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                    isCompleted
                      ? 'bg-[#7DC7AB] text-white'
                      : isCurrent
                        ? 'bg-[#1DB2C7] text-white'
                        : 'bg-[#e4e2e2] text-[#6d797d]'
                  }`}
                >
                  <span className="material-symbols-outlined text-sm font-bold">
                    {isCompleted ? 'check' : isCurrent ? 'sync' : 'schedule'}
                  </span>
                </span>
                <span className="text-xs sm:text-sm font-semibold">{t(key)}</span>
              </li>
            );
          })}
        </ol>

        <p className="text-xs text-[#556063] max-w-md mx-auto leading-relaxed">
          {t('processing.non_diag_note')}
        </p>
      </section>
    </main>
  );
};
