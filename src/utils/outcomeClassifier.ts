/**
 * ManoSetu Configurable Developmental Screening Outcome Classifier
 *
 * Maps existing ManoSetu screening scoring outputs (`ScreeningScoringResult`) and
 * observation interpretation (`ParentOutcomeReport`) into the three parent-facing
 * non-diagnostic interpretation categories for Section 2 ("What This Summary Means"):
 *
 * - Outcome A (`encouraging`): Encouraging Developmental Indicators
 * - Outcome B (`some_areas_attention`): Some Areas Need Attention
 * - Outcome C (`further_evaluation_recommended`): Further Evaluation Recommended
 *
 * Clinical Governance & Integrity Rules:
 * 1. Reuses the existing scoring engine (`scoringEngine.ts`), existing observation
 *    interpreter (`observationInterpreter.ts`), and the application's existing
 *    `resolveScreeningResultTier` guidance mapping (`learningRecommendations.ts`).
 * 2. Does NOT modify domain weights, answer-level scores (A=0, B=25, C=50, D=100, E=0),
 *    or overall composite score governance (`overallScore: null`).
 * 3. Does NOT invent unapproved clinical diagnostic thresholds. Because formal clinical
 *    cutoffs for three-tier classification are pending clinical sign-off, this mapping is
 *    isolated inside a configurable function (`classifyScreeningOutcome`) and explicitly
 *    reports `clinicalConfigurationStatus: 'pending_clinical_approval'` along with the
 *    exact clinical parameters required for future production sign-off.
 * 4. All three outcomes remain strictly non-diagnostic screening observations and
 *    recommend a professional developmental assessment.
 */

import {
  DomainId,
  ObservationState,
  ParentObservationAiAnalysis,
  ScreeningScoringResult,
} from '../types';
import { ParentOutcomeReport } from './observationInterpreter';
import {
  LocalizedText,
  resolveScreeningResultTier,
  ScreeningResultTier,
} from '../data/learningRecommendations';
import { LanguageCode } from '../i18n/translations';

export type ScreeningOutcomeCategory =
  | 'encouraging'
  | 'some_areas_attention'
  | 'further_evaluation_recommended';

export interface OutcomeClassificationConfig {
  /**
   * Optional clinician-approved domain score resolver.
   * Defaults to reusing the application's existing `resolveScreeningResultTier`
   * from `src/data/learningRecommendations.ts` so no new arbitrary cutoffs are invented.
   */
  resolveDomainTier: (domainScore: number | null, discussionCount: number, unobservedCount: number) => ScreeningResultTier;
  /**
   * Whether a positive Universal Safety Gate (`safety_skill_loss === 'yes'`)
   * automatically routes to Outcome C (`further_evaluation_recommended`).
   */
  escalateOnSafetySkillLoss: boolean;
  /**
   * In multi-area screenings, how many domains outside the encouraging (`enrichment`)
   * tier trigger Outcome C ("multiple areas that may require closer attention").
   * Default: 2 (literally "multiple areas").
   */
  multipleAttentionDomainsForEvaluation: number;
  /**
   * Clinical governance status flag. Remains 'pending_clinical_approval' until
   * formally calibrated and approved by ManoSetu's clinical board.
   */
  clinicalConfigurationStatus: 'pending_clinical_approval' | 'clinically_approved';
}

export const DEFAULT_OUTCOME_CLASSIFICATION_CONFIG: OutcomeClassificationConfig = {
  resolveDomainTier: (domainScore, discussionCount, unobservedCount) =>
    resolveScreeningResultTier({
      score: domainScore,
      discussionItems: Array.from({ length: discussionCount }, () => ({ title: '' })),
      unobservedItems: Array.from({ length: unobservedCount }, () => ({ title: '' })),
    }),
  escalateOnSafetySkillLoss: true,
  multipleAttentionDomainsForEvaluation: 2,
  clinicalConfigurationStatus: 'pending_clinical_approval',
};

export interface ScreeningOutcomeContent {
  category: ScreeningOutcomeCategory;
  code: 'A' | 'B' | 'C';
  categoryLabel: LocalizedText;
  heading: LocalizedText;
  paragraphs: LocalizedText[];
  recommendedActionLabel: LocalizedText;
  nonDiagnosticNote: LocalizedText;
}

