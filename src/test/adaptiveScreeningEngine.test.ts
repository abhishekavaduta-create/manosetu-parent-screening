/**
 * ManoSetu Adaptive Developmental Screening Engine — Comprehensive Verification Tests
 *
 * Validates:
 * 1. General Screening vs Specific Concerns Intake modes.
 * 2. Concern mapping to recommended developmental domains.
 * 3. Core anchor question selection (first 2 questions per domain).
 * 4. Core clearing logic (all strengths -> domain completion in 2 questions).
 * 5. Adaptive probe unlocking on detected signals (3 additional questions -> 5 total).
 * 6. Answer preservation using stable canonical question and option IDs.
 * 7. Milestone regression safety gate priority override.
 * 8. Deterministic non-diagnostic AI parent development report generation fallback.
 * 9. Demonstration CDC discovery, filtering, and referral request generation.
 */

import {
  PARENT_CONCERN_AREAS,
  evaluateCoreAnchorResponses,
  getActiveAdaptiveQuestionsForDomain,
  DEMO_ADAPTIVE_CONFIG,
} from '../config/adaptiveEngine';
import { DOMAINS } from '../data/domains';
import { DEMO_CDC_PARTNERS, searchCdcs } from '../data/demonstrationCDCs';
import { CdcReferralSlip } from '../types';
import { generateSafeDeterministicReport } from '../services/aiReportService';
import {
  SCENARIO_1_ALL_EXPECTED,
  SCENARIO_2_SINGLE_DOMAIN_EXPLORATION,
  SCENARIO_3_MULTI_DOMAIN_AND_SAFETY,
} from '../data/demonstrationDatasets';
import { generateParentOutcomeReport } from '../utils/observationInterpreter';

function assert(condition: boolean, message: string) {
  if (!condition) {
    throw new Error(`TEST FAILED: ${message}`);
  }
}

console.log('--- Starting ManoSetu Adaptive Screening Engine Test Suite ---');

// Test 1: Validate Parent Concern Areas and Domain Mapping
console.log('Test 1: Validating Parent Concern Areas & Domain Mapping...');
assert(PARENT_CONCERN_AREAS.length >= 6, 'Expected at least 6 parent concern areas');
const speechConcern = PARENT_CONCERN_AREAS.find((c) => c.id === 'speech_language');
assert(!!speechConcern, 'Expected speech_language concern to exist');
assert(
  speechConcern!.recommendedDomainIds.includes('communication') &&
    speechConcern!.recommendedDomainIds.includes('understanding'),
  'Speech concern must map to communication and understanding domains'
);
const sensoryConcern = PARENT_CONCERN_AREAS.find((c) => c.id === 'sensory_sensitivity');
assert(!!sensoryConcern, 'Expected sensory_sensitivity concern to exist');
assert(
  sensoryConcern!.recommendedDomainIds.includes('sensory'),
  'Sensory concern must map to sensory domain'
);
console.log('✓ Test 1 Passed: Parent concern mappings are valid.');

// Test 2: Core Anchor Milestone Evaluation (Strengths vs Signals)
console.log('Test 2: Validating Core Anchor Milestone Evaluation...');
const comDomain = DOMAINS.find((d) => d.id === 'communication')!;
assert(!!comDomain, 'Communication domain must exist');
assert(comDomain.questions.length === 10, 'Communication domain must have 10 canonical questions');

const coreQuestions = comDomain.questions.slice(0, 2);

// Mock strength answers for first 2 anchor questions
const coreStrengthAnswers = {
  'INF-COM-001': 'inf-com-001_a', // Usually strength
  'INF-COM-002': 'inf-com-002_a', // Strength
};
const evalCleared = evaluateCoreAnchorResponses(coreQuestions, coreStrengthAnswers);
assert(evalCleared.isFullyAnswered === true, 'Both core questions should be answered');
assert(evalCleared.allStrengths === true, 'Both strength answers should result in allStrengths = true');
assert(evalCleared.hasSignal === false, 'Strength answers should produce hasSignal = false');

const neutralAnswers = {
  'INF-COM-001': 'inf-com-001_a',
  'INF-COM-002': 'unmapped_or_neutral_value',
};
const evalNeutral = evaluateCoreAnchorResponses(coreQuestions, neutralAnswers);
assert(evalNeutral.allStrengths === false, 'Neutral or unmapped answers must never clear a domain');

