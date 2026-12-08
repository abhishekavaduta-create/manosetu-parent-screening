/**
 * ManoSetu Explicit Answer-Level Screening Scoring Engine (0–100 Scale)
 *
 * Explicit Scoring Specification (NEVER inferred silently from option count):
 * - A (least ideal / most support-relevant observation): 0
 * - B (emerging / support-relevant observation): 25
 * - C (developing / partial observation): 50
 * - D (most ideal / expected everyday strength): 100
 * - E (Not observed / Not sure): 0
 *
 * Universal Safety Gate ('safety_skill_loss'):
 * - 'yes' (skill loss reported): 0
 * - 'unsure': 50
 * - 'no' (no skill loss): 100
 *
 * Arithmetic Domain Summary:
 * - Unanswered questions are excluded from numerator and denominator.
 * - Answered questions (including E – Not observed = 0) are averaged arithmetically
 *   and rounded to the nearest whole number on a 0–100 scale.
 * - All A -> 0, All B -> 25, All C -> 50, All D -> 100, All E -> 0.
 *
 * Clinical Governance Guardrail:
 * - Scoring has NOT been clinically validated.
 * - Does NOT invent clinical diagnostic thresholds, severity bands, or unapproved
 *   cross-domain overall composite scores (overallScore remains null).
 */

import { AgeGroupId } from '../config/ageGroups';
import { QUESTION_BANKS_BY_AGE_GROUP, findQuestionById } from '../data/ageQuestionBanks';
import { DOMAINS, getDomainById, getEligibleQuestionsForDomain } from '../data/domains';
import { UNIVERSAL_SAFETY_QUESTION } from '../data/questionBanks/safetyGate';
import {
  AnswerChoiceLetter,
  AnswerScoreRecord,
  DomainId,
  DomainScoreSummary,
  ObservationState,
  OptionScoreDefinition,
  QuestionDefinition,
  QuestionScoringConfig,
  ScreeningScoringResult,
} from '../types';
import { EXPLICIT_ANSWER_SCORES, standardizeQuestionOptions } from './answerOrdering';
import { calculateDevelopmentalAge } from './formatters';

export const SCORING_ENGINE_VERSION = '2.0.0-explicit-abcde-0-100';

const SAFETY_GATE_EXPLICIT_SCORES: Record<string, number> = {
  yes: 0,
  unsure: 50,
  no: 100,
};

/**
 * Returns the explicit score for a standardized answer choice letter (A, B, C, D, E).
 * Never derives scores silently from option counts.
 */
export function getExplicitScoreForChoiceLetter(letter: AnswerChoiceLetter): number {
  return EXPLICIT_ANSWER_SCORES[letter];
}

/**
 * Builds the deterministic scoring configuration for any screening question
 * strictly from explicit option letter assignments (A=0, B=25, C=50, D=100, E=0)
 * or explicit safety-gate values (yes=0, unsure=50, no=100).
 */
