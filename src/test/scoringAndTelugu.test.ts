/**
 * Automated Verification Suite:
 * ManoSetu Explicit A/B/C/D/E (0, 25, 50, 100, 0) Scoring Engine & Complete Telugu (te) Coverage
 *
 * Verifies:
 * 1. All 401 canonical questions (400 age-bank + 1 universal safety gate) pass explicit scoring validation.
 * 2. Exact explicit mapping: A=0, B=25, C=50, D=100, E (Not observed)=0; safety gate yes=0, unsure=50, no=100.
 * 3. All 6 mandatory scoring tests:
 *    - Test 1: All A -> 0
 *    - Test 2: All B -> 25
 *    - Test 3: All C -> 50
 *    - Test 4: All D -> 100
 *    - Test 5: All E (Not observed) -> 0
 *    - Test 6: Mixed responses + unanswered handling -> exact arithmetic average
 * 4. Ascending A -> B -> C -> D -> E standardization in English and Telugu with 100% canonical ID parity.
 * 5. Complete Telugu (te) coverage: 401/401 questions, 2,002/2,002 options, zero fallbacks, 100% UI key parity.
 * 6. Language-independent scoring & end-to-end report generation across all 4 age groups (0_3, 4_5, 6_8, 9_12).
 */

import { QUESTION_BANKS_BY_AGE_GROUP, findQuestionById } from '../data/ageQuestionBanks';
import { UNIVERSAL_SAFETY_QUESTION } from '../data/questionBanks/safetyGate';
import {
  calculateScreeningScoringResult,
  getQuestionScoringConfig,
  scoreAnswerOption,
  validateAllQuestionScoringConfigs,
} from '../utils/scoringEngine';
import { EXPLICIT_ANSWER_SCORES } from '../utils/answerOrdering';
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
console.log('MANOSETU EXPLICIT A/B/C/D/E SCORING & COMPLETE TELUGU SUITE');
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
  validation.fiveOptionCount === 400 &&
  validation.fourOptionCount === 0 &&
  validation.otherOptionCount === 1 &&
  validation.byAgeGroup['0_3'] === 100 &&
  validation.byAgeGroup['4_5'] === 100 &&
  validation.byAgeGroup['6_8'] === 100 &&
  validation.byAgeGroup['9_12'] === 100 &&
  validation.byAgeGroup.universal === 1 &&
  totalCanonicalOptions === 2003 &&
  validation.errors.length === 0;

results.push({
  id: 'Scoring-1-All-401-Configs',
  name: 'All 401 canonical questions (2,003 options) pass strict A/B/C/D/E uniqueness & scoring validation',
  passed: test1Passed,
  details: `Validated: ${validation.totalQuestionsValidated}q (${totalCanonicalOptions} options) | 5-opt: ${validation.fiveOptionCount}, 4-opt: ${validation.fourOptionCount}, 3-opt: ${validation.otherOptionCount} | Errors: ${validation.errors.length}`,
});

// -----------------------------------------------------------------------------
// Test 2: Exact explicit A=0, B=25, C=50, D=100, E=0 mapping on INF-SEN-001, INF-DR-003, MS-DR-009, MS-REG-010, and safety
// -----------------------------------------------------------------------------
const q5 = findQuestionById('INF-SEN-001')!;
const cfg5 = getQuestionScoringConfig(q5)!;
const letters5 = q5.options.map((o) => o.choiceLetter).join(',');
const scores5 = q5.options.map((o) => cfg5.optionsByValue[o.value]?.score).join(',');

const qInfDr3 = findQuestionById('INF-DR-003')!;
const qMsDr9 = findQuestionById('MS-DR-009')!;
const qMsReg10 = findQuestionById('MS-REG-010')!;
const fixedItemsOk = [qInfDr3, qMsDr9, qMsReg10].every((item) => {
  const cfg = getQuestionScoringConfig(item)!;
  return (
    item.options.map((o) => o.choiceLetter).join(',') === 'A,B,C,D,E' &&
    item.options.map((o) => cfg.optionsByValue[o.value]?.score).join(',') === '0,25,50,100,0'
  );
});

