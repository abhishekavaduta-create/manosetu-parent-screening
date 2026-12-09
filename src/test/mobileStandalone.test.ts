import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { LanguageProvider } from '../i18n/LanguageContext';
import { MobileTopBar } from '../mobile/components/MobileTopBar';
import { MobileBottomNav } from '../mobile/components/MobileBottomNav';
import { MobileHomeScreen } from '../mobile/screens/MobileHomeScreen';
import { MobileChildAndParentScreen } from '../mobile/screens/MobileChildAndParentScreen';
import { MobileAreaSelectionScreen } from '../mobile/screens/MobileAreaSelectionScreen';
import { MobileQuestionScreen } from '../mobile/screens/MobileQuestionScreen';
import { MobileImportantQuestionScreen } from '../mobile/screens/MobileImportantQuestionScreen';
import { MobileReviewScreen } from '../mobile/screens/MobileReviewScreen';
import { MobileResultAndReportScreen } from '../mobile/screens/MobileResultAndReportScreen';
import { MobileHistoryScreen } from '../mobile/screens/MobileHistoryScreen';
import { MobileCdcBookingSheet } from '../mobile/components/MobileCdcBookingSheet';
import { getEligibleQuestionsForDomain } from '../data/domains';
import { calculateScreeningScoringResult, scoreAnswerOption } from '../utils/scoringEngine';
import { generateParentOutcomeReport } from '../utils/observationInterpreter';
import { classifyScreeningOutcome } from '../utils/outcomeClassifier';
import { buildAssessmentBookingContext } from '../services/assessmentBookingIntegration';
import { MANOSETU_APP_STORE_URL, MANOSETU_PLAY_STORE_URL } from '../config/constants';
import { ObservationState } from '../types';
import { LanguageCode } from '../i18n/translations';

function renderWithLang(element: React.ReactElement, initialLang: LanguageCode = 'en'): string {
  // Ensure LanguageProvider initializes cleanly in Node SSR environment
  const g = globalThis as unknown as { localStorage?: { getItem: (k: string) => string | null; setItem: () => void; removeItem: () => void } };
  const prevStorage = g.localStorage;
  g.localStorage = {
    getItem: (key: string) => (key === 'manosetu_active_language' ? initialLang : null),
    setItem: () => {},
    removeItem: () => {},
  };
  try {
    return renderToStaticMarkup(React.createElement(LanguageProvider, null, element));
  } finally {
    g.localStorage = prevStorage;
  }
}

function buildObservationFixture(
  choiceLetter: 'A' | 'B' | 'C' | 'D',
  options?: { q11?: string }
): ObservationState {
  const domainId = 'communication' as const;
  const ageGroupId = '0_3' as const;
  const questions = getEligibleQuestionsForDomain(domainId, 30, ageGroupId);
  assert.ok(questions.length >= 10, 'Expected at least 10 eligible questions for communication 2–3y');

  const domainAnswers: Record<string, string> = {};
  const answerScores: ObservationState['answerScores'] = {};

  for (const q of questions) {
    const picked =
      q.options.find((opt) => opt.choiceLetter === choiceLetter) || q.options[0];
    domainAnswers[q.id] = picked.value;
    const score = scoreAnswerOption(q.id, picked.value, domainId);
    if (score) answerScores[q.id] = score;
  }

  const baseState: ObservationState = {
    screeningId: 'MS-MOB-2026-8841',
    parentId: 'PAR-MOB-101',
    selectedDomainId: domainId,
    selectedDomainIds: [domainId],
    ageGroupId,
    questionBankVersion: '2.1.0-age-aware',
    screeningDate: '2026-12-09',
    sessionCreatedAt: '2026-12-09T10:00:00.000Z',
    language: 'en',
    voiceInputUsed: false,
    championDetails: {
      childName: 'Aarav',
      isAnonymousChild: false,
      dob: '2024-06-09',
      calculatedAgeMonths: 30,
      effectiveAgeMonths: 30,
      ageGroupId,
      screeningDate: '2026-12-09',
      screeningTimestamp: '2026-12-09T10:00:00.000Z',
      prematurity: 'no',
      gender: 'boy',
      languages: ['English', 'Telugu'],
      otherLanguage: '',
      completedBy: 'parent',
      parentMode: 'verified',
      parentName: 'Priya Sharma',
      parentEmail: 'priya@example.com',
      phoneCountryCode: '+91',
      phoneVerified: true,
      phoneMasked: '+91 ******4321',
      phoneHash: 'sha256-test',
      anonymousId: 'PROF-MOB-778',
    },
    domainAnswers,
    answerScores,
    conditionalAnswers: {},
    oneImportantQuestion: options?.q11 ?? '',
    isSubmitted: true,
    submittedAt: '2026-12-09T10:05:00.000Z',
  };

  const scoringResult = calculateScreeningScoringResult(baseState);
  return {
    ...baseState,
    scoringResult,
  };
}