export interface ScreeningOutcomeClassification {
  category: ScreeningOutcomeCategory;
  code: 'A' | 'B' | 'C';
  content: ScreeningOutcomeContent;
  /** Basis signals derived strictly from existing scoring & interpreter outputs */
  basis: {
    hasSafetySkillLoss: boolean;
    scoredDomainCount: number;
    domainTiers: Array<{
      domainId: DomainId;
      domainTitle: string;
      averageScore: number | null;
      existingTier: ScreeningResultTier;
    }>;
    attentionDomainCount: number;
    focusedSupportDomainCount: number;
    summaryScore: number | null;
  };
  clinicalConfigurationStatus: 'pending_clinical_approval' | 'clinically_approved';
  missingClinicalConfiguration: string[];
}

export const CLINICAL_DISCLAIMER: LocalizedText = {
  en: 'This screening provides preliminary developmental observations. It is not a diagnosis and cannot confirm or rule out a developmental condition. Consult a qualified child-development professional for a comprehensive assessment.',
  te: 'ఈ స్క్రీనింగ్ ప్రాథమిక అభివృద్ధి పరిశీలనలను అందిస్తుంది. ఇది వైద్య నిర్ధారణ కాదు మరియు ఏదైనా అభివృద్ధి స్థితిని నిర్ధారించలేదు లేదా తోసిపుచ్చలేదు. సమగ్ర అసెస్‌మెంట్ కోసం అర్హత కలిగిన పిల్లల అభివృద్ధి నిపుణులను సంప్రదించండి.',
};

export const HIGHLIGHTED_ASSESSMENT_GUIDANCE: {
  headline: LocalizedText;
  supportingText: LocalizedText;
  ctaLabel: LocalizedText;
  ctaMicrocopy: LocalizedText;
} = {
  headline: {
    en: "Your child's screening summary reflects the observations shared today. Even a positive screening result does not replace a professional developmental assessment.",
    te: 'మీ బిడ్డ స్క్రీనింగ్ సారాంశం నేడు మీరు పంచుకున్న పరిశీలనలను మాత్రమే ప్రతిబింబిస్తుంది. సానుకూల స్క్రీనింగ్ ఫలితం వచ్చినప్పటికీ, అది నిపుణుల ద్వారా నిర్వహించే అభివృద్ధి అసెస్‌మెంట్‌కు ప్రత్యామ్నాయం కాదు.',
  },
  supportingText: {
    en: "A child development specialist can help you understand your child's developmental progress, discuss any questions you may have, and guide you on appropriate next steps.",
    te: 'పిల్లల అభివృద్ధి నిపుణులు మీ బిడ్డ పురోగతిని సమగ్రంగా అర్థం చేసుకోవడానికి, మీ సందేహాలను చర్చించడానికి మరియు తగిన తదుపరి అడుగులపై మార్గదర్శనం అందించడానికి సహాయపడగలరు.',
  },
  ctaLabel: {
    en: 'Book an Assessment',
    te: 'అసెస్‌మెంట్ బుక్ చేయండి',
  },
  ctaMicrocopy: {
    en: 'Connect with a child development specialist.',
    te: 'పిల్లల అభివృద్ధి నిపుణులతో సంప్రదించండి.',
  },
};

