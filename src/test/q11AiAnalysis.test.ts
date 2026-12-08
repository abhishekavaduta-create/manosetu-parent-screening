/**
 * ManoSetu Question 11 – Optional Parent Observation & AI Analysis Verification Suite
 *
 * Covers all 9 acceptance scenarios:
 * 1. Exact Question 11 UI copy (EN & TE), single multiline textarea, zero mic/voice controls
 * 2. Static audit confirming complete removal of voice/mic permissions, APIs, and service
 * 3. Case A: Parent skips Question 11 (zero penalty, report renders cleanly without Q11 section)
 * 4. Case B (Concern): Developmental concerns mapped accurately & reflected in combined summary + export
 * 5. Case B (Positive observation): Positive parent observations recognized as strengths/context
 * 6. Case C (Contradiction): Discrepancy flagged when Q11 contradicts high-scoring structured answers,
 *    while original structured answers & numerical scores remain strictly unchanged
 * 7. Case D (Irrelevant/unclear text): Not forced into any domain, no artificial score, flagged for clarification
 * 8. Multi-observation note: Maps across domains without double-counting any single observation
 * 9. Bilingual (EN & TE), Therapist Brief review, and Gemini merge clinical safety guardrails
 */

import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { LanguageProvider } from '../i18n/LanguageContext';
import { ImportantQuestionScreen } from '../components/ImportantQuestionScreen';
import { ParentSummaryScreen } from '../components/ParentSummaryScreen';
import { TherapistBriefScreen } from '../components/TherapistBriefScreen';
import { calculateScreeningScoringResult } from '../utils/scoringEngine';
import { generateParentOutcomeReport } from '../utils/observationInterpreter';
import {
  buildPrivacySafeReportText,
  classifyScreeningOutcome,
} from '../utils/outcomeClassifier';
import {
  analyzeParentAdditionalObservation,
  mergeGeminiQ11Analysis,
} from '../utils/q11Analysis';
import { generateSafeDeterministicReport } from '../services/aiReportService';
import { getQuestionsForAgeGroupAndDomain } from '../data/ageQuestionBanks';
import { DomainId, ObservationState } from '../types';

function runTest(name: string, fn: () => void) {
  try {
    fn();
    console.log(`  PASS  ${name}`);
  } catch (err) {
    console.error(`  FAIL  ${name}`);
    throw err;
  }
}

function buildObservationState(params: {
  domainIds: DomainId[];
  answerChoiceIndex: number; // 0=A(0), 1=B(25), 2=C(50), 3=D(100)
  q11Text: string;
}): ObservationState {
  const domainAnswers: Record<string, string> = { safety_skill_loss: 'no' };
  for (const domainId of params.domainIds) {
    const questions = getQuestionsForAgeGroupAndDomain('0_3', domainId);
    for (const q of questions) {
      const opt = q.options[params.answerChoiceIndex] || q.options[0];
      domainAnswers[q.id] = opt.value;
    }
  }

  const base: ObservationState = {
    screeningId: 'MS-SCR-Q11TEST',
    parentId: 'MS-PAR-Q11TEST',
    selectedDomainId: params.domainIds[0],
    selectedDomainIds: params.domainIds,
    ageGroupId: '0_3',
    language: 'en',
    screeningDate: '2026-10-20',
    championDetails: {
      childName: 'Aarav',
      isAnonymousChild: false,
      dob: '2024-06-01',
      calculatedAgeMonths: 28,
      effectiveAgeMonths: 28,
      ageGroupId: '0_3',
      prematurity: 'no',
      gender: 'boy',
      languages: ['English', 'Telugu'],
      otherLanguage: '',
      completedBy: 'parent',
      anonymousId: 'MS-CH-Q1100',
      parentMode: 'verified',
      parentName: 'Priya Reddy',
      phoneVerified: true,
    },
    domainAnswers,
    conditionalAnswers: {},
    oneImportantQuestion: params.q11Text,
    isSubmitted: true,
    submittedAt: '2026-10-20T10:00:00.000Z',
  };

  const scoringResult = calculateScreeningScoringResult(base);
  return {
    ...base,
    answerScores: scoringResult.answerScores,
    scoringResult,
  };
}

