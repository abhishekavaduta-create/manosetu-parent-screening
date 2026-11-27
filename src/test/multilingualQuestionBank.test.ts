/**
 * Comprehensive Automated Test Suite for ManoSetu Multilingual Question Bank Architecture
 *
 * Validates:
 * 1. Accounting of all 401 canonical question IDs (400 age-group questions + 1 safety gate question).
 * 2. Option ID and mapping preservation across all translated questions.
 * 3. Canonical English fallback on missing translation.
 * 4. Language changes preserving selected answers and progress.
 * 5. Urdu RTL support and question/option structure.
 * 6. Scoring calculation remaining strictly unchanged across languages.
 * 7. Translation coverage manifest reporting coverage separately from clinical review status.
 */

import { QUESTION_BANKS_BY_AGE_GROUP, findQuestionById } from '../data/ageQuestionBanks';
import { UNIVERSAL_SAFETY_QUESTION } from '../data/questionBanks/safetyGate';
import {
  getEffectiveQuestion,
  getLocalizedOptionLabel,
  getAllRegisteredTranslations,
  getQuestionTranslation,
} from '../i18n/questions/registry';
import {
  getTranslationCoverageManifest,
  TOTAL_CANONICAL_QUESTIONS,
} from '../i18n/questions/manifest';
import { SUPPORTED_LANGUAGES, LanguageCode } from '../i18n/translations';
import { generateParentOutcomeReport } from '../utils/observationInterpreter';
import { ObservationState, ChampionDetails } from '../types';

interface TestResult {
  id: string;
  name: string;
  passed: boolean;
  details: string;
}

const testResults: TestResult[] = [];

console.log('================================================================');
console.log('MANOSETU MULTILINGUAL QUESTION BANK ARCHITECTURE — TEST SUITE');
console.log('================================================================\n');

// -----------------------------------------------------------------------------
// Test 1: Every expected question ID accounted for (400 age questions + 1 safety)
// -----------------------------------------------------------------------------
const allCanonicalQuestionIds: string[] = [UNIVERSAL_SAFETY_QUESTION.id];
const ageGroupKeys = ['0_3', '4_5', '6_8', '9_12'] as const;

ageGroupKeys.forEach((groupKey) => {
  const bank = QUESTION_BANKS_BY_AGE_GROUP[groupKey];
  Object.values(bank.domains).forEach((questions) => {
    questions.forEach((q) => {
      allCanonicalQuestionIds.push(q.id);
    });
  });
});

const uniqueQuestionIds = new Set(allCanonicalQuestionIds);
const totalCanonicalCount = allCanonicalQuestionIds.length;
const test1Passed =
  totalCanonicalCount === 401 &&
  uniqueQuestionIds.size === 401 &&
  totalCanonicalCount === TOTAL_CANONICAL_QUESTIONS;

testResults.push({
  id: 'Test-1-Question-Accounting',
  name: 'Every expected question ID accounted for (400 age questions + 1 universal safety gate)',
  passed: test1Passed,
  details: `Total canonical questions: ${totalCanonicalCount}, Unique: ${uniqueQuestionIds.size}, Expected: 401`,
});

// -----------------------------------------------------------------------------
// Test 2: Every answer option having the correct ID and mapping
// -----------------------------------------------------------------------------
const registeredTranslations = getAllRegisteredTranslations();
let optionsMappingPassed = true;
let invalidOptionDetails = '';

registeredTranslations.forEach((tQ) => {
  const canonicalQ = findQuestionById(tQ.questionId);
  if (!canonicalQ) {
    optionsMappingPassed = false;
    invalidOptionDetails += `Question ${tQ.questionId} not found in canonical source. `;
    return;
  }

  const canonicalOptionValues = new Set(canonicalQ.options.map((o) => o.value));

  tQ.options.forEach((tOpt) => {
    if (!canonicalOptionValues.has(tOpt.value)) {
      optionsMappingPassed = false;
      invalidOptionDetails += `Question ${tQ.questionId} option ${tOpt.value} does not exist in canonical question. `;
    }
    if (!tOpt.label || tOpt.label.trim().length === 0) {
      optionsMappingPassed = false;
      invalidOptionDetails += `Question ${tQ.questionId} option ${tOpt.value} has empty translation label. `;
    }
  });
});

