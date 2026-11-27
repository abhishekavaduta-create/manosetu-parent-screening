/**
 * ManoSetu Answer-Level Screening Scoring Engine (0–100 Scale)
 *
 * Architectural Principles:
 * 1. Pure, language-independent scoring keyed strictly on canonical questionId and optionValue.
 * 2. Every answer option across all 400 age-bank questions and the universal safety gate
 *    receives a unique, strictly ascending score from least correct/ideal (0) to most ideal (99/100):
 *      - 5-option questions: 0, 25, 50, 75, 100
 *      - 4-option questions: 0, 33, 66, 99
 *      - 3-option questions (safety gate): 0, 50, 100
 *      - General N-option fallback: evenly distributed ascending integers 0..100
 * 3. Selected answer IDs and numerical score records are stored separately.
 * 4. Clinical Governance Guardrail: Does NOT invent clinical diagnostic thresholds,
 *    severity bands, or unapproved weighted cross-domain overall scores. Missing
 *    clinical cutoff/aggregation rules are explicitly flagged for clinical review.
 */

import { AgeGroupId } from '../config/ageGroups';
import { QUESTION_BANKS_BY_AGE_GROUP, findQuestionById } from '../data/ageQuestionBanks';
import { DOMAINS, getDomainById, getEligibleQuestionsForDomain } from '../data/domains';
import { UNIVERSAL_SAFETY_QUESTION } from '../data/questionBanks/safetyGate';
import {
  AnswerScoreRecord,
  DomainId,
  DomainScoreSummary,
  ObservationState,
  OptionScoreDefinition,
  QuestionDefinition,
  QuestionScoringConfig,
  ScreeningScoringResult,
} from '../types';
import { calculateDevelopmentalAge } from './formatters';

export const SCORING_ENGINE_VERSION = '1.0.0-answer-level-0-100';

/**
 * Returns the canonical strictly ascending score scale for a given number of options.
 * - 5 options -> [0, 25, 50, 75, 100]
 * - 4 options -> [0, 33, 66, 99]
 * - 3 options -> [0, 50, 100]
 * - 2 options -> [0, 100]
 * - Other N >= 2 -> unique ascending integers spanning 0..100
 */
export function getAscendingScoreScale(optionCount: number): number[] {
  if (optionCount === 5) return [0, 25, 50, 75, 100];
  if (optionCount === 4) return [0, 33, 66, 99];
  if (optionCount === 3) return [0, 50, 100];
  if (optionCount === 2) return [0, 100];
  if (optionCount <= 1) return [100];

  const step = 100 / (optionCount - 1);
  return Array.from({ length: optionCount }, (_, idx) =>
    idx === optionCount - 1 ? 100 : Math.round(idx * step)
  );
}

/**
 * Builds the deterministic scoring configuration for any screening question.
 *
 * Canonical ManoSetu age-bank options (A..E or A..D) and the Universal Safety Gate
 * ('no', 'unsure', 'yes') are authored from MOST ideal (index 0) to LEAST ideal /
 * unobserved (last index). Mapping from least correct -> most correct assigns
 * scale[0] (0) to the last option and scale[n-1] (100 or 99) to index 0,
 * guaranteeing strict ascending order from least ideal to most ideal with zero
 * missing or duplicate values.
 */
export function buildQuestionScoringConfig(
  question: QuestionDefinition,
  ageGroupId: AgeGroupId | 'universal' = 'universal'
): QuestionScoringConfig {
  const options = question.options || [];
  const optionCount = options.length;
  const scale = getAscendingScoreScale(optionCount);
  const maxScore = scale[scale.length - 1] ?? 100;

  const optionsByValue: Record<string, OptionScoreDefinition> = {};
  const optionsOrderedAscending: OptionScoreDefinition[] = [];

  // Map optionIndex (0 = most ideal .. optionCount - 1 = least ideal)
  // to ascendingRank (optionCount - 1 = highest score .. 0 = lowest score).
  options.forEach((opt, optionIndex) => {
    const ascendingRank = optionCount - 1 - optionIndex;
    const score = scale[ascendingRank] ?? 0;

    const def: OptionScoreDefinition = {
      optionValue: opt.value,
      optionIndex,
      score,
      maxScore,
      ascendingRank,
    };

    optionsByValue[opt.value] = def;
    optionsOrderedAscending.push(def);
  });

  // Sort ascending array strictly from lowest score (0) to highest score (99/100)
  optionsOrderedAscending.sort((a, b) => a.score - b.score);

  return {
    questionId: question.id,
    domainId: question.domainId,
    ageGroupId,
    optionCount,
    scale,
    optionsByValue,
    optionsOrderedAscending,
  };
}

// Precomputed registry for all 401 canonical questions (400 age-bank + 1 safety gate)
const SCORING_CONFIG_REGISTRY = new Map<string, QuestionScoringConfig>();