function runTests() {
  console.log('Running ManoSetu Mobile-Only Standalone HTML Verification Suite...\n');

  // 1. Screen 1: Mobile Home
  const homeHtml = renderWithLang(
    React.createElement(MobileHomeScreen, {
      savedCount: 2,
      onStart: () => {},
      onViewPreviousAssessments: () => {},
    })
  );
  assert.ok(homeHtml.includes('Early Screening. Better Understanding. Brighter Futures.'));
  assert.ok(homeHtml.includes('data-testid="mobile-start-screening-btn"'));
  assert.ok(homeHtml.includes('data-testid="mobile-home-history-btn"'));
  assert.ok(homeHtml.includes('(2)'));
  assert.ok(homeHtml.includes('data:image/png;base64,'), 'Home must render embedded Base64 logo');
  console.log('✓ Screen 1 (Home): logo, headline, Start Screening CTA, Previous Assessments');

  // 2. Screen 2: Child Details + Parent OTP Verification
  const fixture = buildObservationFixture('B');
  const childParentHtml = renderWithLang(
    React.createElement(MobileChildAndParentScreen, {
      screeningId: 'MS-MOB-001',
      initialDetails: { ...fixture.championDetails, phoneVerified: false, dob: '2024-06-09' },
      isParentVerified: false,
      onParentVerified: () => {},
      onParentVerificationCleared: () => {},
      onSave: () => {},
    })
  );
  assert.ok(childParentHtml.includes('data-testid="scroll-dob-picker"'), 'ScrollDatePicker required');
  assert.ok(childParentHtml.includes('data-testid="dob-wheel-day"'));
  assert.ok(childParentHtml.includes('data-testid="dob-wheel-month"'));
  assert.ok(childParentHtml.includes('data-testid="dob-wheel-year"'));
  assert.ok(childParentHtml.includes('data-testid="keep-anonymous-checkbox"'));
  assert.ok(childParentHtml.includes('data-testid="mobile-send-otp-btn"'));
  assert.ok(childParentHtml.includes('text-base'), 'Inputs must use 16px text-base to avoid iOS zoom');
  assert.ok(!childParentHtml.includes('material-symbols-outlined'), 'No Material Symbols font dependency');

  const verifiedChildParentHtml = renderWithLang(
    React.createElement(MobileChildAndParentScreen, {
      screeningId: 'MS-MOB-001',
      initialDetails: fixture.championDetails,
      isParentVerified: true,
      onParentVerified: () => {},
      onParentVerificationCleared: () => {},
      onSave: () => {},
    })
  );
  assert.ok(
    verifiedChildParentHtml.includes('data-testid="mobile-verified-banner"'),
    'Compact 1-line verified status must appear when verified'
  );
  console.log('✓ Screen 2 (Child & Parent Verification): ScrollDatePicker, OTP flow, 16px inputs, compact verified banner');

  // 3. Screen 3: Single Developmental Area Selection
  const areaHtml = renderWithLang(
    React.createElement(MobileAreaSelectionScreen, {
      selectedDomainId: 'communication',
      childAgeMonths: 30,
      ageGroupId: '0_3',
      onSelectDomain: () => {},
      onContinue: () => {},
    })
  );
  assert.ok(areaHtml.includes('role="radiogroup"'), 'Single-area radiogroup required');
  assert.ok(areaHtml.includes('grid-cols-2'), 'Compact 2-column mobile grid required');
  assert.ok(areaHtml.includes('data-testid="mobile-selected-area-summary"'));
  assert.ok(areaHtml.includes('separate screening for another area'));
  console.log('✓ Screen 3 (Developmental Area Selection): strict single-area 2-col radio grid');

  // 4. Screen 4: Developmental Questions (One at a time)
  const questionHtml = renderWithLang(
    React.createElement(MobileQuestionScreen, {
      selectedDomainIds: ['communication'],
      childAgeMonths: 30,
      ageGroupId: '0_3',
      domainAnswers: fixture.domainAnswers,
      onAnswerQuestion: () => {},
      onCompleteTenQuestions: () => {},
      onBackToSelection: () => {},
    })
  );
  assert.ok(questionHtml.includes('data-testid="mobile-question-screen"'));
  assert.ok(questionHtml.includes('data-testid="mobile-question-progress-label"'));
  assert.ok(questionHtml.includes('data-testid="mobile-question-prev-btn"'));
  assert.ok(questionHtml.includes('data-testid="mobile-question-next-btn"'));
  assert.ok(questionHtml.includes('min-h-[50px]'), 'Large tap targets for answer options');
  console.log('✓ Screen 4 (Questions): one-at-a-time layout, progress bar, large tap targets, Prev/Next');

  // 5. Question 11: Optional plain multiline textarea — ZERO mic / voice / STT
  const q11Html = renderWithLang(
    React.createElement(MobileImportantQuestionScreen, {
      selectedDomainId: 'communication',
      initialAnswer: '',
      onSubmitDirect: () => {},
      onOpenReview: () => {},
      onBack: () => {},
    })
  );
  assert.ok(q11Html.includes('data-testid="q11-observation-textarea"'));
  assert.ok(q11Html.includes('data-testid="q11-submit-btn"'));
  assert.ok(q11Html.includes('data-testid="q11-review-btn"'));
  assert.ok(
    !/\b(mic|microphone|voice|speech-to-text|dictat|record audio)\b/i.test(q11Html),
    'Q11 must have ZERO voice/mic/speech-to-text UI'
  );
  console.log('✓ Question 11: optional plain text box with ZERO microphone/voice/speech-to-text UI');

  // 6. Screen 5: Review & Submission
  const draftReviewHtml = renderWithLang(
    React.createElement(MobileReviewScreen, {
      observationState: { ...fixture, isSubmitted: false },
      onEditDomain: () => {},
      onEditImportantQuestion: () => {},
      onSubmitScreening: () => {},
      onBack: () => {},
    })
  );
  assert.ok(draftReviewHtml.includes('data-testid="mobile-review-edit-communication"'));
  assert.ok(draftReviewHtml.includes('data-testid="mobile-review-edit-q11"'));
  assert.ok(draftReviewHtml.includes('data-testid="mobile-review-submit-btn"'));
  console.log('✓ Screen 5 (Review & Submission): compact answers, edit buttons, Submit CTA');

  // 7. Screen 6: Screening Result — Exact 8-item order & single-line scores
  const resultFixture = buildObservationFixture('B'); // 25 / 100
  const resultHtml = renderWithLang(
    React.createElement(MobileResultAndReportScreen, {
      observationState: resultFixture,
      initialViewMode: 'landing',
      onReviewAnswers: () => {},
      onViewPreviousAssessments: () => {},
      onStartNewScreening: () => {},
    })
  );

  // Verify single-line score & no wrapping
  assert.ok(resultHtml.includes('data-testid="landing-score-value"'));
  assert.ok(resultHtml.includes('whitespace-nowrap'));
  assert.ok(resultHtml.includes('25 / 100'));

  // Verify Score Card contains ONLY View Full Summary CTA (NO Book an Assessment inside Stage 1)
  assert.ok(resultHtml.includes('data-testid="view-full-summary-btn"'));
  assert.ok(
    !resultHtml.includes('data-testid="book-assessment-cta"'),
    'Stage 1 Result Landing must NOT place Book an Assessment inside Score Card'
  );

  // Verify exact DOM order of all 8 required items on Screen 6
  const idxScreeningId = resultHtml.indexOf('data-testid="mobile-result-screening-id"');
  const idxScore = resultHtml.indexOf('data-testid="landing-score-value"');
  const idxProgress = resultHtml.indexOf('role="progressbar"');
  const idxOutcome = resultHtml.indexOf('data-testid="landing-outcome-label"');
  const idxViewFull = resultHtml.indexOf('data-testid="view-full-summary-btn"');
  const idxOverallSummary = resultHtml.indexOf('data-testid="overall-screening-summary-section"');
  const idxAppPromo = resultHtml.indexOf('data-testid="manosetu-app-promo"');
  const idxSecondaryNav = resultHtml.indexOf('data-testid="landing-secondary-navigation"');

  assert.ok(idxScreeningId > -1, 'Missing Screening ID');
  assert.ok(idxScreeningId < idxScore, '1. Screening ID must precede 2. Score');
  assert.ok(idxScore < idxProgress, '2. Score must precede 3. Progress bar');
  assert.ok(idxProgress < idxOutcome, '3. Progress bar must precede 4. Outcome label');
  assert.ok(idxOutcome < idxViewFull, '4. Outcome label must precede 5. View Full Summary');
  assert.ok(idxViewFull < idxOverallSummary, '5. View Full Summary must precede 6. Overall Summary');
  assert.ok(idxOverallSummary < idxAppPromo, '6. Overall Summary must precede 7. App Promo');
  assert.ok(idxAppPromo < idxSecondaryNav, '7. App Promo must precede 8. Secondary Nav');

  // Verify real Play Store, App Store links & Android/iOS QR SVGs
  assert.ok(resultHtml.includes(MANOSETU_PLAY_STORE_URL));
  assert.ok(resultHtml.includes(MANOSETU_APP_STORE_URL));
  assert.ok(resultHtml.includes('QR code to download ManoSetu on Google Play for Android'));
  assert.ok(resultHtml.includes('QR code to download ManoSetu on the Apple App Store for iOS'));
  assert.ok(resultHtml.includes('data-testid="landing-review-answers-btn"'));
  assert.ok(resultHtml.includes('data-testid="landing-screen-another-btn"'));
  assert.ok(resultHtml.includes('data-testid="landing-previous-assessments-btn"'));
  console.log('✓ Screen 6 (Screening Result): exact 8-item vertical order, single-line score, store links & QRs');

  // 8. Screen 7: Detailed Report (score < 100 with Q11 vs score === 100 without Q11)
  const reportWithQ11Fixture = buildObservationFixture('B', {
    q11: 'He avoids eye contact and does not respond to his name consistently.',
  });
  const reportWithQ11Html = renderWithLang(
    React.createElement(MobileResultAndReportScreen, {
      observationState: reportWithQ11Fixture,
      initialViewMode: 'full_summary',
      onViewPreviousAssessments: () => {},
      onStartNewScreening: () => {},
    })
  );
  assert.ok(reportWithQ11Html.includes('data-testid="report-full-summary"'));
  assert.ok(reportWithQ11Html.includes('data-testid="report-download-btn"'));
  assert.ok(reportWithQ11Html.includes('data-testid="report-area-summary-section"'));
  assert.ok(reportWithQ11Html.includes('data-testid="report-strengths-section"'));
  assert.ok(reportWithQ11Html.includes('data-testid="report-support-section"'));
  assert.ok(reportWithQ11Html.includes('data-testid="report-parent-observations-section"'));
  assert.ok(reportWithQ11Html.includes('avoids eye contact'));
  assert.ok(reportWithQ11Html.includes('data-testid="report-section-2-meaning"'));
  assert.ok(reportWithQ11Html.includes('data-testid="book-assessment-cta"'));
  assert.ok(reportWithQ11Html.includes('data-testid="learning-recommendations-section"'));
  assert.ok(reportWithQ11Html.includes('data-testid="report-clinical-disclaimer"'));
  assert.ok(
    !reportWithQ11Html.includes('data-testid="overall-screening-summary-section"'),
    'Detailed Report must NOT duplicate Overall Screening Summary'
  );
  assert.ok(
    !reportWithQ11Html.includes('data-testid="manosetu-app-promo"'),
    'Detailed Report must NOT duplicate App Promotion'
  );

  // Score === 100 hides ManoAcademy learning recommendations & skipped Q11 hides Q11 section
  const perfectFixture = buildObservationFixture('D'); // 100 / 100
  const perfectResultHtml = renderWithLang(
    React.createElement(MobileResultAndReportScreen, {
      observationState: perfectFixture,
      initialViewMode: 'landing',
      onViewPreviousAssessments: () => {},
      onStartNewScreening: () => {},
    })
  );
  assert.ok(perfectResultHtml.includes('100 / 100'), '100 / 100 single-line score must render');

  const perfectReportHtml = renderWithLang(
    React.createElement(MobileResultAndReportScreen, {
      observationState: perfectFixture,
      initialViewMode: 'full_summary',
      onViewPreviousAssessments: () => {},
      onStartNewScreening: () => {},
    })
  );
  assert.ok(
    !perfectReportHtml.includes('data-testid="learning-recommendations-section"'),
    'Score === 100 must hide ManoAcademy learning recommendations'
  );
  assert.ok(
    !perfectReportHtml.includes('data-testid="report-parent-observations-section"'),
    'Skipped Q11 must omit Q11 section in detailed report'
  );
  console.log('✓ Screen 7 (Detailed Report): Q11 analysis, conditional ManoAcademy (<100), disclaimer, Book CTA, zero duplicates');

  // 9. Mobile CDC Bottom Sheet
  const reportObj = generateParentOutcomeReport(reportWithQ11Fixture);
  const outcomeObj = classifyScreeningOutcome(reportWithQ11Fixture.scoringResult!, reportObj);
  const bookingCtx = buildAssessmentBookingContext({
    observationState: reportWithQ11Fixture,
    report: reportObj,
    scoringResult: reportWithQ11Fixture.scoringResult!,
    outcomeCategory: outcomeObj.category,
    summaryScore: 25,
  });
  const cdcHtml = renderWithLang(
    React.createElement(MobileCdcBookingSheet, {
      isOpen: true,
      onClose: () => {},
      report: reportObj,
      bookingContext: bookingCtx,
    })
  );
  assert.ok(cdcHtml.includes('data-testid="mobile-cdc-booking-sheet"'));
  assert.ok(cdcHtml.includes('MS-MOB-2026-8841'));
  assert.ok(cdcHtml.includes('Prototype Notice'));
  console.log('✓ Mobile CDC Booking Sheet: preserved screening context & honest prototype disclosure');

  // 10. Mobile Navigation (TopBar + BottomNav keyboard/form auto-hide)
  const topBarHtml = renderWithLang(
    React.createElement(MobileTopBar, {
      currentScreen: 'domain_selection',
      onNavigateHome: () => {},
      onBack: () => {},
      onReset: () => {},
    })
  );
  assert.ok(topBarHtml.includes('data-testid="mobile-top-back-btn"'));
  assert.ok(topBarHtml.includes('data-testid="mobile-lang-toggle-btn"'));
  assert.ok(topBarHtml.includes('తెలుగు'));

  const navVisibleHtml = renderWithLang(
    React.createElement(MobileBottomNav, {
      currentScreen: 'welcome',
      hasObservations: true,
      isKeyboardOpen: false,
      onNavigate: () => {},
    })
  );
  assert.ok(navVisibleHtml.includes('data-testid="mobile-nav-home"'));
  assert.ok(navVisibleHtml.includes('data-testid="mobile-nav-observe"'));
  assert.ok(navVisibleHtml.includes('data-testid="mobile-nav-review"'));
  assert.ok(navVisibleHtml.includes('data-testid="mobile-nav-history"'));
  assert.ok(navVisibleHtml.includes('safe-area-inset-bottom'));

  const navHiddenOnKeyboard = renderWithLang(
    React.createElement(MobileBottomNav, {
      currentScreen: 'welcome',
      hasObservations: true,
      isKeyboardOpen: true,
      onNavigate: () => {},
    })
  );
  assert.equal(navHiddenOnKeyboard, '', 'BottomNav must auto-hide when virtual keyboard is open');

  const navHiddenOnForm = renderWithLang(
    React.createElement(MobileBottomNav, {
      currentScreen: 'champion_details',
      hasObservations: false,
      isKeyboardOpen: false,
      onNavigate: () => {},
    })
  );
  assert.equal(navHiddenOnForm, '', 'BottomNav must hide during Screen 2 form');

  const navHiddenOnQuestions = renderWithLang(
    React.createElement(MobileBottomNav, {
      currentScreen: 'domain_questions',
      hasObservations: true,
      isKeyboardOpen: false,
      onNavigate: () => {},
    })
  );
  assert.equal(navHiddenOnQuestions, '', 'BottomNav must hide during Screen 4 questions');
  console.log('✓ Mobile Navigation: TopBar EN/TE toggle, 4-tab BottomNav, auto-hide on forms/questions/keyboard');

  // 11. Telugu Language Switching & History Screen
  const teluguHomeHtml = renderWithLang(
    React.createElement(MobileHomeScreen, {
      savedCount: 0,
      onStart: () => {},
      onViewPreviousAssessments: () => {},
    }),
    'te'
  );
  assert.ok(/[\u0C00-\u0C7F]/.test(teluguHomeHtml), 'Telugu script must render on Home when language=te');

  const historyHtml = renderWithLang(
    React.createElement(MobileHistoryScreen, {
      onSelectObservation: () => {},
      onStartNewObservation: () => {},
    })
  );
  assert.ok(historyHtml.includes('data-testid="mobile-history-screen"'));
  console.log('✓ Telugu localization & Mobile Previous Assessments verified');

  // 12. Generated Standalone HTML File Verification
  const rootFile = path.resolve(process.cwd(), 'manosetu-mobile-screening.html');
  const publicFile = path.resolve(process.cwd(), 'public', 'manosetu-mobile-screening.html');
  assert.ok(fs.existsSync(rootFile), `Missing ${rootFile}`);
  assert.ok(fs.existsSync(publicFile), `Missing ${publicFile}`);

  const htmlContent = fs.readFileSync(rootFile, 'utf8');
  assert.ok(htmlContent.includes('viewport-fit=cover'), 'Missing viewport-fit=cover');
  assert.ok(htmlContent.includes('apple-mobile-web-app-capable'), 'Missing iOS web-app meta');
  assert.ok(htmlContent.includes('window.__MANOSETU_STANDALONE__ = true;'));
  assert.ok(htmlContent.includes('window.__MANOSETU_MOBILE_ONLY__ = true;'));
  assert.ok(htmlContent.includes('data:image/png;base64,'));
  assert.ok(htmlContent.includes(MANOSETU_PLAY_STORE_URL));
  assert.ok(htmlContent.includes(MANOSETU_APP_STORE_URL));
  assert.ok(!/<script[^>]+type=["']module["']/i.test(htmlContent));
  assert.ok(!/Material\+Symbols/i.test(htmlContent));
  assert.ok(htmlContent.includes('100dvh'), 'Missing 100dvh mobile viewport rule');
  assert.ok(htmlContent.includes('overflow-x:clip') || htmlContent.includes('overflow-x: clip'));
  console.log('✓ Standalone HTML (manosetu-mobile-screening.html) self-contained & mobile-ready');

  console.log('\nALL MOBILE STANDALONE TESTS PASSED SUCCESSFULLY!');
}

runTests();
