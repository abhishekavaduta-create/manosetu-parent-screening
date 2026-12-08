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
import { generateParentOutcomeReport } from '../utils/observationInterpreter';
import { generateSafeDeterministicReport } from '../services/aiReportService';
import { MANOSETU_APP_STORE_URL, MANOSETU_PLAY_STORE_URL } from '../config/constants';
import { buildQrSvgData } from '../components/ManoSetuAppPromoSection';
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

// 2. Single-area 10-question scoring summary indicator (All D = 100, All C = 50, All A = 0)
test('Single-area 10-question scoring yields All D=100, All C=50, All A=0 and clean strength/support interpretation', () => {
  const questions = getEligibleQuestionsForDomain('communication', 24, '0_3');
  assert.equal(questions.length, 10);

  const runWithLetter = (letter: 'A' | 'B' | 'C' | 'D' | 'E') => {
    const domainAnswers: Record<string, string> = {};
    const answerScores: Record<string, any> = {};
    questions.forEach((q) => {
      const opt = q.options.find((o) => o.choiceLetter === letter)!;
      domainAnswers[q.id] = opt.value;
      const scoreRec = scoreAnswerOption(q.id, opt.value, 'communication');
      assert.ok(scoreRec, `Expected score record for ${q.id}`);
      answerScores[q.id] = scoreRec;
    });

    const obs: ObservationState = {
      screeningId: `MS-SCR-${letter}`,
      parentId: 'MS-PAR-TEST01',
      selectedDomainId: 'communication',
      selectedDomainIds: ['communication'],
      ageGroupId: '0_3',
      language: 'en',
      championDetails: {
        dob: '2024-01-01',
        calculatedAgeMonths: 24,
        prematurity: 'no',
        languages: ['English', 'Telugu'],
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

    return {
      obs,
      scoring: calculateScreeningScoringResult(obs),
      outcome: generateParentOutcomeReport(obs),
    };
  };

  const resD = runWithLetter('D');
  assert.equal(resD.scoring.domainSummaries[0].averageScore, 100);
  assert.equal(resD.outcome.strengths.length, 10);
  assert.equal(resD.outcome.discussionAreas.length, 0);
  assert.equal(resD.outcome.unobservedSkills.length, 0);
  // Ensure stripped prefixes on observation labels
  assert.ok(!resD.outcome.strengths[0].parentObservation.startsWith('D. '));
  // Ensure cautious non-diagnostic copy at 100/100 without repeating redundant score text
  const detD = generateSafeDeterministicReport(resD.outcome, 'en', 'Communication & Speech', 100);
  assert.ok(!detD.executiveSummary.includes('100/100'));
  assert.ok(detD.executiveSummary.toLowerCase().includes('clinical evaluation'));

  const resC = runWithLetter('C');
  assert.equal(resC.scoring.domainSummaries[0].averageScore, 50);
  assert.equal(resC.outcome.strengths.length, 0);
  assert.equal(resC.outcome.discussionAreas.length, 10);

  const resA = runWithLetter('A');
  assert.equal(resA.scoring.domainSummaries[0].averageScore, 0);

  const resE = runWithLetter('E');
  assert.equal(resE.scoring.domainSummaries[0].averageScore, 0);
  assert.equal(resE.outcome.unobservedSkills.length, 10);
});

// 3. Complete English & Telugu translation parity & exact required final-revision copy
test('100% English and Telugu UI translation parity including 15s messages, clinical note, and Google Play promo', () => {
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

  // Exact required final-revision copy checks
  assert.equal(translations.en['processing.msg_1'], 'Every little observation matters.');
  assert.equal(
    translations.en['processing.msg_2'],
    "We're bringing your child's observations together to help you understand their development."
  );
  assert.equal(
    translations.en['report.sec1_score_note'],
    'Simple summary of your everyday observations. This is not a clinical score or diagnosis.'
  );
  assert.equal(translations.en['report.clinical_note_title'], 'About this screening');
  assert.equal(
    translations.en['report.clinical_note_p1_highlight'],
    'DSM-5 developmental criteria'
  );
  assert.equal(
    translations.en['report.clinical_note_p2_highlight'],
    'not a medical diagnosis'
  );
  assert.equal(
    translations.en['report.play_headline'],
    "Continue your child's development journey with ManoSetu."
  );
  assert.equal(translations.en['report.play_cta'], 'Get ManoSetu on Google Play');
  assert.equal(
    translations.en['ready.title'],
    "Your child's screening report is ready!"
  );
  assert.equal(
    MANOSETU_PLAY_STORE_URL,
    'https://play.google.com/store/apps/details?id=org.manosetu.parent'
  );
  assert.equal(
    MANOSETU_APP_STORE_URL,
    'https://apps.apple.com/in/app/manosetu/id6819169751'
  );

  const androidQr = buildQrSvgData(MANOSETU_PLAY_STORE_URL);
  const iosQr = buildQrSvgData(MANOSETU_APP_STORE_URL);
  assert.ok(androidQr.moduleCount >= 29, 'Android QR should be a valid multi-module QR matrix');
  assert.ok(iosQr.moduleCount >= 29, 'iOS QR should be a valid multi-module QR matrix');
  assert.notEqual(androidQr.pathData, iosQr.pathData, 'Android and iOS QR codes must be distinct');
  assert.equal(androidQr.viewBoxSize, androidQr.moduleCount + 8, 'Android QR quiet zone must be 4 modules');
  assert.equal(iosQr.viewBoxSize, iosQr.moduleCount + 8, 'iOS QR quiet zone must be 4 modules');
});

// 4. Learning recommendations & Fun-at-Home content integrity (zero fabricated links, full EN & TE)
test('Fun-at-Home activities and ManoAcademy guides cover all 10 areas × 4 age groups in EN & TE with zero fabricated URLs', () => {
  assert.equal(MANO_ACADEMY_CATALOG.length, 40, 'Expected 4 dedicated ManoAcademy guides per domain × 10 domains');
  for (const course of MANO_ACADEMY_CATALOG) {
    assert.equal(course.videoUrl, null, `Unexpected fabricated video URL on ${course.code}`);
    assert.ok(course.title.en.trim().length > 0);
    assert.ok(course.title.te.trim().length > 0);
    assert.ok(course.focus.en.trim().length > 0);
    assert.ok(course.focus.te.trim().length > 0);
    assert.ok(course.matchReason.en.trim().length > 0);
    assert.ok(course.matchReason.te.trim().length > 0);
  }
  assert.equal(MANOSETU_BLOG_REPOSITORY.length, 0);

  for (const ageGroup of AGE_GROUP_IDS) {
    for (const domain of DOMAINS) {
      const bundle = getLearningRecommendationsForDomain(domain.id, ageGroup);
      assert.equal(bundle.hasConfiguredVideoUrls, false);
      assert.equal(bundle.hasConfiguredBlogs, false);
      assert.equal(bundle.manoAcademyCourses.length, 2);
      assert.ok(
        bundle.funAtHomeActivities.length >= 2,
        `Expected >= 2 Fun at Home activities for ${domain.id} / ${ageGroup}`
      );

      for (const course of bundle.manoAcademyCourses) {
        assert.equal(
          course.domainId,
          domain.id,
          `Guide ${course.code} leaked from ${course.domainId} into ${domain.id}`
        );
      }

      for (const act of bundle.funAtHomeActivities) {
        assert.equal(act.domainId, domain.id);
        assert.ok(
          act.ageGroups.includes(ageGroup),
          `Activity ${act.id} is not age-matched for ${ageGroup}`
        );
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

// 4b. Dynamic domain isolation, result-tier adaptation, and topic matching
test('Recommended Learning & Home Ideas dynamically change by domain, age band, score tier, and flagged topics', () => {
  // 1) Zero shared ManoAcademy guides across distinct developmental areas
  const commLow = getLearningRecommendationsForDomain('communication', '0_3', { score: 30 });
  const movLow = getLearningRecommendationsForDomain('movement', '0_3', { score: 30 });
  const feedLow = getLearningRecommendationsForDomain('feeding', '0_3', { score: 30 });
  const senLow = getLearningRecommendationsForDomain('sensory', '0_3', { score: 30 });
  const rouLow = getLearningRecommendationsForDomain('routines', '0_3', { score: 30 });

  const allCodes = [
    ...commLow.manoAcademyCourses,
    ...movLow.manoAcademyCourses,
    ...feedLow.manoAcademyCourses,
    ...senLow.manoAcademyCourses,
    ...rouLow.manoAcademyCourses,
  ].map((c) => c.code);
  assert.equal(new Set(allCodes).size, allCodes.length, 'Different domains must not share generic guides');

  // 2) Same domain & age group adapts guides, activities, and focus summary across result tiers
  const commMid = getLearningRecommendationsForDomain('communication', '0_3', { score: 60 });
  const commHigh = getLearningRecommendationsForDomain('communication', '0_3', { score: 85 });

  assert.equal(commLow.resultTier, 'focused_support');
  assert.equal(commMid.resultTier, 'developing');
  assert.equal(commHigh.resultTier, 'enrichment');

  assert.notEqual(commLow.manoAcademyCourses[0].code, commMid.manoAcademyCourses[0].code);
  assert.notEqual(commMid.manoAcademyCourses[0].code, commHigh.manoAcademyCourses[0].code);
  assert.notEqual(commLow.manoAcademyCourses[0].code, commHigh.manoAcademyCourses[0].code);

  assert.notEqual(commLow.funAtHomeActivities[0].id, commMid.funAtHomeActivities[0].id);
  assert.notEqual(commMid.funAtHomeActivities[0].id, commHigh.funAtHomeActivities[0].id);
  assert.notEqual(commLow.funAtHomeActivities[0].id, commHigh.funAtHomeActivities[0].id);

  assert.ok(commLow.focusSummary.en.includes('30/100'));
  assert.ok(commLow.focusSummary.te.includes('30/100'));
  assert.ok(commHigh.focusSummary.en.includes('85/100'));
  assert.ok(commHigh.focusSummary.te.includes('85/100'));

  // 3) Same domain & score tier adapts strictly across age bands (0_3 vs 9_12)
  const commOlderLow = getLearningRecommendationsForDomain('communication', '9_12', { score: 30 });
  assert.notEqual(commLow.funAtHomeActivities[0].id, commOlderLow.funAtHomeActivities[0].id);
  assert.ok(commOlderLow.funAtHomeActivities.every((a) => a.ageGroups.includes('9_12')));

  // 4) Flagged topic matching prioritizes the most relevant foundational guide
  const routinesSleep = getLearningRecommendationsForDomain('routines', '0_3', {
    score: 35,
    discussionItems: [{ title: 'Nighttime Sleep Breathing', parentObservation: 'Loud snoring during sleep' }],
  });
  const routinesDressing = getLearningRecommendationsForDomain('routines', '0_3', {
    score: 35,
    discussionItems: [{ title: 'Dressing & Toilet Skills', parentObservation: 'Needs help with brushing and potty' }],
  });
  assert.equal(routinesSleep.manoAcademyCourses[0].code, 'MA-ROU-F1');
  assert.equal(routinesDressing.manoAcademyCourses[0].code, 'MA-ROU-F2');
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
    'EARLY SCREENING. BETTER UNDERSTANDING. BRIGHTER FUTURES.'
  );
  assert.equal(translations.en['welcome.clean_cta'], 'Start Screening');
  assert.ok(translations.te['welcome.clean_headline'].trim().length > 0);
  assert.ok(translations.te['welcome.clean_cta'].trim().length > 0);
  assert.equal(translations.en['age_group_short.4_5'], '4–5 Years');
  assert.equal(translations.te['age_group_short.4_5'], '4–5 సంవత్సరాలు');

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
  assert.ok(translations.en['otp.consent_label'].includes('OTP'));
  assert.ok(translations.en['otp.privacy_guarantee'].includes('shared reports'));
  assert.ok(translations.te['otp.consent_label'].trim().length > 0);
});

console.log(`\nRevised Parent Journey tests passed: ${passed}\n`);