export const OUTCOME_CONTENT_MAP: Record<ScreeningOutcomeCategory, ScreeningOutcomeContent> = {
  encouraging: {
    category: 'encouraging',
    code: 'A',
    categoryLabel: {
      en: 'Outcome A · Encouraging Developmental Observations',
      te: 'ఫలితం A · ప్రోత్సాహకరమైన అభివృద్ధి పరిశీలనలు',
    },
    heading: {
      en: 'Encouraging Developmental Observations',
      te: 'ప్రోత్సాహకరమైన అభివృద్ధి పరిశీలనలు',
    },
    paragraphs: [
      {
        en: "Your child's responses show encouraging developmental skills in the areas covered today. A professional developmental assessment can provide a more complete understanding of your child's progress and help answer any questions you may have.",
        te: 'నేడు పరిశీలించిన విభాగాలలో మీ బిడ్డ సమాధానాలు ప్రోత్సాహకరమైన అభివృద్ధి నైపుణ్యాలను చూపిస్తున్నాయి. నిపుణుల ద్వారా నిర్వహించే అభివృద్ధి అసెస్‌మెంట్ మీ బిడ్డ పురోగతిని మరింత సమగ్రంగా అర్థం చేసుకోవడానికి మరియు మీకు ఉన్న ఏవైనా సందేహాలకు సమాధానం పొందడానికి సహాయపడుతుంది.',
      },
    ],
    recommendedActionLabel: HIGHLIGHTED_ASSESSMENT_GUIDANCE.ctaLabel,
    nonDiagnosticNote: CLINICAL_DISCLAIMER,
  },
  some_areas_attention: {
    category: 'some_areas_attention',
    code: 'B',
    categoryLabel: {
      en: 'Outcome B · Some Areas May Benefit From Attention',
      te: 'ఫలితం B · కొన్ని విభాగాలకు అదనపు శ్రద్ధ ఉపయోగపడవచ్చు',
    },
    heading: {
      en: 'Some Areas May Need Attention',
      te: 'కొన్ని విభాగాలకు అదనపు శ్రద్ధ అవసరం కావచ్చు',
    },
    paragraphs: [
      {
        en: "Some responses suggest that certain developmental areas may benefit from closer attention. A professional assessment can help identify your child's strengths, understand areas where support may be useful, and guide the next steps.",
        te: 'కొన్ని సమాధానాలు నిర్దిష్ట అభివృద్ధి విభాగాలకు మరింత దగ్గరి శ్రద్ధ ఉపయోగపడవచ్చని సూచిస్తున్నాయి. నిపుణుల అసెస్‌మెంట్ మీ బిడ్డ బలాలను గుర్తించడానికి, మద్దతు ఉపయోగపడే విభాగాలను అర్థం చేసుకోవడానికి మరియు తదుపరి అడుగులపై మార్గదర్శనం అందించడానికి సహాయపడుతుంది.',
      },
    ],
    recommendedActionLabel: HIGHLIGHTED_ASSESSMENT_GUIDANCE.ctaLabel,
    nonDiagnosticNote: CLINICAL_DISCLAIMER,
  },
  further_evaluation_recommended: {
    category: 'further_evaluation_recommended',
    code: 'C',
    categoryLabel: {
      en: 'Outcome C · Further Professional Attention Helpful',
      te: 'ఫలితం C · నిపుణుల పరిశీలన ఉపయోగకరంగా ఉంటుంది',
    },
    heading: {
      en: 'Further Developmental Assessment Recommended',
      te: 'నిపుణుల అభివృద్ధి అసెస్‌మెంట్ సిఫార్సు చేయబడింది',
    },
    paragraphs: [
      {
        en: "Some responses indicate that further professional attention may be helpful. We recommend arranging a developmental assessment with a qualified specialist to understand your child's needs and discuss appropriate support.",
        te: 'కొన్ని సమాధానాలు నిపుణుల తదుపరి పరిశీలన ఉపయోగకరంగా ఉండవచ్చని సూచిస్తున్నాయి. మీ బిడ్డ అవసరాలను అర్థం చేసుకోవడానికి మరియు తగిన మద్దతు గురించి చర్చించడానికి అర్హత కలిగిన నిపుణులతో అభివృద్ధి అసెస్‌మెంట్ ఏర్పాటు చేసుకోవాలని మేము సిఫార్సు చేస్తున్నాము.',
      },
    ],
    recommendedActionLabel: HIGHLIGHTED_ASSESSMENT_GUIDANCE.ctaLabel,
    nonDiagnosticNote: CLINICAL_DISCLAIMER,
  },
};

export const MISSING_CLINICAL_OUTCOME_CONFIGURATION: string[] = [
  'Clinically validated per-domain and age-band score cutoffs distinguishing Outcome A, Outcome B, and Outcome C.',
  'Clinically approved cross-domain aggregation or weighting rules when multiple developmental areas are screened together.',
  'Clinical protocol for handling high counts of "E – Not observed yet" responses versus low substantive responses.',
];

/**
 * Computes the factual summary score indicator from existing domain summaries
 * without changing any underlying scoringEngine calculation.
 */
