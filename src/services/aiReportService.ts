/**
 * ManoSetu AI Parent Report Explanation Service
 *
 * Provides supportive, non-diagnostic parent explanations combining:
 *   Structured Screening Evidence + Parent Observation Evidence (Question 11)
 *   = Combined Screening Interpretation
 *
 * Supports both English and Telugu with a guaranteed deterministic fallback
 * (including offline / standalone HTML execution).
 *
 * NOTE: The AI layer NEVER calculates or modifies numerical scores, NEVER overwrites
 * structured answers, and NEVER invents clinical diagnoses.
 */

import { ParentOutcomeReport } from '../utils/observationInterpreter';
import { LanguageCode } from '../i18n/translations';
import {
  getLearningRecommendationsForDomain,
  pickLocalized,
} from '../data/learningRecommendations';
import { isStandaloneHtmlMode } from '../utils/runtimeEnv';
import { ParentObservationAiAnalysis, ScreeningScoringResult } from '../types';
import {
  analyzeParentAdditionalObservation,
  mergeGeminiQ11Analysis,
} from '../utils/q11Analysis';

export interface AiCelebratedStrength {
  domainTitle: string;
  title: string;
  observation: string;
  everydayStrength: string;
}

export interface AiAreaToExplore {
  domainTitle: string;
  title: string;
  supportiveContext: string;
  whatParentsCanNotice: string;
}

export interface AiHomeActivity {
  title: string;
  targetDomain: string;
  ageAppropriateActivity: string;
  whyItHelps: string;
  householdItemsNeeded: string;
}

export interface AiParentReport {
  executiveSummary: string;
  celebratedStrengths: AiCelebratedStrength[];
  areasToExploreGently: AiAreaToExplore[];
  practicalHomeActivities: AiHomeActivity[];
  questionsForSpecialist: string[];
  whenToSeekProfessionalReview: string[];
  screeningDisclaimer: string;
  parentObservationAnalysis?: ParentObservationAiAnalysis;
  isAiGenerated: boolean;
  generatedAt: string;
  language?: LanguageCode;
}

export interface AiReportGenerationOptions {
  scoringResult?: ScreeningScoringResult | null;
  conditionalAnswers?: Record<string, string | string[]>;
}

const DISCLAIMER_EN =
  'ManoSetu Developmental Screening is an observational parent guidance tool and NOT a medical or clinical diagnosis. Results reflect everyday observations shared by the parent. Only a qualified developmental pediatrician or licensed clinical specialist can provide a formal evaluation or diagnosis.';

const DISCLAIMER_TE =
  'మనోసేతు అభివృద్ధి స్క్రీనింగ్ అనేది తల్లిదండ్రుల రోజువారీ పరిశీలనలపై ఆధారపడిన మార్గదర్శక సాధనం మాత్రమే, ఇది వైద్య నిర్ధారణ కాదు. అధికారిక వైద్య పరీక్ష లేదా నిర్ధారణ కోసం అర్హత కలిగిన పిల్లల అభివృద్ధి నిపుణులు లేదా చైల్డ్ డెవలప్‌మెంట్ సెంటర్ (CDC) నిపుణులను సంప్రదించండి.';

/**
 * Safe deterministic parent-report generator (supports English & Telugu).
 * Fully integrates Question 11 analysis (Cases A, B, C, D) alongside structured answers
 * and exact numerical domain scores without ever altering numerical scores.
 */
