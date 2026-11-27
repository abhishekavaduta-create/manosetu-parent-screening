import React, { useCallback, useState } from 'react';
import {
  AppScreen,
  ChampionDetails,
  DomainId,
  ObservationState,
  ScreeningScoringResult,
} from './types';
import { Header } from './components/Header';
import { BottomNav } from './components/BottomNav';
import { WelcomeScreen } from './components/WelcomeScreen';
import { ChampionDetailsScreen } from './components/ChampionDetailsScreen';
import { DomainSelectionScreen } from './components/DomainSelectionScreen';
import { DomainQuestionScreen } from './components/DomainQuestionScreen';
import { ImportantQuestionScreen } from './components/ImportantQuestionScreen';
import { ReviewScreen } from './components/ReviewScreen';
import { ScreeningProcessingScreen } from './components/ScreeningProcessingScreen';
import { FinalConfirmationScreen } from './components/FinalConfirmationScreen';
import { ParentSummaryScreen } from './components/ParentSummaryScreen';
import { PreviousAssessmentsScreen } from './components/PreviousAssessmentsScreen';
import { TherapistReviewProcessScreen } from './components/TherapistReviewProcessScreen';
import { TherapistBriefScreen } from './components/TherapistBriefScreen';
import { PuzzleBackground } from './components/PuzzleBackground';
import { WebsiteFooter } from './components/WebsiteFooter';
import { calculateDevelopmentalAge } from './utils/formatters';
import { scoreAnswerOption } from './utils/scoringEngine';
import { AiParentReport } from './services/aiReportService';
import { screeningService } from './services/screeningService';
import { AGE_GROUP_CONFIGS } from './config/ageGroups';
import { useLanguage } from './i18n/LanguageContext';

const getInitialDateInfo = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return {
    screeningDate: `${year}-${month}-${day}`,
    sessionCreatedAt: now.toISOString(),
  };
};

function createFreshObservationState(language: string, existingDetails?: ChampionDetails): ObservationState {
  const freshDateInfo = getInitialDateInfo();
  const verifiedIdentity = screeningService.getVerifiedAnonymousIdentity();
  const parentId = verifiedIdentity?.parentId || screeningService.getOrCreateParentId();
  return {
    screeningId: screeningService.generateScreeningId(),
    parentId,
    selectedDomainId: undefined,
    language,
    voiceInputUsed: false,
    questionBankVersion: '2.1.0-age-aware',
    screeningDate: freshDateInfo.screeningDate,
    sessionCreatedAt: freshDateInfo.sessionCreatedAt,
    championDetails: existingDetails
      ? {
          ...existingDetails,
          screeningDate: freshDateInfo.screeningDate,
          screeningTimestamp: freshDateInfo.sessionCreatedAt,
        }
      : {
          dob: '',
          calculatedAgeMonths: 0,
          screeningDate: freshDateInfo.screeningDate,
          screeningTimestamp: freshDateInfo.sessionCreatedAt,
          prematurity: 'no',
          gender: 'boy',
          languages: ['English'],
          otherLanguage: '',
          completedBy: 'parent',
          parentMode: 'anonymous',
          anonymousId: verifiedIdentity?.anonymousId || screeningService.generateProfileId(),
          phoneVerified: verifiedIdentity?.phoneVerified || false,
          phoneMasked: verifiedIdentity?.phoneMasked,
          phoneHash: verifiedIdentity?.phoneHash,
          phoneConsentGranted: verifiedIdentity?.phoneConsentGranted || false,
          phoneConsentTimestamp: verifiedIdentity?.phoneConsentTimestamp,
          phoneVerificationMode: verifiedIdentity?.phoneVerificationMode,
        },
    selectedDomainIds: [],
    domainAnswers: {},
    answerScores: {},
    conditionalAnswers: {},
    oneImportantQuestion: '',
    isSubmitted: false,
  };
}