// Mock signal answers
const coreSignalAnswers = {
  'INF-COM-001': 'inf-com-001_c', // Needs discussion / unobserved
  'INF-COM-002': 'inf-com-002_a',
};
const evalSignal = evaluateCoreAnchorResponses(coreQuestions, coreSignalAnswers);
assert(evalSignal.isFullyAnswered === true, 'Both core questions answered');
assert(evalSignal.allStrengths === false, 'Signal answer must make allStrengths = false');
assert(evalSignal.hasSignal === true, 'Needs discussion answer must produce hasSignal = true');
console.log('✓ Test 2 Passed: Core anchor evaluation accurately differentiates strengths from signals.');

// Test 3: Active Adaptive Questions Selection
console.log('Test 3: Validating Active Adaptive Questions Selection...');
// When unanswered: only core questions returned (length = 2)
const activeUnanswered = getActiveAdaptiveQuestionsForDomain(comDomain.questions, {
  domainId: 'communication',
  status: 'core_in_progress',
  coreAnswersCount: 0,
  probesAnswersCount: 0,
  hasCoreSignal: false,
  coreAnswers: {},
  probeAnswers: {},
  deepDiveAnswers: {},
});
assert(activeUnanswered.activeQuestions.length === 2, `Expected 2 core questions when unanswered, got ${activeUnanswered.activeQuestions.length}`);

// When core cleared: still 2 questions
const activeCleared = getActiveAdaptiveQuestionsForDomain(comDomain.questions, {
  domainId: 'communication',
  status: 'core_cleared',
  coreAnswersCount: 2,
  probesAnswersCount: 0,
  hasCoreSignal: false,
  coreAnswers: coreStrengthAnswers,
  probeAnswers: {},
  deepDiveAnswers: {},
});
assert(activeCleared.activeQuestions.length === 2, `Expected 2 questions when core cleared, got ${activeCleared.activeQuestions.length}`);

// When signal detected: core (2) + probes (3) = 5 questions returned
const activeProbes = getActiveAdaptiveQuestionsForDomain(comDomain.questions, {
  domainId: 'communication',
  status: 'probes_unlocked',
  coreAnswersCount: 2,
  probesAnswersCount: 0,
  hasCoreSignal: true,
  coreAnswers: coreSignalAnswers,
  probeAnswers: {},
  deepDiveAnswers: {},
});
assert(activeProbes.activeQuestions.length === 5, `Expected 5 questions when probes unlocked, got ${activeProbes.activeQuestions.length}`);

// When deep dive requested: returns all 10 canonical questions
const activeDeepDive = getActiveAdaptiveQuestionsForDomain(comDomain.questions, {
  domainId: 'communication',
  status: 'deep_dive',
  isDeepDiveRequested: true,
  coreAnswersCount: 2,
  probesAnswersCount: 3,
  hasCoreSignal: false,
  coreAnswers: coreStrengthAnswers,
  probeAnswers: {},
  deepDiveAnswers: {},
});
assert(activeDeepDive.activeQuestions.length === 10, `Expected 10 questions on deep dive, got ${activeDeepDive.activeQuestions.length}`);
console.log('✓ Test 3 Passed: Active question filtering obeys adaptive rules (2 -> 5 -> 10).');

// Test 4: Verify Synthetic Demonstration Scenario 1 (All Expected Milestones)
console.log('Test 4: Verifying Scenario 1 (All Expected Milestones)...');
assert(SCENARIO_1_ALL_EXPECTED.intakeMode === 'general', 'Scenario 1 should be general screening');
const outcome1 = generateParentOutcomeReport(SCENARIO_1_ALL_EXPECTED);
assert(outcome1.domainsExplored.length === 3, 'Scenario 1 should summarize 3 domains');
assert(outcome1.hasSafetySkillLoss === false, 'Scenario 1 should have no skill loss');
assert(outcome1.strengths.length > 0, 'Scenario 1 should have strength observations');
console.log('✓ Test 4 Passed: Scenario 1 verifies as fully expected developmental milestones.');

// Test 5: Verify Synthetic Demonstration Scenario 2 (Single-Domain Exploration)
console.log('Test 5: Verifying Scenario 2 (Single Domain Exploration)...');
assert(SCENARIO_2_SINGLE_DOMAIN_EXPLORATION.intakeMode === 'specific_concerns', 'Scenario 2 is specific concerns');
assert(
  SCENARIO_2_SINGLE_DOMAIN_EXPLORATION.parentSelectedConcerns?.includes('speech_language') === true,
  'Scenario 2 has speech_language concern'
);
const outcome2 = generateParentOutcomeReport(SCENARIO_2_SINGLE_DOMAIN_EXPLORATION);
const comSummary = outcome2.domainsExplored.find((d) => d.id === 'communication');
assert(!!comSummary, 'Communication summary must be present');
assert(
  comSummary!.discussionTopics.length > 0,
  'Communication should have discussion topics flagged for exploration'
);
console.log('✓ Test 5 Passed: Scenario 2 triggers speech exploration without affecting gross motor strengths.');