export function generateSafeDeterministicReport(
  report: ParentOutcomeReport,
  language: LanguageCode = 'en',
  localizedDomainName?: string,
  calculatedScore?: number | null,
  options?: AiReportGenerationOptions
): AiParentReport {
  const childAge = report.childAgeDisplay || `${report.effectiveAgeMonths} months`;
  const primaryDomain =
    localizedDomainName ||
    report.domainsExplored[0]?.title ||
    (language === 'te' ? 'ఎంచుకున్న అభివృద్ధి విభాగం' : 'the selected developmental area');
  const strengthCount = report.strengths?.length || 0;
  const supportCount = report.discussionAreas?.length || 0;
  const unobservedCount = report.unobservedSkills?.length || 0;
  const answeredCount = report.totalAnsweredQuestions || 0;

  // Deep Question 11 analysis alongside structured answers, numerical scores & conditional answers
  const parentObservationAnalysis = analyzeParentAdditionalObservation({
    observationText: report.primaryConcern?.question || '',
    report,
    scoringResult: options?.scoringResult,
    conditionalAnswers: options?.conditionalAnswers,
    language,
  });

  let summary: string;
  if (language === 'te') {
    if (calculatedScore === 100) {
      summary = `"${primaryDomain}" విభాగంలో మీరు సమాధానమిచ్చిన ${answeredCount} ప్రశ్నలలో మీ బిడ్డ (${childAge}) రోజువారీ నైపుణ్యాలు స్థిరంగా మరియు ప్రోత్సాహకరంగా కనిపిస్తున్నాయి. ఈ పరిశీలన సారాంశం నిపుణుల క్లినికల్ మూల్యాంకనానికి ప్రత్యామ్నాయం కాదు.`;
    } else if (typeof calculatedScore === 'number' && calculatedScore >= 75) {
      summary = `"${primaryDomain}" విభాగంలో మీ పరిశీలనలు ${strengthCount} బలమైన రోజువారీ నైపుణ్యాలను${supportCount > 0 ? ` మరియు అదనపు సాధనతో మెరుగయ్యే ${supportCount} నైపుణ్యాలను` : ''}${unobservedCount > 0 ? ` (${unobservedCount} ఇంకా గమనించనివి)` : ''} చూపిస్తున్నాయి. మీ బిడ్డ (${childAge}) కు మంచి రోజువారీ పునాది కనిపిస్తోంది.`;
    } else if (typeof calculatedScore === 'number' && calculatedScore >= 40) {
      summary = `"${primaryDomain}" విభాగంలో మీ పరిశీలనలు ${strengthCount} స్పష్టమైన బలాలను మరియు అదనపు మద్దతు లేదా ప్రోత్సాహంతో ఎదగగల ${supportCount} రోజువారీ నైపుణ్యాలను${unobservedCount > 0 ? ` (${unobservedCount} ఇంకా గమనించనివి)` : ''} చూపిస్తున్నాయి.`;
    } else if (typeof calculatedScore === 'number') {
      summary = `"${primaryDomain}" విభాగంలో మీ బిడ్డ (${childAge}) కు సంబంధించిన పలు రోజువారీ నైపుణ్యాలు ఇంకా ఎదుగుతున్న దశలో ఉన్నట్లు కనిపిస్తున్నాయి${unobservedCount > 0 ? ` (${unobservedCount} ఇంకా గమనించబడలేదు)` : ''}. తగిన మార్గదర్శనం కోసం నిపుణులతో ఈ సారాంశాన్ని చర్చించడం ఉపయోగకరంగా ఉంటుంది.`;
    } else {
      summary = `మీ చిన్నారి (${childAge}) కోసం "${primaryDomain}" విభాగంలో మీరు పంచుకున్న రోజువారీ పరిశీలనలను ఈ సారాంశం స్పష్టంగా చూపిస్తుంది.`;
    }
  } else {
    if (calculatedScore === 100) {
      summary = `Across the ${answeredCount} questions answered in ${primaryDomain}, your observations highlight steady, encouraging everyday skills for your child (${childAge}). This observation summary does not replace a professional clinical evaluation.`;
    } else if (typeof calculatedScore === 'number' && calculatedScore >= 75) {
      summary = `Your observations in ${primaryDomain} highlight ${strengthCount} everyday strength${strengthCount === 1 ? '' : 's'}${supportCount > 0 ? ` alongside ${supportCount} skill${supportCount === 1 ? '' : 's'} that may grow with extra practice` : ''}${unobservedCount > 0 ? ` (${unobservedCount} not yet observed)` : ''}.`;
    } else if (typeof calculatedScore === 'number' && calculatedScore >= 40) {
      summary = `Your observations in ${primaryDomain} show ${strengthCount} everyday strength${strengthCount === 1 ? '' : 's'} alongside ${supportCount} skill${supportCount === 1 ? '' : 's'} that may benefit from gentle daily practice or specialist guidance${unobservedCount > 0 ? ` (${unobservedCount} not yet observed)` : ''}.`;
    } else if (typeof calculatedScore === 'number') {
      summary = `Several everyday skills in ${primaryDomain} for your child (${childAge}) appear to be still emerging${unobservedCount > 0 ? ` (${unobservedCount} not yet observed in daily routines)` : ''} and may benefit from guided professional support.`;
    } else {
      summary = `This summary brings together your everyday observations in ${primaryDomain} for your child (${childAge}) to support home routines and conversations with a specialist.`;
    }
  }

  // Integrate Question 11 evidence into the Combined Screening Interpretation when analyzed (Cases B & C)
  if (
    parentObservationAnalysis.status === 'analyzed' &&
    parentObservationAnalysis.combinedInterpretationNote
  ) {
    summary = `${summary} ${parentObservationAnalysis.combinedInterpretationNote}`;
  }

  const celebratedStrengths: AiCelebratedStrength[] = (report.strengths || []).slice(0, 6).map((s) => ({
    domainTitle: s.domainTitle,
    title: s.title,
    observation: s.parentObservation,
    everydayStrength:
      s.therapistContext ||
      (language === 'te'
        ? 'ఈ విభాగంలో ఆరోగ్యకరమైన అభివృద్ధి పునాదిని చూపిస్తుంది.'
        : 'Shows a steady foundation in everyday home routines.'),
  }));

  const areasToExploreGently: AiAreaToExplore[] = (report.discussionAreas || []).slice(0, 6).map((d) => ({
    domainTitle: d.domainTitle,
    title: d.title,
    supportiveContext:
      d.therapistContext ||
      (language === 'te'
        ? 'రోజువారీ ఆటల ద్వారా ప్రోత్సహించగల ఎదుగుతున్న నైపుణ్యం.'
        : 'An emerging skill that may benefit from gentle daily play opportunities.'),
    whatParentsCanNotice:
      d.practicalHomeTip ||
      (language === 'te'
        ? 'ఇంట్లో ప్రశాంతమైన సమయాల్లో మీ బిడ్డ ఎలా స్పందిస్తుందో గమనించండి.'
        : 'Notice how your child responds during calm, unhurried moments at home.'),
  }));

  const primaryDomainId = report.domainsExplored[0]?.id || 'communication';
  const inferredAgeGroup =
    report.effectiveAgeMonths < 48
      ? '0_3'
      : report.effectiveAgeMonths < 72
        ? '4_5'
        : report.effectiveAgeMonths < 108
          ? '6_8'
          : '9_12';
  const learningBundle = getLearningRecommendationsForDomain(primaryDomainId, inferredAgeGroup, {
    score: calculatedScore ?? null,
    discussionItems: report.discussionAreas,
    unobservedItems: report.unobservedSkills,
    strengthsCount: report.strengths?.length ?? 0,
  });
  const practicalHomeActivities: AiHomeActivity[] = learningBundle.funAtHomeActivities.map((act) => ({
    title: pickLocalized(act.title, language),
    targetDomain: primaryDomain,
    ageAppropriateActivity: pickLocalized(act.howToDoIt, language),
    whyItHelps: pickLocalized(act.developmentalPurpose, language),
    householdItemsNeeded: pickLocalized(act.whatYouNeed, language),
  }));

  const questionsForSpecialist: string[] =
    language === 'te'
      ? [
          'మా బిడ్డ వయసుకు తగినట్లుగా ఈ విభాగంలో రోజువారీ నైపుణ్యాలు ఎలా ఉన్నాయి?',
          'ఇంట్లో ఏ సరదా కార్యకలాపాలు మా బిడ్డకు ఎక్కువగా సహాయపడతాయి?',
          'చైల్డ్ డెవలప్‌మెంట్ సెంటర్ (CDC) లో నిపుణుల సలహా తీసుకోవడం ఉపయోగకరంగా ఉంటుందా?',
        ]
      : [
          'How do my child’s everyday milestones compare with typical expectations for this age?',
          'Which playful home routines can best support this developmental area?',
          'Would an in-person or online consultation with a Child Development Centre specialist be helpful?',
        ];

  // Add targeted specialist questions derived from Question 11 (Cases B & C)
  if (parentObservationAnalysis.status === 'analyzed') {
    if (parentObservationAnalysis.discrepancies.length > 0) {
      questionsForSpecialist.unshift(
        language === 'te'
          ? 'నిర్మాణాత్మక ప్రశ్నల సమాధానాలకు మరియు ప్రశ్న 11 లో నేను పంచుకున్న ఆందోళనకు మధ్య ఉన్న తేడాను మనం ఎలా అర్థం చేసుకోవాలి?'
          : 'Can we review the difference between my structured screening answers and the concern I shared in my additional observation note?'
      );
    } else if (parentObservationAnalysis.additionalUncapturedConcerns.length > 0) {
      questionsForSpecialist.unshift(
        language === 'te'
          ? `ప్రశ్న 11 లో నేను పంచుకున్న అదనపు పరిశీలన (${parentObservationAnalysis.additionalUncapturedConcerns[0]}) కోసం తదుపరి అడుగులు ఏమిటి?`
          : `What next steps would you suggest for the additional observation I shared (${parentObservationAnalysis.additionalUncapturedConcerns[0]})?`
      );
    }
  }

  const whenToSeekProfessionalReview: string[] = [];
  if (report.hasSafetySkillLoss) {
    whenToSeekProfessionalReview.push(
      language === 'te'
        ? 'PRIORITY ALERT: గతంలో నేర్చుకున్న మాటలు, కంటి చూపు లేదా నైపుణ్యాలు తగ్గినట్లయితే వెంటనే పిల్లల వైద్యులను సంప్రదించండి.'
        : 'PRIORITY ALERT: Any loss of previously mastered words, eye contact, or motor skills warrants timely pediatric evaluation.'
    );
  }
  if (parentObservationAnalysis.discrepancies.length > 0) {
    whenToSeekProfessionalReview.push(
      language === 'te'
        ? 'నిర్మాణాత్మక సమాధానాలు మరియు మీ అదనపు గమనిక మధ్య తేడా కనిపించినందున, పిల్లల అభివృద్ధి నిపుణులతో సమీక్షించి స్పష్టత పొందడం సిఫార్సు చేయబడింది.'
        : 'Because your additional observation differed from the structured answers in an area, a conversation with a child-development professional is recommended to clarify everyday patterns.'
    );
  }
  whenToSeekProfessionalReview.push(
    language === 'te'
      ? 'ఏదైనా నైపుణ్యం గురించి మీకు నిరంతర సందేహం లేదా ఆందోళన ఉన్నప్పుడు నిపుణులను సంప్రదించండి.'
      : 'Consider speaking with a pediatrician or Child Development Centre specialist whenever you have ongoing questions about your child’s everyday progress.'
  );

  return {
    executiveSummary: summary,
    celebratedStrengths,
    areasToExploreGently,
    practicalHomeActivities,
    questionsForSpecialist,
    whenToSeekProfessionalReview,
    screeningDisclaimer: language === 'te' ? DISCLAIMER_TE : DISCLAIMER_EN,
    parentObservationAnalysis,
    isAiGenerated: false,
    generatedAt: new Date().toISOString(),
    language,
  };
}

