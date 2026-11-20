import { DomainInfo, DomainId, ObservationState, QuestionDefinition } from '../types';
import { UNIVERSAL_SAFETY_QUESTION } from './questionBanks/safetyGate';
import {
  QB_0_3_QUESTIONS,
  findQuestionById,
  getQuestionsForAgeGroupAndDomain,
  getTotalQuestionsForAgeGroupSelection,
} from './ageQuestionBanks';
import { AgeGroupId, getAgeGroupForMonths } from '../config/ageGroups';

export { UNIVERSAL_SAFETY_QUESTION };

export const QUESTION_BANK_METADATA = {
  version: '2.1.0-age-aware',
  totalDomains: 10,
  totalQuestions: 400,
  lastReviewedDate: '2026-10-28',
  clinicalSurveillanceFramework: 'ManoSetu Multidisciplinary Surveillance Protocols (Draft for Clinical Review)',
};

export const DOMAINS: DomainInfo[] = [
  {
    id: 'communication',
    title: 'Talking & Communication',
    subtitle: 'Using sounds, gestures, words, and phrases to express wants, needs, and ideas',
    description: 'Everyday observations of sounds, gestures, single words, phrases, and expressing desires.',
    icon: 'chat',
    color: '#006879',
    courseMappings: ['C01', 'C04'],
    questions: QB_0_3_QUESTIONS['communication'] || [],
  },
  {
    id: 'understanding',
    title: 'Understanding Language',
    subtitle: 'Listening, responding to name, following directions, and recognizing words',
    description: 'Responding to spoken names, following spoken instructions, and understanding daily words.',
    icon: 'hearing',
    color: '#006879',
    courseMappings: ['C01', 'C04'],
    questions: QB_0_3_QUESTIONS['understanding'] || [],
  },
  {
    id: 'social',
    title: 'Social Interaction',
    subtitle: 'Connecting with family, sharing enjoyment, eye contact, and playing with peers',
    description: 'Eye-gaze sharing, joint attention pointing, social imitation, and connecting with people.',
    icon: 'groups',
    color: '#006879',
    courseMappings: ['C01', 'C02'],
    questions: QB_0_3_QUESTIONS['social'] || [],
  },
  {
    id: 'play',
    title: 'Play & Imagination',
    subtitle: 'Exploring toys, copying everyday actions, pretend play, and taking turns',
    description: 'Object exploration, functional toy play, imaginative pretend play, and interactive games.',
    icon: 'toys',
    color: '#006879',
    courseMappings: ['C01', 'C02', 'C05'],
    questions: QB_0_3_QUESTIONS['play'] || [],
  },
  {
    id: 'movement',
    title: 'Movement & Gross Motor',
    subtitle: 'Sitting, standing, walking, running, climbing stairs, and balance',
    description: 'Postural stability, independent walking, running, climbing stairs, and coordination.',
    icon: 'directions_run',
    color: '#006879',
    courseMappings: ['C01', 'C05'],
    questions: QB_0_3_QUESTIONS['movement'] || [],
  },
  {
    id: 'fine_motor',
    title: 'Fine Motor / Hand Use',
    subtitle: 'Reaching, grasping small items, using utensils, drawing, and using both hands',
    description: 'Pincer grasp, finger isolation, two-handed coordination, utensil use, and mark-making.',
    icon: 'pan_tool',
    color: '#006879',
    courseMappings: ['C01', 'C05'],
    questions: QB_0_3_QUESTIONS['fine_motor'] || [],
  },
  {
    id: 'sensory',
    title: 'Sensory Responses',
    subtitle: 'Reactions to sounds, touch, textures, movement, clothing, and crowded places',
    description: 'Responses to sudden noises, tactile textures, grooming, movement, and busy environments.',
    icon: 'psychology',
    color: '#006879',
    courseMappings: ['C02', 'C05'],
    questions: QB_0_3_QUESTIONS['sensory'] || [],
  },
  {
    id: 'feeding',
    title: 'Feeding & Mealtimes',
    subtitle: 'Food variety, chewing, managing textures, self-feeding, and mealtime comfort',
    description: 'Dietary variety, food texture processing, chewing patterns, and self-feeding autonomy.',
    icon: 'restaurant',
    color: '#006879',
    courseMappings: ['C01', 'C05'],
    questions: QB_0_3_QUESTIONS['feeding'] || [],
  },
  {
    id: 'behaviour',
    title: 'Behaviour & Emotions',
    subtitle: 'Handling frustration, accepting soothing, activity transitions, and focus',
    description: 'Emotional expression when upset, co-regulation, transitions, and attention endurance.',
    icon: 'mood',
    color: '#006879',
    courseMappings: ['C01', 'C03', 'C06'],
    questions: QB_0_3_QUESTIONS['behaviour'] || [],
  },
  {
    id: 'routines',
    title: 'Daily Routines & Sleep',
    subtitle: 'Washing hands, dressing, tooth brushing, bedtime settling, and night sleep',
    description: 'Hygiene participation, dressing independence, bedtime settling, and night awakenings.',
    icon: 'schedule',
    color: '#006879',
    courseMappings: ['C01', 'C05', 'C06'],
    questions: QB_0_3_QUESTIONS['routines'] || [],
  },
];