function renderWithLanguage(lang: 'en' | 'te', element: React.ReactElement): string {
  const prevStorage = (globalThis as { localStorage?: Storage }).localStorage;
  const store = new Map<string, string>([['manosetu_active_language', lang]]);
  (globalThis as { localStorage?: unknown }).localStorage = {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, val: string) => {
      store.set(key, String(val));
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
    clear: () => store.clear(),
  };
  try {
    return renderToStaticMarkup(React.createElement(LanguageProvider, null, element));
  } finally {
    if (prevStorage === undefined) {
      delete (globalThis as { localStorage?: unknown }).localStorage;
    } else {
      (globalThis as { localStorage?: Storage }).localStorage = prevStorage;
    }
  }
}

console.log('\nManoSetu Question 11 – Optional Parent Observation & AI Analysis Tests');

runTest('1. Question 11 UI renders concise heading, placeholder, single textarea, and zero voice/mic/clutter UI', () => {
  const htmlEn = renderWithLanguage(
    'en',
    React.createElement(ImportantQuestionScreen, {
      selectedDomainId: 'communication',
      selectedDomainIds: ['communication'],
      initialAnswer: '',
      onSubmitDirect: () => {},
      onOpenReview: () => {},
      onBack: () => {},
    })
  );

  assert.ok(htmlEn.includes('Anything else to share?'), 'Concise heading must appear');
  assert.ok(
    htmlEn.includes('Share any other observation about your child...'),
    'Concise placeholder must appear'
  );
  assert.ok(
    !htmlEn.includes('ADDITIONAL OBSERVATIONS (OPTIONAL)'),
    'Repeated label above textarea must be removed'
  );
  assert.equal((htmlEn.match(/<textarea/g) || []).length, 1, 'Must render exactly one multiline textarea');
  assert.ok(!htmlEn.includes('mic'), 'Must NOT contain microphone icon or button');
  assert.ok(!htmlEn.includes('Start Speaking'), 'Must NOT contain Start Speaking button');
  assert.ok(!htmlEn.includes('Voice'), 'Must NOT contain voice labels');

  const htmlTe = renderWithLanguage(
    'te',
    React.createElement(ImportantQuestionScreen, {
      selectedDomainId: 'communication',
      selectedDomainIds: ['communication'],
      initialAnswer: '',
      onSubmitDirect: () => {},
      onOpenReview: () => {},
      onBack: () => {},
    })
  );
  assert.ok(htmlTe.includes('ఇంకేమైనా పంచుకోవాలనుకుంటున్నారా?'), 'Telugu heading must appear');
  assert.equal((htmlTe.match(/<textarea/g) || []).length, 1, 'Telugu view renders one textarea');
});

runTest('2. Static audit confirms voice recording, speech-to-text, and microphone permission are completely removed', () => {
  const q11Source = fs.readFileSync(
    path.resolve(process.cwd(), 'src/components/ImportantQuestionScreen.tsx'),
    'utf8'
  );
  for (const forbidden of [
    'SpeechRecognition',
    'webkitSpeechRecognition',
    'MediaRecorder',
    'getUserMedia',
    'voiceObservationService',
    'transcribeSpeechAudio',
  ]) {
    assert.ok(!q11Source.includes(forbidden), `ImportantQuestionScreen.tsx must not contain ${forbidden}`);
  }

  assert.equal(
    fs.existsSync(path.resolve(process.cwd(), 'src/services/voiceObservationService.ts')),
    false,
    'voiceObservationService.ts must be deleted'
  );

  const serverSource = fs.readFileSync(path.resolve(process.cwd(), 'server.ts'), 'utf8');
  for (const removedRoute of [
    '/api/transcribe-audio',
    '/api/observations/correct-transcript',
    '/api/observations/summarize',
  ]) {
    assert.ok(!serverSource.includes(removedRoute), `server.ts must not expose ${removedRoute}`);
  }

  const metadata = JSON.parse(
    fs.readFileSync(path.resolve(process.cwd(), 'metadata.json'), 'utf8')
  );
  assert.deepEqual(
    metadata.requestFramePermissions,
    [],
    'metadata.json must not request microphone permission'
  );
});

