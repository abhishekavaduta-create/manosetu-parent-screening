/**
 * Centralized Age-Wise Question Bank Registry for ManoSetu
 *
 * Integrates the authoritative 400 questions across four primary developmental age groups:
 * - 0–3 years: 100 questions (10 per domain)
 * - 4–5 years: 100 questions (10 per domain)
 * - 6–8 years: 100 questions (10 per domain)
 * - 9–12 years: 100 questions (10 per domain)
 *
 * All question banks are strictly:
 * "Draft for Qualified Clinical Review — Not Validated or Approved for Clinical Use"
 */

import { DomainId, QuestionDefinition } from '../types';
import { AgeGroupId, AGE_GROUP_CONFIGS } from '../config/ageGroups';
import { QB_0_3_BY_DOMAIN } from './questionBanks/bank_0_3';
import { QB_4_5_BY_DOMAIN } from './questionBanks/bank_4_5';
import { QB_6_8_BY_DOMAIN } from './questionBanks/bank_6_8';
import { QB_9_12_BY_DOMAIN } from './questionBanks/bank_9_12';
import { UNIVERSAL_SAFETY_QUESTION } from './questionBanks/safetyGate';
import { standardizeDomainQuestionBank } from '../utils/answerOrdering';

// Domain-mapped question collections for each age group (standardized ascending A=0, B=25, C=50, D=100, E=0)
export const QB_0_3_QUESTIONS: Record<DomainId, QuestionDefinition[]> = standardizeDomainQuestionBank(QB_0_3_BY_DOMAIN);
export const QB_4_5_QUESTIONS: Record<DomainId, QuestionDefinition[]> = standardizeDomainQuestionBank(QB_4_5_BY_DOMAIN);
export const QB_6_8_QUESTIONS: Record<DomainId, QuestionDefinition[]> = standardizeDomainQuestionBank(QB_6_8_BY_DOMAIN);
export const QB_9_12_QUESTIONS: Record<DomainId, QuestionDefinition[]> = standardizeDomainQuestionBank(QB_9_12_BY_DOMAIN);

export interface AgeQuestionBankEntry {
  questionBankId: string;
  version: string;
  totalQuestions: number;
  domains: Record<DomainId, QuestionDefinition[]>;
}

export const QUESTION_BANKS_BY_AGE_GROUP: Record<AgeGroupId, AgeQuestionBankEntry> = {
  '0_3': {
    questionBankId: AGE_GROUP_CONFIGS['0_3'].questionBankId,
    version: AGE_GROUP_CONFIGS['0_3'].questionBankVersion,
    totalQuestions: AGE_GROUP_CONFIGS['0_3'].expectedQuestionCount,
    domains: QB_0_3_QUESTIONS,
  },
  '4_5': {
    questionBankId: AGE_GROUP_CONFIGS['4_5'].questionBankId,
    version: AGE_GROUP_CONFIGS['4_5'].questionBankVersion,
    totalQuestions: AGE_GROUP_CONFIGS['4_5'].expectedQuestionCount,
    domains: QB_4_5_QUESTIONS,
  },
  '6_8': {
    questionBankId: AGE_GROUP_CONFIGS['6_8'].questionBankId,
    version: AGE_GROUP_CONFIGS['6_8'].questionBankVersion,
    totalQuestions: AGE_GROUP_CONFIGS['6_8'].expectedQuestionCount,
    domains: QB_6_8_QUESTIONS,
  },
  '9_12': {
    questionBankId: AGE_GROUP_CONFIGS['9_12'].questionBankId,
    version: AGE_GROUP_CONFIGS['9_12'].questionBankVersion,
    totalQuestions: AGE_GROUP_CONFIGS['9_12'].expectedQuestionCount,
    domains: QB_9_12_QUESTIONS,
  },
};

/**
 * Retrieves the full domain question list for a specific age group and domain.
 */
export function getQuestionsForAgeGroupAndDomain(
  ageGroupId: AgeGroupId,
  domainId: DomainId
): QuestionDefinition[] {
  const bank = QUESTION_BANKS_BY_AGE_GROUP[ageGroupId];
  if (!bank) return [];
  return bank.domains[domainId] || [];
}

/**
 * Retrieves the total configured question count for an age group across selected domains.
 */
export function getTotalQuestionsForAgeGroupSelection(
  ageGroupId: AgeGroupId,
  selectedDomainIds: DomainId[]
): number {
  return selectedDomainIds.reduce((total, dId) => {
    return total + getQuestionsForAgeGroupAndDomain(ageGroupId, dId).length;
  }, 0);
}

/**
 * Finds a question definition by ID across all age groups or within a specific age group.
 */
export function findQuestionById(
  questionId: string,
  ageGroupId?: AgeGroupId
): QuestionDefinition | undefined {
  if (questionId === UNIVERSAL_SAFETY_QUESTION.id) {
    return UNIVERSAL_SAFETY_QUESTION;
  }
  if (ageGroupId) {
    const bank = QUESTION_BANKS_BY_AGE_GROUP[ageGroupId];
    if (bank) {
      for (const questions of Object.values(bank.domains)) {
        const found = questions.find((q) => q.id === questionId);
        if (found) return found;
      }
    }
  }
  // Search across all age groups
  for (const group of Object.values(QUESTION_BANKS_BY_AGE_GROUP)) {
    for (const questions of Object.values(group.domains)) {
      const found = questions.find((q) => q.id === questionId);
      if (found) return found;
    }
  }
  return undefined;
}
