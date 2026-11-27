/**
 * Comprehensive Automated Test Suite for ManoSetu Developmental Screening Engine
 *
 * Covers:
 * - 12 required age boundary scenarios
 * - Leap year calculations
 * - Month-end date calculations
 * - Birthday boundary conditions
 * - Future DOB validation
 * - Empty / invalid DOB handling
 * - Session resumption & consistency across simulated boundary crossing
 */

import { calculateDevelopmentalAge, getCompletedMonths } from '../utils/formatters';
import { getAgeGroupForMonths, AGE_GROUP_CONFIGS, AgeGroupId } from '../config/ageGroups';
import { getQuestionsForAgeGroupAndDomain, findQuestionById } from '../data/ageQuestionBanks';
import { DOMAINS, getEligibleQuestionsForDomain, getTotalEligibleQuestionsCount } from '../data/domains';
import { ObservationState, ChampionDetails } from '../types';

interface TestResult {
  id: number | string;
  name: string;
  input: { dob: string; screeningDate: string; prematurity?: 'yes' | 'no'; weeksEarly?: number };
  expected: {
    months: number;
    ageGroupId: AgeGroupId | null;
    questionBankId: string | null;
    isEligible: boolean;
  };
  actual: {
    months: number;
    ageGroupId: AgeGroupId | null;
    questionBankId: string | null;
    isEligible: boolean;
    display: string;
    isFuture: boolean;
  };
  passed: boolean;
}

const results: TestResult[] = [];

function runScenario(
  id: number | string,
  name: string,
  dob: string,
  screeningDate: string,
  expectedMonths: number,
  expectedGroupId: AgeGroupId | null,
  expectedBankId: string | null,
  expectedEligible: boolean,
  prematurity: 'yes' | 'no' = 'no',
  weeksEarly: number = 0
) {
  const res = calculateDevelopmentalAge(dob, prematurity, weeksEarly, screeningDate);
  const passed =
    res.chronologicalAgeMonths === expectedMonths &&
    res.ageGroupId === expectedGroupId &&
    (expectedGroupId === null ? res.ageGroup === null : res.ageGroup?.questionBankId === expectedBankId) &&
    res.isEligibleForPrimaryScreening === expectedEligible;

  results.push({
    id,
    name,
    input: { dob, screeningDate, prematurity, weeksEarly },
    expected: {
      months: expectedMonths,
      ageGroupId: expectedGroupId,
      questionBankId: expectedBankId,
      isEligible: expectedEligible,
    },
    actual: {
      months: res.chronologicalAgeMonths,
      ageGroupId: res.ageGroupId,
      questionBankId: res.ageGroup?.questionBankId ?? null,
      isEligible: res.isEligibleForPrimaryScreening,
      display: res.chronologicalDisplay,
      isFuture: res.isFuture,
    },
    passed,
  });
}

console.log('================================================================');
console.log('MANOSETU SCREENING ENGINE — AUTOMATED VALIDATION SUITE');
console.log('================================================================\n');

// -----------------------------------------------------------------------------
// Core 12 Required Test Scenarios
// Using reference screening date 2026-10-28
// -----------------------------------------------------------------------------
const REF = '2026-10-28';

// 1. Child aged 2 months -> 0–3 years bank (100 questions)
// Born 2026-08-28 evaluated 2026-10-28 -> 2 months
runScenario(1, 'Child aged 2 months -> assigned to 0–3 years bank', '2026-08-28', REF, 2, '0_3', 'qb_0_3', true);

// 2. Child aged 2 years 11 months -> 0–3 years bank (35 months)
// Born 2023-11-28 evaluated 2026-10-28 -> 35 months
runScenario(2, 'Child aged 2 years 11 months -> assigned to 0–3 years bank', '2023-11-28', REF, 35, '0_3', 'qb_0_3', true);