const cfgSafety = getQuestionScoringConfig(UNIVERSAL_SAFETY_QUESTION)!;
const safetyOk =
  cfgSafety.optionsByValue['yes']?.score === 0 &&
  cfgSafety.optionsByValue['unsure']?.score === 50 &&
  cfgSafety.optionsByValue['no']?.score === 100;

const test2Passed =
  EXPLICIT_ANSWER_SCORES.A === 0 &&
  EXPLICIT_ANSWER_SCORES.B === 25 &&
  EXPLICIT_ANSWER_SCORES.C === 50 &&
  EXPLICIT_ANSWER_SCORES.D === 100 &&
  EXPLICIT_ANSWER_SCORES.E === 0 &&
  letters5 === 'A,B,C,D,E' &&
  scores5 === '0,25,50,100,0' &&
  fixedItemsOk &&
  safetyOk;

results.push({
  id: 'Scoring-2-Explicit-ABCDE-Scale',
  name: 'Explicit mapping A=0, B=25, C=50, D=100, E(Not observed)=0 & Safety [0,50,100] verified across all items',
  passed: test2Passed,
  details: `5-opt (${letters5}): [${scores5}] | INF-DR-003, MS-DR-009, MS-REG-010 all A,B,C,D,E=[0,25,50,100,0] | Safety: [0,50,100]`,
});

// -----------------------------------------------------------------------------
// Test 3: ALL 6 MANDATORY SCORING TESTS (All A, All B, All C, All D, All E, Mixed + Unanswered)
// -----------------------------------------------------------------------------
const commQuestions03 = QUESTION_BANKS_BY_AGE_GROUP['0_3'].domains.communication;

function buildObsForLetterMap(
  answers: Record<string, string>,
  idSuffix: string
): ObservationState {
  return {
    ageGroupId: '0_3',
    screeningDate: '2026-10-28',
    selectedDomainId: 'communication',
    selectedDomainIds: ['communication'],
    championDetails: {
      dob: '2024-06-01',
      calculatedAgeMonths: 28,
      screeningDate: '2026-10-28',
      prematurity: 'no',
      gender: 'boy',
      languages: ['English', 'Telugu'],
      otherLanguage: '',
      completedBy: 'parent',
      anonymousId: `MS-TEST-${idSuffix}`,
      ageGroupId: '0_3',
    },
    domainAnswers: answers,
    conditionalAnswers: {},
    oneImportantQuestion: '',
    isSubmitted: true,
  };
}

function selectByLetter(letter: 'A' | 'B' | 'C' | 'D' | 'E'): Record<string, string> {
  const answers: Record<string, string> = {};
  commQuestions03.forEach((q) => {
    const opt = q.options.find((o) => o.choiceLetter === letter);
    if (opt) answers[q.id] = opt.value;
  });
  return answers;
}

const allARes = calculateScreeningScoringResult(buildObsForLetterMap(selectByLetter('A'), 'ALL-A'));
const allBRes = calculateScreeningScoringResult(buildObsForLetterMap(selectByLetter('B'), 'ALL-B'));
const allCRes = calculateScreeningScoringResult(buildObsForLetterMap(selectByLetter('C'), 'ALL-C'));
const allDRes = calculateScreeningScoringResult(buildObsForLetterMap(selectByLetter('D'), 'ALL-D'));
const allERes = calculateScreeningScoringResult(buildObsForLetterMap(selectByLetter('E'), 'ALL-E'));

// Mixed: 3x D (300) + 3x C (150) + 2x B (50) + 1x A (0) + 1x E (0) = 500 / 10 = 50
const mixedPattern: Array<'A' | 'B' | 'C' | 'D' | 'E'> = [
  'D', 'D', 'D', 'C', 'C', 'C', 'B', 'B', 'A', 'E',
];
const mixedAnswers: Record<string, string> = {};
commQuestions03.forEach((q, idx) => {
  const opt = q.options.find((o) => o.choiceLetter === mixedPattern[idx]);
  if (opt) mixedAnswers[q.id] = opt.value;
});
const mixedRes = calculateScreeningScoringResult(buildObsForLetterMap(mixedAnswers, 'MIXED-10'));

