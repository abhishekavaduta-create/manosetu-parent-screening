/**
 * ManoSetu Adaptive Developmental Screening — Synthetic Verification Datasets
 *
 * NOTE: All three datasets in this file are clearly labeled illustrative synthetic scenarios.
 * Designed for clinical stakeholders, CDC evaluators, and leadership demonstrations.
 */

import { ObservationState } from '../types';

/**
 * Scenario 1: All Explored Domains Within Expected Screening Ranges
 * Illustrative Child: "Aarav" (Age 24 Months, Born Full-Term)
 * Result: All core anchor milestones verified as positive strengths.
 */
export const SCENARIO_1_ALL_EXPECTED: ObservationState = {
  questionBankVersion: '2.1.0-adaptive',
  questionBankId: 'qb_0_3',
  ageGroupId: '0_3',
  screeningDate: '2026-11-01',
  sessionCreatedAt: '2026-11-01T10:00:00.000Z',
  intakeMode: 'general',
  parentSelectedConcerns: [],
  championDetails: {
    dob: '2024-11-01',
    calculatedAgeMonths: 24,
    effectiveAgeMonths: 24,
    ageGroupId: '0_3',
    prematurity: 'no',
    gender: 'boy',
    screeningDate: '2026-11-01',
    languages: ['Hindi', 'English'],
    otherLanguage: '',
    completedBy: 'parent',
    anonymousId: 'MS-2026-DEMO-01',
    parentMode: 'anonymous',
  },
  selectedDomainIds: ['communication', 'social', 'movement'],
  domainAnswers: {
    // Talking & Communication: Core milestones reported as strengths
    'INF-COM-001': 'inf-com-001_a', // Coos, babbles, and makes back-and-forth sounds
    'INF-COM-002': 'inf-com-002_a', // Regularly uses two-part babbling / speech sounds
    // Social Interaction: Core milestones reported as strengths
    'INF-SOC-001': 'inf-soc-001_a', // Smiles and shares warm eye-contact readily
    'INF-SOC-002': 'inf-soc-002_a', // Points to interesting objects to show parents
    // Movement & Gross Motor: Core milestones reported as strengths
    'INF-MOV-001': 'inf-mov-001_a', // Walks steadily and climbs steps with support
    'INF-MOV-002': 'inf-mov-002_a', // Squats down to pick up toys without falling
    // Universal Safety Gate
    safety_skill_loss: 'no',
  },
  conditionalAnswers: {},
  oneImportantQuestion: 'Aarav loves exploring kitchen utensils and making rhythms. We just wanted a general milestone checkup.',
  isSubmitted: true,
  submittedAt: '2026-11-01T10:18:00.000Z',
};

/**
 * Scenario 2: One Domain Requiring Further Exploration (Speech & Language)
 * Illustrative Child: "Ananya" (Age 36 Months, Born Full-Term)
 * Result: Gross motor and play are strengths; communication triggers adaptive probe follow-ups.
 */
export const SCENARIO_2_SINGLE_DOMAIN_EXPLORATION: ObservationState = {
  questionBankVersion: '2.1.0-adaptive',
  questionBankId: 'qb_0_3',
  ageGroupId: '0_3',
  screeningDate: '2026-11-03',
  sessionCreatedAt: '2026-11-03T14:30:00.000Z',
  intakeMode: 'specific_concerns',
  parentSelectedConcerns: ['speech_language'],
  championDetails: {
    dob: '2023-11-03',
    calculatedAgeMonths: 36,
    effectiveAgeMonths: 36,
    ageGroupId: '0_3',
    prematurity: 'no',
    gender: 'girl',
    screeningDate: '2026-11-03',
    languages: ['Kannada', 'English'],
    otherLanguage: '',
    completedBy: 'parent',
    anonymousId: 'MS-2026-DEMO-02',
    parentMode: 'verified',
    parentName: 'Deepa Rao',
    whatsAppNumber: '+91 98450 12345',
    whatsAppVerified: true,
  },
  selectedDomainIds: ['communication', 'understanding', 'movement'],
  domainAnswers: {
    // Talking & Communication: Core anchor has emerging/discussion signal -> probes unlocked
    'INF-COM-001': 'inf-com-001_b', // Makes sounds mostly when crying or pulling hands
    'INF-COM-002': 'inf-com-002_b', // Uses single vowel sounds, rarely combines consonants
    // Adaptive Probes for Communication
    'INF-COM-003': 'inf-com-003_c', // Pulls adult hand without eye contact or gestures
    'INF-COM-004': 'inf-com-004_c', // Uses 1 or 2 words occasionally, relies on pulling/pointing
    'INF-COM-005': 'inf-com-005_b', // Uses single words only, not yet combining two words
    // Understanding Language: Emerging
    'INF-UL-001': 'inf-ul-001_a', // Turns head to name
    'INF-UL-002': 'inf-ul-002_b', // Pauses briefly only when accompanied by physical gesture
    // Movement: Strength
    'INF-MOV-001': 'inf-mov-001_a', // Very active, runs confidently, climbs stairs
    'INF-MOV-002': 'inf-mov-002_a', // Good balance, kicks balls
    // Universal Safety Gate
    safety_skill_loss: 'no',
  },
  conditionalAnswers: {},
  oneImportantQuestion: 'She understands what we say in Kannada and English, but uses very few spoken words and pulls our hands to ask for snacks.',
  isSubmitted: true,
  submittedAt: '2026-11-03T14:52:00.000Z',
};