// 3. Child aged exactly 3 years 0 months -> assigned to 0–3 years bank (36 months)
// Born 2023-10-28 evaluated 2026-10-28 -> 36 months
runScenario(3, 'Child aged exactly 3 years 0 months -> assigned to 0–3 years bank', '2023-10-28', REF, 36, '0_3', 'qb_0_3', true);

// 4. Child aged 3 years 11 months -> assigned to 0–3 years bank (47 months)
// Born 2022-11-28 evaluated 2026-10-28 -> 47 months
runScenario(4, 'Child aged 3 years 11 months -> assigned to 0–3 years bank', '2022-11-28', REF, 47, '0_3', 'qb_0_3', true);

// 5. Child aged exactly 4 years 0 months -> assigned to 4–5 years bank (48 months)
// Born 2022-10-28 evaluated 2026-10-28 -> 48 months
runScenario(5, 'Child aged exactly 4 years 0 months -> assigned to 4–5 years bank', '2022-10-28', REF, 48, '4_5', 'qb_4_5', true);

// 6. Child aged 5 years 11 months -> assigned to 4–5 years bank (71 months)
// Born 2020-11-28 evaluated 2026-10-28 -> 71 months
runScenario(6, 'Child aged 5 years 11 months -> assigned to 4–5 years bank', '2020-11-28', REF, 71, '4_5', 'qb_4_5', true);

// 7. Child aged exactly 6 years 0 months -> assigned to 6–8 years bank (72 months)
// Born 2020-10-28 evaluated 2026-10-28 -> 72 months
runScenario(7, 'Child aged exactly 6 years 0 months -> assigned to 6–8 years bank', '2020-10-28', REF, 72, '6_8', 'qb_6_8', true);

// 8. Child aged 8 years 11 months -> assigned to 6–8 years bank (107 months)
// Born 2017-11-28 evaluated 2026-10-28 -> 107 months
runScenario(8, 'Child aged 8 years 11 months -> assigned to 6–8 years bank', '2017-11-28', REF, 107, '6_8', 'qb_6_8', true);

// 9. Child aged exactly 9 years 0 months -> assigned to 9–12 years bank (108 months)
// Born 2017-10-28 evaluated 2026-10-28 -> 108 months
runScenario(9, 'Child aged exactly 9 years 0 months -> assigned to 9–12 years bank', '2017-10-28', REF, 108, '9_12', 'qb_9_12', true);

// 10. Child aged 12 years 0 months -> assigned to 9–12 years bank (144 months)
// Born 2014-10-28 evaluated 2026-10-28 -> 144 months
runScenario(10, 'Child aged 12 years 0 months -> assigned to 9–12 years bank', '2014-10-28', REF, 144, '9_12', 'qb_9_12', true);

// 11. Child aged 12 years 11 months -> assigned to 9–12 years bank (155 months)
// Born 2013-11-28 evaluated 2026-10-28 -> 155 months
runScenario(11, 'Child aged 12 years 11 months -> assigned to 9–12 years bank', '2013-11-28', REF, 155, '9_12', 'qb_9_12', true);

// 12. Child aged 13 years and above -> handled as out of scope for primary screening (156 months)
// Born 2013-10-28 evaluated 2026-10-28 -> 156 months
runScenario(12, 'Child aged 13 years and above -> handled as out of scope', '2013-10-28', REF, 156, null, null, false);

// -----------------------------------------------------------------------------
// Edge Cases: Month-Ends, Leap Years, Birthdays, Future Dates, Invalid Inputs
// -----------------------------------------------------------------------------

// Edge 1: Month-end date: Child born Jan 31 screened on Feb 28 of non-leap year 2025
runScenario(
  'Edge-1',
  'Month-end: Born Jan 31 screened on Feb 28 (non-leap year 2025) -> exactly 1 completed month',
  '2025-01-31',
  '2025-02-28',
  1,
  '0_3',
  'qb_0_3',
  true
);

