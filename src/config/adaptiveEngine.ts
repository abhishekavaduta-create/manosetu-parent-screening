/**
 * ManoSetu Adaptive Developmental Screening Engine
 * Demonstration Branching Rules & Intake Configuration
 *
 * NOTE: These adaptive branching rules are configured for the demonstration prototype.
 * They are clearly separated from production clinical scoring protocols.
 */

import { DomainId, QuestionDefinition, QuestionOption, DomainAdaptiveStatus, DomainAdaptiveBranchState } from '../types';

export interface ParentConcernArea {
  id: string;
  title: string;
  description: string;
  icon: string;
  recommendedDomainIds: DomainId[];
}

export const PARENT_CONCERN_AREAS: ParentConcernArea[] = [
  {
    id: 'speech_language',
    title: 'Talking & Words (Speech)',
    description: 'Using words, combining phrases, clarity of speech, or speaking less than peers',
    icon: 'chat',
    recommendedDomainIds: ['communication', 'understanding'],
  },
  {
    id: 'social_connection',
    title: 'Connecting & Social Play',
    description: 'Responding to name, eye-to-eye connection, playing with others, or sharing joy',
    icon: 'groups',
    recommendedDomainIds: ['social', 'play'],
  },
  {
    id: 'motor_coordination',
    title: 'Movement, Hands & Balance',
    description: 'Running, climbing stairs, balance, holding spoons, pencils, or general coordination',
    icon: 'directions_run',
    recommendedDomainIds: ['movement', 'fine_motor'],
  },
  {
    id: 'sensory_sensitivity',
    title: 'Sensory Comfort & Textures',
    description: 'Distress with loud sounds, hair wash, food textures, clothing tags, or motion',
    icon: 'hearing',
    recommendedDomainIds: ['sensory', 'feeding'],
  },
  {
    id: 'focus_behavior',
    title: 'Attention, Focus & Meltdowns',
    description: 'Sitting still, following routines, transitioning between activities, or frequent frustration',
    icon: 'psychology',
    recommendedDomainIds: ['behaviour', 'routines'],
  },
  {
    id: 'daily_routines',
    title: 'Feeding, Sleep & Routines',
    description: 'Independent eating, winding down for bedtime, predictable daily cycles',
    icon: 'bedtime',
    recommendedDomainIds: ['feeding', 'routines'],
  },
];

export interface AdaptiveBranchConfig {
  coreQuestionIndices: number[]; // e.g. [0, 1] - 2 primary core anchor questions per domain
  probeQuestionIndices: number[]; // e.g. [2, 3, 4] - 3 follow-up probe questions
  maxDomainQuestions: number; // 10 canonical questions
}

export const DEMO_ADAPTIVE_CONFIG: AdaptiveBranchConfig = {
  coreQuestionIndices: [0, 1],
  probeQuestionIndices: [2, 3, 4],
  maxDomainQuestions: 10,
};

/**
 * Evaluates core anchor responses for a given domain to determine if:
 * 1. All core milestones are established (Core Cleared -> early domain completion recommended).
 * 2. Any developmental signal, emerging skill, or unobserved area was noted (Unlocks Probes).
 */
export function evaluateCoreAnchorResponses(
  coreQuestions: QuestionDefinition[],
  domainAnswers: Record<string, string | string[]>
): {
  isFullyAnswered: boolean;
  allStrengths: boolean;
  hasSignal: boolean;
  answeredCount: number;
} {
  if (coreQuestions.length === 0) {
    return { isFullyAnswered: true, allStrengths: true, hasSignal: false, answeredCount: 0 };
  }

  let answeredCount = 0;
  let allStrengths = true;
  let hasSignal = false;

  for (const q of coreQuestions) {
    const rawAnswer = domainAnswers[q.id];
    if (rawAnswer) {
      answeredCount++;
      const selectedValue = Array.isArray(rawAnswer) ? rawAnswer[0] : rawAnswer;
      const matchedOpt = q.options.find((opt) => opt.value === selectedValue);

      // Only an explicitly mapped strength is reassuring. Neutral, unknown,
      // missing and unobserved values must never clear a domain.
      if (matchedOpt?.interpretation !== 'strength') {
        hasSignal = true;
        allStrengths = false;
      }
    } else {
      allStrengths = false;
    }
  }

  const isFullyAnswered = answeredCount >= coreQuestions.length;

  return {
    isFullyAnswered,
    allStrengths: isFullyAnswered && allStrengths,
    hasSignal,
    answeredCount,
  };
}

/**
 * Returns the active slice of questions for a domain based on adaptive branch state.
 * - Core mode: Question 1 & 2 only (indices 0, 1).
 * - Probes mode: Questions 1 to 5 (indices 0 to 4).
 * - Deep dive mode: All 10 questions (indices 0 to 9).
 */
export function getActiveAdaptiveQuestionsForDomain(
  allEligibleQuestions: QuestionDefinition[],
  branchState?: DomainAdaptiveBranchState
): {
  activeQuestions: QuestionDefinition[];
  tier: 'core' | 'probes' | 'deep_dive';
  isComplete: boolean;
  status: DomainAdaptiveStatus;
} {
  if (!allEligibleQuestions || allEligibleQuestions.length === 0) {
    return {
      activeQuestions: [],
      tier: 'core',
      isComplete: true,
      status: 'completed',
    };
  }

  // If total eligible is less than core count (rare edge case), return all
  if (allEligibleQuestions.length <= DEMO_ADAPTIVE_CONFIG.coreQuestionIndices.length) {
    return {
      activeQuestions: allEligibleQuestions,
      tier: 'core',
      isComplete: false,
      status: branchState?.status || 'core_in_progress',
    };
  }

  const status = branchState?.status || 'not_started';

  // Deep dive explicitly requested by parent
  if (branchState?.isDeepDiveRequested || status === 'deep_dive') {
    return {
      activeQuestions: allEligibleQuestions,
      tier: 'deep_dive',
      isComplete: status === 'completed',
      status,
    };
  }

  // Probes unlocked due to signal or parent choice
  if (status === 'probes_unlocked') {
    const probeLimit = Math.min(
      allEligibleQuestions.length,
      DEMO_ADAPTIVE_CONFIG.coreQuestionIndices.length + DEMO_ADAPTIVE_CONFIG.probeQuestionIndices.length
    );
    return {
      activeQuestions: allEligibleQuestions.slice(0, probeLimit),
      tier: 'probes',
      isComplete: false,
      status,
    };
  }

  // Core cleared or already completed early
  if (status === 'core_cleared' || status === 'completed') {
    return {
      activeQuestions: allEligibleQuestions.slice(0, DEMO_ADAPTIVE_CONFIG.coreQuestionIndices.length),
      tier: 'core',
      isComplete: true,
      status,
    };
  }

  // Default: Core Anchor Questions
  return {
    activeQuestions: allEligibleQuestions.slice(0, DEMO_ADAPTIVE_CONFIG.coreQuestionIndices.length),
    tier: 'core',
    isComplete: false,
    status: status === 'not_started' ? 'core_in_progress' : status,
  };
}