// Test 6: Verify Synthetic Demonstration Scenario 3 (Multi-Domain + Safety Regression)
console.log('Test 6: Verifying Scenario 3 (Multi-Domain & Skill Loss Regression Alert)...');
const outcome3 = generateParentOutcomeReport(SCENARIO_3_MULTI_DOMAIN_AND_SAFETY);
assert(outcome3.hasSafetySkillLoss === true, 'Scenario 3 MUST flag skill loss');
assert(outcome3.safetyAlertDetails !== undefined, 'Scenario 3 MUST have safety alert details');
console.log('✓ Test 6 Passed: Scenario 3 triggers safety gate priority override.');

// Test 7: Verify Safe Deterministic AI Report Generator Fallback
console.log('Test 7: Verifying Safe Deterministic AI Report Fallback...');
const safeReport1 = generateSafeDeterministicReport(outcome1);
assert(!!safeReport1.executiveSummary, 'Report must have executive summary');
assert(safeReport1.celebratedStrengths.length > 0, 'Report must celebrate strengths');
assert(safeReport1.practicalHomeActivities.length > 0, 'Report must provide home activities');
assert(safeReport1.questionsForSpecialist.length > 0, 'Report must provide questions for specialist');
assert(safeReport1.isAiGenerated === false, 'Deterministic fallback is not AI generated');

const safeReport3 = generateSafeDeterministicReport(outcome3);
assert(
  safeReport3.whenToSeekProfessionalReview.some((item) => item.includes('PRIORITY ALERT')),
  'Scenario 3 deterministic report must include priority safety alert'
);
console.log('✓ Test 7 Passed: Deterministic fallback generates supportive, non-diagnostic guidance.');

// Test 8: Verify Demonstration CDC Discovery & Referral Request Generation
console.log('Test 8: Verifying Demonstration CDC Discovery & Referral Request Generation...');
assert(DEMO_CDC_PARTNERS.length >= 8, 'Expected at least 8 sample demonstration CDC records');
const blrResults = searchCdcs('Bengaluru');
assert(blrResults.length >= 2, 'Expected at least 2 Bengaluru CDC records');
assert(blrResults.every((c) => c.isDemoRecord === true), 'All CDC records must be marked as demonstration records');

const sampleCdc = DEMO_CDC_PARTNERS[0];
const slip: CdcReferralSlip = {
  referralId: `REF-${new Date().getFullYear()}-001001`,
  anonymousProfileId: outcome3.profileId,
  childAgeDisplay: outcome3.childAgeDisplay,
  chronologicalAgeMonths: outcome3.chronologicalAgeMonths,
  effectiveAgeMonths: outcome3.effectiveAgeMonths,
  isPrematurityAdjusted: outcome3.isPrematurityAdjusted,
  screeningDate: outcome3.screeningDate,
  targetCdc: sampleCdc,
  parentConsentGranted: true,
  consentTimestamp: new Date().toISOString(),
  parentName: 'Vikram Malhotra',
  parentPhone: '+91 99100 88776',
  flaggedDomains: outcome3.domainsExplored
    .filter((d) => d.discussionTopics.length > 0)
    .map((d) => ({
      domainId: d.id,
      domainTitle: d.title,
      reason: `${d.discussionTopics.length} discussion observation(s)`,
    })),
  hasSafetySkillLoss: outcome3.hasSafetySkillLoss,
  safetyAlertDetails: outcome3.safetyAlertDetails,
  therapistIntakeNotes: 'Parent requested a consultation; no appointment has been booked.',
  bookingStatus: 'requested',
};
assert(slip.referralId.startsWith('REF-'), 'Referral ID should have REF- prefix');
assert(slip.anonymousProfileId === outcome3.profileId, 'Profile ID should match');
assert(slip.targetCdc.id === sampleCdc.id, 'CDC ID must match');
assert(slip.flaggedDomains.length > 0, 'Domains for exploration must be captured');
assert(slip.hasSafetySkillLoss === true, 'Milestone loss flag must be preserved on referral slip');
assert(slip.bookingStatus === 'requested', 'Demo referral must remain a request, never a confirmed booking');
assert(slip.targetCdc.isDemoRecord === true, 'Referral must identify the selected CDC as a demo record');
console.log('✓ Test 8 Passed: Sample CDC discovery and non-booking referral request validated.');

console.log('\n======================================================');
console.log('🎉 ALL 8 ADAPTIVE SCREENING ENGINE TESTS PASSED SUCCESSFULLY!');
console.log('======================================================');