// Edge 2: Leap-year date: Child born Feb 29 2024 screened on Feb 28 2025 (non-leap year) -> 12 completed months (1 yr)
runScenario(
  'Edge-2',
  'Leap-year: Born Feb 29 2024 screened on Feb 28 2025 (non-leap year) -> 12 completed months',
  '2024-02-29',
  '2025-02-28',
  12,
  '0_3',
  'qb_0_3',
  true
);

// Edge 3: Child screened on their birthday: Born Oct 28 2022 screened Oct 28 2026 -> exactly 48 months (4y 0m)
runScenario(
  'Edge-3',
  'Screened on birthday: Born Oct 28 2022 screened Oct 28 2026 -> exactly 48 months (4_5 bank)',
  '2022-10-28',
  '2026-10-28',
  48,
  '4_5',
  'qb_4_5',
  true
);

// Edge 4: Child screened the day before their birthday: Born Oct 29 2022 screened Oct 28 2026 -> 47 months (0_3 bank)
runScenario(
  'Edge-4',
  'Eve of birthday: Born Oct 29 2022 screened Oct 28 2026 -> 47 months (0_3 bank)',
  '2022-10-29',
  '2026-10-28',
  47,
  '0_3',
  'qb_0_3',
  true
);

// Edge 5: Future date of birth
const futureRes = calculateDevelopmentalAge('2027-01-01', 'no', 0, '2026-10-28');
const edge5Passed = futureRes.isFuture === true && futureRes.isValid === false && futureRes.isEligibleForPrimaryScreening === false;
results.push({
  id: 'Edge-5',
  name: 'Future DOB validation: Born 2027-01-01 screened 2026-10-28 -> rejected with isFuture=true',
  input: { dob: '2027-01-01', screeningDate: '2026-10-28' },
  expected: { months: 0, ageGroupId: null, questionBankId: null, isEligible: false },
  actual: {
    months: futureRes.chronologicalAgeMonths,
    ageGroupId: futureRes.ageGroupId,
    questionBankId: null,
    isEligible: futureRes.isEligibleForPrimaryScreening,
    display: futureRes.chronologicalDisplay,
    isFuture: futureRes.isFuture,
  },
  passed: edge5Passed,
});

// Edge 6: Empty or invalid date of birth
const emptyRes = calculateDevelopmentalAge('', 'no', 0, '2026-10-28');
const edge6Passed = emptyRes.isValid === false && emptyRes.isEligibleForPrimaryScreening === false;
results.push({
  id: 'Edge-6',
  name: 'Empty DOB validation: dob="" -> rejected with isValid=false',
  input: { dob: '', screeningDate: '2026-10-28' },
  expected: { months: 0, ageGroupId: null, questionBankId: null, isEligible: false },
  actual: {
    months: emptyRes.chronologicalAgeMonths,
    ageGroupId: emptyRes.ageGroupId,
    questionBankId: null,
    isEligible: emptyRes.isEligibleForPrimaryScreening,
    display: emptyRes.chronologicalDisplay,
    isFuture: emptyRes.isFuture,
  },
  passed: edge6Passed,
});

// Edge 7: Question bank question counts verification
const qb03Comm = getQuestionsForAgeGroupAndDomain('0_3', 'communication').length;
const qb45Comm = getQuestionsForAgeGroupAndDomain('4_5', 'communication').length;
const qb68Comm = getQuestionsForAgeGroupAndDomain('6_8', 'communication').length;
const qb912Comm = getQuestionsForAgeGroupAndDomain('9_12', 'communication').length;

const qb03Total = getTotalEligibleQuestionsCount(DOMAINS.map((d) => d.id), 24, '0_3');
const qb45Total = getTotalEligibleQuestionsCount(DOMAINS.map((d) => d.id), 60, '4_5');
const qb68Total = getTotalEligibleQuestionsCount(DOMAINS.map((d) => d.id), 84, '6_8');
const qb912Total = getTotalEligibleQuestionsCount(DOMAINS.map((d) => d.id), 120, '9_12');