// Partial (unanswered handling): 2x D (200) + 1x C (50) + 1x B (25) = 275 / 4 = 68.75 -> rounds to 69
const partialAnswers: Record<string, string> = {
  [commQuestions03[0].id]: commQuestions03[0].options.find((o) => o.choiceLetter === 'D')!.value,
  [commQuestions03[1].id]: commQuestions03[1].options.find((o) => o.choiceLetter === 'D')!.value,
  [commQuestions03[2].id]: commQuestions03[2].options.find((o) => o.choiceLetter === 'C')!.value,
  [commQuestions03[3].id]: commQuestions03[3].options.find((o) => o.choiceLetter === 'B')!.value,
};
const partialRes = calculateScreeningScoringResult(buildObsForLetterMap(partialAnswers, 'PARTIAL-4'));

const scoreA = allARes.domainSummaries[0]?.averageScore;
const scoreB = allBRes.domainSummaries[0]?.averageScore;
const scoreC = allCRes.domainSummaries[0]?.averageScore;
const scoreD = allDRes.domainSummaries[0]?.averageScore;
const scoreE = allERes.domainSummaries[0]?.averageScore;
const scoreMixed = mixedRes.domainSummaries[0]?.averageScore;
const scorePartial = partialRes.domainSummaries[0]?.averageScore;

const mandatorySixPassed =
  scoreA === 0 &&
  scoreB === 25 &&
  scoreC === 50 &&
  scoreD === 100 &&
  scoreE === 0 &&
  scoreMixed === 50 &&
  scorePartial === 69 &&
  partialRes.domainSummaries[0]?.answeredCount === 4;

results.push({
  id: 'Scoring-3-Mandatory-Six-Tests',
  name: 'All 6 mandatory scoring tests pass (All A=0, All B=25, All C=50, All D=100, All E=0, Mixed & Partial exact average)',
  passed: mandatorySixPassed,
  details: `All A=${scoreA} | All B=${scoreB} | All C=${scoreC} | All D=${scoreD} | All E=${scoreE} | Mixed(10)=${scoreMixed} | Partial(4)=${scorePartial}`,
});

// -----------------------------------------------------------------------------
// Test 4: Shorthand letter & unobserved resolution ('A'..'E', 'unobserved')
// -----------------------------------------------------------------------------
const shortA = scoreAnswerOption('INF-COM-001', 'A');
const shortB = scoreAnswerOption('INF-COM-001', 'B');
const shortC = scoreAnswerOption('INF-COM-001', 'C');
const shortD = scoreAnswerOption('INF-COM-001', 'D');
const shortE = scoreAnswerOption('INF-COM-001', 'E');
const shortUnobserved = scoreAnswerOption('INF-COM-001', 'unobserved');
const short4D = scoreAnswerOption('MS-REG-010', 'D');

const test4ShorthandPassed =
  shortA?.score === 0 &&
  shortB?.score === 25 &&
  shortC?.score === 50 &&
  shortD?.score === 100 &&
  shortE?.score === 0 &&
  shortUnobserved?.score === 0 &&
  short4D?.score === 100;

results.push({
  id: 'Scoring-4-Letter-Resolution',
  name: 'Explicit choice letters (A..E, unobserved) resolve accurately to 0/25/50/100/0 scores',
  passed: test4ShorthandPassed,
  details: `A=${shortA?.score}, B=${shortB?.score}, C=${shortC?.score}, D=${shortD?.score}, E=${shortE?.score}, unobserved=${shortUnobserved?.score}, MS-REG-010 D=${short4D?.score}`,
});

// -----------------------------------------------------------------------------
// Test 5: Complete Telugu (te) coverage & ascending A..E label order parity across all 401 questions
// -----------------------------------------------------------------------------
let teMissingQuestions = 0;
let teOptionErrors = 0;
let orderMismatchErrors = 0;
const teErrorSamples: string[] = [];