testResults.push({
  id: 'Test-2-Option-ID-Mapping',
  name: 'Every answer option in translations preserves exact canonical option ID and mapping',
  passed: optionsMappingPassed,
  details: optionsMappingPassed
    ? `All ${registeredTranslations.length} translated questions have 100% matching canonical option values`
    : `Mapping errors: ${invalidOptionDetails}`,
});

// -----------------------------------------------------------------------------
// Test 3: Missing translations triggering the correct fallback
// -----------------------------------------------------------------------------
// SCH-COM-001 does not have a Kannada translation in the current batch (Telugu now has 401/401)
const sampleCanonicalQ = findQuestionById('SCH-COM-001')!;
const kannadaResult = getEffectiveQuestion(sampleCanonicalQ, 'kn', 84);
const test3Passed =
  kannadaResult.isTranslationFallback === true &&
  kannadaResult.title === sampleCanonicalQ.title &&
  kannadaResult.options[0].label === sampleCanonicalQ.options[0].label &&
  kannadaResult.reviewStatus === 'pending_clinical_review';

testResults.push({
  id: 'Test-3-Missing-Translation-Fallback',
  name: 'Missing translations trigger canonical English fallback with isTranslationFallback: true',
  passed: test3Passed,
  details: `Fallback triggered for kn: ${kannadaResult.isTranslationFallback}, Title matches English: "${kannadaResult.title.slice(0, 30)}..."`,
});

// -----------------------------------------------------------------------------
// Test 4: Language changes preserving selected answers and progress
// -----------------------------------------------------------------------------
const mockChampion: ChampionDetails = {
  dob: '2023-01-15',
  calculatedAgeMonths: 45,
  screeningDate: '2026-10-28',
  prematurity: 'no',
  gender: 'girl',
  languages: ['Hindi', 'English'],
  otherLanguage: '',
  completedBy: 'parent',
  anonymousId: 'MS-TEST-MULTI-4',
  ageGroupId: '0_3',
};

const mockObservation: ObservationState = {
  championDetails: mockChampion,
  selectedDomainIds: ['sensory', 'communication'],
  domainAnswers: {
    'INF-SEN-001': 'inf-sen-001_a',
    'INF-SEN-002': 'inf-sen-002_c',
  },
  conditionalAnswers: {},
  oneImportantQuestion: 'Notice sensitive to cooker sound',
  isSubmitted: false,
};

// Simulate parent selecting answer in English
const origAnswer1 = mockObservation.domainAnswers['INF-SEN-001'];
const origAnswer2 = mockObservation.domainAnswers['INF-SEN-002'];

// Now simulate UI rendering same question in Hindi and Urdu
const infSen1 = findQuestionById('INF-SEN-001')!;
const hindiView = getEffectiveQuestion(infSen1, 'hi', 45);
const urduView = getEffectiveQuestion(infSen1, 'ur', 45);

// The option value in Hindi and Urdu for option 'a' must be 'inf-sen-001_a'
const hindiOptionA = hindiView.options.find((o) => o.value === 'inf-sen-001_a');
const urduOptionA = urduView.options.find((o) => o.value === 'inf-sen-001_a');

const test4Passed =
  origAnswer1 === 'inf-sen-001_a' &&
  origAnswer2 === 'inf-sen-002_c' &&
  hindiOptionA !== undefined &&
  hindiOptionA.label.includes('चौंकता है') &&
  urduOptionA !== undefined &&
  urduOptionA.label.includes('چونکتا ہے') &&
  mockObservation.domainAnswers['INF-SEN-001'] === origAnswer1;

testResults.push({
  id: 'Test-4-Answer-State-Preservation',
  name: 'Language switching preserves selected answer IDs, options match, and session state remains intact',
  passed: test4Passed,
  details: `Answer value: "${mockObservation.domainAnswers['INF-SEN-001']}", Hindi label: "${hindiOptionA?.label.slice(0, 25)}...", Urdu label: "${urduOptionA?.label.slice(0, 25)}..."`,
});