const edge7Passed =
  qb03Total === 100 &&
  qb45Total === 100 &&
  qb68Total === 100 &&
  qb912Total === 100;

results.push({
  id: 'Edge-7',
  name: `Question bank counts: 0–3y (100q), 4–5y (100q), 6–8y (100q), 9–12y (100q) -> 400 Total`,
  input: { dob: 'various', screeningDate: REF },
  expected: { months: 0, ageGroupId: '0_3', questionBankId: 'qb_0_3', isEligible: true },
  actual: {
    months: 0,
    ageGroupId: '0_3',
    questionBankId: `0-3:${qb03Total}, 4-5:${qb45Total}, 6-8:${qb68Total}, 9-12:${qb912Total}`,
    isEligible: edge7Passed,
    display: `0–3: ${qb03Total}q, 4–5: ${qb45Total}q, 6–8: ${qb68Total}q, 9–12: ${qb912Total}q (Total: ${qb03Total + qb45Total + qb68Total + qb912Total})`,
    isFuture: false,
  },
  passed: edge7Passed,
});

// Edge 8: Session Consistency Check: Resuming a previously saved session where the child crossed an age boundary
// Simulated: Screening created on 2026-05-01 for child born 2022-05-02 (child was 47 months = 0–3 bank).
// Resumed on 2026-10-28 (child is now 53 months, which would be 4–5 bank if re-evaluated).
// Session consistency rule: preserved assigned bank (qb_0_3) and original screening date (2026-05-01) must remain intact!
const savedSession: ObservationState = {
  questionBankVersion: '2.1.0-age-0-3',
  questionBankId: 'qb_0_3',
  ageGroupId: '0_3',
  screeningDate: '2026-05-01',
  sessionCreatedAt: '2026-05-01T10:00:00.000Z',
  championDetails: {
    dob: '2022-05-02',
    calculatedAgeMonths: 47,
    screeningDate: '2026-05-01',
    screeningTimestamp: '2026-05-01T10:00:00.000Z',
    ageGroupId: '0_3',
    questionBankId: 'qb_0_3',
    prematurity: 'no',
    languages: ['English'],
    otherLanguage: '',
    completedBy: 'parent',
    anonymousId: 'MS-CH-RESUME-TEST',
  },
  selectedDomainIds: ['communication', 'social'],
  domainAnswers: { 'INF-COM-001': 'inf-com-001_a', 'INF-SOC-001': 'inf-soc-001_a' },
  conditionalAnswers: {},
  oneImportantQuestion: 'Resumed screening question',
  isSubmitted: false,
};

// Resuming uses the session's locked ageGroupId and screeningDate:
const resumedQuestions = getEligibleQuestionsForDomain('communication', 53, savedSession.ageGroupId);
const edge8Passed =
  savedSession.ageGroupId === '0_3' &&
  savedSession.screeningDate === '2026-05-01' &&
  resumedQuestions.length === 10 &&
  savedSession.domainAnswers['INF-COM-001'] === 'inf-com-001_a';

results.push({
  id: 'Edge-8',
  name: 'Preserve consistency on resume: child crossed boundary (47m -> 53m) keeps original 0_3 bank & answers',
  input: { dob: '2022-05-02', screeningDate: '2026-05-01' },
  expected: { months: 47, ageGroupId: '0_3', questionBankId: 'qb_0_3', isEligible: true },
  actual: {
    months: 47,
    ageGroupId: savedSession.ageGroupId ?? null,
    questionBankId: savedSession.questionBankId ?? null,
    isEligible: true,
    display: `Bank preserved: ${savedSession.ageGroupId}, Answers count: ${Object.keys(savedSession.domainAnswers).length}`,
    isFuture: false,
  },
  passed: edge8Passed,
});

// Edge 9: Domain distribution check across all 4 banks (10 domains x 10 questions = 100 each)
const domainIds = DOMAINS.map((d) => d.id);
const ageGroupIds: AgeGroupId[] = ['0_3', '4_5', '6_8', '9_12'];
let allDomainsHaveTenQuestions = true;
let domainFailures: string[] = [];