function initializeScoringRegistry(): void {
  if (SCORING_CONFIG_REGISTRY.size > 0) return;

  // 1. Universal Safety Gate
  SCORING_CONFIG_REGISTRY.set(
    UNIVERSAL_SAFETY_QUESTION.id,
    buildQuestionScoringConfig(UNIVERSAL_SAFETY_QUESTION, 'universal')
  );

  // 2. All 4 age-group question banks (400 questions)
  (['0_3', '4_5', '6_8', '9_12'] as AgeGroupId[]).forEach((agId) => {
    const bank = QUESTION_BANKS_BY_AGE_GROUP[agId];
    Object.values(bank.domains).forEach((questions) => {
      questions.forEach((q) => {
        SCORING_CONFIG_REGISTRY.set(q.id, buildQuestionScoringConfig(q, agId));
      });
    });
  });
}

/**
 * Retrieves the scoring config for a question ID (works across all 401 questions
 * and also dynamically computes config for any custom question object).
 */
export function getQuestionScoringConfig(
  questionIdOrDef: string | QuestionDefinition
): QuestionScoringConfig | null {
  initializeScoringRegistry();

  if (typeof questionIdOrDef === 'string') {
    const cached = SCORING_CONFIG_REGISTRY.get(questionIdOrDef);
    if (cached) return cached;
    const found = findQuestionById(questionIdOrDef);
    return found ? buildQuestionScoringConfig(found) : null;
  }

  const cached = SCORING_CONFIG_REGISTRY.get(questionIdOrDef.id);
  if (cached) return cached;
  return buildQuestionScoringConfig(questionIdOrDef);
}

/**
 * Resolves the numerical score (0–100) for a single selected answer option.
 * Language-independent: uses only canonical questionId and canonical optionValue.
 * Backward-compatible with legacy shorthand values ('A'..'E', 'unobserved') if stored
 * in older observations.
 */
export function scoreAnswerOption(
  questionId: string,
  rawAnswer: string | string[] | undefined,
  domainId?: DomainId
): AnswerScoreRecord | null {
  if (!rawAnswer) return null;

  // Normalize single-choice answer (if legacy array exists, take first canonical value)
  const selectedOptionValue = Array.isArray(rawAnswer) ? rawAnswer[0] : rawAnswer;
  if (!selectedOptionValue || typeof selectedOptionValue !== 'string') return null;

  const config = getQuestionScoringConfig(questionId);
  if (!config) return null;

  let matched = config.optionsByValue[selectedOptionValue];

  // Backward compatibility for legacy saved responses ('A'..'E' or 'unobserved')
  if (!matched) {
    const normalized = selectedOptionValue.trim().toLowerCase();
    if (normalized === 'unobserved') {
      matched = config.optionsOrderedAscending[0];
    } else if (/^[a-e]$/.test(normalized)) {
      const idx = normalized.charCodeAt(0) - 'a'.charCodeAt(0);
      const byIdx = Object.values(config.optionsByValue).find((o) => o.optionIndex === idx);
      if (byIdx) matched = byIdx;
    }
  }

  if (!matched) return null;

  return {
    questionId,
    domainId: domainId || config.domainId,
    selectedOptionValue: matched.optionValue,
    score: matched.score,
    maxScore: matched.maxScore,
    optionCount: config.optionCount,
    scoredAt: new Date().toISOString(),
  };
}

/**
 * Computes all answer-level scores and domain-wise score summaries for an ObservationState.
 * Never mutates the input observation; returns a clean, structured ScreeningScoringResult.
 */