export function buildQuestionScoringConfig(
  rawQuestion: QuestionDefinition,
  ageGroupId: AgeGroupId | 'universal' = 'universal'
): QuestionScoringConfig {
  const isSafety = rawQuestion.id === UNIVERSAL_SAFETY_QUESTION.id || Boolean(rawQuestion.isSafetyGate);
  const question = isSafety ? rawQuestion : standardizeQuestionOptions(rawQuestion);
  const options = question.options || [];
  const optionCount = options.length;
  const maxScore = 100;

  const optionsByValue: Record<string, OptionScoreDefinition> = {};
  const optionsByLetter: Partial<Record<AnswerChoiceLetter, OptionScoreDefinition>> = {};
  const optionsOrderedAscending: OptionScoreDefinition[] = [];

  options.forEach((opt, optionIndex) => {
    let score: number;
    let choiceLetter: AnswerChoiceLetter | undefined = opt.choiceLetter;
    let isUnobserved = opt.interpretation === 'unobserved' || choiceLetter === 'E';

    if (isSafety) {
      score = SAFETY_GATE_EXPLICIT_SCORES[opt.value] ?? 0;
      choiceLetter = undefined;
      isUnobserved = false;
    } else if (typeof opt.scoreValue === 'number' && Number.isFinite(opt.scoreValue)) {
      score = opt.scoreValue;
    } else if (choiceLetter && choiceLetter in EXPLICIT_ANSWER_SCORES) {
      score = EXPLICIT_ANSWER_SCORES[choiceLetter];
    } else {
      // Unrecognized custom option without explicit choiceLetter defaults safely to 0
      score = 0;
    }

    const def: OptionScoreDefinition = {
      optionValue: opt.value,
      optionIndex,
      choiceLetter,
      isUnobserved,
      score,
      maxScore,
      ascendingRank: optionIndex,
    };

    optionsByValue[opt.value] = def;
    if (choiceLetter && !optionsByLetter[choiceLetter]) {
      optionsByLetter[choiceLetter] = def;
    }
    optionsOrderedAscending.push(def);
  });

  optionsOrderedAscending.sort((a, b) => a.score - b.score || a.optionIndex - b.optionIndex);

  const scale = isSafety
    ? [0, 50, 100]
    : options.map((o) => optionsByValue[o.value]?.score ?? 0);

  return {
    questionId: question.id,
    domainId: question.domainId,
    ageGroupId,
    optionCount,
    scale,
    optionsByValue,
    optionsByLetter,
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
 * and dynamically computes config for any custom question object).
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
 * Resolves the explicit numerical score (0, 25, 50, or 100) for a single selected answer option.
 * Language-independent: operates on canonical option IDs (e.g. 'inf-com-001_a') OR explicit
 * choice letters ('A' | 'B' | 'C' | 'D' | 'E' | 'unobserved').
 * Returns null for empty/unanswered values so unanswered items never corrupt averages.
 */
export function scoreAnswerOption(
  questionId: string,
  rawAnswer: string | string[] | undefined,
  domainId?: DomainId
): AnswerScoreRecord | null {
  if (!rawAnswer) return null;

  const selectedOptionValue = Array.isArray(rawAnswer) ? rawAnswer[0] : rawAnswer;
  if (!selectedOptionValue || typeof selectedOptionValue !== 'string') return null;

  const trimmed = selectedOptionValue.trim();
  if (trimmed.length === 0) return null;

  const config = getQuestionScoringConfig(questionId);
  if (!config) return null;

  let matched: OptionScoreDefinition | undefined = config.optionsByValue[trimmed];

  // Explicit letter-code support ('A', 'B', 'C', 'D', 'E') and 'unobserved'
  if (!matched) {
    const upper = trimmed.toUpperCase();
    if (upper === 'UNOBSERVED' || upper === 'NOT_OBSERVED') {
      matched =
        config.optionsByLetter?.E ||
        Object.values(config.optionsByValue).find((o) => o.isUnobserved);
      if (!matched) {
        return {
          questionId,
          domainId: domainId || config.domainId,
          selectedOptionValue: 'unobserved',
          choiceLetter: 'E',
          isUnobserved: true,
          score: EXPLICIT_ANSWER_SCORES.E,
          maxScore: 100,
          optionCount: config.optionCount,
          scoredAt: new Date().toISOString(),
        };
      }
    } else if (/^[A-E]$/.test(upper)) {
      const letter = upper as AnswerChoiceLetter;
      matched = config.optionsByLetter?.[letter];
      if (!matched) {
        // Explicit letter score even if a special question (e.g. MS-REG-010 or 3-substantive-choice sleep item) lacks that exact slot
        return {
          questionId,
          domainId: domainId || config.domainId,
          selectedOptionValue: letter,
          choiceLetter: letter,
          isUnobserved: letter === 'E',
          score: EXPLICIT_ANSWER_SCORES[letter],
          maxScore: 100,
          optionCount: config.optionCount,
          scoredAt: new Date().toISOString(),
        };
      }
    }
  }

  if (!matched) return null;

  return {
    questionId,
    domainId: domainId || config.domainId,
    selectedOptionValue: matched.optionValue,
    choiceLetter: matched.choiceLetter,
    isUnobserved: matched.isUnobserved,
    score: matched.score,
    maxScore: matched.maxScore,
    optionCount: config.optionCount,
    scoredAt: new Date().toISOString(),
  };
}

/**
 * Computes all answer-level scores and domain-wise score summaries for an ObservationState.
 * Unanswered questions are skipped cleanly; answered questions (including E = 0) contribute
 * to the arithmetic average on a 0–100 scale.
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

  // 2. Score selected domain(s) using canonical age-group questions
  const domainsToScore =
    observation.selectedDomainIds && observation.selectedDomainIds.length > 0
      ? observation.selectedDomainIds
      : observation.selectedDomainId
        ? [observation.selectedDomainId]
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
    let unobservedCount = 0;

    eligibleQuestions.forEach((q) => {
      const rawAns = observation.domainAnswers[q.id];
      const record = scoreAnswerOption(q.id, rawAns, domainId);
      if (record) {
        answerScores[q.id] = record;
        itemScores.push(record);
        totalScore += record.score;
        maxPossibleScore += record.maxScore;
        if (record.isUnobserved) {
          unobservedCount++;
        }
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
      unobservedCount,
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
      'Answer-level 0–100 scoring uses explicit choice mapping (A=0, B=25, C=50, D=100, E Not observed=0) and is not clinically validated.',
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
 * - Every question has an explicit scoring configuration
 * - Every age-bank option has an explicit choiceLetter in {A, B, C, D, E}
 * - Every choice letter maps strictly to A=0, B=25, C=50, D=100, E=0
 * - Substantive options are displayed in strictly ascending score order (0 -> 25 -> 50 -> 100)
 * - Unobserved E options always score 0 and appear after substantive options
 * - Safety gate maps yes=0, unsure=50, no=100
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

    const defsInDisplayOrder = Object.values(config.optionsByValue).sort(
      (a, b) => a.optionIndex - b.optionIndex
    );

    if (defsInDisplayOrder.length !== config.optionCount) {
      errors.push(`${qId}: option score count mismatch (${defsInDisplayOrder.length} vs ${config.optionCount})`);
    }

    if (qId === UNIVERSAL_SAFETY_QUESTION.id) {
      if (
        config.optionsByValue['yes']?.score !== 0 ||
        config.optionsByValue['unsure']?.score !== 50 ||
        config.optionsByValue['no']?.score !== 100
      ) {
        errors.push(`${qId}: safety gate explicit score mismatch`);
      }
      return;
    }

    let prevSubstantiveScore = -1;
    let seenUnobserved = false;
    let hasD100 = false;
    let hasA0 = false;
    const seenLetters: AnswerChoiceLetter[] = [];

    for (const def of defsInDisplayOrder) {
      if (!def.choiceLetter || !(def.choiceLetter in EXPLICIT_ANSWER_SCORES)) {
        errors.push(`${qId}: option ${def.optionValue} missing explicit choiceLetter`);
        continue;
      }

      if (seenLetters.includes(def.choiceLetter)) {
        errors.push(`${qId}: duplicate choiceLetter '${def.choiceLetter}' at ${def.optionValue}`);
      }
      seenLetters.push(def.choiceLetter);

      const expectedScore = EXPLICIT_ANSWER_SCORES[def.choiceLetter];
      if (def.score !== expectedScore) {
        errors.push(
          `${qId}: option ${def.optionValue} (${def.choiceLetter}) scored ${def.score}, expected ${expectedScore}`
        );
      }

      if (def.choiceLetter === 'E' || def.isUnobserved) {
        seenUnobserved = true;
        if (def.score !== 0) {
          errors.push(`${qId}: unobserved option ${def.optionValue} must score 0`);
        }
      } else {
        if (seenUnobserved) {
          errors.push(`${qId}: substantive option ${def.optionValue} appears after unobserved option`);
        }
        if (def.score <= prevSubstantiveScore) {
          errors.push(`${qId}: substantive display order is not strictly ascending at ${def.optionValue}`);
        }
        prevSubstantiveScore = def.score;
        if (def.choiceLetter === 'A' && def.score === 0) hasA0 = true;
        if (def.choiceLetter === 'D' && def.score === 100) hasD100 = true;
      }
    }

    if (seenLetters.join(',') !== 'A,B,C,D,E') {
      errors.push(`${qId}: expected exact sequential choice letters A,B,C,D,E but found ${seenLetters.join(',')}`);
    }

    if (!hasA0 || !hasD100) {
      errors.push(`${qId}: missing explicit A(0) or D(100) anchor option`);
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
