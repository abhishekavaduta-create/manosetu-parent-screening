import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { DOMAINS, getEligibleQuestionsForDomain } from '../data/domains';
import { calculateDevelopmentalAge, formatCompactChildAge } from '../utils/formatters';
import { calculateScreeningScoringResult, scoreAnswerOption } from '../utils/scoringEngine';
import { generateParentOutcomeReport } from '../utils/observationInterpreter';
import {
  buildPrivacySafeReportText,
  classifyScreeningOutcome,
  CLINICAL_DISCLAIMER,
  DEFAULT_OUTCOME_CLASSIFICATION_CONFIG,
  HIGHLIGHTED_ASSESSMENT_GUIDANCE,
} from '../utils/outcomeClassifier';
import { translations } from '../i18n/translations';
import { LanguageProvider } from '../i18n/LanguageContext';
import { Header } from '../components/Header';
import { WebsiteFooter } from '../components/WebsiteFooter';
import { ChampionDetailsScreen } from '../components/ChampionDetailsScreen';
import { ScrollDatePicker, clampDatePartsToMax, getDaysInMonth } from '../components/ScrollDatePicker';
import { DomainSelectionScreen } from '../components/DomainSelectionScreen';
import { ParentSummaryScreen } from '../components/ParentSummaryScreen';
import { CdcReferralModal } from '../components/CdcReferralModal';
import {
  ASSESSMENT_BOOKING_ROUTE_INFO,
  buildAssessmentBookingContext,
  launchAssessmentBookingJourney,
} from '../services/assessmentBookingIntegration';
import {
  SUPPORTED_COUNTRY_CODES,
  isValidMobileForCountry,
  isValidOptionalEmail,
  maskMobileForCountry,
  normalizeMobileForCountry,
} from '../services/otpService';
import { screeningService } from '../services/screeningService';
import { DomainId, ObservationState } from '../types';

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

function buildControlledObservation(params: {
  domains: Array<{ id: DomainId; letters: Array<'A' | 'B' | 'C' | 'D' | 'E'> }>;
  safetyLoss?: 'yes' | 'no' | 'unsure';
}): ObservationState {
  const domainAnswers: Record<string, string> = {};
  const answerScores: Record<string, any> = {};

  if (params.safetyLoss) {
    domainAnswers['safety_skill_loss'] = params.safetyLoss;
    answerScores['safety_skill_loss'] = scoreAnswerOption('safety_skill_loss', params.safetyLoss);
  }

  for (const d of params.domains) {
    const qs = getEligibleQuestionsForDomain(d.id, 30, '0_3');
    assert.equal(qs.length, 10);
    qs.forEach((q, idx) => {
      const letter = d.letters[idx % d.letters.length];
      const opt = q.options.find((o) => o.choiceLetter === letter)!;
      domainAnswers[q.id] = opt.value;
      answerScores[q.id] = scoreAnswerOption(q.id, opt.value, d.id);
    });
  }

  return {
    screeningId: screeningService.generateScreeningId(),
    parentId: 'MS-PAR-998877',
    selectedDomainId: params.domains[0].id,
    selectedDomainIds: params.domains.map((d) => d.id),
    ageGroupId: '0_3',
    language: 'en',
    serverVerified: true,
    parentAccountStatus: 'existing',
    championDetails: {
      childName: 'Aarav',
      isAnonymousChild: false,
      dob: '2023-12-01',
      calculatedAgeMonths: 30,
      prematurity: 'no',
      gender: 'boy',
      languages: ['English', 'Telugu'],
      otherLanguage: '',
      completedBy: 'parent',
      anonymousId: 'MS-AN-998877',
      parentMode: 'verified',
      parentName: 'Lakshmi Rao',
      parentEmail: 'lakshmi@example.com',
      phoneCountryCode: '+91',
      phoneVerified: true,
      phoneMasked: '+91 ••••••4321',
      parentPhone: '9876544321',
      screeningDate: '2026-06-01',
    },
    domainAnswers,
    answerScores,
    conditionalAnswers: {},
    oneImportantQuestion: 'Very curious about songs and climbing.',
    isSubmitted: true,
  };
}

console.log('\n=== ManoSetu CTO Review Changes Verification Tests ===\n');

// Test A: Parent Details & Phone Verification integrated directly into Child Details Page (Section A -> Section B)
test('Test A1: Child Details page integrates Section A (Child Details) followed immediately by Section B (Parent Details & Phone Verification)', () => {
  const childPageSource = fs.readFileSync(
    path.resolve('src/components/ChampionDetailsScreen.tsx'),
    'utf8'
  );
  const sectionAIdx = childPageSource.indexOf('child-details-section-a');
  const sectionBIdx = childPageSource.indexOf('<ParentContactVerificationCard');
  assert.ok(sectionAIdx > -1, 'Child Details page must render Section A (Child Details)');
  assert.ok(sectionBIdx > -1, 'Child Details page must render ParentContactVerificationCard (Section B)');
  assert.ok(
    sectionAIdx < sectionBIdx,
    'Section B (Parent Details & Phone Verification) must appear immediately AFTER Section A (Child Details)'
  );
  assert.ok(childPageSource.includes('champion-name'), 'Child Details must keep optional Champion Name');
  assert.ok(childPageSource.includes('preferAnonymous'), 'Child Details must preserve anonymous toggle');
  assert.ok(childPageSource.includes('prematurity'), 'Child Details must preserve prematurity fields');
  assert.ok(childPageSource.includes('HOME_LANGUAGES'), 'Child Details must preserve home languages');
  assert.ok(
    childPageSource.includes('isParentVerified') &&
      childPageSource.includes('btn.verify_phone_to_continue'),
    'Child Details page must prevent progression until mobile verification is completed'
  );

  const cardSource = fs.readFileSync(
    path.resolve('src/components/ParentContactVerificationCard.tsx'),
    'utf8'
  );
  assert.ok(cardSource.includes('sendPhoneOtp'), 'Must reuse existing sendPhoneOtp');
  assert.ok(cardSource.includes('verifyPhoneOtp'), 'Must reuse existing verifyPhoneOtp');
  assert.ok(cardSource.includes('otp.preview_compact_note'), 'Must preserve clean compact preview/test strip');
  assert.ok(cardSource.includes('page2.mobile_verified_status'), 'Must show clear verified status');
  assert.ok(cardSource.includes('cooldownSeconds'), 'Must preserve resend cooldown');

  const today = '2026-06-15';
  const validAge = calculateDevelopmentalAge('2023-02-15', 'no', 0, today);
  assert.equal(validAge.isValid, true);
  assert.equal(validAge.isFuture, false);
  assert.equal(validAge.ageGroupId, '0_3');
  const futureAge = calculateDevelopmentalAge('2027-01-01', 'no', 0, today);
  assert.equal(futureAge.isFuture, true);
});