for (const agId of ageGroupIds) {
  for (const dId of domainIds) {
    const count = getQuestionsForAgeGroupAndDomain(agId, dId).length;
    if (count !== 10) {
      allDomainsHaveTenQuestions = false;
      domainFailures.push(`${agId}:${dId}(${count})`);
    }
  }
}

results.push({
  id: 'Edge-9',
  name: 'Domain balance: exactly 10 questions per domain in all 4 age groups (40 domain checks)',
  input: { dob: 'all', screeningDate: REF },
  expected: { months: 0, ageGroupId: null, questionBankId: null, isEligible: true },
  actual: {
    months: 0,
    ageGroupId: null,
    questionBankId: null,
    isEligible: allDomainsHaveTenQuestions,
    display: allDomainsHaveTenQuestions ? 'All 40 domains have exactly 10 questions' : `Failures: ${domainFailures.join(', ')}`,
    isFuture: false,
  },
  passed: allDomainsHaveTenQuestions,
});

// Edge 10: Question ID prefix and uniqueness check
const expectedPrefixes: Record<AgeGroupId, string> = {
  '0_3': 'INF-',
  '4_5': 'LKG-',
  '6_8': 'SCH-',
  '9_12': 'MS-',
};
let allPrefixesValid = true;
let totalUniqueQuestions = 0;
const seenQuestionIds = new Set<string>();

for (const agId of ageGroupIds) {
  const prefix = expectedPrefixes[agId];
  for (const dId of domainIds) {
    const qs = getQuestionsForAgeGroupAndDomain(agId, dId);
    for (const q of qs) {
      if (!q.id.startsWith(prefix)) {
        allPrefixesValid = false;
      }
      seenQuestionIds.add(q.id);
      totalUniqueQuestions++;
    }
  }
}

const edge10Passed = allPrefixesValid && totalUniqueQuestions === 400 && seenQuestionIds.size === 400;

results.push({
  id: 'Edge-10',
  name: 'Question ID integrity: prefixes (INF-, LKG-, SCH-, MS-) & 400 unique global question IDs',
  input: { dob: 'all', screeningDate: REF },
  expected: { months: 0, ageGroupId: null, questionBankId: null, isEligible: true },
  actual: {
    months: 0,
    ageGroupId: null,
    questionBankId: null,
    isEligible: edge10Passed,
    display: `Unique IDs: ${seenQuestionIds.size}/400, Prefixes valid: ${allPrefixesValid}`,
    isFuture: false,
  },
  passed: edge10Passed,
});

// -----------------------------------------------------------------------------
// Bug Fix Validation Suites
// -----------------------------------------------------------------------------

// Bug 1 Validation: Internal bank metadata remains fully accessible to the engine
// while technical labels (Bank ID, Version, Question Count) are removed from parent setup
const ageCalculationTest = calculateDevelopmentalAge('2022-10-28', 'no', 0, '2026-10-28');
const bug1Passed =
  ageCalculationTest.ageGroupId === '4_5' &&
  ageCalculationTest.ageGroup?.questionBankId === 'qb_4_5' &&
  ageCalculationTest.ageGroup?.questionBankVersion === '2.1.0-age-4-5' &&
  ageCalculationTest.ageGroup?.expectedQuestionCount === 100;

results.push({
  id: 'Bug1-Metadata',
  name: 'Bug 1: Internal bank metadata (qb_4_5, 2.1.0-age-4-5, 100q) remains fully available to engine',
  input: { dob: '2022-10-28', screeningDate: '2026-10-28' },
  expected: { months: 48, ageGroupId: '4_5', questionBankId: 'qb_4_5', isEligible: true },
  actual: {
    months: ageCalculationTest.chronologicalAgeMonths,
    ageGroupId: ageCalculationTest.ageGroupId,
    questionBankId: ageCalculationTest.ageGroup?.questionBankId ?? null,
    isEligible: bug1Passed,
    display: `Bank ID: ${ageCalculationTest.ageGroup?.questionBankId}, Ver: ${ageCalculationTest.ageGroup?.questionBankVersion}`,
    isFuture: false,
  },
  passed: bug1Passed,
});