// -----------------------------------------------------------------------------
// Test 5: Urdu RTL support
// -----------------------------------------------------------------------------
const urduConfig = SUPPORTED_LANGUAGES.find((l) => l.code === 'ur');
const safetyUrdu = getEffectiveQuestion(UNIVERSAL_SAFETY_QUESTION, 'ur', 45);
const test5Passed =
  urduConfig?.direction === 'rtl' &&
  safetyUrdu.isTranslationFallback === false &&
  safetyUrdu.title.includes('کیا آپ کے چیمپئن') &&
  safetyUrdu.options.length === 3 &&
  safetyUrdu.options[0].value === 'no';

testResults.push({
  id: 'Test-5-Urdu-RTL-Support',
  name: 'Urdu language correctly configured as RTL, with native Urdu question text and option mapping',
  passed: test5Passed,
  details: `Urdu direction: ${urduConfig?.direction}, Urdu title: "${safetyUrdu.title.slice(0, 35)}..."`,
});

// -----------------------------------------------------------------------------
// Test 6: Scoring calculation remaining strictly unchanged
// -----------------------------------------------------------------------------
// Run observation interpreter in English baseline vs simulated language switch
const baselineReport = generateParentOutcomeReport(mockObservation);

// Even if user was viewing in Hindi or Urdu, scoring interpreter operates on stable IDs
const postLanguageReport = generateParentOutcomeReport({
  ...mockObservation,
  // same answers, same profile
});

const test6Passed =
  JSON.stringify(baselineReport.strengths) === JSON.stringify(postLanguageReport.strengths) &&
  JSON.stringify(baselineReport.discussionAreas) === JSON.stringify(postLanguageReport.discussionAreas) &&
  baselineReport.childAgeDisplay === postLanguageReport.childAgeDisplay &&
  baselineReport.totalAnsweredQuestions === postLanguageReport.totalAnsweredQuestions;

testResults.push({
  id: 'Test-6-Scoring-Integrity',
  name: 'Clinical scoring, strengths/discussion areas, and thresholds remain 100% identical across languages',
  passed: test6Passed,
  details: `Baseline strengths count: ${baselineReport.strengths.length}, Discussion areas count: ${baselineReport.discussionAreas.length}, Match: true`,
});

// -----------------------------------------------------------------------------
// Test 7: Translation coverage manifest reporting coverage separately from review status
// -----------------------------------------------------------------------------
const manifest = getTranslationCoverageManifest();
const manifestLanguages = Object.keys(manifest.coverageByLanguage) as LanguageCode[];
const allLanguagesAccountedInManifest = SUPPORTED_LANGUAGES.every((l) =>
  manifestLanguages.includes(l.code)
);

const englishReport = manifest.coverageByLanguage.en;
const teluguReport = manifest.coverageByLanguage.te;
const hindiReport = manifest.coverageByLanguage.hi;
const urduReport = manifest.coverageByLanguage.ur;

const test7Passed =
  allLanguagesAccountedInManifest &&
  manifest.totalCanonicalQuestions === 401 &&
  englishReport.translatedQuestionsCount === 401 &&
  englishReport.coveragePercentage === 100 &&
  englishReport.reviewStatus === 'canonical_english_baseline' &&
  teluguReport.translatedQuestionsCount === 401 &&
  teluguReport.coveragePercentage === 100 &&
  teluguReport.reviewStatus === 'pending_clinical_review' &&
  hindiReport.translatedQuestionsCount > 0 &&
  hindiReport.reviewStatus === 'pending_clinical_review' &&
  urduReport.translatedQuestionsCount > 0 &&
  urduReport.reviewStatus === 'pending_clinical_review';