export function computeSummaryScoreFromScoringResult(
  scoringResult: ScreeningScoringResult,
  fallbackScore: number | null = null
): number | null {
  const scoredDomains = scoringResult.domainSummaries.filter(
    (d) => typeof d.averageScore === 'number'
  );
  if (scoredDomains.length === 1) {
    return scoredDomains[0].averageScore;
  }
  if (scoredDomains.length > 1) {
    return Math.round(
      scoredDomains.reduce((acc, d) => acc + (d.averageScore ?? 0), 0) / scoredDomains.length
    );
  }
  return fallbackScore;
}

/**
 * Isolated, configurable mapping from existing ManoSetu screening outputs
 * (`ScreeningScoringResult` + `ParentOutcomeReport`) to Outcome A, B, or C.
 *
 * Uses existing `resolveScreeningResultTier` (`enrichment` / `developing` / `focused_support`)
 * and existing safety gate (`hasSafetySkillLoss`) without inventing new thresholds.
 */
export function classifyScreeningOutcome(
  scoringResult: ScreeningScoringResult,
  report: ParentOutcomeReport,
  config: OutcomeClassificationConfig = DEFAULT_OUTCOME_CLASSIFICATION_CONFIG
): ScreeningOutcomeClassification {
  const scoredDomains = scoringResult.domainSummaries.filter(
    (d) => d.answeredCount > 0 && typeof d.averageScore === 'number'
  );

  const summaryScore = computeSummaryScoreFromScoringResult(scoringResult, null);

  const domainTiers = scoredDomains.map((ds) => {
    const explored = report.domainsExplored.find((item) => item.id === ds.domainId);
    const discussionCount = explored?.discussionTopics.length ?? 0;
    const unobservedCount = ds.unobservedCount ?? explored?.unobservedCount ?? 0;
    const existingTier = config.resolveDomainTier(
      ds.averageScore,
      discussionCount,
      unobservedCount
    );
    return {
      domainId: ds.domainId,
      domainTitle: ds.domainTitle,
      averageScore: ds.averageScore,
      existingTier,
    };
  });

  const focusedSupportDomainCount = domainTiers.filter(
    (d) => d.existingTier === 'focused_support'
  ).length;
  const attentionDomainCount = domainTiers.filter(
    (d) => d.existingTier === 'developing' || d.existingTier === 'focused_support'
  ).length;

  let category: ScreeningOutcomeCategory;

  if (config.escalateOnSafetySkillLoss && report.hasSafetySkillLoss) {
    category = 'further_evaluation_recommended';
  } else if (focusedSupportDomainCount > 0) {
    category = 'further_evaluation_recommended';
  } else if (
    domainTiers.length > 1 &&
    attentionDomainCount >= config.multipleAttentionDomainsForEvaluation
  ) {
    category = 'further_evaluation_recommended';
  } else if (attentionDomainCount > 0) {
    category = 'some_areas_attention';
  } else if (domainTiers.length === 0) {
    // Fallback strictly to existing observation interpreter counts if no scored domain summary exists
    const fallbackTier = config.resolveDomainTier(
      summaryScore,
      report.discussionAreas.length,
      report.unobservedSkills.length
    );
    category =
      fallbackTier === 'focused_support'
        ? 'further_evaluation_recommended'
        : fallbackTier === 'developing'
          ? 'some_areas_attention'
          : 'encouraging';
  } else {
    category = 'encouraging';
  }

  const content = OUTCOME_CONTENT_MAP[category];

  return {
    category,
    code: content.code,
    content,
    basis: {
      hasSafetySkillLoss: Boolean(report.hasSafetySkillLoss),
      scoredDomainCount: domainTiers.length,
      domainTiers,
      attentionDomainCount,
      focusedSupportDomainCount,
      summaryScore,
    },
    clinicalConfigurationStatus: config.clinicalConfigurationStatus,
    missingClinicalConfiguration:
      config.clinicalConfigurationStatus === 'clinically_approved'
        ? []
        : MISSING_CLINICAL_OUTCOME_CONFIGURATION,
  };
}

/**
 * Generates a clean, privacy-safe plain-text report suitable for downloading
 * or sharing. Intentionally omits parent mobile numbers and email addresses.
 */
