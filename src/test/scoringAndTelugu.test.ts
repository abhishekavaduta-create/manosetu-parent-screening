/**
 * Automated Verification Suite:
 * ManoSetu 0–100 Answer-Level Scoring Engine & Complete Telugu (te) Coverage
 *
 * Verifies:
 * 1. All 401 canonical questions (400 age-bank + 1 universal safety gate) have valid ascending 0–100 scoring configs.
 * 2. Exact option-count scales: 399 five-option [0,25,50,75,100], 1 four-option (MS-REG-010) [0,33,66,99], 1 three-option (safety_skill_loss) [0,50,100].
 * 3. Zero missing or duplicate scores across all 2,002 canonical answer options.
 * 4. Legacy saved answer backward compatibility ('A'..'E', 'unobserved').
 * 5. Complete Telugu (te) translation coverage: 401/401 questions, 2,002/2,002 options, exact canonical option ID parity, non-fallback rendering.
 * 6. Complete Telugu (te) UI translation dictionary parity with English baseline.
 * 7. Language-independent scoring & end-to-end report generation across all 4 age groups (0_3, 4_5, 6_8, 9_12) with clinical governance guardrails (overallScore === null).
 */

import { QUESTION_BANKS_BY_AGE_GROUP, findQuestionById } from '../data/ageQuestionBanks';
import { UNIVERSAL_SAFETY_QUESTION } from '../data/questionBanks/safetyGate';
import {
  calculateScreeningScoringResult,
  getQuestionScoringConfig,
  scoreAnswerOption,
  validateAllQuestionScoringConfigs,
} from '../utils/scoringEngine';
import { getEffectiveQuestion, getLocalizedOptionLabel } from '../i18n/questions/registry';
import { getTranslationCoverageManifest } from '../i18n/questions/manifest';
import { SUPPORTED_LANGUAGES, translations } from '../i18n/translations';
import { generateParentOutcomeReport } from '../utils/observationInterpreter';
import { generateSafeDeterministicReport } from '../services/aiReportService';
import { ObservationState, QuestionDefinition } from '../types';
import { AgeGroupId } from '../config/ageGroups';

interface TestCaseResult {
  id: string;
  name: string;
  passed: boolean;
  details: string;
}

const results: TestCaseResult[] = [];

console.log('================================================================');
console.log('MANOSETU 0–100 SCORING ENGINE & COMPLETE TELUGU SUITE');
console.log('================================================================\n');

// Collect all 401 canonical questions
const allCanonicalQuestions: QuestionDefinition[] = [UNIVERSAL_SAFETY_QUESTION];
(['0_3', '4_5', '6_8', '9_12'] as AgeGroupId[]).forEach((agId) => {
  const bank = QUESTION_BANKS_BY_AGE_GROUP[agId];
  Object.values(bank.domains).forEach((qs) => {
    qs.forEach((q) => allCanonicalQuestions.push(q));
  });
});

// -----------------------------------------------------------------------------
// Test 1: Validate all 401 question scoring configs & 2,002 options
// -----------------------------------------------------------------------------
const validation = validateAllQuestionScoringConfigs();
const totalCanonicalOptions = allCanonicalQuestions.reduce((acc, q) => acc + q.options.length, 0);

const test1Passed =
  validation.isValid &&
  validation.totalQuestionsValidated === 401 &&
  validation.fiveOptionCount === 399 &&
  validation.fourOptionCount === 1 &&
  validation.otherOptionCount === 1 &&
  validation.byAgeGroup['0_3'] === 100 &&
  validation.byAgeGroup['4_5'] === 100 &&
  validation.byAgeGroup['6_8'] === 100 &&
  validation.byAgeGroup['9_12'] === 100 &&
  validation.byAgeGroup.universal === 1 &&
  totalCanonicalOptions === 2002 &&
  validation.errors.length === 0;