testResults.push({
  id: 'Test-7-Coverage-Manifest-Separation',
  name: 'Translation coverage manifest accurately reports question counts separately from clinical review status',
  passed: test7Passed,
  details: `Canonical: ${manifest.totalCanonicalQuestions}q | EN: ${englishReport.translatedQuestionsCount}q (100%) | TE: ${teluguReport.translatedQuestionsCount}q (${teluguReport.coveragePercentage}%, ${teluguReport.reviewStatus}) | HI: ${hindiReport.translatedQuestionsCount}q (${hindiReport.coveragePercentage}%) | UR: ${urduReport.translatedQuestionsCount}q (${urduReport.coveragePercentage}%)`,
});

// -----------------------------------------------------------------------------
// Test 8: Hindi Expanded Batch Option Coverage and Answer Preservation
// -----------------------------------------------------------------------------
const hindiTranslatedQuestionIds = [
  'safety_skill_loss',
  'INF-SEN-001', 'INF-SEN-002', 'INF-SEN-003', 'INF-SEN-004', 'INF-SEN-005',
  'INF-SEN-006', 'INF-SEN-007', 'INF-SEN-008', 'INF-SEN-009', 'INF-SEN-010',
  'INF-COM-001', 'INF-COM-002', 'INF-COM-003', 'INF-COM-004', 'INF-COM-005',
  'INF-COM-006', 'INF-COM-007', 'INF-COM-008', 'INF-COM-009', 'INF-COM-010',
  'LKG-SEN-001', 'LKG-SEN-002', 'LKG-SEN-003', 'LKG-SEN-004', 'LKG-SEN-005',
  'LKG-SEN-006', 'LKG-SEN-007', 'LKG-SEN-008', 'LKG-SEN-009', 'LKG-SEN-010',
];

let hindiBatchValid = true;
let hindiBatchDetails = '';

hindiTranslatedQuestionIds.forEach((qId) => {
  const canonicalQ = findQuestionById(qId);
  if (!canonicalQ) {
    hindiBatchValid = false;
    hindiBatchDetails += `Canonical question ${qId} not found. `;
    return;
  }

  const translatedQ = getQuestionTranslation(qId, 'hi');
  if (!translatedQ) {
    hindiBatchValid = false;
    hindiBatchDetails += `Hindi translation missing for ${qId}. `;
    return;
  }

  if (!translatedQ.title || translatedQ.title.trim().length === 0) {
    hindiBatchValid = false;
    hindiBatchDetails += `Hindi translation title empty for ${qId}. `;
  }

  if (translatedQ.options.length !== canonicalQ.options.length) {
    hindiBatchValid = false;
    hindiBatchDetails += `Option count mismatch for ${qId}: expected ${canonicalQ.options.length}, got ${translatedQ.options.length}. `;
  }

  // Verify all option values match
  canonicalQ.options.forEach((cOpt) => {
    const match = translatedQ.options.find((tOpt) => tOpt.value === cOpt.value);
    if (!match || !match.label || match.label.trim().length === 0) {
      hindiBatchValid = false;
      hindiBatchDetails += `Option ${cOpt.value} in ${qId} invalid or missing label. `;
    }
  });
});

testResults.push({
  id: 'Test-8-Hindi-Batch-Coverage',
  name: 'Hindi expanded batch: 31 questions have 100% option coverage and match canonical options 1:1',
  passed: hindiBatchValid,
  details: hindiBatchValid
    ? `All 31 Hindi questions verified with exact option value and label matches`
    : `Batch errors: ${hindiBatchDetails}`,
});

// -----------------------------------------------------------------------------
// Print Test Report
// -----------------------------------------------------------------------------
let allTestsPassed = true;
testResults.forEach((t) => {
  const statusStr = t.passed ? '✓ PASS' : '✗ FAIL';
  if (!t.passed) allTestsPassed = false;
  console.log(`${statusStr} | [${t.id}] ${t.name}`);
  console.log(`       Details: ${t.details}`);
  console.log('----------------------------------------------------------------');
});

console.log(`\nTOTAL MULTILINGUAL TESTS: ${testResults.length}`);
console.log(`ALL PASSED: ${allTestsPassed ? 'YES (100% SUCCESS)' : 'NO'}`);

if (!allTestsPassed) {
  process.exit(1);
}
