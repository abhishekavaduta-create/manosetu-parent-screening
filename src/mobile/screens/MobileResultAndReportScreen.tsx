import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  Download,
  Eye,
  FileText,
  GitCompareArrows,
  History,
  Info,
  Lightbulb,
  PlayCircle,
  PlusCircle,
  Sparkles,
  Stethoscope,
} from 'lucide-react';
import { CdcReferralSlip, DomainId, ObservationState } from '../../types';
import { generateParentOutcomeReport, ParentOutcomeReport } from '../../utils/observationInterpreter';
import { calculateScreeningScoringResult } from '../../utils/scoringEngine';
import {
  buildPrivacySafeReportText,
  classifyScreeningOutcome,
  ScreeningOutcomeCategory,
} from '../../utils/outcomeClassifier';
import { getDomainById } from '../../data/domains';
import { calculateDevelopmentalAge, formatCompactChildAge } from '../../utils/formatters';
import {
  getLearningRecommendationsForDomain,
  pickLocalized,
} from '../../data/learningRecommendations';
import { useLanguage } from '../../i18n/LanguageContext';
import { LanguageCode } from '../../i18n/translations';
import {
  AiParentReport,
  generateAiParentReport,
  generateSafeDeterministicReport,
} from '../../services/aiReportService';
import {
  buildAssessmentBookingContext,
  launchAssessmentBookingJourney,
} from '../../services/assessmentBookingIntegration';
import { MobileAppPromoCard } from '../components/MobileAppPromoCard';
import { MobileCdcBookingSheet } from '../components/MobileCdcBookingSheet';

export type MobileReportViewMode = 'landing' | 'full_summary';

interface MobileResultAndReportScreenProps {
  observationState: ObservationState;
  precomputedAiReport?: AiParentReport | null;
  initialViewMode?: MobileReportViewMode;
  onReviewAnswers?: () => void;
  onViewPreviousAssessments: () => void;
  onStartNewScreening: () => void;
}

const OUTCOME_VISUAL_STYLES: Record<
  ScreeningOutcomeCategory,
  {
    cardClass: string;
    headerBorderClass: string;
    iconBoxClass: string;
    headingTextClass: string;
  }
> = {
  encouraging: {
    cardClass: 'bg-[#f5fbf8] border-[#7DC7AB]',
    headerBorderClass: 'border-[#7DC7AB]/45',
    iconBoxClass: 'bg-[#7DC7AB]/25 text-[#003927]',
    headingTextClass: 'text-[#003927]',
  },
  some_areas_attention: {
    cardClass: 'bg-[#f4fbfd] border-[#1DB2C7]/60',
    headerBorderClass: 'border-[#1DB2C7]/30',
    iconBoxClass: 'bg-[#1DB2C7]/15 text-[#006879]',
    headingTextClass: 'text-[#003741]',
  },
  further_evaluation_recommended: {
    cardClass: 'bg-[#fff9f3] border-[#F39157]/75',
    headerBorderClass: 'border-[#FCCD9C]',
    iconBoxClass: 'bg-[#FCCD9C]/55 text-[#783d01]',
    headingTextClass: 'text-[#5a2f02]',
  },
};

function OutcomeIcon({ category }: { category: ScreeningOutcomeCategory }) {
  if (category === 'encouraging') {
    return <CheckCircle2 className="w-5 h-5" aria-hidden="true" />;
  }
  if (category === 'some_areas_attention') {
    return <Eye className="w-5 h-5" aria-hidden="true" />;
  }
  return <Stethoscope className="w-5 h-5" aria-hidden="true" />;
}

function normalizeLabel(value: string): string {
  return value.trim().toLowerCase().replace(/[^a-z0-9]+/g, ' ');
}

function shouldShowObservationPrefix(
  itemTitle: string,
  domainTitle: string,
  allTitlesInList: string[]
): boolean {
  const cleanTitle = normalizeLabel(itemTitle);
  if (!cleanTitle) return false;
  if (cleanTitle === normalizeLabel(domainTitle)) return false;
  if (allTitlesInList.length > 1) {
    const uniqueNormalized = new Set(allTitlesInList.map(normalizeLabel));
    if (uniqueNormalized.size === 1) return false;
  }
  return true;
}

function buildTailoredNextSteps(
  domainId: DomainId,
  localizedDomainTitle: string,
  ageGroupLabel: string,
  score: number | null,
  language: LanguageCode,
  firstActivityTitle?: string
): string[] {
  if (language === 'te') {
    const step1 = firstActivityTitle
      ? `${ageGroupLabel} వయస్సు కోసం "${localizedDomainTitle}" విభాగంలో రోజుకు 5–10 నిమిషాలు "${firstActivityTitle}" ప్రయత్నించండి.`
      : `${ageGroupLabel} వయస్సులో "${localizedDomainTitle}" నైపుణ్యాలకు రోజువారీ ప్రశాంతమైన ఆట సమయాన్ని కేటాయించండి.`;

    const step2 =
      score === 100
        ? `ఈ సారాంశాన్ని భద్రపరుచుకుని, మీ బిడ్డ ఎదుగుతున్న కొద్దీ మరోసారి పరిశీలించండి.`
        : `ఇంట్లో సులభంగా మరియు కష్టంగా అనిపించిన 2–3 రోజువారీ ఉదాహరణలను రాసుకుని నిపుణులతో పంచుకోండి.`;

    const step3 =
      score !== null && score < 75
        ? `"అసెస్‌మెంట్ బుక్ చేయండి" ద్వారా పిల్లల అభివృద్ధి నిపుణులను సంప్రదించండి.`
        : `మీ బిడ్డ ఇతర నైపుణ్యాలను తెలుసుకోవడానికి మరో విభాగాన్ని ఎప్పుడైనా స్క్రీన్ చేయవచ్చు.`;

    return [step1, step2, step3];
  }

  const areaRoutineHint: Partial<Record<DomainId, string>> = {
    communication: 'pause during everyday chats and name objects, actions, and feelings clearly',
    understanding: 'use short, playful 1-to-2-step instructions during daily routines',
    social: 'join your child’s lead during play with warm eye contact and turn-taking',
    play: 'set aside 10 distraction-free minutes for open-ended pretend or floor play',
    movement: 'build short daily movement breaks like balancing, climbing, or ball games',
    fine_motor: 'offer age-safe hands-on tasks like scribbling, stacking, or pouring',
    sensory: 'notice which sounds, textures, or lights feel calming versus overwhelming',
    feeding: 'keep mealtimes unhurried and introduce new textures gently alongside favorites',
    behaviour: 'use calm, predictable cues a few minutes before changing activities',
    routines: 'keep sleep, meal, and self-care steps predictable with simple cues',
  };

  const hint = areaRoutineHint[domainId] || 'practice playful everyday moments at your child’s pace';

  const step1 = firstActivityTitle
    ? `Try "${firstActivityTitle}" for 5–10 minutes during a calm routine, and ${hint}.`
    : `During daily routines for ${ageGroupLabel}, ${hint}.`;

  const step2 =
    score === 100
      ? `Save this summary and check in again as your child grows—or explore another area anytime.`
      : `Note 2–3 everyday examples of what feels easy and harder in ${localizedDomainTitle} to share with a specialist.`;

  const step3 =
    score !== null && score < 75
      ? `Use "Book an Assessment" to explore Child Development Centres and connect with qualified professionals.`
      : `Speak with a pediatrician or child-development specialist anytime a new question comes up.`;

  return [step1, step2, step3];
}