runTest('3. Case A – Skipped Question 11 produces zero penalty and omits Q11 report section cleanly', () => {
  const state = buildObservationState({
    domainIds: ['communication'],
    answerChoiceIndex: 3, // D = 100
    q11Text: '   ',
  });
  const report = generateParentOutcomeReport(state);
  const scoring = state.scoringResult!;
  const aiReport = generateSafeDeterministicReport(report, 'en', 'Talking & Communication', 100, {
    scoringResult: scoring,
    conditionalAnswers: state.conditionalAnswers,
  });

  assert.equal(aiReport.parentObservationAnalysis?.status, 'skipped');
  assert.equal(aiReport.parentObservationAnalysis?.relationshipToStructured, 'none');
  assert.equal(aiReport.parentObservationAnalysis?.needsProfessionalClarification, false);
  assert.equal(scoring.domainSummaries[0].averageScore, 100, 'Score must remain strictly 100');

  const summaryHtml = renderWithLanguage(
    'en',
    React.createElement(ParentSummaryScreen, {
        observationState: state,
        precomputedAiReport: aiReport,
        initialViewMode: 'full_summary',
        onGoHome: () => {},
        onViewPreviousAssessments: () => {},
        onStartNewScreening: () => {},
      })
  );
  assert.ok(
    !summaryHtml.includes('report-parent-observations-section'),
    'Skipped Q11 must not render empty Parent Additional Observations section'
  );

  const exportedText = buildPrivacySafeReportText({
    observationState: state,
    report,
    scoringResult: scoring,
    outcome: classifyScreeningOutcome(scoring, report),
    ageGroupLabel: '0–3 Years',
    language: 'en',
    parentObservationAnalysis: aiReport.parentObservationAnalysis,
  });
  assert.ok(
    !exportedText.includes("PARENT'S ADDITIONAL OBSERVATIONS"),
    'Exported report omits Q11 section when skipped'
  );
});

runTest('4. Case B (Concern) – Developmental concern is mapped, reflected in combined summary, report UI, and text export without altering scores', () => {
  const note =
    'He covers his ears whenever the mixer runs and refuses solid food textures at mealtime.';
  const state = buildObservationState({
    domainIds: ['communication'],
    answerChoiceIndex: 2, // C = 50
    q11Text: note,
  });
  const report = generateParentOutcomeReport(state);
  const scoring = state.scoringResult!;
  const scoreBefore = scoring.domainSummaries[0].averageScore;

  const aiReport = generateSafeDeterministicReport(report, 'en', 'Talking & Communication', scoreBefore, {
    scoringResult: scoring,
    conditionalAnswers: state.conditionalAnswers,
  });

  const q11 = aiReport.parentObservationAnalysis!;
  assert.equal(q11.status, 'analyzed');
  assert.equal(q11.originalResponse, note);
  assert.ok(q11.relevantDomains.some((d) => d.domainId === 'sensory'), 'Should map sensory concern');
  assert.ok(q11.relevantDomains.some((d) => d.domainId === 'feeding'), 'Should map feeding concern');
  assert.ok(q11.additionalUncapturedConcerns.length >= 1, 'Should identify uncaptured concerns outside communication');
  assert.equal(scoring.domainSummaries[0].averageScore, scoreBefore, 'Numerical score must never change');
  assert.ok(
    aiReport.executiveSummary.includes('Combined screening interpretation'),
    'Executive summary should integrate Combined Screening Interpretation'
  );

  const summaryHtml = renderWithLanguage(
    'en',
    React.createElement(ParentSummaryScreen, {
        observationState: state,
        precomputedAiReport: aiReport,
        initialViewMode: 'full_summary',
        onGoHome: () => {},
        onViewPreviousAssessments: () => {},
        onStartNewScreening: () => {},
      })
  );
  assert.ok(summaryHtml.includes('report-parent-observations-section'));
  assert.ok(summaryHtml.includes("Parent&#x27;s Additional Observations"));
  assert.ok(summaryHtml.includes('covers his ears whenever the mixer runs'));

  const exportedText = buildPrivacySafeReportText({
    observationState: state,
    report,
    scoringResult: scoring,
    outcome: classifyScreeningOutcome(scoring, report),
    ageGroupLabel: '0–3 Years',
    language: 'en',
    parentObservationAnalysis: q11,
  });
  assert.ok(exportedText.includes("PARENT'S ADDITIONAL OBSERVATIONS:"));
  assert.ok(exportedText.includes(note));
});