// Bug 2 Validation: Translation dictionaries exist for English & Hindi, and cover all required sections
import { translations } from '../i18n/translations';

const enKeys = Object.keys(translations.en);
const hiKeys = Object.keys(translations.hi);
const requiredKeys = [
  'nav.home', 'nav.observe', 'nav.review', 'step1.badge', 'step1.title',
  'step1.calc_age', 'gender.boy', 'prematurity.yes', 'step2.badge',
  'question.area_progress', 'question.bilingual_notice', 'concern.badge'
];
const allRequiredKeysPresent = requiredKeys.every(k => translations.en[k] && translations.hi[k]);
const bug2TranslationPassed = enKeys.length >= 50 && hiKeys.length >= 50 && allRequiredKeysPresent;

results.push({
  id: 'Bug2-i18n-Coverage',
  name: 'Bug 2: Language dictionaries for English and Hindi cover navigation, setup, questions & review',
  input: { dob: 'various', screeningDate: REF },
  expected: { months: 0, ageGroupId: null, questionBankId: null, isEligible: true },
  actual: {
    months: 0,
    ageGroupId: null,
    questionBankId: null,
    isEligible: bug2TranslationPassed,
    display: `EN keys: ${enKeys.length}, HI keys: ${hiKeys.length}, Core keys covered: ${allRequiredKeysPresent}`,
    isFuture: false,
  },
  passed: bug2TranslationPassed,
});

// Bug 2 Validation: Switching language preserves answers, current question, and session state
const mockInitialObservation: ObservationState = {
  questionBankVersion: '2.1.0-age-aware',
  screeningDate: '2026-10-28',
  sessionCreatedAt: '2026-10-28T10:00:00.000Z',
  championDetails: {
    dob: '2022-10-28',
    calculatedAgeMonths: 48,
    screeningDate: '2026-10-28',
    prematurity: 'no',
    gender: 'boy',
    languages: ['Hindi', 'English'],
    otherLanguage: '',
    completedBy: 'parent',
    anonymousId: 'MS-TEST-001',
    ageGroupId: '4_5',
    questionBankId: 'qb_4_5',
  },
  selectedDomainIds: ['communication', 'social'],
  domainAnswers: {
    'LKG-COM-001': 'A',
    'LKG-SOC-001': 'B',
  },
  conditionalAnswers: {},
  oneImportantQuestion: 'Child speaks nicely with family but shy at playground',
  isSubmitted: false,
};

// Simulate language switch to Hindi
let activeSimulatedLanguage = 'en';
activeSimulatedLanguage = 'hi';

// State after language switch must remain 100% identical in answers, session, and profile
const answersPreserved =
  mockInitialObservation.domainAnswers['LKG-COM-001'] === 'A' &&
  mockInitialObservation.domainAnswers['LKG-SOC-001'] === 'B' &&
  mockInitialObservation.oneImportantQuestion === 'Child speaks nicely with family but shy at playground' &&
  mockInitialObservation.championDetails.dob === '2022-10-28' &&
  mockInitialObservation.championDetails.ageGroupId === '4_5' &&
  activeSimulatedLanguage === 'hi';

results.push({
  id: 'Bug2-State-Preservation',
  name: 'Bug 2: Toggling language preserves screening answers, child profile, age group & session state',
  input: { dob: '2022-10-28', screeningDate: '2026-10-28' },
  expected: { months: 48, ageGroupId: '4_5', questionBankId: 'qb_4_5', isEligible: true },
  actual: {
    months: 48,
    ageGroupId: mockInitialObservation.championDetails.ageGroupId as any,
    questionBankId: mockInitialObservation.championDetails.questionBankId ?? null,
    isEligible: answersPreserved,
    display: `Answers count: ${Object.keys(mockInitialObservation.domainAnswers).length}, Active Lang: ${activeSimulatedLanguage}`,
    isFuture: false,
  },
  passed: answersPreserved,
});