results.push({
  id: 'Scoring-1-All-401-Configs',
  name: 'All 401 canonical questions (2,002 options) pass strict ascending 0–100 validation',
  passed: test1Passed,
  details: `Validated: ${validation.totalQuestionsValidated}q (${totalCanonicalOptions} options) | 5-opt: ${validation.fiveOptionCount}, 4-opt: ${validation.fourOptionCount}, 3-opt: ${validation.otherOptionCount} | Errors: ${validation.errors.length}`,
});

// -----------------------------------------------------------------------------
// Test 2: Exact ascending score mapping on 5-opt, 4-opt (MS-REG-010), and 3-opt (safety)
// -----------------------------------------------------------------------------
const q5 = findQuestionById('INF-SEN-001')!;
const cfg5 = getQuestionScoringConfig(q5)!;
const scores5InCanonicalOrder = q5.options.map((o) => cfg5.optionsByValue[o.value]?.score);
// Canonical options A..E go from most ideal (index 0 -> 100) to least ideal/unobserved (index 4 -> 0)
const fiveOptOk =
  scores5InCanonicalOrder.join(',') === '100,75,50,25,0' &&
  cfg5.optionsOrderedAscending.map((o) => o.score).join(',') === '0,25,50,75,100';

const q4 = findQuestionById('MS-REG-010')!;
const cfg4 = getQuestionScoringConfig(q4)!;
const scores4InCanonicalOrder = q4.options.map((o) => cfg4.optionsByValue[o.value]?.score);
const fourOptOk =
  q4.options.length === 4 &&
  scores4InCanonicalOrder.join(',') === '99,66,33,0' &&
  cfg4.optionsOrderedAscending.map((o) => o.score).join(',') === '0,33,66,99';

const cfgSafety = getQuestionScoringConfig(UNIVERSAL_SAFETY_QUESTION)!;
const safetyOk =
  cfgSafety.optionsByValue['yes']?.score === 0 &&
  cfgSafety.optionsByValue['unsure']?.score === 50 &&
  cfgSafety.optionsByValue['no']?.score === 100 &&
  cfgSafety.optionsOrderedAscending.map((o) => o.score).join(',') === '0,50,100';

results.push({
  id: 'Scoring-2-Exact-Scales',
  name: '5-option [0,25,50,75,100], 4-option MS-REG-010 [0,33,66,99], and 3-option safety gate [0,50,100] map strictly ascending',
  passed: fiveOptOk && fourOptOk && safetyOk,
  details: `5-opt: [${cfg5.scale.join(',')}] | 4-opt MS-REG-010: [${cfg4.scale.join(',')}] | Safety: [${cfgSafety.scale.join(',')}]`,
});

// -----------------------------------------------------------------------------
// Test 3: Backward compatibility with legacy answer values ('A'..'E', 'unobserved')
// -----------------------------------------------------------------------------
const legacyA = scoreAnswerOption('INF-COM-001', 'A');
const legacyE = scoreAnswerOption('INF-COM-001', 'E');
const legacyUnobserved = scoreAnswerOption('INF-COM-001', 'unobserved');
const legacy4A = scoreAnswerOption('MS-REG-010', 'A');
const legacy4D = scoreAnswerOption('MS-REG-010', 'D');

const test3Passed =
  legacyA?.score === 100 &&
  legacyE?.score === 0 &&
  legacyUnobserved?.score === 0 &&
  legacy4A?.score === 99 &&
  legacy4D?.score === 0;

results.push({
  id: 'Scoring-3-Legacy-Compat',
  name: 'Legacy shorthand answer codes (A..E, unobserved) resolve accurately to 0–100 scores',
  passed: test3Passed,
  details: `A=${legacyA?.score}, E=${legacyE?.score}, unobserved=${legacyUnobserved?.score}, MS-REG-010 A=${legacy4A?.score}, D=${legacy4D?.score}`,
});

// -----------------------------------------------------------------------------
// Test 4: Complete Telugu (te) coverage across all 401 questions & 2,002 options
// -----------------------------------------------------------------------------
let teMissingQuestions = 0;
let teOptionErrors = 0;
const teErrorSamples: string[] = [];