runTest('5. Case B (Positive observation) – Positive observations are recognized as strengths without false concerns', () => {
  const note =
    'She speaks clearly in full sentences, makes great eye contact, and enjoys playing with friends at the park.';
  const state = buildObservationState({
    domainIds: ['communication'],
    answerChoiceIndex: 3, // D = 100
    q11Text: note,
  });
  const report = generateParentOutcomeReport(state);
  const analysis = analyzeParentAdditionalObservation({
    observationText: note,
    report,
    scoringResult: state.scoringResult!,
    language: 'en',
  });

  assert.equal(analysis.status, 'analyzed');
  assert.ok(analysis.identifiedStrengths.length >= 1, 'Should capture positive strengths');
  assert.equal(analysis.identifiedConcerns.length, 0, 'Should not invent concerns from positive note');
  assert.equal(analysis.discrepancies.length, 0, 'Should not flag discrepancy when aligned with high score');
});

runTest('6. Case C (Contradiction) – Flags discrepancy when Q11 contradicts high-scoring structured answers while keeping scores strictly untouched', () => {
  const note =
    'Actually my child does not speak any words yet and struggles to express wants without crying.';
  const state = buildObservationState({
    domainIds: ['communication'],
    answerChoiceIndex: 3, // D = 100 (high structured score)
    q11Text: note,
  });
  const report = generateParentOutcomeReport(state);
  const scoring = state.scoringResult!;
  assert.equal(scoring.domainSummaries[0].averageScore, 100);

  const aiReport = generateSafeDeterministicReport(report, 'en', 'Talking & Communication', 100, {
    scoringResult: scoring,
    conditionalAnswers: state.conditionalAnswers,
  });
  const q11 = aiReport.parentObservationAnalysis!;

  assert.equal(q11.status, 'analyzed');
  assert.equal(q11.relationshipToStructured, 'contradicts');
  assert.equal(q11.needsProfessionalClarification, true);
  assert.ok(q11.discrepancies.length >= 1, 'Must flag discrepancy');
  assert.equal(q11.discrepancies[0].domainId, 'communication');
  assert.equal(
    scoring.domainSummaries[0].averageScore,
    100,
    'Structured numerical score MUST remain 100 and never be overwritten'
  );

  const summaryHtml = renderWithLanguage(
    'en',
    React.createElement(ParentSummaryScreen, {
        observationState: state,
        precomputedAiReport: aiReport,
        initialViewMode: 'full_summary',
        onGoHome: () => {},
        onViewPreviousAssessments: () => {},
        onStartNewScreening: () => {},
      })
  );
  assert.ok(summaryHtml.includes('q11-discrepancy-callout'), 'Report UI must show discrepancy callout');
  assert.ok(summaryHtml.includes('Point for Professional Clarification'));
});

runTest('7. Case D (Irrelevant or unclear text) – Not forced into any domain, no artificial score, flagged for clarification', () => {
  for (const unclearInput of [
    'hello testing 123',
    'We visited grandmother yesterday and bought mangoes from the market.',
    'asdfghjkl',
  ]) {
    const state = buildObservationState({
      domainIds: ['communication'],
      answerChoiceIndex: 2,
      q11Text: unclearInput,
    });
    const report = generateParentOutcomeReport(state);
    const analysis = analyzeParentAdditionalObservation({
      observationText: unclearInput,
      report,
      scoringResult: state.scoringResult!,
      language: 'en',
    });

    assert.equal(
      analysis.status,
      'unclear_or_irrelevant',
      `Input "${unclearInput}" must be classified as unclear_or_irrelevant`
    );
    assert.equal(analysis.relevantDomains.length, 0, 'Must NOT force unclear text into any domain');
    assert.equal(analysis.relationshipToStructured, 'needs_clarification');
    assert.equal(analysis.needsProfessionalClarification, true);
    assert.equal(analysis.discrepancies.length, 0);
  }
});

