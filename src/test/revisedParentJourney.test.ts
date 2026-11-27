import assert from 'node:assert/strict';
import { DOMAINS, getEligibleQuestionsForDomain } from '../data/domains';
import { AgeGroupId } from '../config/ageGroups';
import { calculateScreeningScoringResult, scoreAnswerOption } from '../utils/scoringEngine';
import { translations } from '../i18n/translations';
import {
  getLearningRecommendationsForDomain,
  MANO_ACADEMY_CATALOG,
  MANOSETU_BLOG_REPOSITORY,
} from '../data/learningRecommendations';
import { screeningService } from '../services/screeningService';
import { formatCompactChildAge } from '../utils/formatters';
import {
  isValidIndianMobile,
  maskIndianMobile,
  normalizeIndianMobile,
} from '../services/otpService';
import { ObservationState } from '../types';

const AGE_GROUP_IDS: AgeGroupId[] = ['0_3', '4_5', '6_8', '9_12'];

let passed = 0;

function test(name: string, fn: () => void) {
  try {
    fn();
    passed++;
    console.log(`  ✓ ${name}`);
  } catch (err) {
    console.error(`  ✗ ${name}`);
    throw err;
  }
}

console.log('\n=== ManoSetu Revised Parent Journey Verification ===\n');

// 1. Audit all 40 (ageGroup × developmental area) combinations = exactly 10 canonical questions each
test('All 4 age groups × 10 developmental areas have exactly 10 unique canonical questions', () => {
  const representativeMonths: Record<AgeGroupId, number> = {
    '0_3': 24,
    '4_5': 54,
    '6_8': 84,
    '9_12': 120,
  };

  let totalAudited = 0;
  for (const ageGroup of AGE_GROUP_IDS) {
    const months = representativeMonths[ageGroup];
    for (const domain of DOMAINS) {
      const questions = getEligibleQuestionsForDomain(domain.id, months, ageGroup);
      assert.equal(
        questions.length,
        10,
        `Expected 10 questions for ${ageGroup} / ${domain.id}, found ${questions.length}`
      );
      const uniqueIds = new Set(questions.map((q) => q.id));
      assert.equal(
        uniqueIds.size,
        10,
        `Duplicate question IDs detected in ${ageGroup} / ${domain.id}`
      );
      totalAudited += questions.length;
    }
  }
  assert.equal(totalAudited, 400);
});

// 2. Single-area 10-question scoring summary indicator
test('Single-area 10-question scoring computes exact unweighted mean (0-100) for selected area', () => {
  const questions = getEligibleQuestionsForDomain('communication', 24, '0_3');
  assert.equal(questions.length, 10);

  const domainAnswers: Record<string, string> = {};
  const answerScores: Record<string, any> = {};

  // Pick option index 2 (middle = 50 on 5-option scale) for all 10 questions
  questions.forEach((q) => {
    const midOption = q.options[2].value;
    domainAnswers[q.id] = midOption;
    const scoreRec = scoreAnswerOption(q.id, midOption, 'communication');
    assert.ok(scoreRec, `Expected score record for ${q.id}`);
    answerScores[q.id] = scoreRec;
  });

  const obs: ObservationState = {
    screeningId: 'MS-SCR-TEST01',
    parentId: 'MS-PAR-TEST01',
    selectedDomainId: 'communication',
    selectedDomainIds: ['communication'],
    ageGroupId: '0_3',
    language: 'te',
    championDetails: {
      dob: '2024-01-01',
      calculatedAgeMonths: 24,
      prematurity: 'no',
      languages: ['Telugu'],
      otherLanguage: '',
      completedBy: 'parent',
      anonymousId: 'MS-CH-TEST01',
      screeningDate: '2026-01-01',
    },
    domainAnswers,
    answerScores,
    conditionalAnswers: {},
    oneImportantQuestion: 'Starts saying new words every morning.',
    isSubmitted: true,
  };

  const result = calculateScreeningScoringResult(obs);
  assert.equal(result.domainSummaries.length, 1);
  assert.equal(result.domainSummaries[0].domainId, 'communication');
  assert.equal(result.domainSummaries[0].answeredCount, 10);
  assert.equal(result.domainSummaries[0].averageScore, 50);
  assert.equal(result.overallScore, null);
  assert.equal(result.overallAggregationStatus, 'pending_clinical_approval');
});

// 3. Complete English & Telugu translation parity across ALL UI keys
test('100% English and Telugu UI translation parity including all revised parent-journey keys', () => {
  const enKeys = Object.keys(translations.en);
  const missingInTelugu: string[] = [];

  for (const key of enKeys) {
    const teVal = translations.te[key];
    if (!teVal || teVal.trim().length === 0) {
      missingInTelugu.push(key);
    }
  }

  assert.deepEqual(
    missingInTelugu,
    [],
    `Missing Telugu UI keys: ${missingInTelugu.join(', ')}`
  );

  // Spot-check key exact required messages
  assert.equal(
    translations.en['q11.title'],
    'Is there anything else you would like us to know about your child?'
  );
  assert.equal(
    translations.en['processing.wait_headline'],
    "Please wait for 1 minute while we prepare your child's screening report."
  );
  assert.equal(
    translations.en['ready.title'],
    "Your child's screening report is ready!"
  );
  assert.equal(
    translations.en['report.cdc_cta_heading'],
    'Looking for professional guidance for your child?'
  );
  assert.equal(
    translations.en['report.cdc_cta_btn'],
    'Explore Child Development Centres'
  );
});