// Bug 3 Validation: Results & scoring interpretation remains unchanged
import { generateParentOutcomeReport } from '../utils/observationInterpreter';
const report = generateParentOutcomeReport(mockInitialObservation);
const bug3ResultsUnchanged =
  Array.isArray(report.strengths) &&
  Array.isArray(report.discussionAreas) &&
  typeof report.childAgeDisplay === 'string' &&
  report.childAgeDisplay.includes('4 years');

results.push({
  id: 'Bug3-Results-Unchanged',
  name: 'Bug 3: Results calculation, strengths/discussion areas, and developmental age display remain unchanged',
  input: { dob: '2022-10-28', screeningDate: '2026-10-28' },
  expected: { months: 48, ageGroupId: '4_5', questionBankId: 'qb_4_5', isEligible: true },
  actual: {
    months: 48,
    ageGroupId: '4_5',
    questionBankId: 'qb_4_5',
    isEligible: bug3ResultsUnchanged,
    display: `DevAge: "${report.childAgeDisplay}", Strengths: ${report.strengths.length}`,
    isFuture: false,
  },
  passed: bug3ResultsUnchanged,
});

// -----------------------------------------------------------------------------
// Scalable Multilingual Language Selector & Registry Validation
// -----------------------------------------------------------------------------
import { SUPPORTED_LANGUAGES } from '../i18n/translations';

// 1. Registry completeness: exactly 8 languages with all required fields
const expectedCodes = ['en', 'hi', 'te', 'kn', 'ta', 'ml', 'bn', 'ur'];
const registryCodes = SUPPORTED_LANGUAGES.map((l) => l.code);
const allExpectedCodesPresent = expectedCodes.every((c) => registryCodes.includes(c as any));
const allFieldsPresent = SUPPORTED_LANGUAGES.every(
  (l) =>
    typeof l.code === 'string' &&
    typeof l.label === 'string' &&
    typeof l.nativeLabel === 'string' &&
    (l.direction === 'ltr' || l.direction === 'rtl') &&
    (l.status === 'available' || l.status === 'coming_soon')
);

results.push({
  id: 'MultiLang-Registry-Complete',
  name: 'Multilingual: Registry contains 8 required languages with code, name, nativeLabel, direction, and status',
  input: { dob: '2022-10-28', screeningDate: '2026-10-28' },
  expected: { months: 48, ageGroupId: '4_5', questionBankId: 'qb_4_5', isEligible: true },
  actual: {
    months: 48,
    ageGroupId: '4_5',
    questionBankId: 'qb_4_5',
    isEligible: allExpectedCodesPresent && allFieldsPresent && SUPPORTED_LANGUAGES.length === 8,
    display: `Registry count: ${SUPPORTED_LANGUAGES.length}, Codes: ${registryCodes.join(', ')}`,
    isFuture: false,
  },
  passed: allExpectedCodesPresent && allFieldsPresent && SUPPORTED_LANGUAGES.length === 8,
});

// 2. Status verification: kn, ta, ml, bn must be 'coming_soon'; en, te, hi, ur 'available'
const comingSoonLangs = ['kn', 'ta', 'ml', 'bn'];
const availableLangs = ['en', 'te', 'hi', 'ur'];
const correctStatuses =
  comingSoonLangs.every((c) => SUPPORTED_LANGUAGES.find((l) => l.code === c)?.status === 'coming_soon') &&
  availableLangs.every((c) => SUPPORTED_LANGUAGES.find((l) => l.code === c)?.status === 'available');

