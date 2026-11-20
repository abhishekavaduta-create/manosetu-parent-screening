/**
 * Centralized Age Groups and Question Bank Configuration for ManoSetu
 *
 * Defines precise, non-overlapping, gap-free developmental age boundaries
 * for automatic question bank selection.
 */

export type AgeGroupId = '0_3' | '4_5' | '6_8' | '9_12';

export interface AgeGroupConfig {
  id: AgeGroupId;
  label: string;
  minMonths: number; // inclusive
  maxMonths: number; // exclusive
  minYearsDisplay: number;
  maxYearsDisplay: number;
  questionBankId: string;
  questionBankVersion: string;
  expectedQuestionCount: number;
  developmentalStage: string;
  description: string;
}

export const AGE_GROUP_CONFIGS: Record<AgeGroupId, AgeGroupConfig> = {
  '0_3': {
    id: '0_3',
    label: '0–3 years',
    minMonths: 0,
    maxMonths: 48, // 0 through 47 completed months (up to eve of 4th birthday)
    minYearsDisplay: 0,
    maxYearsDisplay: 3,
    questionBankId: 'qb_0_3',
    questionBankVersion: '2.1.0-age-0-3',
    expectedQuestionCount: 100,
    developmentalStage: 'Early Childhood & Toddlerhood',
    description: 'Foundational communicative, sensory, motor, and socio-emotional milestones.',
  },
  '4_5': {
    id: '4_5',
    label: '4–5 years',
    minMonths: 48,
    maxMonths: 72, // 48 through 71 completed months (up to eve of 6th birthday)
    minYearsDisplay: 4,
    maxYearsDisplay: 5,
    questionBankId: 'qb_4_5',
    questionBankVersion: '2.1.0-age-4-5',
    expectedQuestionCount: 100,
    developmentalStage: 'Preschool & Kindergarten',
    description: 'Narrative language, cooperative peer play, fine-motor pre-writing, and emotional regulation.',
  },
  '6_8': {
    id: '6_8',
    label: '6–8 years',
    minMonths: 72,
    maxMonths: 108, // 72 through 107 completed months (up to eve of 9th birthday)
    minYearsDisplay: 6,
    maxYearsDisplay: 8,
    questionBankId: 'qb_6_8',
    questionBankVersion: '2.1.0-age-6-8',
    expectedQuestionCount: 100, // Consolidated complete 100-question bank (50 original + 50 supplemental)
    developmentalStage: 'Early Primary School',
    description: 'Classroom focus, academic motor skills, peer group cooperation, and daily self-direction.',
  },
  '9_12': {
    id: '9_12',
    label: '9–12 years',
    minMonths: 108,
    maxMonths: 156, // 108 through 155 completed months (up to eve of 13th birthday)
    minYearsDisplay: 9,
    maxYearsDisplay: 12,
    questionBankId: 'qb_9_12',
    questionBankVersion: '2.1.0-age-9-12',
    expectedQuestionCount: 100,
    developmentalStage: 'Late Primary & Pre-Adolescent',
    description: 'Executive functioning, abstract problem-solving, emotional autonomy, and complex social skills.',
  },
};

export const PRIMARY_AGE_GROUP_ORDER: AgeGroupId[] = ['0_3', '4_5', '6_8', '9_12'];

export const MIN_PRIMARY_AGE_MONTHS = 0;
export const MAX_PRIMARY_AGE_MONTHS = 156; // 13 years (exclusive)

/**
 * Resolves the configured age group for a child based on completed months.
 * Returns null if the child falls outside the primary screening range (e.g. >= 13 years or negative).
 */
export function getAgeGroupForMonths(totalMonths: number): AgeGroupConfig | null {
  if (totalMonths < MIN_PRIMARY_AGE_MONTHS || totalMonths >= MAX_PRIMARY_AGE_MONTHS) {
    return null;
  }
  for (const id of PRIMARY_AGE_GROUP_ORDER) {
    const config = AGE_GROUP_CONFIGS[id];
    if (totalMonths >= config.minMonths && totalMonths < config.maxMonths) {
      return config;
    }
  }
  return null;
}

/**
 * Checks if a given age in months is supported by the primary screening flow.
 */
export function isAgeInPrimaryScreeningRange(totalMonths: number): boolean {
  return totalMonths >= MIN_PRIMARY_AGE_MONTHS && totalMonths < MAX_PRIMARY_AGE_MONTHS;
}