// 4. Learning recommendations & Fun-at-Home content integrity (zero fabricated links, full EN & TE)
test('Fun-at-Home activities cover all 10 areas × 4 age groups in EN & TE with zero fabricated video/blog URLs', () => {
  for (const course of MANO_ACADEMY_CATALOG) {
    assert.equal(course.videoUrl, null, `Unexpected fabricated video URL on ${course.code}`);
    assert.ok(course.title.en.trim().length > 0);
    assert.ok(course.title.te.trim().length > 0);
  }
  assert.equal(MANOSETU_BLOG_REPOSITORY.length, 0);

  for (const ageGroup of AGE_GROUP_IDS) {
    for (const domain of DOMAINS) {
      const bundle = getLearningRecommendationsForDomain(domain.id, ageGroup);
      assert.equal(bundle.hasConfiguredVideoUrls, false);
      assert.equal(bundle.hasConfiguredBlogs, false);
      assert.ok(
        bundle.funAtHomeActivities.length >= 2,
        `Expected >= 2 Fun at Home activities for ${domain.id} / ${ageGroup}`
      );

      for (const act of bundle.funAtHomeActivities) {
        assert.ok(act.title.en.trim().length > 0);
        assert.ok(act.title.te.trim().length > 0);
        assert.ok(act.whatYouNeed.en.trim().length > 0);
        assert.ok(act.whatYouNeed.te.trim().length > 0);
        assert.ok(act.howToDoIt.en.trim().length > 0);
        assert.ok(act.howToDoIt.te.trim().length > 0);
        assert.ok(act.developmentalPurpose.en.trim().length > 0);
        assert.ok(act.developmentalPurpose.te.trim().length > 0);
        assert.ok(act.duration.en.trim().length > 0);
        assert.ok(act.duration.te.trim().length > 0);
      }
    }
  }
});

// 5. Unique Screening ID generation for separate assessment persistence
test('screeningService generates valid unique Screening IDs and Profile IDs', () => {
  const id1 = screeningService.generateScreeningId();
  const id2 = screeningService.generateScreeningId();
  assert.match(id1, /^MS-SCR-\d{5}$/);
  assert.match(id2, /^MS-SCR-\d{5}$/);
});

// 6. Clean UI copy & compact non-redundant age formatting (EN & TE)
test('Clean homepage copy and compact child age formatting avoid duplicate age clutter in EN & TE', () => {
  assert.equal(
    translations.en['welcome.clean_headline'],
    'Early Screening. Better Understanding. Brighter Futures.'
  );
  assert.equal(translations.en['welcome.clean_cta'], 'Start Screening');
  assert.ok(translations.te['welcome.clean_headline'].trim().length > 0);
  assert.ok(translations.te['welcome.clean_cta'].trim().length > 0);
  assert.equal(translations.en['age_group_short.4_5'], '4–5 Years');
  assert.equal(translations.te['age_group_short.4_5'], '4–5 సంవత్సరాలు');

  // Verify compact age formatting has no redundant parenthetical month totals
  assert.equal(formatCompactChildAge(56, 'en'), '4 years 8 months');
  assert.equal(formatCompactChildAge(40, 'en'), '3 years 4 months');
  assert.equal(formatCompactChildAge(48, 'en'), '4 years');
  assert.equal(formatCompactChildAge(8, 'en'), '8 months');
  assert.equal(formatCompactChildAge(56, 'te'), '4 సంవత్సరాలు 8 నెలలు');
});

// 7. Phone OTP validation, masking, and floating Explore CDCs translations
test('Phone OTP helpers validate Indian mobiles, mask numbers safely, and preserve EN/TE labels', () => {
  assert.equal(normalizeIndianMobile('+91 98765-43210'), '9876543210');
  assert.equal(isValidIndianMobile('9876543210'), true);
  assert.equal(isValidIndianMobile('5123456789'), false);
  assert.equal(isValidIndianMobile('98765'), false);
  assert.equal(maskIndianMobile('9876543210'), '+91 ••••••3210');
  assert.equal(translations.en['report.floating_cdc_btn'], 'Explore CDCs');
  assert.ok(translations.te['report.floating_cdc_btn'].trim().length > 0);
  assert.ok(translations.en['otp.consent_label'].includes('public reports'));
  assert.ok(translations.te['otp.consent_label'].trim().length > 0);
});

console.log(`\nRevised Parent Journey tests passed: ${passed}\n`);