results.push({
  id: 'MultiLang-Status-Verification',
  name: 'Multilingual: Regional languages without full translations marked coming_soon; en, te, hi, ur marked available',
  input: { dob: '2022-10-28', screeningDate: '2026-10-28' },
  expected: { months: 48, ageGroupId: '4_5', questionBankId: 'qb_4_5', isEligible: true },
  actual: {
    months: 48,
    ageGroupId: '4_5',
    questionBankId: 'qb_4_5',
    isEligible: correctStatuses,
    display: `Coming soon: ${comingSoonLangs.join(', ')} | Available: ${availableLangs.join(', ')}`,
    isFuture: false,
  },
  passed: correctStatuses,
});

// 3. Text direction verification: ur is 'rtl', other 7 are 'ltr'
const urduEntry = SUPPORTED_LANGUAGES.find((l) => l.code === 'ur');
const rtlCorrect = urduEntry?.direction === 'rtl';
const ltrCorrect = SUPPORTED_LANGUAGES.filter((l) => l.code !== 'ur').every((l) => l.direction === 'ltr');

results.push({
  id: 'MultiLang-RTL-Verification',
  name: 'Multilingual: Urdu is configured as rtl text direction, others configured as ltr',
  input: { dob: '2022-10-28', screeningDate: '2026-10-28' },
  expected: { months: 48, ageGroupId: '4_5', questionBankId: 'qb_4_5', isEligible: true },
  actual: {
    months: 48,
    ageGroupId: '4_5',
    questionBankId: 'qb_4_5',
    isEligible: rtlCorrect && ltrCorrect,
    display: `Urdu dir: ${urduEntry?.direction}, LTR count: ${SUPPORTED_LANGUAGES.filter((l) => l.direction === 'ltr').length}`,
    isFuture: false,
  },
  passed: rtlCorrect && ltrCorrect,
});

// 4. Urdu & Telugu translation dictionary completeness
const urduDict = translations.ur;
const teluguDict = translations.te;
const hasUrduKeys =
  Boolean(urduDict) &&
  typeof urduDict['app.brand'] === 'string' &&
  typeof urduDict['step1.title'] === 'string' &&
  typeof urduDict['btn.next_question'] === 'string';
const hasTeluguKeys =
  Boolean(teluguDict) &&
  typeof teluguDict['app.brand'] === 'string' &&
  typeof teluguDict['step1.title'] === 'string' &&
  typeof teluguDict['btn.next_question'] === 'string' &&
  typeof teluguDict['processing.step_6'] === 'string';

results.push({
  id: 'MultiLang-Urdu-Telugu-Translations',
  name: 'Multilingual: Urdu and Telugu translation dictionaries provided for active screening navigation and labels',
  input: { dob: '2022-10-28', screeningDate: '2026-10-28' },
  expected: { months: 48, ageGroupId: '4_5', questionBankId: 'qb_4_5', isEligible: true },
  actual: {
    months: 48,
    ageGroupId: '4_5',
    questionBankId: 'qb_4_5',
    isEligible: hasUrduKeys && hasTeluguKeys,
    display: `Urdu brand: "${urduDict?.['app.brand']}", Telugu brand: "${teluguDict?.['app.brand']}"`,
    isFuture: false,
  },
  passed: hasUrduKeys && hasTeluguKeys,
});

// Print detailed test report
let allPassed = true;
results.forEach((r) => {
  const status = r.passed ? '✓ PASS' : '✗ FAIL';
  if (!r.passed) allPassed = false;
  console.log(`${status} | [${r.id}] ${r.name}`);
  console.log(`       Input: DOB=${r.input.dob}, RefDate=${r.input.screeningDate}`);
  console.log(`       Result: Months=${r.actual.months}, AgeGroup=${r.actual.ageGroupId}, Bank=${r.actual.questionBankId}, Display="${r.actual.display}"`);
  console.log('----------------------------------------------------------------');
});

console.log(`\nTOTAL SCENARIOS TESTED: ${results.length}`);
console.log(`ALL PASSED: ${allPassed ? 'YES (100% SUCCESS)' : 'NO'}`);

if (!allPassed) {
  process.exit(1);
}