export function buildPrivacySafeReportText(params: {
  observationState: ObservationState;
  report: ParentOutcomeReport;
  scoringResult: ScreeningScoringResult;
  outcome: ScreeningOutcomeClassification;
  ageGroupLabel: string;
  language: LanguageCode;
  parentObservationAnalysis?: ParentObservationAiAnalysis;
}): string {
  const {
    observationState,
    report,
    scoringResult,
    outcome,
    ageGroupLabel,
    language,
    parentObservationAnalysis,
  } = params;
  const isTe = language === 'te';
  const screeningId =
    observationState.screeningId || observationState.championDetails.anonymousId;
  const screeningDate =
    observationState.screeningDate ||
    observationState.championDetails.screeningDate ||
    report.screeningDate;
  const childLabel =
    observationState.championDetails.childName &&
    !observationState.championDetails.isAnonymousChild
      ? observationState.championDetails.childName
      : isTe
        ? 'చిన్నారి (అనామకం)'
        : 'Champion (Anonymous)';
  const parentLabel = observationState.championDetails.parentName || (isTe ? 'తల్లిదండ్రులు / సంరక్షకులు' : 'Parent / Caregiver');

  const lines: string[] = [];
  lines.push('============================================================');
  lines.push(isTe ? 'మనోసేతు అభివృద్ధి స్క్రీనింగ్ నివేదిక' : 'MANOSETU DEVELOPMENTAL SCREENING REPORT');
  lines.push('============================================================');
  lines.push('');
  lines.push(isTe ? 'విభాగం 1: అభివృద్ధి స్క్రీనింగ్ సారాంశం' : 'SECTION 1: DEVELOPMENTAL SCREENING SUMMARY');
  lines.push('------------------------------------------------------------');
  lines.push(`${isTe ? 'స్క్రీనింగ్ ID' : 'Screening ID'}: ${screeningId}`);
  lines.push(`${isTe ? 'వికాస ప్రొఫైల్ ID' : 'Developmental Profile ID'}: ${observationState.championDetails.anonymousId}`);
  lines.push(`${isTe ? 'స్క్రీనింగ్ తేదీ' : 'Screening Date'}: ${screeningDate}`);
  lines.push(`${isTe ? 'చిన్నారి' : 'Child'}: ${childLabel}`);
  lines.push(`${isTe ? 'వయస్సు సమూహం' : 'Developmental Age Group'}: ${ageGroupLabel} (${report.childAgeDisplay})`);
  lines.push(`${isTe ? 'తల్లిదండ్రులు / సంరక్షకులు' : 'Parent / Guardian'}: ${parentLabel}${observationState.championDetails.phoneVerified ? (isTe ? ' (మొబైల్ ధృవీకరించబడింది - గోప్యంగా ఉంచబడింది)' : ' (Mobile Verified — kept private)') : ''}`);
  lines.push(`${isTe ? 'సమాధానమిచ్చిన ప్రశ్నలు' : 'Questions Answered'}: ${report.totalAnsweredQuestions} / ${report.totalEligibleQuestions}`);

  if (outcome.basis.summaryScore !== null) {
    lines.push(`${isTe ? 'స్క్రీనింగ్ సారాంశ సూచిక' : 'Overall Summary Indicator'}: ${outcome.basis.summaryScore} / 100`);
  }

  lines.push('');
  lines.push(isTe ? 'విభాగాల వారీగా ఫలితాలు:' : 'Domain-Wise Results:');
  for (const ds of scoringResult.domainSummaries) {
    lines.push(
      `  - ${ds.domainTitle}: ${ds.averageScore !== null ? `${ds.averageScore}/100` : '—'} (${ds.answeredCount}/${ds.totalEligibleQuestions})`
    );
  }

  if (report.strengths.length > 0) {
    lines.push('');
    lines.push(isTe ? 'గమనించిన బలాలు:' : 'Observed Strengths:');
    for (const s of report.strengths) {
      lines.push(`  • ${s.title}: ${s.parentObservation}`);
    }
  }

  const supportItems = [...report.discussionAreas, ...report.unobservedSkills];
  if (supportItems.length > 0) {
    lines.push('');
    lines.push(isTe ? 'అదనపు మద్దతు పొందగల నైపుణ్యాలు:' : 'Skills That May Benefit From Support:');
    for (const item of supportItems) {
      lines.push(`  • ${item.title}: ${item.parentObservation}`);
    }
  }

  if (observationState.oneImportantQuestion?.trim()) {
    const q11Analysis =
      parentObservationAnalysis || observationState.generatedReport?.parentObservationAnalysis;
    lines.push('');
    lines.push(
      isTe ? 'తల్లిదండ్రుల అదనపు పరిశీలనలు:' : "PARENT'S ADDITIONAL OBSERVATIONS:"
    );
    lines.push(`  ${isTe ? 'మీరు పంచుకున్న వివరాలు' : 'What You Shared'}: "${observationState.oneImportantQuestion.trim()}"`);
    if (q11Analysis && q11Analysis.status !== 'skipped') {
      if (q11Analysis.relevantDomains.length > 0) {
        lines.push(
          `  ${isTe ? 'సంబంధిత అభివృద్ధి విభాగాలు' : 'Relevant Developmental Areas'}: ${q11Analysis.relevantDomains
            .map((d) => d.domainTitle)
            .join(', ')}`
        );
      }
      if (q11Analysis.interpretationSummary) {
        lines.push(
          `  ${isTe ? 'AI వివరణ' : 'AI Interpretation'}: ${q11Analysis.interpretationSummary}`
        );
      }
      if (q11Analysis.discrepancies.length > 0) {
        lines.push(
          `  ${isTe ? 'నిపుణులతో స్పష్టత పొందవలసిన అంశం' : 'Point for Professional Clarification'}:`
        );
        for (const d of q11Analysis.discrepancies) {
          lines.push(`    - ${d.structuredSummary} | ${d.parentNoteSummary} -> ${d.clarificationNote}`);
        }
      }
      if (q11Analysis.scoringImpactNote) {
        lines.push(`  ${q11Analysis.scoringImpactNote}`);
      }
    }
  }

  lines.push('');
  lines.push('============================================================');
  lines.push(isTe ? 'విభాగం 2: ఈ సారాంశం అర్థం ఏమిటి' : 'SECTION 2: WHAT THIS SUMMARY MEANS');
  lines.push('------------------------------------------------------------');
  lines.push(`${isTe ? 'ఫలిత వర్గం' : 'Outcome Category'}: ${isTe ? outcome.content.categoryLabel.te : outcome.content.categoryLabel.en}`);
  lines.push(isTe ? outcome.content.heading.te : outcome.content.heading.en);
  lines.push('');
  for (const p of outcome.content.paragraphs) {
    lines.push(isTe ? p.te : p.en);
    lines.push('');
  }
  lines.push(isTe ? HIGHLIGHTED_ASSESSMENT_GUIDANCE.headline.te : HIGHLIGHTED_ASSESSMENT_GUIDANCE.headline.en);
  lines.push(isTe ? HIGHLIGHTED_ASSESSMENT_GUIDANCE.supportingText.te : HIGHLIGHTED_ASSESSMENT_GUIDANCE.supportingText.en);
  lines.push('');
  lines.push(`${isTe ? 'సిఫార్సు చేసిన తదుపరి అడుగు' : 'Recommended Next Step'}: ${isTe ? outcome.content.recommendedActionLabel.te : outcome.content.recommendedActionLabel.en} — ${isTe ? HIGHLIGHTED_ASSESSMENT_GUIDANCE.ctaMicrocopy.te : HIGHLIGHTED_ASSESSMENT_GUIDANCE.ctaMicrocopy.en}`);
  lines.push('');
  lines.push(`${isTe ? 'క్లినికల్ గమనిక' : 'Clinical Disclaimer'}: ${isTe ? CLINICAL_DISCLAIMER.te : CLINICAL_DISCLAIMER.en}`);
  lines.push(
    isTe
      ? 'గోప్యత కోసం ఫోన్ నంబర్లు మరియు ఇమెయిల్ చిరునామాలు ఈ షేర్ నివేదికలో చేర్చబడలేదు.'
      : 'For your privacy, phone numbers and email addresses are excluded from shared reports.'
  );

  return lines.join('\n');
}