allCanonicalQuestions.forEach((q) => {
  const effectiveEn = getEffectiveQuestion(q, 'en');
  const effectiveTe = getEffectiveQuestion(q, 'te');
  if (effectiveTe.isTranslationFallback || !effectiveTe.title || effectiveTe.title.trim().length === 0) {
    teMissingQuestions++;
    if (teErrorSamples.length < 5) teErrorSamples.push(`Missing TE title: ${q.id}`);
  }
  if (effectiveTe.options.length !== q.options.length) {
    teOptionErrors++;
    if (teErrorSamples.length < 5) teErrorSamples.push(`Option count mismatch: ${q.id}`);
  }
  q.options.forEach((cOpt, idx) => {
    const enOpt = effectiveEn.options[idx];
    const tOpt = effectiveTe.options[idx];
    const localizedLabel = getLocalizedOptionLabel(q, cOpt.value, 'te');
    if (!tOpt || !tOpt.label || tOpt.label.trim().length === 0 || !localizedLabel) {
      teOptionErrors++;
      if (teErrorSamples.length < 5) teErrorSamples.push(`Missing TE option ${cOpt.value} in ${q.id}`);
    }
    if (!enOpt || !tOpt || enOpt.value !== cOpt.value || tOpt.value !== cOpt.value) {
      orderMismatchErrors++;
      if (teErrorSamples.length < 5) teErrorSamples.push(`Order mismatch ${cOpt.value} in ${q.id}`);
    }
  });
  if (q.id !== UNIVERSAL_SAFETY_QUESTION.id) {
    const enPrefixes = effectiveEn.options.map((o) => o.label.match(/^([A-E])\./)?.[1]).join(',');
    const tePrefixes = effectiveTe.options.map((o) => o.label.match(/^([A-E])\./)?.[1]).join(',');
    if (enPrefixes !== 'A,B,C,D,E' || tePrefixes !== 'A,B,C,D,E') {
      orderMismatchErrors++;
      if (teErrorSamples.length < 5) {
        teErrorSamples.push(`Prefix mismatch ${q.id} (EN=${enPrefixes}, TE=${tePrefixes})`);
      }
    }
  }
});

const manifest = getTranslationCoverageManifest();
const teManifest = manifest.coverageByLanguage.te;
const test5Passed =
  teMissingQuestions === 0 &&
  teOptionErrors === 0 &&
  orderMismatchErrors === 0 &&
  teManifest.translatedQuestionsCount === 401 &&
  teManifest.coveragePercentage === 100;

results.push({
  id: 'Telugu-5-Complete-401-Questions',
  name: 'Telugu (te) covers 401/401 questions & 2,003 options with exact A-E prefixes & zero fallbacks',
  passed: test5Passed,
  details: test5Passed
    ? `401/401 questions & 2,003/2,003 options translated in Telugu with 100% EN/TE A,B,C,D,E parity`
    : `Missing Qs: ${teMissingQuestions}, Option errors: ${teOptionErrors}, Order mismatches: ${orderMismatchErrors}, Samples: ${teErrorSamples.join('; ')}`,
});

// -----------------------------------------------------------------------------
// Test 6: Telugu UI dictionary parity & language registry status
// -----------------------------------------------------------------------------
const enKeys = Object.keys(translations.en);
const teDict = translations.te;
const missingUiKeys = enKeys.filter((k) => !teDict[k] || teDict[k].trim().length === 0);
const teLangEntry = SUPPORTED_LANGUAGES.find((l) => l.code === 'te');

const test6Passed =
  missingUiKeys.length === 0 &&
  teLangEntry?.status === 'available' &&
  teLangEntry?.direction === 'ltr' &&
  teLangEntry?.nativeLabel === 'తెలుగు';

results.push({
  id: 'Telugu-6-UI-Dictionary-Parity',
  name: 'Telugu UI dictionary has 100% key parity with English and status is available (LTR)',
  passed: test6Passed,
  details: test6Passed
    ? `All ${enKeys.length} UI translation keys present in Telugu; status=${teLangEntry?.status}, nativeLabel=${teLangEntry?.nativeLabel}`
    : `Missing UI keys (${missingUiKeys.length}): ${missingUiKeys.slice(0, 5).join(', ')}`,
});