export function calculateScreeningScoringResult(
  observation: ObservationState
): ScreeningScoringResult {
  initializeScoringRegistry();

  const ageData = calculateDevelopmentalAge(
    observation.championDetails.dob,
    observation.championDetails.prematurity,
    observation.championDetails.weeksEarly ?? 4,
    observation.screeningDate || observation.championDetails.screeningDate
  );

  const effectiveAgeMonths = ageData.effectiveAgeMonths;
  const activeAgeGroupId: AgeGroupId | null =
    observation.ageGroupId || observation.championDetails.ageGroupId || ageData.ageGroupId || null;

  const answerScores: Record<string, AnswerScoreRecord> = {};
  const domainSummaries: DomainScoreSummary[] = [];

  // 1. Score Universal Safety Gate if answered
  const rawSafetyAnswer = observation.domainAnswers[UNIVERSAL_SAFETY_QUESTION.id];
  const safetyGateScore = scoreAnswerOption(
    UNIVERSAL_SAFETY_QUESTION.id,
    rawSafetyAnswer,
    'communication'
  );
  if (safetyGateScore) {
    answerScores[UNIVERSAL_SAFETY_QUESTION.id] = safetyGateScore;
  }

  let totalQuestionsAnswered = safetyGateScore ? 1 : 0;
  let totalEligibleQuestions = safetyGateScore ? 1 : 0;

  // 2. Score all selected domains using canonical age-group questions
  const domainsToScore =
    observation.selectedDomainIds && observation.selectedDomainIds.length > 0
      ? observation.selectedDomainIds
      : DOMAINS.map((d) => d.id);

  domainsToScore.forEach((domainId) => {
    const domain = getDomainById(domainId);
    if (!domain) return;

    const eligibleQuestions = getEligibleQuestionsForDomain(
      domainId,
      effectiveAgeMonths,
      activeAgeGroupId || undefined
    );

    const itemScores: AnswerScoreRecord[] = [];
    let totalScore = 0;
    let maxPossibleScore = 0;

    eligibleQuestions.forEach((q) => {
      const rawAns = observation.domainAnswers[q.id];
      const record = scoreAnswerOption(q.id, rawAns, domainId);
      if (record) {
        answerScores[q.id] = record;
        itemScores.push(record);
        totalScore += record.score;
        maxPossibleScore += record.maxScore;
      }
    });

    totalEligibleQuestions += eligibleQuestions.length;
    totalQuestionsAnswered += itemScores.length;

    const averageScore =
      itemScores.length > 0 ? Math.round(totalScore / itemScores.length) : null;

    domainSummaries.push({
      domainId,
      domainTitle: domain.title,
      answeredCount: itemScores.length,
      totalEligibleQuestions: eligibleQuestions.length,
      totalScore,
      maxPossibleScore,
      averageScore,
      itemScores,
    });
  });

  return {
    engineVersion: SCORING_ENGINE_VERSION,
    calculatedAt: new Date().toISOString(),
    ageGroupId: activeAgeGroupId,
    totalQuestionsAnswered,
    totalEligibleQuestions,
    safetyGateScore,
    answerScores,
    domainSummaries,
    overallScore: null,
    overallAggregationStatus: 'pending_clinical_approval',
    clinicalGovernanceNotices: [
      'Answer-level 0–100 scoring and domain average summaries are active for observational review.',
      'Overall cross-domain composite scoring formula and clinical cutoff/risk severity thresholds are pending formal clinical approval and are intentionally not calculated or displayed as diagnostic labels.',
      'ManoSetu screening scores are non-diagnostic and must be interpreted by a qualified pediatric or developmental specialist.',
    ],
  };
}

export interface ScoringValidationReport {
  isValid: boolean;
  totalQuestionsValidated: number;
  fiveOptionCount: number;
  fourOptionCount: number;
  otherOptionCount: number;
  byAgeGroup: Record<string, number>;
  errors: string[];
}

/**
 * Programmatic validation across all 401 canonical questions verifying:
 * - Every question has a scoring configuration
 * - Every option has an integer score in [0, 100]
 * - No missing or duplicate scores within any question
 * - 5-option questions use [0, 25, 50, 75, 100]
 * - 4-option questions use [0, 33, 66, 99]
 * - Scores are strictly ascending from least ideal to most ideal
 */
export function validateAllQuestionScoringConfigs(): ScoringValidationReport {
  initializeScoringRegistry();

  const errors: string[] = [];
  let totalQuestionsValidated = 0;
  let fiveOptionCount = 0;
  let fourOptionCount = 0;
  let otherOptionCount = 0;
  const byAgeGroup: Record<string, number> = {
    universal: 0,
    '0_3': 0,
    '4_5': 0,
    '6_8': 0,
    '9_12': 0,
  };

  SCORING_CONFIG_REGISTRY.forEach((config, qId) => {
    totalQuestionsValidated++;
    const ag = config.ageGroupId || 'universal';
    byAgeGroup[ag] = (byAgeGroup[ag] || 0) + 1;

    if (config.optionCount === 5) fiveOptionCount++;
    else if (config.optionCount === 4) fourOptionCount++;
    else otherOptionCount++;

    const scores = config.optionsOrderedAscending.map((o) => o.score);
    const uniqueScores = new Set(scores);

    if (scores.length !== config.optionCount) {
      errors.push(`${qId}: option score count mismatch (${scores.length} vs ${config.optionCount})`);
    }
    if (uniqueScores.size !== scores.length) {
      errors.push(`${qId}: duplicate scores found [${scores.join(', ')}]`);
    }
    for (let i = 0; i < scores.length; i++) {
      if (scores[i] < 0 || scores[i] > 100 || !Number.isFinite(scores[i])) {
        errors.push(`${qId}: score out of 0–100 bounds (${scores[i]})`);
      }
      if (i > 0 && scores[i] <= scores[i - 1]) {
        errors.push(`${qId}: scores not strictly ascending [${scores.join(', ')}]`);
      }
    }
    if (config.optionCount === 5 && scores.join(',') !== '0,25,50,75,100') {
      errors.push(`${qId}: 5-option scale expected 0,25,50,75,100, got ${scores.join(',')}`);
    }
    if (config.optionCount === 4 && scores.join(',') !== '0,33,66,99') {
      errors.push(`${qId}: 4-option scale expected 0,33,66,99, got ${scores.join(',')}`);
    }
  });

  return {
    isValid: errors.length === 0 && totalQuestionsValidated === 401,
    totalQuestionsValidated,
    fiveOptionCount,
    fourOptionCount,
    otherOptionCount,
    byAgeGroup,
    errors,
  };
}