// Test A2 & B: Standalone Parent Contact page removed; Page 3 is Developmental Areas; navigation & draft safety
test('Test A2 & B: Standalone ParentContactScreen removed; Page 3 is Developmental Areas; navigation and draft restoration are safe', () => {
  assert.equal(
    fs.existsSync(path.resolve('src/components/ParentContactScreen.tsx')),
    false,
    'Standalone ParentContactScreen.tsx must be removed from the journey'
  );

  const appSource = fs.readFileSync(path.resolve('src/App.tsx'), 'utf8');
  assert.ok(!appSource.includes('ParentContactScreen'), 'App.tsx must not reference ParentContactScreen');
  assert.ok(!appSource.includes("'parent_contact'"), 'App.tsx must not route to standalone parent_contact');
  assert.ok(
    appSource.includes("currentScreen === 'domain_selection' && isParentVerified"),
    'Page 3 (Developmental Areas) must be gated on Page 2 verification'
  );
  assert.ok(
    appSource.includes("currentScreen === 'domain_questions'") &&
      appSource.includes('isParentVerified'),
    'Screening questions must remain gated by mobile verification'
  );
  assert.ok(
    appSource.includes('phoneVerified: false'),
    'Draft restoration must never bypass OTP verification'
  );

  const page3Source = fs.readFileSync(
    path.resolve('src/components/DomainSelectionScreen.tsx'),
    'utf8'
  );
  assert.ok(
    !page3Source.includes('ParentContactVerificationCard'),
    'Page 3 (Developmental Areas) must NOT duplicate Parent Verification card'
  );
  assert.equal(DOMAINS.length, 10, 'All 10 developmental domains must remain intact');

  const typesSource = fs.readFileSync(path.resolve('src/types.ts'), 'utf8');
  assert.ok(!typesSource.includes("'parent_contact'"), 'AppScreen union must not contain parent_contact');

  // Mobile validation & in-memory token security
  assert.equal(SUPPORTED_COUNTRY_CODES[0].code, '+91');
  assert.equal(normalizeMobileForCountry('+91 98765 43210', '+91'), '9876543210');
  assert.equal(isValidMobileForCountry('9876543210', '+91'), true);
  assert.equal(isValidMobileForCountry('4123456789', '+91'), false);
  assert.equal(maskMobileForCountry('9876543210', '+91'), '+91 ••••••3210');
  assert.equal(isValidOptionalEmail(''), true);
  assert.equal(isValidOptionalEmail('parent@example.com'), true);
  assert.equal(isValidOptionalEmail('invalid-email'), false);

  const otpClientSource = fs.readFileSync(path.resolve('src/services/otpService.ts'), 'utf8');
  assert.ok(
    !otpClientSource.includes('localStorage.setItem') &&
      !otpClientSource.includes('sessionStorage.setItem'),
    'Bearer verification token must remain strictly in JS memory'
  );
});

// Test C: Screening Submitted Page displays "Review" CTA and preserves review functionality
test('Test C: FinalConfirmationScreen displays "Review" CTA and ReviewScreen preserves read-only answer review', () => {
  assert.equal(translations.en['btn.review_answers'], 'Review');
  assert.equal(translations.te['btn.review_answers'], 'సమీక్షించండి');

  const confirmationSource = fs.readFileSync(
    path.resolve('src/components/FinalConfirmationScreen.tsx'),
    'utf8'
  );
  assert.ok(
    confirmationSource.includes('confirmation-review-btn') &&
      confirmationSource.includes("t('btn.review_answers')"),
    'FinalConfirmationScreen must display the Review CTA'
  );
  assert.ok(
    !confirmationSource.includes('Review Your Answers'),
    'Confirmation screen must NOT contain "Review Your Answers"'
  );

  const reviewSource = fs.readFileSync(path.resolve('src/components/ReviewScreen.tsx'), 'utf8');
  assert.ok(
    reviewSource.includes('isReadOnlySubmitted') && reviewSource.includes('review.back_to_confirmation'),
    'ReviewScreen must prevent accidental duplicate submission when reviewing submitted answers'
  );
});