/**
 * Screens 6 & 7 – Mobile-First Screening Result & Detailed Report
 *
 * Stage 1 ('landing' – Screen 6):
 *   1. Screening ID & Developmental Area (+ Age Group)
 *   2. Single-line score (e.g. "85 / 100") inside compact Score Card
 *   3. Progress indicator
 *   4. Existing outcome label
 *   5. View Full Summary button ONLY inside Score Card (no competing CTAs)
 *   6. Dynamically generated Overall Screening Summary
 *   7. ManoSetu mobile app promotion (logo, Google Play & App Store, Android & iOS QR codes)
 *   8. Review, Screen Another Area, and Previous Assessments actions
 *
 * Stage 2 ('full_summary' – Screen 7):
 *   - Developmental Screening Information, Area Score, Strengths, Skills That May Benefit From Support,
 *     Q11 observations + AI analysis (when provided), What This Summary Means, Recommended Next Steps,
 *     conditional ManoAcademy learning recommendations (score < 100), Clinical Disclaimer,
 *     Book an Assessment CTA, and Download action.
 *   - Zero duplicate Overall Screening Summary and zero duplicate App Promotion.
 */
export const MobileResultAndReportScreen: React.FC<MobileResultAndReportScreenProps> = ({
  observationState,
  precomputedAiReport,
  initialViewMode = 'landing',
  onReviewAnswers,
  onViewPreviousAssessments,
  onStartNewScreening,
}) => {
  const { t, language } = useLanguage();
  const [viewMode, setViewMode] = useState<MobileReportViewMode>(initialViewMode);
  const [showCdcSheet, setShowCdcSheet] = useState(false);
  const [referralSlip, setReferralSlip] = useState<CdcReferralSlip | null>(
    observationState.cdcReferral || null
  );

  const screeningId =
    observationState.screeningId || observationState.championDetails.anonymousId;

  useEffect(() => {
    setViewMode(initialViewMode);
  }, [screeningId, initialViewMode]);

  const switchViewMode = (nextMode: MobileReportViewMode) => {
    setViewMode(nextMode);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const allSelectedDomainIds: DomainId[] =
    observationState.selectedDomainIds.length > 0
      ? observationState.selectedDomainIds
      : observationState.selectedDomainId
        ? [observationState.selectedDomainId]
        : ['communication'];
  const isMultiArea = allSelectedDomainIds.length > 1;
  const activeDomainId =
    observationState.selectedDomainId || allSelectedDomainIds[0] || 'communication';
  const domainInfo = getDomainById(activeDomainId);

  const localizedSelectedAreaNames = allSelectedDomainIds.map((id) =>
    t(`domain.${id}`) !== `domain.${id}` ? t(`domain.${id}`) : getDomainById(id)?.title || id
  );

  const localizedDomainTitle = isMultiArea
    ? t('report.overall_areas_label', { count: allSelectedDomainIds.length })
    : t(`domain.${activeDomainId}`) !== `domain.${activeDomainId}`
      ? t(`domain.${activeDomainId}`)
      : domainInfo?.title || activeDomainId;

  const report: ParentOutcomeReport = useMemo(
    () => generateParentOutcomeReport(observationState),
    [observationState]
  );

  const scoringResult = useMemo(
    () => observationState.scoringResult || calculateScreeningScoringResult(observationState),
    [observationState]
  );

  const outcomeClassification = useMemo(
    () => classifyScreeningOutcome(scoringResult, report),
    [scoringResult, report]
  );

  const ageData = useMemo(
    () =>
      calculateDevelopmentalAge(
        observationState.championDetails.dob,
        observationState.championDetails.prematurity,
        observationState.championDetails.weeksEarly ?? 4,
        observationState.screeningDate || observationState.championDetails.screeningDate
      ),
    [observationState]
  );

  const activeAgeGroupId = observationState.ageGroupId || scoringResult.ageGroupId || undefined;
  const activeAgeGroupLabel = activeAgeGroupId
    ? t(`age_group_short.${activeAgeGroupId}`)
    : formatCompactChildAge(ageData.effectiveAgeMonths, language);
  const compactChildAge = ageData.isValid
    ? formatCompactChildAge(ageData.effectiveAgeMonths, language)
    : '';

  const scoredDomainSummaries = scoringResult.domainSummaries.filter(
    (d) => typeof d.averageScore === 'number'
  );
  const primaryDomainSummary =
    scoringResult.domainSummaries.find((d) => d.domainId === activeDomainId) ||
    scoringResult.domainSummaries[0];

  const summaryIndicatorScore =
    scoredDomainSummaries.length === 1
      ? scoredDomainSummaries[0].averageScore
      : scoredDomainSummaries.length > 1
        ? Math.round(
            scoredDomainSummaries.reduce((acc, d) => acc + (d.averageScore ?? 0), 0) /
              scoredDomainSummaries.length
          )
        : observationState.generatedReport?.summaryScore ?? null;

  const focusLearningDomainId: DomainId = useMemo(() => {
    if (scoredDomainSummaries.length <= 1) return activeDomainId;
    const sorted = [...scoredDomainSummaries].sort(
      (a, b) => (a.averageScore ?? 100) - (b.averageScore ?? 100)
    );
    return sorted[0]?.domainId || activeDomainId;
  }, [scoredDomainSummaries, activeDomainId]);

  const learningFocusDomainTitle =
    t(`domain.${focusLearningDomainId}`) !== `domain.${focusLearningDomainId}`
      ? t(`domain.${focusLearningDomainId}`)
      : getDomainById(focusLearningDomainId)?.title || localizedDomainTitle;

  const questionsAnsweredCount = isMultiArea
    ? report.totalAnsweredQuestions
    : primaryDomainSummary?.answeredCount ?? report.totalAnsweredQuestions;
  const totalAreaQuestions = isMultiArea
    ? report.totalEligibleQuestions || allSelectedDomainIds.length * 10
    : primaryDomainSummary?.totalEligibleQuestions || 10;

  // Show ManoAcademy learning recommendations ONLY when score < 100
  const shouldShowLearningRecommendations =
    summaryIndicatorScore !== null && summaryIndicatorScore < 100;

  const learningBundle = useMemo(
    () =>
      getLearningRecommendationsForDomain(focusLearningDomainId, activeAgeGroupId, {
        score: summaryIndicatorScore,
        discussionItems: report.discussionAreas,
        unobservedItems: report.unobservedSkills,
        strengthsCount: report.strengths.length,
      }),
    [
      focusLearningDomainId,
      activeAgeGroupId,
      summaryIndicatorScore,
      report.discussionAreas,
      report.unobservedSkills,
      report.strengths.length,
    ]
  );

  const uniqueStrengths = useMemo(() => {
    const seen = new Set<string>();
    return report.strengths.filter((item) => {
      const key = `${item.title}::${item.parentObservation}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [report.strengths]);

  const uniqueSupportItems = useMemo(() => {
    const seen = new Set<string>();
    const combined = [...report.discussionAreas, ...report.unobservedSkills];
    return combined.filter((item) => {
      const key = `${item.title}::${item.parentObservation}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [report.discussionAreas, report.unobservedSkills]);

  const reportGenerationOptions = useMemo(
    () => ({
      scoringResult,
      conditionalAnswers: observationState.conditionalAnswers,
    }),
    [scoringResult, observationState.conditionalAnswers]
  );

  const buildSavedSummaryReport = (): AiParentReport | null => {
    const saved = observationState.generatedReport;
    if (
      saved &&
      saved.summaryExplanation &&
      saved.language === language &&
      saved.summaryScore === summaryIndicatorScore
    ) {
      const base = generateSafeDeterministicReport(
        report,
        language,
        localizedDomainTitle,
        summaryIndicatorScore,
        reportGenerationOptions
      );
      return {
        ...base,
        executiveSummary: saved.summaryExplanation,
        parentObservationAnalysis: saved.parentObservationAnalysis || base.parentObservationAnalysis,
        isAiGenerated: Boolean(saved.isAiGenerated),
        generatedAt: saved.generatedAt || base.generatedAt,
      };
    }
    return null;
  };

  const [aiReport, setAiReport] = useState<AiParentReport>(() => {
    if (
      precomputedAiReport &&
      precomputedAiReport.language === language &&
      observationState.generatedReport?.summaryScore === summaryIndicatorScore
    ) {
      return precomputedAiReport;
    }
    return (
      buildSavedSummaryReport() ||
      generateSafeDeterministicReport(
        report,
        language,
        localizedDomainTitle,
        summaryIndicatorScore,
        reportGenerationOptions
      )
    );
  });

  useEffect(() => {
    if (
      precomputedAiReport &&
      precomputedAiReport.language === language &&
      observationState.generatedReport?.summaryScore === summaryIndicatorScore
    ) {
      setAiReport(precomputedAiReport);
      return;
    }

    const savedSummaryReport = buildSavedSummaryReport();
    if (savedSummaryReport) {
      setAiReport(savedSummaryReport);
      return;
    }

    let isMounted = true;
    setAiReport(
      generateSafeDeterministicReport(
        report,
        language,
        localizedDomainTitle,
        summaryIndicatorScore,
        reportGenerationOptions
      )
    );

    generateAiParentReport(
      report,
      language,
      localizedDomainTitle,
      summaryIndicatorScore,
      reportGenerationOptions
    )
      .then((res) => {
        if (isMounted) setAiReport(res);
      })
      .catch(() => {
        if (isMounted) {
          setAiReport(
            generateSafeDeterministicReport(
              report,
              language,
              localizedDomainTitle,
              summaryIndicatorScore,
              reportGenerationOptions
            )
          );
        }
      });

    return () => {
      isMounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    precomputedAiReport,
    report,
    language,
    localizedDomainTitle,
    summaryIndicatorScore,
    reportGenerationOptions,
    observationState.generatedReport?.summaryScore,
    observationState.generatedReport?.summaryExplanation,
    observationState.generatedReport?.language,
  ]);

  const firstActivityTitle = learningBundle.funAtHomeActivities[0]
    ? pickLocalized(learningBundle.funAtHomeActivities[0].title, language)
    : undefined;

  const tailoredNextSteps = useMemo(
    () =>
      buildTailoredNextSteps(
        activeDomainId,
        localizedDomainTitle,
        activeAgeGroupLabel,
        summaryIndicatorScore,
        language,
        firstActivityTitle
      ),
    [
      activeDomainId,
      localizedDomainTitle,
      activeAgeGroupLabel,
      summaryIndicatorScore,
      language,
      firstActivityTitle,
    ]
  );

  const screeningDateDisplay =
    observationState.screeningDate ||
    observationState.championDetails.screeningDate ||
    report.screeningDate;

  const childDisplayName =
    observationState.championDetails.childName &&
    !observationState.championDetails.isAnonymousChild
      ? observationState.championDetails.childName
      : t('step1.anonymous_champion_label');

  const assessmentBookingContext = useMemo(
    () =>
      buildAssessmentBookingContext({
        observationState,
        report,
        scoringResult,
        outcomeCategory: outcomeClassification.category,
        summaryScore: summaryIndicatorScore,
      }),
    [
      observationState,
      report,
      scoringResult,
      outcomeClassification.category,
      summaryIndicatorScore,
    ]
  );

  const handleBookAssessmentClick = () => {
    launchAssessmentBookingJourney(assessmentBookingContext, () => setShowCdcSheet(true));
  };

  const handleDownloadSummary = () => {
    const text = buildPrivacySafeReportText({
      observationState,
      report,
      scoringResult,
      outcome: outcomeClassification,
      ageGroupLabel: activeAgeGroupLabel,
      language,
      parentObservationAnalysis: aiReport.parentObservationAnalysis,
    });
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ManoSetu-Screening-Report-${screeningId}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const outcomeStyle = OUTCOME_VISUAL_STYLES[outcomeClassification.category];
  const strengthTitles = uniqueStrengths.map((s) => s.title);
  const supportTitles = uniqueSupportItems.map((s) => s.title);

  const cdcSheetPortal = (() => {
    const sheetNode = (
      <MobileCdcBookingSheet
        isOpen={showCdcSheet}
        onClose={() => setShowCdcSheet(false)}
        report={report}
        bookingContext={assessmentBookingContext}
        phoneMasked={observationState.championDetails.phoneMasked}
        onConfirmBooking={(slip: CdcReferralSlip) => setReferralSlip(slip)}
      />
    );
    return typeof document !== 'undefined' ? createPortal(sheetNode, document.body) : sheetNode;
  })();

  // =========================================================================
  // SCREEN 6: MOBILE SCREENING RESULT (STRICT 8-ITEM ORDER)
  // =========================================================================
  if (viewMode === 'landing') {
    const clampedScore = Math.min(100, Math.max(0, summaryIndicatorScore ?? 0));

    return (
      <main
        data-testid="report-result-landing"
        className="flex-1 w-full max-w-[430px] mx-auto px-3.5 pt-4 pb-24 mobile-enter"
      >
        <section className="relative bg-white rounded-3xl p-4 border border-[#EFE2D3] shadow-[0_6px_24px_rgba(29,178,199,0.08)] space-y-4 overflow-hidden">
          <div
            aria-hidden="true"
            className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#1DB2C7] via-[#7DC7AB] to-[#F39157]"
          />

          {/* 1. Screening ID & Developmental Area */}
          <div className="pt-1 flex flex-wrap items-center justify-between gap-x-2 gap-y-1 text-[11px] text-[#556063]">
            <span
              data-testid="mobile-result-area-meta"
              className="font-bold text-[#006879] min-w-0 break-words"
            >
              {localizedDomainTitle}
              {activeAgeGroupLabel ? ` · ${activeAgeGroupLabel}` : ''}
            </span>
            <span
              data-testid="mobile-result-screening-id"
              className="font-mono font-bold text-[#3d494c] tabular-nums whitespace-nowrap"
            >
              {t('ready.screening_id_label')}: {screeningId}
            </span>
          </div>

          <h1 className="font-display font-extrabold text-[20px] min-[360px]:text-[22px] text-[#1b1c1c] leading-tight tracking-tight">
            {t('report.result_landing_heading')}
          </h1>

          {/* 2, 3, 4, 5. Compact Score Card (Area, Single-Line Score, Progress Bar, Outcome Label, View Full Summary ONLY) */}
          <div
            data-testid="landing-score-and-cta-card"
            className="rounded-2xl bg-[#f4fbfd] border border-[#1DB2C7]/45 p-4 space-y-3"
          >
            <div className="space-y-2">
              <p
                data-testid="landing-score-category"
                className="text-xs font-bold text-[#4e5b5e] leading-snug"
              >
                {localizedDomainTitle}
              </p>

              {/* Single-Line Score — never wraps even at 320px */}
              <div>
                <span
                  data-testid="landing-score-value"
                  className="inline-block whitespace-nowrap shrink-0 font-display font-extrabold text-[30px] min-[360px]:text-[34px] text-[#006879] tabular-nums leading-none tracking-tight"
                >
                  {summaryIndicatorScore !== null ? `${summaryIndicatorScore} / 100` : '—'}
                </span>
              </div>

              {/* Progress Bar */}
              <div
                className="w-full h-2.5 bg-[#e2eff2] rounded-full overflow-hidden"
                role="progressbar"
                aria-label={localizedDomainTitle}
                aria-valuenow={clampedScore}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#1DB2C7] to-[#7DC7AB]"
                  style={{ width: `${clampedScore}%` }}
                />
              </div>

              {/* Outcome Label */}
              <p
                data-testid="landing-outcome-label"
                className="text-xs font-semibold text-[#556063] leading-snug"
              >
                {pickLocalized(outcomeClassification.content.heading, language)}
              </p>
            </div>

            {/* Single CTA inside Score Card: View Full Summary */}
            <button
              type="button"
              data-testid="view-full-summary-btn"
              onClick={() => switchViewMode('full_summary')}
              className="mobile-tap w-full min-h-[48px] px-5 py-2.5 rounded-full bg-[#006879] hover:bg-[#004e5c] text-white font-display font-bold text-sm shadow-md shadow-[#006879]/20 flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t('report.view_full_summary_btn')}</span>
            </button>
          </div>

          {/* 6. Dynamically Generated Overall Screening Summary */}
          <section
            data-testid="overall-screening-summary-section"
            aria-labelledby="mobile-overall-summary-heading"
            className="rounded-2xl bg-white border border-[#EFE2D3] p-4 space-y-1.5"
          >
            <h2
              id="mobile-overall-summary-heading"
              className="font-display font-bold text-[15px] text-[#006879]"
            >
              {t('report.overall_observation_heading')}
            </h2>
            <p
              data-testid="overall-screening-summary-text"
              className="text-[13.5px] text-[#261907] leading-relaxed"
            >
              {aiReport.executiveSummary}
            </p>
          </section>

          {/* 7. ManoSetu Mobile App Promotion */}
          <MobileAppPromoCard />

          {referralSlip && (
            <p className="text-xs font-semibold text-[#2d6952] flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t('report.cdc_active_ref', { id: referralSlip.referralId })}</span>
            </p>
          )}

          {/* 8. Review, Screen Another Area, and Previous Assessments */}
          <div
            data-testid="landing-secondary-navigation"
            className="pt-3 border-t border-[#f2dfd0] flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs font-semibold text-[#006879]"
          >
            {onReviewAnswers && (
              <button
                type="button"
                data-testid="landing-review-answers-btn"
                onClick={onReviewAnswers}
                className="mobile-tap min-h-[38px] inline-flex items-center gap-1 px-1 cursor-pointer"
              >
                <ClipboardCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{t('btn.review_answers')}</span>
              </button>
            )}
            <button
              type="button"
              data-testid="landing-screen-another-btn"
              onClick={onStartNewScreening}
              className="mobile-tap min-h-[38px] inline-flex items-center gap-1 px-1 cursor-pointer"
            >
              <PlusCircle className="w-3.5 h-3.5 text-[#1DB2C7] shrink-0" aria-hidden="true" />
              <span>{t('report.start_new_area_btn')}</span>
            </button>
            <button
              type="button"
              data-testid="landing-previous-assessments-btn"
              onClick={onViewPreviousAssessments}
              className="mobile-tap min-h-[38px] inline-flex items-center gap-1 px-1 cursor-pointer"
            >
              <History className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{t('report.back_to_history')}</span>
            </button>
          </div>
        </section>

        {cdcSheetPortal}
      </main>
    );
  }

  // =========================================================================
  // SCREEN 7: MOBILE DETAILED REPORT (FULL SUMMARY)
  // =========================================================================
  return (
    <main
      data-testid="report-full-summary"
      className="flex-1 w-full max-w-[430px] mx-auto px-3.5 pt-3.5 pb-24 space-y-4 mobile-enter"
    >
      {/* Top Utility Row: Back to Result + Download */}
      <div
        data-testid="report-header-actions"
        className="flex items-center justify-between gap-2"
      >
        <button
          type="button"
          data-testid="report-back-to-result-btn"
          onClick={() => switchViewMode('landing')}
          className="mobile-tap min-h-[40px] px-3.5 py-2 rounded-full bg-white text-[#006879] border border-[#1DB2C7]/45 text-xs font-bold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
        >
          <ArrowLeft className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{t('report.back_to_result_btn')}</span>
        </button>

        <button
          type="button"
          onClick={handleDownloadSummary}
          data-testid="report-download-btn"
          className="mobile-tap min-h-[40px] px-3.5 py-2 rounded-full bg-white text-[#006879] border border-[#1DB2C7]/45 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
        >
          <Download className="w-3.5 h-3.5 text-[#1DB2C7] shrink-0" aria-hidden="true" />
          <span>{t('report.download_btn')}</span>
        </button>
      </div>

      {/* Section 1: Developmental Screening Information, Area Score, Strengths & Support */}
      <article
        data-testid="report-section-1-summary"
        aria-labelledby="mobile-report-sec1-heading"
        className="bg-white rounded-2xl p-4 border border-[#EFE2D3] shadow-[0_4px_18px_rgba(29,178,199,0.06)] space-y-4"
      >
        <header className="pb-3.5 border-b border-[#f2dfd0] space-y-3">
          <div className="flex items-start justify-between gap-2">
            <h1
              id="mobile-report-sec1-heading"
              className="font-display font-extrabold text-lg text-[#1b1c1c] leading-snug"
            >
              {t('report.sec1_summary_heading')}
            </h1>
            <div
              data-testid="report-screening-id-box"
              className="px-2.5 py-1.5 rounded-xl bg-[#eef8fa] border border-[#1DB2C7]/40 text-right shrink-0"
            >
              <span className="block text-[9.5px] font-semibold text-[#006879] leading-none mb-0.5">
                {t('ready.screening_id_label')}
              </span>
              <span className="font-mono font-extrabold text-xs text-[#004e5c] tabular-nums whitespace-nowrap">
                {screeningId}
              </span>
            </div>
          </div>

          {/* Child & Parent Info */}
          <div className="grid grid-cols-1 gap-2">
            <div
              data-testid="report-child-info-card"
              className="px-3 py-2.5 rounded-xl bg-[#fffaf5] border border-[#f2dfd0]"
            >
              <p className="text-[10.5px] font-semibold text-[#6d797d]">
                {t('report.child_info_heading')}
              </p>
              <p className="font-display font-bold text-sm text-[#1b1c1c] mt-0.5">
                {childDisplayName}
              </p>
              <p className="text-xs text-[#3d494c] mt-0.5">
                <span>{report.genderDisplay}</span>
                <span aria-hidden="true" className="mx-1.5 text-[#a6b2b5]">
                  ·
                </span>
                <span>{report.languagesDisplay}</span>
              </p>
              {report.prematurityNote && (
                <p className="text-[11px] text-[#556063] mt-1">{report.prematurityNote}</p>
              )}
            </div>

            <div
              data-testid="report-parent-info-card"
              className="px-3 py-2.5 rounded-xl bg-[#fffaf5] border border-[#f2dfd0]"
            >
              <p className="text-[10.5px] font-semibold text-[#6d797d]">
                {t('report.parent_info_heading')}
              </p>
              <p className="font-display font-bold text-sm text-[#1b1c1c] mt-0.5">
                {observationState.championDetails.parentName || report.completedByDisplay}
              </p>
              <div className="text-xs text-[#3d494c] flex flex-wrap items-center gap-x-1.5 gap-y-0.5 mt-0.5">
                <span>
                  {t('step3.profile_id_label')}:{' '}
                  <strong className="font-mono text-[#006879]">
                    {observationState.championDetails.anonymousId}
                  </strong>
                </span>
                {observationState.championDetails.phoneVerified && (
                  <>
                    <span aria-hidden="true" className="text-[#a6b2b5]">
                      ·
                    </span>
                    <span className="text-[#1F7A5A] font-semibold">
                      {t('report.mobile_verified_private')}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* 2x2 Compact Metadata Grid */}
          <div
            data-testid="report-screening-metadata-card"
            className="rounded-xl bg-[#f7fbfc] border border-[#dcecef] overflow-hidden"
          >
            <dl className="grid grid-cols-2 divide-y divide-[#e2eff2]">
              <div className="px-3 py-2 min-w-0">
                <dt className="text-[10.5px] font-semibold text-[#5f7074]">
                  {t('report.sec1_area_label')}
                </dt>
                <dd className="font-display font-bold text-xs text-[#006879] mt-0.5 break-words">
                  {localizedDomainTitle}
                </dd>
              </div>
              <div className="px-3 py-2 min-w-0 border-l border-[#e2eff2]">
                <dt className="text-[10.5px] font-semibold text-[#5f7074]">
                  {t('report.sec1_age_group_label')}
                </dt>
                <dd className="font-display font-bold text-xs text-[#1b1c1c] mt-0.5">
                  <span>{activeAgeGroupLabel}</span>
                  {compactChildAge && activeAgeGroupId && (
                    <span className="block text-[10.5px] font-medium text-[#4e5b5e] mt-0.5">
                      {compactChildAge}
                      {report.isPrematurityAdjusted ? ` ${t('step2.corrected')}` : ''}
                    </span>
                  )}
                </dd>
              </div>
              <div className="px-3 py-2 min-w-0">
                <dt className="text-[10.5px] font-semibold text-[#5f7074]">
                  {t('report.sec1_date_label')}
                </dt>
                <dd className="font-display font-bold text-xs text-[#1b1c1c] mt-0.5 tabular-nums">
                  {screeningDateDisplay}
                </dd>
              </div>
              <div className="px-3 py-2 min-w-0 border-l border-[#e2eff2]">
                <dt className="text-[10.5px] font-semibold text-[#5f7074]">
                  {t('report.sec1_answered_label')}
                </dt>
                <dd className="font-display font-bold text-xs text-[#003927] mt-0.5 tabular-nums">
                  <span>
                    {questionsAnsweredCount} / {totalAreaQuestions}
                  </span>
                  <span className="block text-[10px] font-medium text-[#5f7074]">
                    v{report.questionBankVersion}
                  </span>
                </dd>
              </div>
            </dl>
            {isMultiArea && (
              <div className="px-3 py-2 border-t border-[#e2eff2] bg-white/60 text-xs text-[#3d494c]">
                <strong className="text-[#006879]">{t('step3.selected_summary_areas')}:</strong>{' '}
                {localizedSelectedAreaNames.join(' · ')}
              </div>
            )}
          </div>
        </header>

        {/* Area-by-Area Screening Summary */}
        {scoringResult.domainSummaries.length > 0 && (
          <section data-testid="report-area-summary-section" className="space-y-2.5">
            <h2 className="font-display font-bold text-[15px] text-[#006879]">
              {t('report.areas_breakdown_heading')}
            </h2>
            <div className="space-y-2.5">
              {scoringResult.domainSummaries.map((ds) => {
                const areaTitle =
                  t(`domain.${ds.domainId}`) !== `domain.${ds.domainId}`
                    ? t(`domain.${ds.domainId}`)
                    : ds.domainTitle;
                const areaScore = ds.averageScore ?? 0;
                return (
                  <div
                    key={ds.domainId}
                    data-testid={`report-area-score-card-${ds.domainId}`}
                    className="p-3.5 rounded-xl bg-[#fffaf5] border border-[#f2dfd0] space-y-2"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-display font-bold text-xs text-[#1b1c1c] leading-snug">
                        {areaTitle}
                      </span>
                      <span className="font-display font-extrabold text-sm text-[#006879] tabular-nums whitespace-nowrap shrink-0">
                        {ds.averageScore !== null ? `${areaScore} / 100` : '—'}
                      </span>
                    </div>
                    <div
                      className="w-full h-2 bg-[#EFE7DE] rounded-full overflow-hidden"
                      role="progressbar"
                      aria-label={areaTitle}
                      aria-valuenow={areaScore}
                      aria-valuemin={0}
                      aria-valuemax={100}
                    >
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#1DB2C7] to-[#7DC7AB]"
                        style={{ width: `${Math.min(100, Math.max(0, areaScore))}%` }}
                      />
                    </div>
                    <p className="text-[11px] text-[#556063] tabular-nums">
                      {ds.answeredCount} / {ds.totalEligibleQuestions}{' '}
                      {t('report.sec1_answered_label').toLowerCase()}
                      {(ds.unobservedCount ?? 0) > 0
                        ? ` · ${ds.unobservedCount ?? 0} ${t('report.unobserved_inline_label').toLowerCase()}`
                        : ''}
                    </p>
                  </div>
                );
              })}
            </div>
            <p className="text-xs text-[#5f7074] leading-relaxed">{t('report.sec1_score_note')}</p>
          </section>
        )}

        {/* Observed Strengths */}
        <section
          data-testid="report-strengths-section"
          className="rounded-2xl bg-[#f5fbf8] border border-[#7DC7AB]/45 p-3.5 space-y-2.5"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4.5 h-4.5 text-[#2d6952] shrink-0" aria-hidden="true" />
            <h2 className="font-display font-bold text-[15px] text-[#003927]">
              {t('report.strengths_heading')}
            </h2>
          </div>

          {uniqueStrengths.length > 0 ? (
            <ul className="space-y-2 text-xs text-[#1b1c1c]">
              {uniqueStrengths.map((item, idx) => {
                const showPrefix =
                  isMultiArea ||
                  shouldShowObservationPrefix(item.title, localizedDomainTitle, strengthTitles);
                return (
                  <li key={`${item.title}-${idx}`} className="flex items-start gap-2 leading-snug">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#2d6952] mt-1.5 shrink-0" />
                    <span className="text-[#2d3b38]">
                      {showPrefix && (
                        <strong className="font-bold text-[#003927]">{item.title}: </strong>
                      )}
                      {item.parentObservation}
                    </span>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-xs text-[#3d494c] leading-relaxed">{t('report.strengths_empty')}</p>
          )}
        </section>

        {/* Skills That May Benefit From Support */}
        <section
          data-testid="report-support-section"
          className="rounded-2xl bg-[#fffaf5] border border-[#FCCD9C]/80 p-3.5 space-y-2.5"
        >
          <div className="flex items-center gap-2">
            <Lightbulb className="w-4.5 h-4.5 text-[#c46326] shrink-0" aria-hidden="true" />
            <h2 className="font-display font-bold text-[15px] text-[#783d01]">
              {t('report.support_heading')}
            </h2>
          </div>

          {uniqueSupportItems.length > 0 ? (
            <ul className="space-y-2 text-xs text-[#1b1c1c]">
              {uniqueSupportItems.map((item, idx) => {
                const showPrefix =
                  isMultiArea ||
                  shouldShowObservationPrefix(item.title, localizedDomainTitle, supportTitles);
                return (
                  <li key={`${item.title}-${idx}`} className="flex items-start gap-2 leading-snug">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#F39157] mt-1.5 shrink-0" />
                    <span className="text-[#3d494c]">
                      {showPrefix && (
                        <strong className="font-bold text-[#783d01]">{item.title}: </strong>
                      )}
                      {item.type === 'unobserved'
                        ? `${t('report.unobserved_inline_label')} (${item.parentObservation})`
                        : item.parentObservation}
                    </span>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="text-xs text-[#3d494c] leading-relaxed">
              {t('report.support_all_good_note')}
            </p>
          )}
        </section>
      </article>

      {/* Section 2: Question 11 Additional Observations & AI Analysis (Shown ONLY when provided) */}
      {observationState.oneImportantQuestion?.trim() &&
        (() => {
          const q11 = aiReport.parentObservationAnalysis;
          const relationshipLabel =
            q11?.relationshipToStructured === 'contradicts'
              ? t('report.q11_rel_contradicts')
              : q11?.relationshipToStructured === 'supports'
                ? t('report.q11_rel_supports')
                : q11?.relationshipToStructured === 'needs_clarification'
                  ? t('report.q11_rel_needs_clarification')
                  : t('report.q11_rel_adds_context');
          const isHighlightAttention =
            q11?.relationshipToStructured === 'contradicts' ||
            q11?.relationshipToStructured === 'needs_clarification';

          return (
            <section
              data-testid="report-parent-observations-section"
              aria-labelledby="mobile-q11-heading"
              className="rounded-2xl bg-[#fbfdfe] border border-[#1DB2C7]/40 p-4 space-y-3.5"
            >
              <div className="pb-2.5 border-b border-[#d8edf2] space-y-1">
                <div className="flex items-center gap-2">
                  <FileText className="w-4.5 h-4.5 text-[#006879] shrink-0" aria-hidden="true" />
                  <h2
                    id="mobile-q11-heading"
                    className="font-display font-bold text-[15px] text-[#004e5c]"
                  >
                    {t('report.q11_section_title')}
                  </h2>
                </div>
                <span
                  className={`block text-xs font-bold ${
                    isHighlightAttention ? 'text-[#b5551b]' : 'text-[#1F7A5A]'
                  }`}
                >
                  {relationshipLabel}
                </span>
              </div>

              <div className="p-3 rounded-xl bg-[#fffaf5] border border-[#f2dfd0] space-y-1">
                <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#783d01]">
                  {t('report.q11_original_label')}
                </p>
                <p
                  data-testid="q11-original-response"
                  className="text-xs text-[#1b1c1c] leading-relaxed whitespace-pre-line"
                >
                  “{observationState.oneImportantQuestion.trim()}”
                </p>
              </div>

              {q11 && q11.status !== 'skipped' && (
                <div className="space-y-3">
                  <div className="space-y-1">
                    <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#006879]">
                      {t('report.q11_ai_interpretation_label')}
                    </p>
                    <p
                      data-testid="q11-ai-interpretation"
                      className="text-xs text-[#261907] leading-relaxed"
                    >
                      {q11.interpretationSummary}
                    </p>
                  </div>

                  {q11.relevantDomains.length > 0 && (
                    <p className="text-xs text-[#3d494c] leading-relaxed">
                      <strong className="text-[#006879]">
                        {t('report.q11_relevant_domains_label')}:
                      </strong>{' '}
                      {q11.relevantDomains.map((d) => d.domainTitle).join(' · ')}
                    </p>
                  )}

                  {q11.identifiedConcerns.length > 0 && (
                    <div className="p-3 rounded-xl bg-[#fff9f3] border border-[#FCCD9C]/75 space-y-1.5 text-xs">
                      <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#783d01]">
                        {t('report.q11_concerns_label')}
                      </p>
                      <ul className="space-y-1 text-[#261907]">
                        {q11.identifiedConcerns.map((item, idx) => (
                          <li key={idx} className="flex items-start gap-1.5 leading-snug">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#F39157] mt-1.5 shrink-0" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {q11.identifiedStrengths.length > 0 && (
                    <div className="p-3 rounded-xl bg-[#f5fbf8] border border-[#7DC7AB]/55 space-y-1.5 text-xs">
                      <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#003927]">
                        {t('report.q11_strengths_label')}
                      </p>
                      <ul className="space-y-1 text-[#261907]">
                        {q11.identifiedStrengths.map((item, idx) => (
                          <li key={idx} className="flex items-start gap-1.5 leading-snug">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#2d6952] mt-1.5 shrink-0" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {q11.discrepancies.length > 0 && (
                    <div
                      data-testid="q11-discrepancy-callout"
                      role="note"
                      className="rounded-xl bg-[#fff7ee] border border-[#F39157]/75 p-3 space-y-2 text-xs"
                    >
                      <p className="font-bold uppercase tracking-wider text-[#b5551b] flex items-center gap-1.5">
                        <GitCompareArrows
                          className="w-4 h-4 text-[#F39157] shrink-0"
                          aria-hidden="true"
                        />
                        <span>{t('report.q11_discrepancy_heading')}</span>
                      </p>
                      {q11.discrepancies.map((disc, idx) => (
                        <div key={idx} className="space-y-1 text-[#261907] leading-relaxed">
                          <p>
                            <strong className="text-[#006879]">
                              {t('report.q11_structured_label')}:
                            </strong>{' '}
                            {disc.structuredSummary}
                          </p>
                          <p>
                            <strong className="text-[#783d01]">
                              {t('report.q11_parent_note_label')}:
                            </strong>{' '}
                            “{disc.parentNoteSummary}”
                          </p>
                          <p className="text-[#3d494c]">{disc.clarificationNote}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {q11.needsProfessionalClarification && (
                    <p className="text-xs font-semibold text-[#004e5c] leading-relaxed">
                      {t('report.q11_clarification_recommended')}
                    </p>
                  )}

                  <p className="text-[11px] text-[#556063] leading-relaxed pt-1 border-t border-[#e4f0f3]">
                    {q11.scoringImpactNote}
                  </p>
                </div>
              )}
            </section>
          );
        })()}

      {/* Section 3: What This Summary Means, Book an Assessment CTA & Recommended Next Steps */}
      <section
        data-testid="report-section-2-meaning"
        data-outcome-category={outcomeClassification.category}
        aria-labelledby="mobile-report-sec2-heading"
        className={`rounded-2xl p-4 border-2 space-y-4 ${outcomeStyle.cardClass}`}
      >
        <div className={`pb-3 border-b ${outcomeStyle.headerBorderClass}`}>
          <div className="flex items-start gap-2.5">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${outcomeStyle.iconBoxClass}`}
            >
              <OutcomeIcon category={outcomeClassification.category} />
            </div>
            <div className="min-w-0">
              <h2
                id="mobile-report-sec2-heading"
                className={`font-display font-extrabold text-base leading-snug ${outcomeStyle.headingTextClass}`}
              >
                {pickLocalized(outcomeClassification.content.heading, language)}
              </h2>
              <p className="text-xs text-[#261907] leading-relaxed mt-1">
                {pickLocalized(outcomeClassification.content.paragraphs[0], language)}
              </p>
            </div>
          </div>
        </div>

        {/* Assessment Callout + Book an Assessment CTA */}
        <div
          data-testid="highlighted-clinical-panel"
          role="region"
          aria-label={t('report.book_assessment_cta')}
          className="rounded-2xl bg-[#eef8fa] border border-[#1DB2C7]/45 p-3.5 space-y-3"
        >
          <div className="space-y-1">
            <p
              data-testid="highlighted-clinical-headline"
              className="font-display font-bold text-sm text-[#003741] leading-snug"
            >
              {t('report.engaging_assessment_message')}
            </p>
            <p
              data-testid="highlighted-clinical-supporting"
              className="text-xs text-[#2c4a52] leading-relaxed"
            >
              {t('report.book_assessment_microcopy')}
            </p>
          </div>

          <button
            type="button"
            data-testid="book-assessment-cta"
            onClick={handleBookAssessmentClick}
            className="mobile-tap w-full min-h-[48px] px-5 py-2.5 rounded-full bg-[#006879] hover:bg-[#004e5c] text-white font-display font-bold text-sm shadow-md shadow-[#006879]/20 flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>{t('report.book_assessment_cta')}</span>
            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
        </div>

        {referralSlip && (
          <p className="text-xs font-semibold text-[#2d6952] flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t('report.cdc_active_ref', { id: referralSlip.referralId })}</span>
          </p>
        )}

        {/* Recommended Next Steps */}
        <div className="space-y-2">
          <h3 className="font-display font-bold text-sm text-[#006879]">
            {t('report.next_steps_heading')}
          </h3>
          <ol className="space-y-2">
            {tailoredNextSteps.map((step, index) => (
              <li
                key={index}
                className="flex items-start gap-2.5 text-xs text-[#261907] leading-relaxed"
              >
                <span className="w-5.5 h-5.5 rounded-full bg-white text-[#006879] border border-[#1DB2C7]/40 font-display font-bold text-[11px] flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                  {index + 1}
                </span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Section 4: Conditional Learning Recommendations (Shown ONLY when score < 100) */}
      {shouldShowLearningRecommendations && (
        <section
          data-testid="learning-recommendations-section"
          className="bg-white rounded-2xl p-4 border border-[#EFE2D3] space-y-3.5"
        >
          <div className="pb-2.5 border-b border-[#f2dfd0]">
            <h2 className="font-display font-extrabold text-base text-[#1b1c1c]">
              {t('report.learning_heading')}
            </h2>
            <p className="text-xs text-[#4e5b5e] mt-0.5">
              {t('report.learning_subtitle', {
                area: learningFocusDomainTitle,
                ageGroup: activeAgeGroupLabel,
              })}
            </p>
          </div>

          {learningBundle.manoAcademyCourses.length > 0 && (
            <div className="space-y-2">
              <h3 className="font-display font-bold text-xs text-[#006879] flex items-center gap-1.5">
                <PlayCircle className="w-4 h-4 text-[#1DB2C7] shrink-0" aria-hidden="true" />
                <span>{t('report.learning_courses_label')}</span>
              </h3>
              <div className="space-y-2">
                {learningBundle.manoAcademyCourses.map((course) => (
                  <div
                    key={course.code}
                    className="p-3 rounded-xl bg-[#fffaf5] border border-[#f2dfd0] space-y-1.5"
                  >
                    <h4 className="font-display font-bold text-xs text-[#1b1c1c] leading-snug">
                      {pickLocalized(course.title, language)}
                    </h4>
                    <p className="text-xs text-[#4e5b5e] leading-relaxed">
                      {pickLocalized(course.focus, language)}
                    </p>
                    <p className="text-[11px] font-medium text-[#006879] pt-1 border-t border-[#f2dfd0]/80">
                      {pickLocalized(course.matchReason, language)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {learningBundle.hasConfiguredBlogs && learningBundle.blogs.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-[#f2dfd0]">
              <h3 className="font-display font-bold text-xs text-[#783d01] flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-[#F39157] shrink-0" aria-hidden="true" />
                <span>{t('report.blogs_heading')}</span>
              </h3>
              <div className="space-y-2">
                {learningBundle.blogs.map((blog) => (
                  <a
                    key={blog.id}
                    href={blog.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-3 rounded-xl bg-[#fffaf5] border border-[#f2dfd0] hover:border-[#1DB2C7] block no-underline"
                  >
                    <h4 className="font-display font-bold text-xs text-[#006879] leading-snug">
                      {pickLocalized(blog.title, language)}
                    </h4>
                    <p className="text-xs text-[#4e5b5e] mt-1 leading-relaxed">
                      {pickLocalized(blog.summary, language)}
                    </p>
                  </a>
                ))}
              </div>
            </div>
          )}

          {learningBundle.funAtHomeActivities.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-[#f2dfd0]">
              <h3 className="font-display font-bold text-xs text-[#003927] flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#2d6952] shrink-0" aria-hidden="true" />
                <span>{t('report.learning_activities_label')}</span>
              </h3>
              <div className="space-y-2">
                {learningBundle.funAtHomeActivities.slice(0, 2).map((activity) => (
                  <div
                    key={activity.id}
                    className="p-3 rounded-xl bg-[#f5fbf8] border border-[#7DC7AB]/45 space-y-1.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-display font-bold text-xs text-[#003927] leading-snug">
                        {pickLocalized(activity.title, language)}
                      </h4>
                      <span className="text-[10.5px] font-semibold text-[#2d6952] shrink-0 whitespace-nowrap">
                        {pickLocalized(activity.duration, language)}
                      </span>
                    </div>
                    <p className="text-xs text-[#2d3b38] leading-relaxed">
                      {pickLocalized(activity.howToDoIt, language)}
                    </p>
                    <p className="text-[11px] text-[#2d6952] pt-1 border-t border-[#7DC7AB]/30">
                      <span className="font-bold">{t('report.learning_helps_with')} </span>
                      <span>{pickLocalized(activity.developmentalPurpose, language)}</span>
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Section 5: Clinical Disclaimer */}
      <div
        data-testid="report-clinical-disclaimer"
        role="note"
        className="rounded-2xl bg-white border border-[#f2dfd0] p-3.5 space-y-1"
      >
        <p className="text-[10.5px] font-bold uppercase tracking-wider text-[#783d01] flex items-center gap-1.5">
          <Info className="w-3.5 h-3.5 text-[#c46326] shrink-0" aria-hidden="true" />
          <span>{t('report.clinical_disclaimer_heading')}</span>
        </p>
        <p className="text-xs text-[#3d494c] leading-relaxed">
          {t('report.clinical_disclaimer_body')}
        </p>
      </div>

      {/* Footer Actions */}
      <div className="space-y-2.5 pt-1">
        <button
          type="button"
          onClick={onStartNewScreening}
          className="mobile-tap w-full min-h-[48px] px-5 py-2.5 rounded-full bg-white text-[#006879] border-2 border-[#1DB2C7]/75 font-display font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
        >
          <PlusCircle className="w-4 h-4 text-[#1DB2C7] shrink-0" aria-hidden="true" />
          <span>{t('ready.start_another_area')}</span>
        </button>

        <button
          type="button"
          onClick={onViewPreviousAssessments}
          className="mobile-tap w-full min-h-[44px] px-5 py-2 rounded-full bg-white text-[#006879] border border-[#bcc9cc] font-display font-semibold text-sm flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <History className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{t('report.back_to_history')}</span>
        </button>
      </div>

      {cdcSheetPortal}
    </main>
  );
};