const cachedAiReports = new Map<string, AiParentReport>();
const inFlightAiReportRequests = new Map<string, Promise<AiParentReport>>();
let reportQuotaCooldownUntil = 0;

function buildAiReportCacheKey(
  report: ParentOutcomeReport,
  language: LanguageCode,
  calculatedScore?: number | null
): string {
  const domainIds = report.domainsExplored.map((d) => d.id).join(',') || 'communication';
  const note = (report.primaryConcern?.question || '').trim().slice(0, 240);
  return [
    report.profileId,
    report.screeningDate,
    domainIds,
    language,
    calculatedScore ?? 'na',
    report.strengths.length,
    report.discussionAreas.length,
    report.unobservedSkills.length,
    note,
  ].join('|');
}

/**
 * Attempts to generate an empathetic combined AI-assisted explanation via the server-side API proxy,
 * passing ALL structured screening answers, numerical domain scores, conditional follow-ups,
 * and the parent's Question 11 observation together.
 * Deduplicates concurrent calls, caches completed reports, and falls back cleanly to the
 * deterministic combined report when offline, in standalone HTML mode, or quota-limited.
 */
export async function generateAiParentReport(
  report: ParentOutcomeReport,
  language: LanguageCode = 'en',
  localizedDomainName?: string,
  calculatedScore?: number | null,
  options?: AiReportGenerationOptions
): Promise<AiParentReport> {
  const deterministicBaseline = generateSafeDeterministicReport(
    report,
    language,
    localizedDomainName,
    calculatedScore,
    options
  );

  if (isStandaloneHtmlMode()) {
    return deterministicBaseline;
  }

  const cacheKey = buildAiReportCacheKey(report, language, calculatedScore);
  const cached = cachedAiReports.get(cacheKey);
  if (cached) {
    return cached;
  }

  if (Date.now() < reportQuotaCooldownUntil) {
    return deterministicBaseline;
  }

  const existingInFlight = inFlightAiReportRequests.get(cacheKey);
  if (existingInFlight) {
    return existingInFlight;
  }

  const requestPromise = (async (): Promise<AiParentReport> => {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000);

      const deterministicQ11 = deterministicBaseline.parentObservationAnalysis;
      const domainsWithScores = report.domainsExplored.map((d) => {
        const scoreSummary = options?.scoringResult?.domainSummaries?.find((s) => s.domainId === d.id);
        return {
          id: d.id,
          title: report.domainsExplored.length === 1 && localizedDomainName ? localizedDomainName : d.title,
          answeredCount: d.answeredCount,
          averageScore: scoreSummary ? scoreSummary.averageScore : null,
          strengthsCount: d.strengths.length,
          discussionCount: d.discussionTopics.length,
          unobservedCount: d.unobservedCount ?? 0,
        };
      });

      const response = await fetch('/api/report/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          reportData: {
            language,
            profileId: report.profileId,
            childAgeDisplay: report.childAgeDisplay,
            effectiveAgeMonths: report.effectiveAgeMonths,
            isPrematurityAdjusted: report.isPrematurityAdjusted,
            screeningDate: report.screeningDate,
            calculatedScore,
            domainsExplored: domainsWithScores,
            strengthsCount: report.strengths.length,
            strengthsSample: report.strengths.slice(0, 12).map((s) => ({
              domainId: s.domainId,
              domainTitle: s.domainTitle,
              title: s.title,
              parentObservation: s.parentObservation,
            })),
            discussionCount: report.discussionAreas.length,
            discussionSample: report.discussionAreas.slice(0, 12).map((d) => ({
              domainId: d.domainId,
              domainTitle: d.domainTitle,
              title: d.title,
              parentObservation: d.parentObservation,
            })),
            unobservedCount: report.unobservedSkills.length,
            unobservedSample: report.unobservedSkills.slice(0, 8).map((u) => ({
              domainId: u.domainId,
              domainTitle: u.domainTitle,
              title: u.title,
            })),
            conditionalAnswers: options?.conditionalAnswers || {},
            parentAdditionalNote: report.primaryConcern?.question || '',
            hasSafetySkillLoss: report.hasSafetySkillLoss,
            precomputedObservationSignals:
              deterministicQ11 && deterministicQ11.status !== 'skipped'
                ? {
                    status: deterministicQ11.status,
                    relationshipToStructured: deterministicQ11.relationshipToStructured,
                    relevantDomainIds: deterministicQ11.relevantDomains.map((d) => d.domainId),
                    discrepancyCount: deterministicQ11.discrepancies.length,
                    discrepancies: deterministicQ11.discrepancies,
                  }
                : undefined,
          },
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (response.ok) {
        const data = await response.json();
        if (data && data.aiReport && data.aiReport.executiveSummary) {
          const mergedQ11 = deterministicQ11
            ? mergeGeminiQ11Analysis(
                data.aiReport.parentObservationAnalysis as Record<string, unknown> | undefined,
                deterministicQ11,
                language
              )
            : undefined;

          const result: AiParentReport = {
            ...data.aiReport,
            parentObservationAnalysis: mergedQ11,
            isAiGenerated: true,
            generatedAt: new Date().toISOString(),
            language,
            screeningDisclaimer: language === 'te' ? DISCLAIMER_TE : DISCLAIMER_EN,
          };
          cachedAiReports.set(cacheKey, result);
          return result;
        }
      } else if (response.status === 429) {
        const errBody = await response.json().catch(() => ({}));
        const retrySec =
          typeof errBody?.retryAfterSeconds === 'number' && errBody.retryAfterSeconds > 0
            ? Math.min(errBody.retryAfterSeconds, 600)
            : 300;
        reportQuotaCooldownUntil = Date.now() + retrySec * 1000;
      }
    } catch {
      // Seamless fallback to deterministic non-diagnostic combined parent report
    }

    return deterministicBaseline;
  })();

  inFlightAiReportRequests.set(cacheKey, requestPromise);
  try {
    return await requestPromise;
  } finally {
    inFlightAiReportRequests.delete(cacheKey);
  }
}