// Test D1: Three outcomes mapped deterministically from existing scoring outputs without altering weights/scores
test('Test D1: Outcome Classifier maps all 3 CTO outcomes deterministically and flags clinical approval status', () => {
  // Outcome 1 — Encouraging Developmental Observations (all D -> 100)
  const obs1 = buildControlledObservation({
    domains: [{ id: 'communication', letters: ['D'] }],
  });
  const score1 = calculateScreeningScoringResult(obs1);
  const report1 = generateParentOutcomeReport(obs1);
  const outcome1 = classifyScreeningOutcome(score1, report1);
  const outcome1Repeat = classifyScreeningOutcome(score1, report1);
  assert.equal(outcome1.category, 'encouraging');
  assert.equal(outcome1Repeat.category, 'encouraging', 'Same responses must always produce the same outcome');
  assert.equal(outcome1.content.heading.en, 'Encouraging Developmental Observations');
  assert.equal(
    outcome1.content.paragraphs[0].en,
    "Your child's responses show encouraging developmental skills in the areas covered today. A professional developmental assessment can provide a more complete understanding of your child's progress and help answer any questions you may have."
  );
  assert.equal(outcome1.content.recommendedActionLabel.en, 'Book an Assessment');
  assert.equal(outcome1.clinicalConfigurationStatus, 'pending_clinical_approval');
  assert.ok(outcome1.missingClinicalConfiguration.length > 0);

  // Outcome 2 — Some Areas May Need Attention (single domain 60/100 -> existing 'developing' tier)
  const obs2 = buildControlledObservation({
    domains: [{ id: 'communication', letters: ['D', 'D', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'] }],
  });
  const score2 = calculateScreeningScoringResult(obs2);
  assert.equal(score2.domainSummaries[0].averageScore, 60);
  const report2 = generateParentOutcomeReport(obs2);
  const outcome2 = classifyScreeningOutcome(score2, report2);
  assert.equal(outcome2.category, 'some_areas_attention');
  assert.equal(outcome2.content.heading.en, 'Some Areas May Need Attention');
  assert.equal(
    outcome2.content.paragraphs[0].en,
    "Some responses suggest that certain developmental areas may benefit from closer attention. A professional assessment can help identify your child's strengths, understand areas where support may be useful, and guide the next steps."
  );
  assert.equal(outcome2.content.recommendedActionLabel.en, 'Book an Assessment');

  // Outcome 3 — Further Developmental Assessment Recommended (all B -> 25/100 -> existing 'focused_support' tier)
  const obs3 = buildControlledObservation({
    domains: [{ id: 'communication', letters: ['B'] }],
  });
  const score3 = calculateScreeningScoringResult(obs3);
  assert.equal(score3.domainSummaries[0].averageScore, 25);
  const report3 = generateParentOutcomeReport(obs3);
  const outcome3 = classifyScreeningOutcome(score3, report3);
  assert.equal(outcome3.category, 'further_evaluation_recommended');
  assert.equal(outcome3.content.heading.en, 'Further Developmental Assessment Recommended');
  assert.equal(
    outcome3.content.paragraphs[0].en,
    "Some responses indicate that further professional attention may be helpful. We recommend arranging a developmental assessment with a qualified specialist to understand your child's needs and discuss appropriate support."
  );
  assert.equal(outcome3.content.recommendedActionLabel.en, 'Book an Assessment');

  // Outcome 3 (multi-domain attention)
  const obsMulti3 = buildControlledObservation({
    domains: [
      { id: 'communication', letters: ['C'] },
      { id: 'movement', letters: ['C'] },
    ],
  });
  const outcomeMulti3 = classifyScreeningOutcome(
    calculateScreeningScoringResult(obsMulti3),
    generateParentOutcomeReport(obsMulti3)
  );
  assert.equal(outcomeMulti3.category, 'further_evaluation_recommended');

  // Outcome 3 (safety skill loss)
  const obsSafety = buildControlledObservation({
    domains: [{ id: 'communication', letters: ['D'] }],
    safetyLoss: 'yes',
  });
  const outcomeSafety = classifyScreeningOutcome(
    calculateScreeningScoringResult(obsSafety),
    generateParentOutcomeReport(obsSafety)
  );
  assert.equal(outcomeSafety.category, 'further_evaluation_recommended');

  // Configurable clinical override works without touching scoringEngine
  const customOutcome = classifyScreeningOutcome(score1, report1, {
    ...DEFAULT_OUTCOME_CLASSIFICATION_CONFIG,
    resolveDomainTier: () => 'developing',
    clinicalConfigurationStatus: 'clinically_approved',
  });
  assert.equal(customOutcome.category, 'some_areas_attention');
  assert.equal(customOutcome.clinicalConfigurationStatus, 'clinically_approved');
});

// Test D2: Two-section report structure, clinical disclaimer visibility, and privacy-safe download (Share & Print removed)
test('Test D2: Report displays Section 1, Section 2 ("What This Summary Means"), Clinical Disclaimer, CTA, and privacy-safe download', () => {
  const reportSource = fs.readFileSync(
    path.resolve('src/components/ParentSummaryScreen.tsx'),
    'utf8'
  );
  assert.ok(reportSource.includes('report-section-1-summary'), 'Report must have Section 1');
  assert.ok(reportSource.includes('report-section-2-meaning'), 'Report must have Section 2');
  assert.ok(reportSource.includes('report-screening-id-box'), 'Report must show Screening ID');
  assert.ok(reportSource.includes('book-assessment-cta'), 'Report must show Book an Assessment CTA');
  assert.ok(reportSource.includes('report-clinical-disclaimer'), 'Report must display mandatory Clinical Disclaimer');
  assert.ok(reportSource.includes('report-previous-assessments-btn'), 'Report must retain Previous Assessments navigation');
  assert.ok(reportSource.includes('report-download-btn'), 'Report must preserve download action');
  assert.ok(!reportSource.includes('report-share-btn'), 'Share Summary button must be completely removed');
  assert.ok(!reportSource.includes('window.print()'), 'Print / PDF button must be completely removed');
  assert.ok(!reportSource.includes("t('report.print_btn')"), 'Print / PDF label must be completely removed');

  assert.equal(translations.en['report.sec1_summary_heading'], 'Developmental Screening Summary');
  assert.equal(translations.en['report.sec2_meaning_heading'], 'What This Summary Means');
  assert.equal(translations.en['report.clinical_disclaimer_body'], CLINICAL_DISCLAIMER.en);

  const obs = buildControlledObservation({
    domains: [{ id: 'communication', letters: ['D'] }],
  });
  const scoring = calculateScreeningScoringResult(obs);
  const report = generateParentOutcomeReport(obs);
  const outcome = classifyScreeningOutcome(scoring, report);
  const sharedText = buildPrivacySafeReportText({
    observationState: obs,
    report,
    scoringResult: scoring,
    outcome,
    ageGroupLabel: '0–3 Years',
    language: 'en',
  });

  assert.ok(sharedText.includes(obs.screeningId!), 'Shared summary must include Screening ID');
  assert.ok(sharedText.includes('SECTION 1: DEVELOPMENTAL SCREENING SUMMARY'));
  assert.ok(sharedText.includes('SECTION 2: WHAT THIS SUMMARY MEANS'));
  assert.ok(sharedText.includes('Book an Assessment'));
  assert.ok(
    sharedText.includes(HIGHLIGHTED_ASSESSMENT_GUIDANCE.headline.en),
    'Shared summary must include highlighted clinical message headline'
  );
  assert.ok(sharedText.includes(CLINICAL_DISCLAIMER.en), 'Shared summary must include exact clinical disclaimer');
  assert.ok(!sharedText.includes('9876544321'), 'Shared report must NEVER expose raw phone');
  assert.ok(!sharedText.includes('4321'), 'Shared report must NEVER expose phone digits');
  assert.ok(!sharedText.includes('lakshmi@example.com'), 'Shared report must NEVER expose email');
});

// Test D3: Acceptance Criteria 1–8 for Report Messaging, Highlighted Clinical Panel, & Booking CTA
test('Test D3: Highlighted clinical panel, outcome-adapted copy, responsive Book an Assessment CTA, and context handoff across Outcomes A, B, C', () => {
  const scenarios: Array<{
    label: string;
    obs: ObservationState;
    expectedOutcome: 'encouraging' | 'some_areas_attention' | 'further_evaluation_recommended';
    expectedScore: number;
    expectedSnippet: string;
  }> = [
    {
      label: 'Outcome A (100/100 Positive)',
      obs: buildControlledObservation({ domains: [{ id: 'communication', letters: ['D'] }] }),
      expectedOutcome: 'encouraging',
      expectedScore: 100,
      expectedSnippet:
        'responses show encouraging developmental skills in the areas covered today',
    },
    {
      label: 'Outcome B (60/100 Some Areas Need Attention)',
      obs: buildControlledObservation({
        domains: [{ id: 'communication', letters: ['D', 'D', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'] }],
      }),
      expectedOutcome: 'some_areas_attention',
      expectedScore: 60,
      expectedSnippet:
        'Some responses suggest that certain developmental areas may benefit from closer attention',
    },
    {
      label: 'Outcome C (25/100 Further Evaluation Recommended)',
      obs: buildControlledObservation({ domains: [{ id: 'communication', letters: ['B'] }] }),
      expectedOutcome: 'further_evaluation_recommended',
      expectedScore: 25,
      expectedSnippet:
        'Some responses indicate that further professional attention may be helpful',
    },
  ];

  const noop = () => {};

  for (const s of scenarios) {
    const html = renderToStaticMarkup(
      React.createElement(
        LanguageProvider,
        null,
        React.createElement(ParentSummaryScreen, {
          observationState: s.obs,
          initialViewMode: 'full_summary',
          onGoHome: noop,
          onViewPreviousAssessments: noop,
          onStartNewScreening: noop,
        })
      )
    );

    // 1. Highlighted assessment panel appears in EVERY outcome (including 100/100 positive)
    assert.ok(
      html.includes('data-testid="highlighted-clinical-panel"'),
      `${s.label}: highlighted assessment panel must render`
    );
    assert.ok(
      html.includes('Every step in your child&#x27;s development matters.'),
      `${s.label}: engaging assessment message must render`
    );

    // 2. Outcome-adapted copy matches Outcome A / B / C
    assert.ok(
      html.includes(`data-outcome-category="${s.expectedOutcome}"`),
      `${s.label}: outcome category attribute must match`
    );
    assert.ok(
      html.includes(s.expectedSnippet),
      `${s.label}: outcome-adapted message must render`
    );

    // 3. Prominent "Book an Assessment" CTA + microcopy visible
    assert.ok(html.includes('data-testid="book-assessment-cta"'), `${s.label}: CTA must render`);
    assert.ok(html.includes('Book an Assessment'), `${s.label}: exact CTA label must render`);
    assert.ok(
      html.includes('Connect with a child development specialist.'),
      `${s.label}: exact CTA microcopy must render`
    );

    // 4. Desktop side-by-side & mobile full-width responsive layout classes
    assert.ok(
      html.includes('flex-col md:flex-row md:items-center md:justify-between'),
      `${s.label}: highlighted panel must stack on mobile and place CTA beside message on desktop`
    );
    assert.ok(
      html.includes('w-full md:w-auto min-h-[48px]'),
      `${s.label}: CTA must be full-width on mobile and compact on desktop`
    );

    // 5. Calm non-alarmist visual palette (no aggressive red alert classes or diagnostic guarantees)
    assert.ok(
      !html.includes('bg-red-500') && !html.includes('bg-red-600') && !html.includes('border-red-'),
      `${s.label}: must not use aggressive red warning colors`
    );

    // 6. Visual hierarchy order: Screening Summary -> Strengths/Support -> Highlighted Panel & CTA -> Disclaimer
    const summaryIdx = html.indexOf('data-testid="report-section-1-summary"');
    const strengthsIdx = html.indexOf('Observed Strengths');
    const highlightedIdx = html.indexOf('data-testid="highlighted-clinical-panel"');
    const ctaIdx = html.indexOf('data-testid="book-assessment-cta"');
    assert.ok(
      summaryIdx > -1 && strengthsIdx > summaryIdx && highlightedIdx > strengthsIdx && ctaIdx > highlightedIdx,
      `${s.label}: visual hierarchy must flow Screening results -> Strengths/Support -> Highlighted panel -> CTA`
    );

    // 7. Existing score & Screening ID preserved accurately
    assert.ok(html.includes(s.obs.screeningId!), `${s.label}: Screening ID must be preserved`);
    assert.ok(html.includes(`${s.expectedScore}`), `${s.label}: exact domain score must be preserved`);
  }

  // 8. Booking context handoff & no fake booking confirmation
  const sampleObs = scenarios[1].obs;
  const sampleScore = calculateScreeningScoringResult(sampleObs);
  const sampleReport = generateParentOutcomeReport(sampleObs);
  const bookingCtx = buildAssessmentBookingContext({
    observationState: sampleObs,
    report: sampleReport,
    scoringResult: sampleScore,
    outcomeCategory: 'some_areas_attention',
    summaryScore: 60,
  });

  assert.equal(bookingCtx.screeningId, sampleObs.screeningId);
  assert.equal(bookingCtx.summaryScore, 60);
  assert.equal(bookingCtx.outcomeCategory, 'some_areas_attention');
  assert.deepEqual(bookingCtx.selectedDomainIds, ['communication']);
  assert.equal(ASSESSMENT_BOOKING_ROUTE_INFO.isLiveBookingConnected, false);

  let openedInAppModal = false;
  const routeUsed = launchAssessmentBookingJourney(bookingCtx, () => {
    openedInAppModal = true;
  });
  assert.equal(routeUsed, 'in_app_cdc_discovery_modal');
  assert.equal(openedInAppModal, true);

  // Verify CdcReferralModal renders preserved screening context and honest demonstration disclaimer (no fake booking)
  const modalHtml = renderToStaticMarkup(
    React.createElement(CdcReferralModal, {
      isOpen: true,
      onClose: noop,
      report: sampleReport,
      bookingContext: bookingCtx,
      phoneMasked: '+91 ••••••4321',
    })
  );
  assert.ok(modalHtml.includes('data-testid="cdc-preserved-screening-context"'));
  assert.ok(modalHtml.includes(bookingCtx.screeningId));
  assert.ok(modalHtml.includes('60 / 100'));
  assert.ok(
    modalHtml.includes('sample centre records for demonstration only'),
    'CDC modal must clearly state demonstration-only status with no fake booking confirmation'
  );
});

// Test E: Bilingual EN/TE parity check for all CTO review, report conversion, & nav identity keys
test('Test E: Bilingual EN/TE parity for Child Details Section A/B, Review, Two-Section Report, and Nav Identity keys', () => {
  const requiredKeys = [
    'app.brand',
    'app.nav_descriptor',
    'step1.step_indicator',
    'step1.section_a_label',
    'step1.section_a_title',
    'step1.section_b_label',
    'page2.step_indicator',
    'page2.mobile_verified_status',
    'page2.verification_required_status',
    'page2.verified_linked_note',
    'page2.verify_required_error',
    'review.submitted_badge',
    'review.submitted_subtitle',
    'review.back_to_confirmation',
    'report.sec1_summary_heading',
    'report.sec2_meaning_heading',
    'report.clinical_disclaimer_heading',
    'report.clinical_disclaimer_body',
    'report.highlighted_clinical_headline',
    'report.highlighted_clinical_supporting',
    'report.book_assessment_cta',
    'report.book_assessment_microcopy',
    'report.child_info_heading',
    'report.parent_info_heading',
    'report.mobile_verified_private',
    'report.overall_observation_heading',
    'report.download_btn',
    'report.downloaded_success',
  ];

  for (const key of requiredKeys) {
    assert.ok(translations.en[key]?.trim(), `Missing EN key: ${key}`);
    assert.ok(translations.te[key]?.trim(), `Missing TE key: ${key}`);
  }
});

// Test F: Acceptance Criteria 1–11 for Report UI & Navigation Refinements
test('Test F: Report header removes Share/Print, retains Previous Assessments & Download, compacts info cards, and Header displays ManoSetu / Early Development Check', () => {
  const noop = () => {};
  const obs = buildControlledObservation({
    domains: [{ id: 'communication', letters: ['D', 'D', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'] }],
  });

  // Render ParentSummaryScreen (Full Summary Report)
  const reportHtml = renderToStaticMarkup(
    React.createElement(
      LanguageProvider,
      null,
      React.createElement(ParentSummaryScreen, {
        observationState: obs,
        initialViewMode: 'full_summary',
        onGoHome: noop,
        onViewPreviousAssessments: noop,
        onStartNewScreening: noop,
      })
    )
  );

  // 1 & 2. Share Summary and Print / PDF buttons removed completely
  assert.ok(!reportHtml.includes('report-share-btn'), 'Share Summary button must not render');
  assert.ok(!reportHtml.includes('Share Summary'), 'Share Summary label must not render');
  assert.ok(!reportHtml.includes('Print / PDF'), 'Print / PDF label must not render');

  // 3 & 4. Previous Assessments and Download retained
  assert.ok(
    reportHtml.includes('data-testid="report-previous-assessments-btn"') &&
      reportHtml.includes('Previous Assessments'),
    'Previous Assessments button must render'
  );
  assert.ok(
    reportHtml.includes('data-testid="report-download-btn"') && reportHtml.includes('Download'),
    'Download button must render'
  );

  // 5. All Child Information & Parent / Guardian information visible
  assert.ok(reportHtml.includes('data-testid="report-child-info-card"'));
  assert.ok(reportHtml.includes('Aarav'), 'Child name must remain visible');
  assert.ok(reportHtml.includes('Boy'), 'Child gender must remain visible');
  assert.ok(reportHtml.includes('English, Telugu'), 'Child languages must remain visible');

  assert.ok(reportHtml.includes('data-testid="report-parent-info-card"'));
  assert.ok(reportHtml.includes('Lakshmi Rao'), 'Parent name must remain visible');
  assert.ok(reportHtml.includes('MS-AN-998877'), 'Developmental Profile ID must remain visible');
  assert.ok(
    reportHtml.includes('Mobile Verified (Private)'),
    'Mobile verification status must remain visible'
  );

  // 6. All Screening metadata visible (area, age group, exact calculated age, date, answered, version)
  const expectedCompactAge = formatCompactChildAge(30, 'en');
  const expectedReport = generateParentOutcomeReport(obs);
  assert.ok(reportHtml.includes('data-testid="report-screening-metadata-card"'));
  assert.ok(reportHtml.includes('Communication &amp; Speech'), 'Developmental area must remain visible');
  assert.ok(reportHtml.includes('0–3 Years'), 'Age group must remain visible');
  assert.ok(reportHtml.includes(expectedCompactAge), `Exact calculated age (${expectedCompactAge}) must remain visible`);
  assert.ok(reportHtml.includes('2026-06-01'), 'Screening date must remain visible');
  assert.ok(reportHtml.includes('10 / 10'), 'Questions answered count must remain visible');
  assert.ok(
    reportHtml.includes(`v${expectedReport.questionBankVersion}`),
    'Question bank version must remain visible'
  );

  // 7 & 8. Compact card styling & responsive desktop/mobile grids
  assert.ok(
    reportHtml.includes('grid-cols-1 sm:grid-cols-2 gap-2.5'),
    'Child & Parent info cards must use compact 2-column desktop / stacked mobile grid'
  );
  assert.ok(
    reportHtml.includes('grid-cols-2 sm:grid-cols-4'),
    'Screening metadata must use compact 4-column desktop / 2-column mobile grid'
  );
  assert.ok(
    !reportHtml.includes('data-testid="report-summary-indicator"') &&
      reportHtml.includes('data-testid="report-area-summary-section"') &&
      reportHtml.includes('60 / 100') &&
      reportHtml.includes('not a clinical score or diagnosis'),
    'Duplicate Screening Summary Indicator card must be removed while Area-by-Area Screening Summary preserves score, progress bar, and explanation'
  );

  // 9 & 10. Navigation bar displays unchanged ManoSetu logo + two-level ManoSetu / Early Development Check identity
  const headerHtml = renderToStaticMarkup(
    React.createElement(
      LanguageProvider,
      null,
      React.createElement(Header, {
        currentScreen: 'parent_summary',
        onNavigate: noop,
        onReset: noop,
        hasObservations: true,
        isSubmitted: true,
      })
    )
  );
  assert.ok(headerHtml.includes('alt="ManoSetu Logo"'), 'ManoSetu logo image must remain unchanged');
  assert.ok(headerHtml.includes('data-testid="nav-brand-identity"'), 'Brand identity container must render');
  assert.ok(headerHtml.includes('ManoSetu'), 'Primary brand name ManoSetu must render');
  assert.ok(
    headerHtml.includes('data-testid="nav-brand-descriptor"') &&
      headerHtml.includes('Early Development Check'),
    'Supporting descriptor "Early Development Check" must render beside logo'
  );

  // 11. WhatsApp functionality elsewhere in the app remains completely untouched
  assert.ok(
    fs.existsSync(path.resolve('src/components/WhatsAppDeliveryModal.tsx')),
    'WhatsAppDeliveryModal must remain intact'
  );
});

// Test G: Final Report UI Cleanup — Score UI Deduplication, Puzzle Animation Removal, Clean 7-Part Hierarchy & Single-Category Selection
test('Test G: Duplicate score & 4-piece puzzle removed, single-category selection preserved, and clean 7-part report hierarchy verified', () => {
  const noop = () => {};
  // Single-category observation (score: 2*100 + 8*50 = 600 / 10 = 60)
  const singleObs = buildControlledObservation({
    domains: [{ id: 'communication', letters: ['D', 'D', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'] }],
  });

  const singleReportHtml = renderToStaticMarkup(
    React.createElement(
      LanguageProvider,
      null,
      React.createElement(ParentSummaryScreen, {
        observationState: singleObs,
        initialViewMode: 'full_summary',
        onGoHome: noop,
        onViewPreviousAssessments: noop,
        onStartNewScreening: noop,
      })
    )
  );

  // AC 1 & 2: Duplicate standalone Screening Summary Indicator removed; score widget shown ONLY inside Area-by-Area Screening Summary
  assert.ok(
    !singleReportHtml.includes('data-testid="report-summary-indicator"') &&
      !singleReportHtml.includes('Screening Summary Indicator'),
    'Standalone "Screening Summary Indicator" card must be completely removed'
  );
  const scoreBadgeMatches = singleReportHtml.match(/60 \/ 100/g) || [];
  assert.equal(
    scoreBadgeMatches.length,
    1,
    `Visual score display "60 / 100" must appear exactly once in the full summary report (found ${scoreBadgeMatches.length})`
  );
  const progressbarMatches = singleReportHtml.match(/role="progressbar"/g) || [];
  assert.equal(
    progressbarMatches.length,
    1,
    `Single-area full summary must render exactly one score progressbar (found ${progressbarMatches.length})`
  );
  const areaSectionIdx = singleReportHtml.indexOf('data-testid="report-area-summary-section"');
  const scoreIdx = singleReportHtml.indexOf('60 / 100');
  assert.ok(
    areaSectionIdx !== -1 && scoreIdx > areaSectionIdx,
    'The single numerical score widget must render inside Area-by-Area Screening Summary'
  );

  // AC 3, 4, 5: Single-category selection enforced with radio UI, compact layout, no Select All / Clear All
  const domainSelectionHtml = renderToStaticMarkup(
    React.createElement(
      LanguageProvider,
      null,
      React.createElement(DomainSelectionScreen, {
        selectedDomainId: 'communication',
        childAgeMonths: 30,
        ageGroupId: '0_3',
        onSelectDomain: noop,
        onContinue: noop,
        onBack: noop,
      })
    )
  );
  assert.ok(
    domainSelectionHtml.includes('role="radiogroup"') &&
      domainSelectionHtml.includes('role="radio"'),
    'DomainSelectionScreen must use single-select radiogroup/radio semantics'
  );
  assert.ok(
    !domainSelectionHtml.includes('Select All') && !domainSelectionHtml.includes('Clear All'),
    'Multi-select "Select All" and "Clear All" controls must be removed'
  );
  assert.ok(
    domainSelectionHtml.includes('Choose One Area') &&
      domainSelectionHtml.includes('data-testid="step2-compact-age"') &&
      domainSelectionHtml.includes('10 Questions'),
    'Step 2 must render simplified heading, compact age line, and clean 10 Questions badge'
  );
  const checkedRadios = domainSelectionHtml.match(/aria-checked="true"/g) || [];
  assert.equal(checkedRadios.length, 1, 'Exactly one developmental category may be selected at a time');
  assert.equal(
    (domainSelectionHtml.match(/role="radio"/g) || []).length,
    10,
    'All 10 existing developmental domains must remain available'
  );

  // AC 4 & 5: App.tsx enforces single category per session and creates a separate Screening ID for another category
  const appSource = fs.readFileSync(path.resolve('src/App.tsx'), 'utf8');
  assert.ok(
    appSource.includes('const handleSelectDomain = (domainId: DomainId)') &&
      appSource.includes('selectedDomainIds: [domainId]') &&
      !appSource.includes('handleToggleDomain') &&
      !appSource.includes('handleSelectAllDomains'),
    'App.tsx must enforce single-category replacement without multi-select handlers'
  );
  assert.ok(
    appSource.includes('const handleStartAnotherCategory') &&
      appSource.includes('createFreshObservationState(language, preservedDetails)') &&
      appSource.includes('screeningService.generateScreeningId()'),
    'Starting another category must generate a separate Screening ID while preserving verified child/parent profile'
  );

  // AC 6: Historical multi-category records in Previous Assessments remain viewable without breaking
  const historicalMultiObs = buildControlledObservation({
    domains: [
      { id: 'communication', letters: ['D', 'D', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'] },
      { id: 'movement', letters: ['D', 'D', 'D', 'D', 'D', 'D', 'D', 'D', 'C', 'C'] },
    ],
  });
  const historicalHtml = renderToStaticMarkup(
    React.createElement(
      LanguageProvider,
      null,
      React.createElement(ParentSummaryScreen, {
        observationState: historicalMultiObs,
        initialViewMode: 'full_summary',
        onGoHome: noop,
        onViewPreviousAssessments: noop,
        onStartNewScreening: noop,
      })
    )
  );
  assert.ok(
    historicalHtml.includes('data-testid="report-area-score-card-communication"') &&
      historicalHtml.includes('data-testid="report-area-score-card-movement"') &&
      !historicalHtml.includes('data-testid="report-summary-indicator"'),
    'Historical multi-category screenings must continue displaying area-wise scores cleanly without duplicate summary card'
  );

  // AC 3 & 4: Four-piece puzzle animation, its unused CSS, and its translation keys are completely removed with NO replacement graphic
  assert.equal(
    fs.existsSync(path.resolve('src/components/ManoSetuPuzzleBrandSection.tsx')),
    false,
    'ManoSetuPuzzleBrandSection.tsx must be completely deleted'
  );
  assert.ok(
    !singleReportHtml.includes('manosetu-puzzle-brand-section') &&
      !singleReportHtml.includes('puzzle-piece-parent') &&
      !singleReportHtml.includes('Every connection matters.') &&
      !singleReportHtml.includes('ecosystem_8356a6e1'),
    'Report must NOT contain the 4-piece puzzle animation or any replacement decorative illustration'
  );
  const cssSource = fs.readFileSync(path.resolve('src/index.css'), 'utf8');
  assert.ok(
    !cssSource.includes('msPuzzle') &&
      !cssSource.includes('.ms-puzzle-') &&
      !cssSource.includes('puzzlePieceTL'),
    'All unused puzzle animation CSS keyframes and classes must be removed from src/index.css'
  );
  assert.ok(
    cssSource.includes('.no-scrollbar'),
    'src/index.css must include .no-scrollbar utility for ScrollDatePicker'
  );
  assert.equal(
    translations.en['brand_puzzle.headline'],
    undefined,
    'Unused brand_puzzle.* EN translation keys must be cleaned up'
  );
  assert.equal(
    translations.te['brand_puzzle.headline'],
    undefined,
    'Unused brand_puzzle.* TE translation keys must be cleaned up'
  );

  // Clean 7-part clinical full summary hierarchy with Question 11 populated and zero floating CDC overlap
  const obsWithQ11: ObservationState = {
    ...singleObs,
    oneImportantQuestion: 'She says a few words clearly at home but is shy around new people.',
  };
  const fullReportHtml = renderToStaticMarkup(
    React.createElement(
      LanguageProvider,
      null,
      React.createElement(ParentSummaryScreen, {
        observationState: obsWithQ11,
        initialViewMode: 'full_summary',
        onGoHome: noop,
        onViewPreviousAssessments: noop,
        onStartNewScreening: noop,
      })
    )
  );

  const idxHeaderEnd = fullReportHtml.indexOf('</header>');
  const idxAreaSummary = fullReportHtml.indexOf('data-testid="report-area-summary-section"');
  const idxStrengths = fullReportHtml.indexOf('Observed Strengths');
  const idxSupport = fullReportHtml.indexOf('Skills That May Benefit From Support');
  const idxParentQ11 = fullReportHtml.indexOf('data-testid="report-parent-observations-section"');
  const idxSection2 = fullReportHtml.indexOf('data-testid="report-section-2-meaning"');
  const idxHighlightedCta = fullReportHtml.indexOf('data-testid="book-assessment-cta"');
  const idxDisclaimer = fullReportHtml.indexOf('data-testid="report-clinical-disclaimer"');

  assert.ok(
    !fullReportHtml.includes('Overall Screening Summary') &&
      !fullReportHtml.includes('data-testid="overall-screening-summary-section"'),
    'Detailed Report must NOT duplicate Overall Screening Summary after it was moved to the Result page'
  );

  assert.ok(
    idxHeaderEnd !== -1 &&
      idxAreaSummary > idxHeaderEnd &&
      idxStrengths > idxAreaSummary &&
      idxSupport > idxStrengths &&
      idxParentQ11 > idxSupport &&
      idxSection2 > idxParentQ11 &&
      idxHighlightedCta > idxSection2 &&
      idxDisclaimer > idxHighlightedCta,
    'Full Summary must follow clean hierarchy: Screening Details -> Area Score Summary -> Strengths & Support -> Parent Observations (Q11) -> Recommended Next Steps & Book an Assessment CTA -> Clinical Disclaimer'
  );

  const betweenHeaderAndAreas = fullReportHtml.slice(idxHeaderEnd, idxAreaSummary);
  assert.ok(
    !betweenHeaderAndAreas.includes('<svg') &&
      !betweenHeaderAndAreas.includes('<img') &&
      !betweenHeaderAndAreas.includes('</section>') &&
      (betweenHeaderAndAreas.match(/<section\b/g) || []).length === 1,
    'Area-by-Area Screening Summary must immediately follow Section 1 header with no decorative graphic or intermediate section'
  );

  assert.ok(fullReportHtml.includes('data-testid="q11-original-response"'));
  assert.ok(fullReportHtml.includes('data-testid="q11-ai-interpretation"'));
  assert.ok(fullReportHtml.includes('data-testid="learning-recommendations-section"'));
  assert.ok(fullReportHtml.includes('data-testid="report-download-btn"'));
  assert.ok(fullReportHtml.includes('data-testid="report-previous-assessments-btn"'));
  assert.ok(fullReportHtml.includes('data-testid="report-back-to-result-btn"'));
  assert.ok(
    !fullReportHtml.includes('floating-explore-cdcs-btn'),
    'Overlapping floating Explore CDCs button must be completely removed'
  );
});

// Test H: Complete UX Simplification, Mobile Optimisation, Scroll-Wheel DOB Picker & Two-Stage Report Verification
test('Test H: ScrollDatePicker, reversed anonymous default, compact header/footer, single-line verified OTP, and Two-Stage Result Landing -> Full Summary flow', () => {
  const noop = () => {};

  // 1. ScrollDatePicker date math: leap years, month lengths, and future-date clamping
  assert.equal(getDaysInMonth(2024, 2), 29, '2024 leap year February must have 29 days');
  assert.equal(getDaysInMonth(2025, 2), 28, '2025 non-leap year February must have 28 days');
  assert.equal(getDaysInMonth(2025, 4), 30, 'April must have 30 days');
  assert.deepEqual(
    clampDatePartsToMax(2027, 12, 31, { year: 2026, month: 6, day: 15 }, 2010),
    { year: 2026, month: 6, day: 15 },
    'Future date must clamp strictly to maxDate'
  );
  assert.deepEqual(
    clampDatePartsToMax(2025, 2, 31, { year: 2026, month: 6, day: 15 }, 2010),
    { year: 2025, month: 2, day: 28 },
    'Invalid day 31 in Feb 2025 must clamp to 28'
  );

  const pickerHtml = renderToStaticMarkup(
    React.createElement(ScrollDatePicker, {
      value: '2023-05-14',
      maxDate: '2026-06-15',
      onChange: noop,
      language: 'en',
    })
  );
  assert.ok(pickerHtml.includes('data-testid="scroll-dob-picker"'));
  assert.ok(pickerHtml.includes('data-testid="dob-wheel-day"'));
  assert.ok(pickerHtml.includes('data-testid="dob-wheel-month"'));
  assert.ok(pickerHtml.includes('data-testid="dob-wheel-year"'));
  assert.ok(!pickerHtml.includes('type="date"'), 'Native input[type=date] must be replaced by scroll wheel');

  // 2. ChampionDetailsScreen: Child's Name enabled by default & anonymous checkbox unchecked by default
  const step1Html = renderToStaticMarkup(
    React.createElement(
      LanguageProvider,
      null,
      React.createElement(ChampionDetailsScreen, {
        initialDetails: {
          childName: '',
          isAnonymousChild: false,
          dob: '',
          calculatedAgeMonths: 0,
          prematurity: 'no',
          gender: 'boy',
          languages: ['English'],
          otherLanguage: '',
          completedBy: 'parent',
          anonymousId: 'MS-AN-123456',
          screeningDate: '2026-06-15',
          phoneVerified: false,
        },
        screeningId: 'MS-SCR-12345',
        isParentVerified: false,
        onParentVerified: noop,
        onParentVerificationCleared: noop,
        onSave: noop,
        onBack: noop,
      })
    )
  );
  assert.ok(
    step1Html.includes('data-testid="child-name-input"') &&
      !step1Html.includes('data-testid="child-name-input" disabled=""') &&
      !step1Html.includes('disabled="" id="champion-name"'),
    'Child Name input must be enabled by default when isAnonymousChild is false'
  );
  assert.ok(
    step1Html.includes('data-testid="keep-anonymous-checkbox"') &&
      !step1Html.includes('checked="" data-testid="keep-anonymous-checkbox"'),
    'Keep my child anonymous checkbox must be unchecked by default'
  );
  assert.ok(
    step1Html.includes('data-testid="scroll-dob-picker"'),
    'Step 1 must embed ScrollDatePicker for Date of Birth'
  );

  // 3. Mobile Header zero-overlap classes & compact WebsiteFooter
  const mobileHeaderHtml = renderToStaticMarkup(
    React.createElement(
      LanguageProvider,
      null,
      React.createElement(Header, {
        currentScreen: 'champion_details',
        onNavigate: noop,
        onBack: noop,
        onReset: noop,
        hasObservations: false,
        isSubmitted: false,
      })
    )
  );
  assert.ok(
    mobileHeaderHtml.includes('min-w-0 flex-1') && mobileHeaderHtml.includes('truncate'),
    'Header must allow left brand container to truncate gracefully so language pill never collides on mobile'
  );

  const footerHtml = renderToStaticMarkup(
    React.createElement(
      LanguageProvider,
      null,
      React.createElement(WebsiteFooter, {
        onNavigate: noop,
        hasObservations: false,
      })
    )
  );
  assert.ok(
    footerHtml.includes('data-testid="website-footer"') &&
      footerHtml.includes('pb-24 md:pb-5') &&
      !footerHtml.includes(translations.en['footer.tagline']),
    'Footer must stay compact with proper mobile BottomNav clearance and without redundant tagline wall'
  );

  // 4. Two-Stage Report Flow: Default Stage 1 Result Landing Page
  const obs = buildControlledObservation({
    domains: [{ id: 'communication', letters: ['D', 'D', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'] }],
  });
  const landingHtml = renderToStaticMarkup(
    React.createElement(
      LanguageProvider,
      null,
      React.createElement(ParentSummaryScreen, {
        observationState: obs,
        onGoHome: noop,
        onViewPreviousAssessments: noop,
        onStartNewScreening: noop,
        onReviewAnswers: noop,
      })
    )
  );
  assert.ok(landingHtml.includes('data-testid="report-result-landing"'), 'Default view must render Stage 1 Result Landing Page');
  assert.ok(landingHtml.includes('Your Child&#x27;s Screening Result'), 'Landing page heading must render');
  assert.ok(landingHtml.includes('data-testid="landing-score-value"') && landingHtml.includes('60 / 100'), 'Landing page must display prominent score');
  assert.ok(landingHtml.includes('data-testid="view-full-summary-btn"') && landingHtml.includes('View Full Summary'), 'Score card must display View Full Summary button');
  assert.ok(!landingHtml.includes('data-testid="book-assessment-cta"'), 'Score card on Stage 1 must NOT include Book an Assessment CTA');
  assert.ok(landingHtml.includes('data-testid="overall-screening-summary-section"'), 'Landing page must display dynamic Overall Screening Summary');
  assert.ok(landingHtml.includes('data-testid="landing-review-answers-btn"'), 'Landing page must retain Review quick link');
  assert.ok(!landingHtml.includes('floating-explore-cdcs-btn'), 'Landing page must NOT render overlapping floating Explore CDCs button');
  assert.ok(!landingHtml.includes('data-testid="report-full-summary"'), 'Full detailed summary must stay collapsed until View Full Summary is clicked');

  // 5. Server strict production OTP mode check
  const serverSource = fs.readFileSync(path.resolve('server.ts'), 'utf8');
  assert.ok(
    serverSource.includes("error: 'sms_not_configured'") &&
      serverSource.includes('isProductionStrict'),
    'server.ts must fail cleanly with sms_not_configured in strict production mode instead of leaking preview OTP'
  );

  // 6. All new EN & TE keys present
  for (const key of [
    'otp.preview_compact_note',
    'otp.err_sms_unavailable',
    'processing.preparing_short',
    'report.result_landing_heading',
    'report.result_landing_message',
    'report.view_full_summary_btn',
    'report.back_to_result_btn',
    'report.engaging_assessment_message',
  ]) {
    assert.ok(translations.en[key]?.trim(), `Missing EN key: ${key}`);
    assert.ok(translations.te[key]?.trim(), `Missing TE key: ${key}`);
  }
});

// Test I: Final Screening Result Page Layout Correction — Score Card, Overall Screening Summary, App Promo & Detailed Report Deduplication
test('Test I: Result page enforces exact order (Score Card -> Overall Summary -> App Promo -> Secondary Nav), dynamic summaries across results, View Full Summary only in Score Card, and zero duplication in Detailed Report', () => {
  const noop = () => {};

  const scoreCases: Array<{
    domainId: DomainId;
    expectedScore: number;
    letters: Array<'A' | 'B' | 'C' | 'D'>;
    expectedSummarySnippet: string;
  }> = [
    {
      domainId: 'communication',
      expectedScore: 0,
      letters: ['A'],
      expectedSummarySnippet: 'still emerging',
    },
    {
      domainId: 'movement',
      expectedScore: 60,
      letters: ['D', 'D', 'C', 'C', 'C', 'C', 'C', 'C', 'C', 'C'],
      expectedSummarySnippet: 'Gross Motor &amp; Movement',
    },
    {
      domainId: 'communication',
      expectedScore: 85,
      letters: ['D', 'D', 'D', 'D', 'D', 'D', 'D', 'C', 'C', 'C'],
      expectedSummarySnippet: '7 everyday strengths',
    },
    {
      domainId: 'communication',
      expectedScore: 100,
      letters: ['D'],
      expectedSummarySnippet: 'steady, encouraging everyday skills',
    },
  ];

  const distinctSummaries = new Set<string>();

  for (const sc of scoreCases) {
    const obs = buildControlledObservation({
      domains: [{ id: sc.domainId, letters: sc.letters }],
    });
    const scoring = calculateScreeningScoringResult(obs);
    assert.equal(
      scoring.domainSummaries[0].averageScore,
      sc.expectedScore,
      `Controlled answers must compute exact score ${sc.expectedScore}`
    );

    const landingHtml = renderToStaticMarkup(
      React.createElement(
        LanguageProvider,
        null,
        React.createElement(ParentSummaryScreen, {
          observationState: obs,
          onGoHome: noop,
          onViewPreviousAssessments: noop,
          onStartNewScreening: noop,
          onReviewAnswers: noop,
        })
      )
    );

    // AC 1, 3: Score card has single-line score with whitespace-nowrap, category above, progress bar below, View Full Summary CTA ONLY (no Book an Assessment or microcopy)
    assert.ok(
      landingHtml.includes(`>${sc.expectedScore} / 100</span>`),
      `Score ${sc.expectedScore} / 100 must render cleanly inside landing-score-value`
    );
    const scoreTagMatch = landingHtml.match(/<span[^>]*data-testid="landing-score-value"[^>]*>/);
    assert.ok(
      scoreTagMatch && scoreTagMatch[0].includes('whitespace-nowrap'),
      `Score ${sc.expectedScore} / 100 must apply whitespace-nowrap to prevent multi-line wrapping`
    );
    assert.ok(
      !landingHtml.includes('data-testid="book-assessment-cta"') &&
        !landingHtml.includes('Book an Assessment') &&
        !landingHtml.includes('Connect with a child development specialist.'),
      'Result page Score Card must NOT contain Book an Assessment button or its supporting text'
    );
    assert.equal(
      (landingHtml.match(/data-testid="view-full-summary-btn"/g) || []).length,
      1,
      'Exactly one View Full Summary button must render inside the Score Card'
    );

    // Exact element order inside Score Card and across the entire Result Page (items 1 through 7)
    const idxScreeningId = landingHtml.indexOf(obs.screeningId!);
    const idxHeading = landingHtml.indexOf('Your Child&#x27;s Screening Result');
    const idxScoreCard = landingHtml.indexOf('data-testid="landing-score-and-cta-card"');
    const idxCat = landingHtml.indexOf('data-testid="landing-score-category"');
    const idxScore = landingHtml.indexOf('data-testid="landing-score-value"');
    const idxProgress = landingHtml.indexOf('role="progressbar"');
    const idxFullBtn = landingHtml.indexOf('data-testid="view-full-summary-btn"');
    const idxOverallSummary = landingHtml.indexOf('data-testid="overall-screening-summary-section"');
    const idxAppPromo = landingHtml.indexOf('data-testid="manosetu-app-promo"');
    const idxSecondaryNav = landingHtml.indexOf('data-testid="landing-secondary-navigation"');
    const idxReviewLink = landingHtml.indexOf('data-testid="landing-review-answers-btn"');
    const idxAnotherArea = landingHtml.indexOf('Screen Another Area');
    const idxPrevAssessments = landingHtml.indexOf('Previous Assessments');

    assert.ok(
      idxScreeningId > -1 &&
        idxHeading > idxScreeningId &&
        idxScoreCard > idxHeading &&
        idxCat > idxScoreCard &&
        idxScore > idxCat &&
        idxProgress > idxScore &&
        idxFullBtn > idxProgress &&
        idxOverallSummary > idxFullBtn &&
        idxAppPromo > idxOverallSummary &&
        idxSecondaryNav > idxAppPromo &&
        idxReviewLink > idxSecondaryNav &&
        idxAnotherArea > idxReviewLink &&
        idxPrevAssessments > idxAnotherArea,
      `Score ${sc.expectedScore}: Result page must follow exact order: Area/Age & Screening ID -> Heading -> Score Card (Area -> Score -> Progress -> Outcome -> View Full Summary) -> Overall Screening Summary -> ManoSetu App Promotion -> Review / Screen Another Area / Previous Assessments`
    );

    // AC 2: Overall Screening Summary reflects dynamic score, area, and actual answers
    const summaryMatch = landingHtml.match(
      /<p[^>]*data-testid="overall-screening-summary-text"[^>]*>([\s\S]*?)<\/p>/
    );
    assert.ok(summaryMatch && summaryMatch[1].trim().length > 20, 'Overall Screening Summary text must render');
    assert.ok(
      summaryMatch[1].includes(sc.expectedSummarySnippet),
      `Score ${sc.expectedScore} (${sc.domainId}): Overall Screening Summary must reflect actual screening answers/domain (expected "${sc.expectedSummarySnippet}", got "${summaryMatch[1]}")`
    );
    distinctSummaries.add(summaryMatch[1]);

    // AC 5, 6: App promo appears once below Overall Screening Summary with logo, real Play Store & App Store buttons, and real Android & iOS QR codes
    assert.equal(
      (landingHtml.match(/data-testid="manosetu-app-promo"/g) || []).length,
      1,
      'Exactly one ManoSetu Mobile App section must appear on Result Landing Page'
    );
    assert.ok(
      landingHtml.includes('https://play.google.com/store/apps/details?id=org.manosetu.parent') &&
        landingHtml.includes('https://apps.apple.com/in/app/manosetu/id6819169751'),
      'Both real Google Play and App Store links must remain intact'
    );
    assert.ok(
      landingHtml.includes('QR code to download ManoSetu on Google Play for Android') &&
        landingHtml.includes('QR code to download ManoSetu on the Apple App Store for iOS'),
      'Both Android and iOS QR codes must remain present and accessible'
    );

    // AC 8: Responsive layout classes preserved on desktop & mobile
    assert.ok(
      landingHtml.includes('flex-col md:flex-row md:items-center md:justify-between'),
      'Score card and App promotion must stack cleanly on mobile and align side-by-side on desktop'
    );

    // AC 4, 7: Detailed report retains Strengths, Support, Interpretation/Book an Assessment CTA, Clinical Disclaimer, with ZERO duplicate Overall Summary or App Promo
    const fullSummaryHtml = renderToStaticMarkup(
      React.createElement(
        LanguageProvider,
        null,
        React.createElement(ParentSummaryScreen, {
          observationState: obs,
          initialViewMode: 'full_summary',
          onGoHome: noop,
          onViewPreviousAssessments: noop,
          onStartNewScreening: noop,
          onReviewAnswers: noop,
        })
      )
    );
    assert.ok(
      !fullSummaryHtml.includes('data-testid="overall-screening-summary-section"') &&
        !fullSummaryHtml.includes('Overall Screening Summary'),
      'Detailed Report must NOT duplicate Overall Screening Summary'
    );
    assert.ok(
      !fullSummaryHtml.includes('data-testid="manosetu-app-promo"'),
      'Detailed Report must NOT duplicate ManoSetu Mobile App section'
    );
    assert.ok(
      fullSummaryHtml.includes('data-testid="report-strengths-section"') &&
        fullSummaryHtml.includes('data-testid="report-support-section"') &&
        fullSummaryHtml.includes('data-testid="report-section-2-meaning"') &&
        fullSummaryHtml.includes('data-testid="book-assessment-cta"') &&
        fullSummaryHtml.includes('data-testid="report-clinical-disclaimer"'),
      'Detailed Report must retain Observed Strengths, Skills That May Benefit From Support, Interpretation/Recommendations with Book an Assessment CTA, and Clinical Disclaimer'
    );
  }

  assert.equal(
    distinctSummaries.size,
    scoreCases.length,
    'Overall Screening Summary must dynamically change across different screening scores and developmental areas'
  );
});

console.log(`\nCTO Review, Report Messaging, Navigation & UX Simplification tests passed: ${passed}\n`);