/**
 * Scenario 3: Multiple Domains Requiring Exploration & Milestone Regression Alert
 * Illustrative Child: "Kabir" (Age 42 Months, Born 5 Weeks Premature)
 * Result: Sensory sensitivities, social communication gaps, AND safety regression alert.
 */
export const SCENARIO_3_MULTI_DOMAIN_AND_SAFETY: ObservationState = {
  questionBankVersion: '2.1.0-adaptive',
  questionBankId: 'qb_0_3',
  ageGroupId: '0_3',
  screeningDate: '2026-11-05',
  sessionCreatedAt: '2026-11-05T09:15:00.000Z',
  intakeMode: 'specific_concerns',
  parentSelectedConcerns: ['sensory_sensitivity', 'social_connection', 'speech_language'],
  championDetails: {
    dob: '2023-05-05',
    calculatedAgeMonths: 42,
    correctedAgeMonths: 41,
    effectiveAgeMonths: 41,
    ageGroupId: '0_3',
    prematurity: 'yes',
    weeksEarly: 5,
    gender: 'boy',
    screeningDate: '2026-11-05',
    languages: ['Hindi', 'English'],
    otherLanguage: '',
    completedBy: 'parent',
    anonymousId: 'MS-2026-DEMO-03',
    parentMode: 'verified',
    parentName: 'Vikram Malhotra',
    parentPhone: '+91 99100 88776',
    whatsAppNumber: '+91 99100 88776',
    whatsAppVerified: true,
  },
  selectedDomainIds: ['communication', 'social', 'sensory', 'behaviour'],
  domainAnswers: {
    // Sensory Responses: High sensitivity
    'INF-SEN-001': 'inf-sen-001_c', // Extreme distress with pressure cooker whistle / blender
    'INF-SEN-002': 'inf-sen-002_c', // Cries intensely when face is wiped or during hair wash
    'INF-SEN-003': 'inf-sen-003_c', // Squints / covers eyes in sunlight
    // Social Interaction: Area for discussion
    'INF-SOC-001': 'inf-soc-001_c', // Rarely shares spontaneous eye contact during play
    'INF-SOC-002': 'inf-soc-002_c', // Does not point to share enjoyment with parents
    // Communication: Area for discussion
    'INF-COM-001': 'inf-com-001_c', // Makes repetitive vocal sounds without communicative intent
    'INF-COM-002': 'inf-com-002_c', // Stopped making babbling words he used to say
    // Behaviour: High need for co-regulation
    'INF-BEH-001': 'inf-beh-001_c', // Intense distress when daily routine changes
    'INF-BEH-002': 'inf-beh-002_c', // Calming down requires extensive physical bouncing
    // Universal Safety Gate: PRIORITY ALERT
    safety_skill_loss: 'yes',
  },
  conditionalAnswers: {
    loss_timeline: '3to6months',
    skill_loss_types: ['words', 'pointing', 'social'],
  },
  oneImportantQuestion: 'Around 18 months Kabir used to wave bye-bye and say mama and papa. Over the last few months he stopped using these words and gets very overwhelmed by loud noises.',
  isSubmitted: true,
  submittedAt: '2026-11-05T09:40:00.000Z',
};