// Enrich all domain questions with domainId and standard clinical metadata
DOMAINS.forEach((domain) => {
  domain.questions.forEach((q) => {
    q.domainId = domain.id;
    if (!q.scoringRule) {
      q.scoringRule =
        'Categorized into strength (spontaneous/consistent response) or discussion area (emerging/needs frequent prompt). Qualified clinical review required before diagnostic interpretation.';
    }
    if (!q.clinicalRationale) {
      q.clinicalRationale =
        'CDC & AAP developmental surveillance framework (2022). Milestone progression tracked across typical developmental windows.';
    }
    if (!q.clinicalApprovalStatus) {
      q.clinicalApprovalStatus = 'pending_clinical_review';
    }
    if (q.allowsUnobserved === undefined) {
      q.allowsUnobserved = true;
    }
  });
});

// Also enrich universal safety question
UNIVERSAL_SAFETY_QUESTION.domainId = 'communication';
UNIVERSAL_SAFETY_QUESTION.scoringRule =
  'High-priority clinical safety trigger. If parent reports loss or uncertainty of previously established skills, flag for immediate multidisciplinary evaluation.';
UNIVERSAL_SAFETY_QUESTION.clinicalRationale =
  'Developmental regression flag. American Academy of Pediatrics Red Flag Surveillance Protocol.';
UNIVERSAL_SAFETY_QUESTION.clinicalApprovalStatus = 'approved';

export function getDomainById(id: DomainId): DomainInfo | undefined {
  return DOMAINS.find((d) => d.id === id);
}

export function getQuestionById(questionId: string, ageGroupId?: AgeGroupId): QuestionDefinition | undefined {
  return findQuestionById(questionId, ageGroupId);
}

/**
 * Returns strictly age-eligible questions for a given domain and child age / age group.
 */
export function getEligibleQuestionsForDomain(
  domainId: DomainId,
  ageInMonths: number,
  ageGroupId?: AgeGroupId
): QuestionDefinition[] {
  const resolvedGroup: AgeGroupId = ageGroupId || getAgeGroupForMonths(ageInMonths)?.id || '0_3';
  return getQuestionsForAgeGroupAndDomain(resolvedGroup, domainId);
}

/**
 * Calculates total eligible question count across selected domains for a given child age / age group.
 */
export function getTotalEligibleQuestionsCount(
  selectedDomainIds: DomainId[],
  ageInMonths: number,
  ageGroupId?: AgeGroupId
): number {
  const resolvedGroup: AgeGroupId = ageGroupId || getAgeGroupForMonths(ageInMonths)?.id || '0_3';
  return getTotalQuestionsForAgeGroupSelection(resolvedGroup, selectedDomainIds);
}

export const DEMO_OBSERVATION: ObservationState = {
  questionBankVersion: '2.1.0-age-aware',
  screeningDate: '2026-10-20',
  championDetails: {
    anonymousId: 'MS-CH-84920',
    dob: '2024-10-14',
    calculatedAgeMonths: 24,
    effectiveAgeMonths: 24,
    prematurity: 'no',
    gender: 'boy',
    completedBy: 'parent',
    languages: ['English', 'Hindi'],
    otherLanguage: '',
    parentMode: 'verified',
    parentName: 'Pooja Sharma',
    parentPhone: '9876543210',
    whatsAppNumber: '9876543210',
    whatsAppVerified: true,
  },
  selectedDomainIds: ['communication', 'social', 'sensory'],
  domainAnswers: {
    safety_skill_loss: 'no',
    'INF-COM-001': 'inf-com-001_a',
    'INF-COM-002': 'inf-com-002_a',
    'INF-COM-003': 'inf-com-003_a',
    'INF-COM-004': 'inf-com-004_b',
    'INF-COM-005': 'inf-com-005_a',
    'INF-COM-006': 'inf-com-006_b',
    'INF-COM-007': 'inf-com-007_a',
    'INF-COM-008': 'inf-com-008_b',
    'INF-COM-009': 'inf-com-009_a',
    'INF-COM-010': 'inf-com-010_a',

    'INF-SOC-001': 'inf-soc-001_a',
    'INF-SOC-002': 'inf-soc-002_a',
    'INF-SOC-003': 'inf-soc-003_a',
    'INF-SOC-004': 'inf-soc-004_b',
    'INF-SOC-005': 'inf-soc-005_a',
    'INF-SOC-006': 'inf-soc-006_a',
    'INF-SOC-007': 'inf-soc-007_b',
    'INF-SOC-008': 'inf-soc-008_a',
    'INF-SOC-009': 'inf-soc-009_a',
    'INF-SOC-010': 'inf-soc-010_b',

    'INF-SEN-001': 'inf-sen-001_b',
    'INF-SEN-002': 'inf-sen-002_a',
    'INF-SEN-003': 'inf-sen-003_b',
    'INF-SEN-004': 'inf-sen-004_a',
    'INF-SEN-005': 'inf-sen-005_b',
    'INF-SEN-006': 'inf-sen-006_a',
    'INF-SEN-007': 'inf-sen-007_c',
    'INF-SEN-008': 'inf-sen-008_a',
    'INF-SEN-009': 'inf-sen-009_a',
    'INF-SEN-010': 'inf-sen-010_a',
  },
  conditionalAnswers: {},
  oneImportantQuestion:
    'Our champion understands everything we say in English and Hindi, but uses about 10 words consistently and mostly points when asking for things. We want guidance on how to encourage more spontaneous talking during daily play.',
  isSubmitted: true,
  submittedAt: '2026-10-20T10:30:00.000Z',
  therapistNotes: 'Observations indicate strong receptive understanding in dual-language household with emerging expressive speech and intact joint attention.',
};