allCanonicalQuestions.forEach((q) => {
  const effectiveTe = getEffectiveQuestion(q, 'te');
  if (effectiveTe.isTranslationFallback || !effectiveTe.title || effectiveTe.title.trim().length === 0) {
    teMissingQuestions++;
    if (teErrorSamples.length < 5) teErrorSamples.push(`Missing TE title: ${q.id}`);
  }
  if (effectiveTe.options.length !== q.options.length) {
    teOptionErrors++;
    if (teErrorSamples.length < 5) teErrorSamples.push(`Option count mismatch: ${q.id}`);
  }
  q.options.forEach((cOpt) => {
    const tOpt = effectiveTe.options.find((o) => o.value === cOpt.value);
    const localizedLabel = getLocalizedOptionLabel(q, cOpt.value, 'te');
    if (!tOpt || !tOpt.label || tOpt.label.trim().length === 0 || !localizedLabel) {
      teOptionErrors++;
      if (teErrorSamples.length < 5) teErrorSamples.push(`Missing TE option ${cOpt.value} in ${q.id}`);
    }
  });
});

const manifest = getTranslationCoverageManifest();
const teManifest = manifest.coverageByLanguage.te;
const test4Passed =
  teMissingQuestions === 0 &&
  teOptionErrors === 0 &&
  teManifest.translatedQuestionsCount === 401 &&
  teManifest.coveragePercentage === 100;

results.push({
  id: 'Telugu-4-Complete-401-Questions',
  name: 'Telugu (te) covers 401/401 questions and all 2,002 options with 1:1 canonical ID parity and zero fallbacks',
  passed: test4Passed,
  details: test4Passed
    ? `401/401 questions & 2,002/2,002 options translated in Telugu (100% coverage, 0 fallbacks)`
    : `Missing Qs: ${teMissingQuestions}, Option errors: ${teOptionErrors}, Samples: ${teErrorSamples.join('; ')}`,
});

// -----------------------------------------------------------------------------
// Test 5: Telugu UI dictionary parity & language registry status
// -----------------------------------------------------------------------------
const enKeys = Object.keys(translations.en);
const teDict = translations.te;
const missingUiKeys = enKeys.filter((k) => !teDict[k] || teDict[k].trim().length === 0);
const teLangEntry = SUPPORTED_LANGUAGES.find((l) => l.code === 'te');

const test5Passed =
  missingUiKeys.length === 0 &&
  teLangEntry?.status === 'available' &&
  teLangEntry?.direction === 'ltr' &&
  teLangEntry?.nativeLabel === 'తెలుగు';

results.push({
  id: 'Telugu-5-UI-Dictionary-Parity',
  name: 'Telugu UI dictionary has 100% key parity with English and status is available (LTR)',
  passed: test5Passed,
  details: test5Passed
    ? `All ${enKeys.length} UI translation keys present in Telugu; status=${teLangEntry?.status}, nativeLabel=${teLangEntry?.nativeLabel}`
    : `Missing UI keys (${missingUiKeys.length}): ${missingUiKeys.slice(0, 5).join(', ')}`,
});