// -----------------------------------------------------------------------------
// Test 7: Language-independent scoring & personalized report across all 4 age groups
// -----------------------------------------------------------------------------
const ageGroupTestCases: Array<{
  ageGroupId: AgeGroupId;
  dob: string;
  questionIds: [string, string];
  letters: ['A' | 'B' | 'C' | 'D' | 'E', 'A' | 'B' | 'C' | 'D' | 'E'];
  expectedDomainAvg: number;
}> = [
  {
    ageGroupId: '0_3',
    dob: '2024-06-01',
    questionIds: ['INF-COM-001', 'INF-COM-002'],
    letters: ['D', 'C'], // (100 + 50) / 2 = 75
    expectedDomainAvg: 75,
  },
  {
    ageGroupId: '4_5',
    dob: '2022-02-01',
    questionIds: ['LKG-COM-001', 'LKG-COM-002'],
    letters: ['C', 'B'], // (50 + 25) / 2 = 37.5 -> 38
    expectedDomainAvg: 38,
  },
  {
    ageGroupId: '6_8',
    dob: '2019-06-01',
    questionIds: ['SCH-COM-001', 'SCH-COM-002'],
    letters: ['D', 'D'], // (100 + 100) / 2 = 100
    expectedDomainAvg: 100,
  },
  {
    ageGroupId: '9_12',
    dob: '2016-06-01',
    questionIds: ['MS-COM-001', 'MS-COM-002'],
    letters: ['B', 'A'], // (25 + 0) / 2 = 12.5 -> 13
    expectedDomainAvg: 13,
  },
];

let allAgeGroupsOk = true;
const ageGroupSummaryDetails: string[] = [];

ageGroupTestCases.forEach((tc) => {
  const sampleAnswers: Record<string, string> = { safety_skill_loss: 'no' };
  tc.questionIds.forEach((qId, idx) => {
    const q = findQuestionById(qId)!;
    const opt = q.options.find((o) => o.choiceLetter === tc.letters[idx])!;
    sampleAnswers[qId] = opt.value;
  });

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
    selectedDomainId: 'communication',
    selectedDomainIds: ['communication'],
    domainAnswers: sampleAnswers,
    conditionalAnswers: {},
    oneImportantQuestion: 'Testing language-independent scoring',
    isSubmitted: true,
  };

  const scoring1 = calculateScreeningScoringResult(obs);
  const scoring2 = calculateScreeningScoringResult({ ...obs });
  const outcome = generateParentOutcomeReport(obs);
  const commSummary = scoring1.domainSummaries.find((d) => d.domainId === 'communication');
  const detReportEn = generateSafeDeterministicReport(
    outcome,
    'en',
    'Communication & Speech',
    commSummary?.averageScore
  );
  const detReportTe = generateSafeDeterministicReport(
    outcome,
    'te',
    'సంభాషణ & మాటలు',
    commSummary?.averageScore
  );

  const stripTimestamps = (value: unknown) =>
    JSON.stringify(value, (key, val) =>
      key === 'scoredAt' || key === 'computedAt' ? undefined : val
    );

  const identical =
    stripTimestamps(scoring1.domainSummaries) === stripTimestamps(scoring2.domainSummaries) &&
    scoring1.safetyGateScore?.score === scoring2.safetyGateScore?.score;

  const groupValid =
    identical &&
    commSummary?.averageScore === tc.expectedDomainAvg &&
    scoring1.overallScore === null &&
    scoring1.overallAggregationStatus === 'pending_clinical_approval' &&
    detReportEn.executiveSummary.length > 30 &&
    detReportTe.executiveSummary.length > 30;

  if (!groupValid) allAgeGroupsOk = false;
  ageGroupSummaryDetails.push(`${tc.ageGroupId}:avg=${commSummary?.averageScore}`);
});

results.push({
  id: 'Scoring-7-EndToEnd-All-AgeGroups',
  name: 'End-to-end explicit scoring & bilingual report generation works across all 4 age groups',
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