export default function App() {
  const { direction, language } = useLanguage();
  const [currentScreen, setCurrentScreen] = useState<AppScreen>('welcome');
  const [observationState, setObservationState] = useState<ObservationState>(() =>
    createFreshObservationState('en')
  );
  const [precomputedAiReport, setPrecomputedAiReport] = useState<AiParentReport | null>(null);
  const [isEditModeFromReview, setIsEditModeFromReview] = useState<boolean>(false);
  const [startAtLastQuestion, setStartAtLastQuestion] = useState<boolean>(false);

  // Calculate live developmental age for age-aware question bank resolution
  const ageData = calculateDevelopmentalAge(
    observationState.championDetails.dob,
    observationState.championDetails.prematurity,
    observationState.championDetails.weeksEarly ?? 4,
    observationState.screeningDate || observationState.championDetails.screeningDate
  );

  const effectiveAge = ageData.effectiveAgeMonths;
  const activeAgeGroupId =
    observationState.ageGroupId ||
    observationState.championDetails.ageGroupId ||
    ageData.ageGroupId ||
    undefined;

  const activeSingleDomainId: DomainId | null =
    observationState.selectedDomainId || observationState.selectedDomainIds[0] || null;

  // Full reset to Welcome
  const handleReset = () => {
    setPrecomputedAiReport(null);
    setObservationState(createFreshObservationState(language));
    setIsEditModeFromReview(false);
    setStartAtLastQuestion(false);
    setCurrentScreen('welcome');
  };

  // Start a NEW separate screening session (fresh screeningId, preserving previous assessments)
  const handleStartNewScreening = () => {
    setPrecomputedAiReport(null);
    setObservationState(createFreshObservationState(language));
    setIsEditModeFromReview(false);
    setStartAtLastQuestion(false);
    setCurrentScreen('champion_details');
  };

  // Step 1 -> Step 2 (Age Group / Champion Details with Verified Anonymous Identity)
  const handleSaveChampionDetails = (details: ChampionDetails, verifiedParentId?: string) => {
    const ageGroup = details.ageGroupId ? AGE_GROUP_CONFIGS[details.ageGroupId] : null;
    setObservationState((prev) => ({
      ...prev,
      parentId: verifiedParentId || prev.parentId,
      language,
      ageGroupId: details.ageGroupId || ageGroup?.id,
      questionBankId: details.questionBankId || ageGroup?.questionBankId,
      questionBankVersion: ageGroup?.questionBankVersion || prev.questionBankVersion,
      screeningDate: details.screeningDate || prev.screeningDate,
      sessionCreatedAt: details.screeningTimestamp || prev.sessionCreatedAt,
      championDetails: details,
    }));
    setCurrentScreen('domain_selection');
  };

  // Step 2: STRICTLY SINGLE developmental area selection (replaces any prior selection)
  const handleSelectSingleDomain = (domainId: DomainId) => {
    setObservationState((prev) => {
      const changed = prev.selectedDomainId !== domainId;
      return {
        ...prev,
        selectedDomainId: domainId,
        selectedDomainIds: [domainId],
        // Clear answers only if user switches area before starting questions
        domainAnswers: changed ? {} : prev.domainAnswers,
        answerScores: changed ? {} : prev.answerScores,
      };
    });
  };

  const handleContinueFromDomainSelection = () => {
    if (!activeSingleDomainId) return;
    setIsEditModeFromReview(false);
    setStartAtLastQuestion(false);
    setCurrentScreen('domain_questions');
  };

  // Step 3: Record strictly single-choice answer + 0–100 score
  const handleAnswerQuestion = (questionId: string, answer: string) => {
    const scoreRecord = scoreAnswerOption(
      questionId,
      answer,
      activeSingleDomainId || undefined
    );
    setObservationState((prev) => ({
      ...prev,
      domainAnswers: {
        ...prev.domainAnswers,
        [questionId]: answer,
      },
      answerScores: scoreRecord
        ? {
            ...(prev.answerScores || {}),
            [questionId]: scoreRecord,
          }
        : prev.answerScores,
    }));
  };

  const handleCompleteTenQuestions = () => {
    if (isEditModeFromReview) {
      setIsEditModeFromReview(false);
      setCurrentScreen('review');
    } else {
      setCurrentScreen('important_question');
    }
  };

  // Step 4 (Question 11): Primary Direct Submit -> 60-second Processing Screen (skips mandatory review)
  const handleDirectSubmitFromQ11 = (answer: string, voiceUsed: boolean) => {
    setPrecomputedAiReport(null);
    setObservationState((prev) => ({
      ...prev,
      language,
      oneImportantQuestion: answer,
      voiceInputUsed: voiceUsed,
    }));
    setCurrentScreen('processing_report');
  };

  // Step 4 (Question 11): Optional Review button -> ReviewScreen
  const handleOpenOptionalReview = (answer: string, voiceUsed: boolean) => {
    setObservationState((prev) => ({
      ...prev,
      language,
      oneImportantQuestion: answer,
      voiceInputUsed: voiceUsed,
    }));
    setCurrentScreen('review');
  };

  // Optional Review -> Direct Submit to 60-second Processing Screen
  const handleSubmitFromReview = () => {
    setPrecomputedAiReport(null);
    setCurrentScreen('processing_report');
  };

  const handleEditDomainFromReview = () => {
    setIsEditModeFromReview(true);
    setStartAtLastQuestion(false);
    setCurrentScreen('domain_questions');
  };

  // Step 5: 60-Second Processing Complete -> Completion / Ready Screen (WhatsApp / View Report)
  const handleProcessingComplete = useCallback(
    (
      submittedState: ObservationState,
      _scoringResult: ScreeningScoringResult,
      aiReport: AiParentReport
    ) => {
      setObservationState(submittedState);
      setPrecomputedAiReport(aiReport);
      setCurrentScreen('final_confirmation');
    },
    []
  );

  const handleVerifyWhatsApp = (phoneNumber: string) => {
    setObservationState((prev) => {
      const updated: ObservationState = {
        ...prev,
        championDetails: {
          ...prev.championDetails,
          whatsAppNumber: phoneNumber,
          whatsAppVerified: true,
        },
      };
      if (updated.isSubmitted) {
        screeningService.submitObservation(updated).catch(() => null);
      }
      return updated;
    });
  };

  const handleUpdateTherapistNotes = (notes: string) => {
    setObservationState((prev) => ({
      ...prev,
      therapistNotes: notes,
    }));
  };

  const handleGenericBack = () => {
    switch (currentScreen) {
      case 'champion_details':
        setCurrentScreen('welcome');
        break;
      case 'domain_selection':
        setCurrentScreen('champion_details');
        break;
      case 'domain_questions':
        if (isEditModeFromReview) {
          setIsEditModeFromReview(false);
          setCurrentScreen('review');
        } else {
          setCurrentScreen('domain_selection');
        }
        break;
      case 'important_question':
        setStartAtLastQuestion(true);
        setCurrentScreen('domain_questions');
        break;
      case 'review':
        setCurrentScreen('important_question');
        break;
      case 'final_confirmation':
        setCurrentScreen('previous_assessments');
        break;
      case 'parent_summary':
        setCurrentScreen('previous_assessments');
        break;
      case 'previous_assessments':
        setCurrentScreen('welcome');
        break;
      default:
        setCurrentScreen('welcome');
    }
  };

  const hasObservations = Object.keys(observationState.domainAnswers).length > 0;

  return (
    <div
      dir={direction}
      className="min-h-screen flex flex-col bg-[#fff8f4] text-[#261907] font-sans selection:bg-[#abedff] selection:text-[#001f26] relative"
    >
      {/* Subtle Ambient Background Puzzle Metaphor */}
      <PuzzleBackground />

      {/* Top Application Header */}
      <Header
        currentScreen={currentScreen}
        onNavigate={setCurrentScreen}
        onBack={
          currentScreen !== 'welcome' && currentScreen !== 'processing_report'
            ? handleGenericBack
            : undefined
        }
        onReset={handleReset}
        hasObservations={hasObservations}
        isSubmitted={observationState.isSubmitted}
      />

      {/* Screen Routing */}
      <div className="flex-1 flex flex-col justify-start">
        {currentScreen === 'welcome' && (
          <WelcomeScreen
            onStart={handleStartNewScreening}
            onViewPreviousAssessments={() => setCurrentScreen('previous_assessments')}
          />
        )}

        {currentScreen === 'champion_details' && (
          <ChampionDetailsScreen
            initialDetails={observationState.championDetails}
            onSave={handleSaveChampionDetails}
            onBack={() => setCurrentScreen('welcome')}
          />
        )}

        {currentScreen === 'domain_selection' && (
          <DomainSelectionScreen
            selectedDomainId={activeSingleDomainId}
            childAgeMonths={effectiveAge}
            ageGroupId={activeAgeGroupId}
            isPrematurityAdjusted={ageData.isPrematurityAdjusted}
            onSelectDomain={handleSelectSingleDomain}
            onContinue={handleContinueFromDomainSelection}
            onBack={() => setCurrentScreen('champion_details')}
          />
        )}

        {currentScreen === 'domain_questions' && activeSingleDomainId && (
          <DomainQuestionScreen
            selectedDomainId={activeSingleDomainId}
            childAgeMonths={effectiveAge}
            ageGroupId={activeAgeGroupId}
            domainAnswers={observationState.domainAnswers}
            onAnswerQuestion={handleAnswerQuestion}
            onCompleteTenQuestions={handleCompleteTenQuestions}
            onBackToSelection={() => setCurrentScreen('domain_selection')}
            editModeFromReview={isEditModeFromReview}
            onReturnToReview={() => {
              setIsEditModeFromReview(false);
              setCurrentScreen('review');
            }}
            startAtLastQuestion={startAtLastQuestion}
          />
        )}

        {currentScreen === 'important_question' && activeSingleDomainId && (
          <ImportantQuestionScreen
            selectedDomainId={activeSingleDomainId}
            initialAnswer={observationState.oneImportantQuestion}
            initialVoiceUsed={observationState.voiceInputUsed}
            onSubmitDirect={handleDirectSubmitFromQ11}
            onOpenReview={handleOpenOptionalReview}
            onBack={() => {
              setStartAtLastQuestion(true);
              setCurrentScreen('domain_questions');
            }}
          />
        )}

        {currentScreen === 'review' && (
          <ReviewScreen
            observationState={observationState}
            onEditDomain={handleEditDomainFromReview}
            onEditImportantQuestion={() => setCurrentScreen('important_question')}
            onSubmitScreening={handleSubmitFromReview}
            onBack={() => setCurrentScreen('important_question')}
          />
        )}

        {currentScreen === 'processing_report' && (
          <ScreeningProcessingScreen
            observationState={observationState}
            onComplete={handleProcessingComplete}
          />
        )}

        {currentScreen === 'final_confirmation' && (
          <FinalConfirmationScreen
            observationState={observationState}
            onViewReport={() => setCurrentScreen('parent_summary')}
            onViewPreviousAssessments={() => setCurrentScreen('previous_assessments')}
            onStartNewScreening={handleStartNewScreening}
            onVerifyWhatsApp={handleVerifyWhatsApp}
          />
        )}

        {currentScreen === 'parent_summary' && (
          <ParentSummaryScreen
            observationState={observationState}
            precomputedAiReport={precomputedAiReport}
            onGoHome={() => setCurrentScreen('welcome')}
            onViewPreviousAssessments={() => setCurrentScreen('previous_assessments')}
            onStartNewScreening={handleStartNewScreening}
            onVerifyWhatsApp={handleVerifyWhatsApp}
          />
        )}

        {currentScreen === 'previous_assessments' && (
          <PreviousAssessmentsScreen
            onSelectObservation={(saved, targetScreen) => {
              setPrecomputedAiReport(null);
              setObservationState(saved);
              setCurrentScreen(targetScreen);
            }}
            onStartNewObservation={handleStartNewScreening}
            onGoHome={() => setCurrentScreen('welcome')}
          />
        )}

        {currentScreen === 'therapist_process' && (
          <TherapistReviewProcessScreen
            observationState={observationState}
            onBack={() => setCurrentScreen('final_confirmation')}
            onVerifyWhatsApp={handleVerifyWhatsApp}
          />
        )}

        {currentScreen === 'therapist_brief' && (
          <TherapistBriefScreen
            observationState={observationState}
            onUpdateTherapistNotes={handleUpdateTherapistNotes}
            onBackToParentView={() => setCurrentScreen('parent_summary')}
          />
        )}
      </div>

      {/* ManoSetu Website Footer */}
      {currentScreen !== 'domain_questions' && currentScreen !== 'processing_report' && (
        <WebsiteFooter
          onNavigate={setCurrentScreen}
          hasObservations={hasObservations}
        />
      )}

      {/* Mobile Bottom Navigation */}
      {currentScreen !== 'processing_report' && (
        <BottomNav
          currentScreen={currentScreen}
          onNavigate={setCurrentScreen}
          hasObservations={hasObservations}
        />
      )}
    </div>
  );
}