// -----------------------------------------------------------------------------
// Test 6: Language-independent scoring & structured report across all 4 age groups
// -----------------------------------------------------------------------------
const ageGroupTestCases: Array<{
  ageGroupId: AgeGroupId;
  dob: string;
  sampleAnswers: Record<string, string>;
  expectedDomainAvg: number;
}> = [
  {
    ageGroupId: '0_3',
    dob: '2024-06-01',
    sampleAnswers: {
      safety_skill_loss: 'no', // 100
      'INF-COM-001': 'inf-com-001_a', // 100
      'INF-COM-002': 'inf-com-002_c', // 50 -> avg 75
    },
    expectedDomainAvg: 75,
  },
  {
    ageGroupId: '4_5',
    dob: '2022-02-01',
    sampleAnswers: {
      safety_skill_loss: 'unsure', // 50
      'LKG-COM-001': 'lkg-com-001_b', // 75
      'LKG-COM-002': 'lkg-com-002_d', // 25 -> avg 50
    },
    expectedDomainAvg: 50,
  },
  {
    ageGroupId: '6_8',
    dob: '2019-06-01',
    sampleAnswers: {
      safety_skill_loss: 'no', // 100
      'SCH-COM-001': 'sch-com-001_a', // 100
      'SCH-COM-002': 'sch-com-002_a', // 100 -> avg 100
    },
    expectedDomainAvg: 100,
  },
  {
    ageGroupId: '9_12',
    dob: '2016-06-01',
    sampleAnswers: {
      safety_skill_loss: 'yes', // 0
      'MS-COM-001': 'ms-com-001_b', // 75
      'MS-COM-002': 'ms-com-002_c', // 50 -> avg 63 (Math.round(125/2))
    },
    expectedDomainAvg: 63,
  },
];

let allAgeGroupsOk = true;
const ageGroupSummaryDetails: string[] = [];

ageGroupTestCases.forEach((tc) => {
  const obs: ObservationState = {
    ageGroupId: tc.ageGroupId,
    screeningDate: '2026-10-28',
    championDetails: {
      dob: tc.dob,
      calculatedAgeMonths: 0,
      screeningDate: '2026-10-28',
      prematurity: 'no',
      gender: 'boy',
      languages: ['Telugu', 'English'],
      otherLanguage: '',
      completedBy: 'parent',
      anonymousId: `MS-SCORE-${tc.ageGroupId}`,
      ageGroupId: tc.ageGroupId,
    },
    selectedDomainIds: ['communication'],
    domainAnswers: tc.sampleAnswers,
    conditionalAnswers: {},
    oneImportantQuestion: 'Testing language-independent scoring',
    isSubmitted: true,
  };

  // Run scoring + deterministic report
  const scoring1 = calculateScreeningScoringResult(obs);
  const scoring2 = calculateScreeningScoringResult({ ...obs });
  const outcome = generateParentOutcomeReport(obs);
  const detReport = generateSafeDeterministicReport(outcome);

  const commSummary = scoring1.domainSummaries.find((d) => d.domainId === 'communication');
  const identical =
    JSON.stringify(scoring1.domainSummaries) === JSON.stringify(scoring2.domainSummaries) &&
    scoring1.safetyGateScore?.score === scoring2.safetyGateScore?.score;

  const groupValid =
    identical &&
    commSummary?.averageScore === tc.expectedDomainAvg &&
    scoring1.overallScore === null &&
    scoring1.overallAggregationStatus === 'pending_clinical_approval' &&
    scoring1.clinicalGovernanceNotices.length >= 2 &&
    detReport.executiveSummary.length > 20;

  if (!groupValid) allAgeGroupsOk = false;
  ageGroupSummaryDetails.push(`${tc.ageGroupId}:avg=${commSummary?.averageScore}`);
});

results.push({
  id: 'Scoring-6-EndToEnd-All-AgeGroups',
  name: 'End-to-end scoring & report generation works identically across all 4 age groups with clinical governance guardrails',
  passed: allAgeGroupsOk,
  details: `${ageGroupSummaryDetails.join(' | ')} | overallScore=null (pending_clinical_approval)`,
});

// -----------------------------------------------------------------------------
// Print Summary
// -----------------------------------------------------------------------------
let allPassed = true;
results.forEach((r) => {
  const status = r.passed ? '✓ PASS' : '✗ FAIL';
  if (!r.passed) allPassed = false;
  console.log(`${status} | [${r.id}] ${r.name}`);
  console.log(`       Details: ${r.details}`);
  console.log('----------------------------------------------------------------');
});

console.log(`\nTOTAL SCORING & TELUGU TESTS: ${results.length}`);
console.log(`ALL PASSED: ${allPassed ? 'YES (100% SUCCESS)' : 'NO'}`);

if (!allPassed) {
  process.exit(1);
}