runTest('8. Multi-observation note maps cleanly across distinct domains without double-counting any single observation', () => {
  const note =
    'Understands everything we say, but only uses 5 words and covers his ears for loud mixer sounds.';
  const state = buildObservationState({
    domainIds: ['communication'],
    answerChoiceIndex: 1, // B = 25
    q11Text: note,
  });
  const report = generateParentOutcomeReport(state);
  const analysis = analyzeParentAdditionalObservation({
    observationText: note,
    report,
    scoringResult: state.scoringResult!,
    language: 'en',
  });

  const domainIds = analysis.relevantDomains.map((d) => d.domainId);
  assert.equal(new Set(domainIds).size, domainIds.length, 'Mapped domains must be deduplicated');
  assert.ok(domainIds.includes('understanding'), 'First clause maps to understanding');
  assert.ok(domainIds.includes('communication'), 'Second clause maps to communication');
  assert.ok(domainIds.includes('sensory'), 'Third clause maps to sensory');
  assert.ok(analysis.identifiedStrengths.length >= 1, 'Captures receptive strength');
  assert.ok(analysis.identifiedConcerns.length >= 2, 'Captures expressive + sensory concerns');
});

runTest('9. Bilingual Telugu analysis, Therapist Brief rendering, and Gemini merge clinical guardrails work cleanly', () => {
  const teNote = 'మా అబ్బాయి పేరు పిలిస్తే స్పందిస్తాడు, కానీ ఇంకా స్పష్టంగా పదాలు మాట్లాడటం లేదు.';
  const state = buildObservationState({
    domainIds: ['communication'],
    answerChoiceIndex: 3, // D = 100 (contradicts Telugu speech concern!)
    q11Text: teNote,
  });
  const report = generateParentOutcomeReport(state);
  const detTe = analyzeParentAdditionalObservation({
    observationText: teNote,
    report,
    scoringResult: state.scoringResult!,
    language: 'te',
  });

  assert.equal(detTe.status, 'analyzed');
  assert.equal(detTe.relationshipToStructured, 'contradicts');
  assert.ok(detTe.interpretationSummary.includes('నిర్మాణాత్మక'), 'Produces Telugu interpretation');

  // Verify mergeGeminiQ11Analysis preserves verbatim text, strips diagnostic wording, and preserves score contradiction
  const merged = mergeGeminiQ11Analysis(
    {
      status: 'analyzed',
      relationshipToStructured: 'supports',
      relevantDomainIds: ['communication', 'invalid_domain_xyz'],
      interpretationSummary: 'Your child has autism and needs support.',
      combinedInterpretationNote: 'Combined review recommended.',
      discrepancies: [],
      needsProfessionalClarification: false,
    },
    detTe,
    'en'
  );
  assert.equal(merged.originalResponse, teNote, 'Verbatim original response must always be preserved');
  assert.ok(!/has autism/i.test(merged.interpretationSummary), 'Diagnostic wording must be sanitized');
  assert.equal(
    merged.relationshipToStructured,
    'contradicts',
    'Deterministic numerical-score discrepancy must never be silently dropped'
  );
  assert.ok(
    merged.relevantDomains.every((d) => d.domainId !== ('invalid_domain_xyz' as DomainId)),
    'Invalid domain IDs must be rejected'
  );

  // TherapistBriefScreen renders original Q11 + AI synthesis cleanly without crashing
  const therapistHtml = renderToStaticMarkup(
    React.createElement(TherapistBriefScreen, {
      observationState: {
        ...state,
        generatedReport: {
          summaryScore: 100,
          summaryExplanation: 'Summary',
          generatedAt: new Date().toISOString(),
          language: 'en',
          isAiGenerated: false,
          parentObservationAnalysis: merged,
        },
      },
      onUpdateTherapistNotes: () => {},
      onBackToParentView: () => {},
    })
  );
  assert.ok(therapistHtml.includes("Parent&#x27;s Additional Observations (Question 11)"));
  assert.ok(therapistHtml.includes('Discrepancy Flagged for Clinical Clarification'));
});

console.log('\nAll 9 Question 11 AI analysis & UI verification checks passed!\n');
