import React, { useCallback, useEffect, useState } from 'react';
import {
  AppScreen,
  ChampionDetails,
  DomainId,
  ObservationState,
  ScreeningScoringResult,
  VerifiedParentPayload,
} from './types';
import { DOMAINS } from './data/domains';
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
import { getActiveVerificationToken, linkVerifiedScreeningSession } from './services/otpService';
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

function createFreshObservationState(
  language: string,
  existingDetails?: ChampionDetails
): ObservationState {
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
          childName: '',
          isAnonymousChild: false,
          dob: '',
          calculatedAgeMonths: 0,
          screeningDate: freshDateInfo.screeningDate,
          screeningTimestamp: freshDateInfo.sessionCreatedAt,
          prematurity: 'no',
          gender: 'boy',
          languages: ['English'],
          otherLanguage: '',
          completedBy: 'parent',
          parentMode: verifiedIdentity?.phoneVerified ? 'verified' : 'anonymous',
          parentName: verifiedIdentity?.parentName || '',
          parentEmail: verifiedIdentity?.parentEmail || '',
          phoneCountryCode: verifiedIdentity?.phoneCountryCode || '+91',
          anonymousId: verifiedIdentity?.anonymousId || screeningService.generateProfileId(),
          phoneVerified: false, // Always require explicit Step 3 confirmation for a brand-new session
          phoneMasked: verifiedIdentity?.phoneMasked,
          phoneHash: verifiedIdentity?.phoneHash,
          phoneConsentGranted: verifiedIdentity?.phoneConsentGranted || false,
          phoneConsentTimestamp: verifiedIdentity?.phoneConsentTimestamp,
          phoneVerificationMode: verifiedIdentity?.phoneVerificationMode,
          parentAccountStatus: verifiedIdentity?.parentAccountStatus,
        },
    selectedDomainIds: [],
    domainAnswers: {},
    answerScores: {},
    conditionalAnswers: {},
    oneImportantQuestion: '',
    isSubmitted: false,
  };
}

function loadInitialSession(): { screen: AppScreen; state: ObservationState } {
  const baseState = createFreshObservationState('en');
  const draft = screeningService.loadOnboardingDraft();
  if (!draft) {
    return { screen: 'welcome', state: baseState };
  }

  // Never trust a stored draft to bypass OTP verification on Page 2
  const restoredDetails: ChampionDetails = {
    ...baseState.championDetails,
    ...draft.championDetails,
    phoneVerified: false,
    parentPhone: undefined,
    whatsAppNumber: undefined,
  };
  const restoredDomains = draft.selectedDomainIds
    .filter((id) => DOMAINS.some((d) => d.id === id))
    .slice(0, 1);

  // Always restore to Page 2 (Child Details & Parent Verification) while preserving
  // entered child details and any single previously selected developmental area
  const restoredScreen: AppScreen = 'champion_details';

  return {
    screen: restoredScreen,
    state: {
      ...baseState,
      championDetails: restoredDetails,
      selectedDomainId: restoredDomains[0],
      selectedDomainIds: restoredDomains,
    },
  };
}

export default function App() {
  const { direction, language } = useLanguage();
  const initialSession = React.useMemo(() => loadInitialSession(), []);
  const [currentScreen, setCurrentScreen] = useState<AppScreen>(initialSession.screen);
  const [observationState, setObservationState] = useState<ObservationState>(initialSession.state);
  const [precomputedAiReport, setPrecomputedAiReport] = useState<AiParentReport | null>(null);
  const [isEditModeFromReview, setIsEditModeFromReview] = useState<boolean>(false);
  const [editDomainIdFromReview, setEditDomainIdFromReview] = useState<DomainId | null>(null);
  const [startAtLastQuestion, setStartAtLastQuestion] = useState<boolean>(false);

  // Reset viewport scroll cleanly when switching screens
  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [currentScreen]);

  // Persist non-secret onboarding draft across Page 2 (Child Details) & Page 3 (Developmental Areas)
  useEffect(() => {
    if (
      currentScreen === 'champion_details' ||
      currentScreen === 'domain_selection'
    ) {
      if (
        observationState.championDetails.dob ||
        observationState.championDetails.childName ||
        observationState.championDetails.parentName ||
        observationState.selectedDomainIds.length > 0
      ) {
        screeningService.saveOnboardingDraft({
          currentScreen,
          championDetails: observationState.championDetails,
          selectedDomainIds: observationState.selectedDomainIds,
        });
      }
    }
  }, [currentScreen, observationState.championDetails, observationState.selectedDomainIds]);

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

  const activeSelectedDomainIds: DomainId[] =
    observationState.selectedDomainIds.length > 0
      ? observationState.selectedDomainIds
      : observationState.selectedDomainId
        ? [observationState.selectedDomainId]
        : [];
  const activePrimaryDomainId: DomainId | null = activeSelectedDomainIds[0] || null;

  // Full reset to Welcome
  const handleReset = () => {
    screeningService.clearOnboardingDraft();
    setPrecomputedAiReport(null);
    setObservationState(createFreshObservationState(language));
    setIsEditModeFromReview(false);
    setEditDomainIdFromReview(null);
    setStartAtLastQuestion(false);
    setCurrentScreen('welcome');
  };

  // Start a NEW separate screening session (fresh screeningId, preserving previous assessments)
  const handleStartNewScreening = () => {
    screeningService.clearOnboardingDraft();
    setPrecomputedAiReport(null);
    setObservationState(createFreshObservationState(language));
    setIsEditModeFromReview(false);
    setEditDomainIdFromReview(null);
    setStartAtLastQuestion(false);
    setCurrentScreen('champion_details');
  };

  // Start a separate screening for ANOTHER developmental category while preserving child & verified parent identity
  const handleStartAnotherCategory = () => {
    screeningService.clearOnboardingDraft();
    setPrecomputedAiReport(null);
    const preservedDetails: ChampionDetails = {
      ...observationState.championDetails,
    };
    const freshSession = createFreshObservationState(language, preservedDetails);
    const canJumpToAreaSelection =
      Boolean(preservedDetails.dob) && Boolean(preservedDetails.phoneVerified);
    setObservationState({
      ...freshSession,
      ageGroupId: observationState.ageGroupId,
      questionBankId: observationState.questionBankId,
      questionBankVersion: observationState.questionBankVersion,
      serverVerified: observationState.serverVerified,
      parentAccountStatus: observationState.parentAccountStatus,
    });
    setIsEditModeFromReview(false);
    setEditDomainIdFromReview(null);
    setStartAtLastQuestion(false);
    setCurrentScreen(canJumpToAreaSelection ? 'domain_selection' : 'champion_details');
  };

  // Page 2 (Child Details & Parent Verification) -> Page 3 (Developmental Areas)
  const handleSaveChampionDetails = (details: ChampionDetails) => {
    if (!details.phoneVerified && !observationState.championDetails.phoneVerified) {
      return;
    }
    const ageGroup = details.ageGroupId ? AGE_GROUP_CONFIGS[details.ageGroupId] : null;
    setObservationState((prev) => ({
      ...prev,
      language,
      ageGroupId: details.ageGroupId || ageGroup?.id,
      questionBankId: details.questionBankId || ageGroup?.questionBankId,
      questionBankVersion: ageGroup?.questionBankVersion || prev.questionBankVersion,
      screeningDate: details.screeningDate || prev.screeningDate,
      sessionCreatedAt: details.screeningTimestamp || prev.sessionCreatedAt,
      championDetails: {
        ...prev.championDetails,
        ...details,
        phoneVerified: Boolean(details.phoneVerified || prev.championDetails.phoneVerified),
      },
    }));
    setCurrentScreen('domain_selection');
  };

  // Preserve non-secret child draft fields while typing on Page 2
  const handleChildDraftChange = useCallback((partial: Partial<ChampionDetails>) => {
    setObservationState((prev) => ({
      ...prev,
      championDetails: {
        ...prev.championDetails,
        ...partial,
      },
    }));
  }, []);

  // Step 2: Strict single-category developmental area selection (replaces previous selection)
  const handleSelectDomain = (domainId: DomainId) => {
    setObservationState((prev) => {
      const isChangingCategory =
        prev.selectedDomainId !== undefined && prev.selectedDomainId !== domainId;
      return {
        ...prev,
        selectedDomainId: domainId,
        selectedDomainIds: [domainId],
        // Never mix answers or scores from a previously selected category
        ...(isChangingCategory ? { domainAnswers: {}, answerScores: {} } : {}),
      };
    });
  };

  // Page 2: Record verified parent details immediately on OTP verification
  const handleParentVerifiedOnPage2 = (payload: VerifiedParentPayload) => {
    setObservationState((prev) => ({
      ...prev,
      parentId: payload.parentId,
      serverVerified: payload.serverVerified,
      parentAccountStatus: payload.accountStatus,
      championDetails: {
        ...prev.championDetails,
        parentMode: 'verified',
        parentName: payload.parentName,
        parentEmail: payload.parentEmail,
        phoneCountryCode: payload.phoneCountryCode,
        phoneVerified: true,
        phoneMasked: payload.phoneMasked,
        phoneHash: payload.phoneHash,
        phoneConsentGranted: true,
        phoneConsentTimestamp: payload.verifiedAt,
        phoneVerificationMode: payload.verificationMode,
        parentAccountStatus: payload.accountStatus,
        otpVerifiedAt: payload.verifiedAt,
        anonymousId: payload.anonymousId,
      },
    }));
  };

  // Page 2: Clear verified state when user opts to verify a different mobile number
  const handleParentVerificationClearedOnPage2 = () => {
    setObservationState((prev) => ({
      ...prev,
      serverVerified: false,
      championDetails: {
        ...prev.championDetails,
        parentMode: 'anonymous',
        phoneVerified: false,
        phoneMasked: undefined,
        phoneHash: undefined,
        otpVerifiedAt: undefined,
      },
    }));
  };

  // Page 3 -> Screening Questions (Requires verified mobile + exactly 1 developmental area)
  const handleContinueFromDomainSelection = async () => {
    if (!observationState.championDetails.phoneVerified || !activePrimaryDomainId) {
      return;
    }

    const singleSelectedDomainIds: DomainId[] = [activePrimaryDomainId];

    // Bind verified parent account + screeningId + child profile + single selected area on backend
    if (getActiveVerificationToken()) {
      const linkRes = await linkVerifiedScreeningSession({
        screeningId: observationState.screeningId || screeningService.generateScreeningId(),
        selectedDomainIds: singleSelectedDomainIds,
        childProfile: {
          childName: observationState.championDetails.childName,
          isAnonymousChild: observationState.championDetails.isAnonymousChild,
          dob: observationState.championDetails.dob,
        },
      });
      if (linkRes.ok && linkRes.serverVerified) {
        setObservationState((prev) => ({
          ...prev,
          serverVerified: true,
        }));
      }
    }

    setIsEditModeFromReview(false);
    setEditDomainIdFromReview(null);
    setStartAtLastQuestion(false);
    setCurrentScreen('domain_questions');
  };

  // Preserve non-secret parent draft fields while typing on Page 2
  const handleParentContactDraftChange = useCallback(
    (partial: { parentName?: string; parentEmail?: string; phoneCountryCode?: string }) => {
      setObservationState((prev) => ({
        ...prev,
        championDetails: {
          ...prev.championDetails,
          parentName: partial.parentName ?? prev.championDetails.parentName,
          parentEmail: partial.parentEmail ?? prev.championDetails.parentEmail,
          phoneCountryCode: partial.phoneCountryCode ?? prev.championDetails.phoneCountryCode,
        },
      }));
    },
    []
  );

  // Step 4: Record strictly single-choice answer + 0–100 score
  const handleAnswerQuestion = (questionId: string, answer: string, domainId?: DomainId) => {
    const scoreRecord = scoreAnswerOption(
      questionId,
      answer,
      domainId || activePrimaryDomainId || undefined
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

  const handleCompleteQuestions = () => {
    if (isEditModeFromReview) {
      setIsEditModeFromReview(false);
      setEditDomainIdFromReview(null);
      setCurrentScreen('review');
    } else {
      setCurrentScreen('important_question');
    }
  };

  // Question 11: Primary Direct Submit -> Processing Screen
  const handleDirectSubmitFromQ11 = (answer: string) => {
    setPrecomputedAiReport(null);
    setObservationState((prev) => ({
      ...prev,
      language,
      oneImportantQuestion: answer,
      parentObservationSummary: undefined,
      voiceInputUsed: false,
    }));
    setCurrentScreen('processing_report');
  };

  // Question 11: Optional Review -> Step 5 (Review Screen)
  const handleOpenOptionalReview = (answer: string) => {
    setObservationState((prev) => ({
      ...prev,
      language,
      oneImportantQuestion: answer,
      parentObservationSummary: undefined,
      voiceInputUsed: false,
    }));
    setCurrentScreen('review');
  };

  // Step 5 (Review) -> Processing Screen
  const handleSubmitFromReview = () => {
    setPrecomputedAiReport(null);
    setCurrentScreen('processing_report');
  };

  const handleEditDomainFromReview = (domainId: DomainId) => {
    setIsEditModeFromReview(true);
    setEditDomainIdFromReview(domainId);
    setStartAtLastQuestion(false);
    setCurrentScreen('domain_questions');
  };

  // Processing Complete -> Navigate directly to Redesigned Result Landing Page (ParentSummaryScreen)
  const handleProcessingComplete = useCallback(
    (
      submittedState: ObservationState,
      _scoringResult: ScreeningScoringResult,
      aiReport: AiParentReport
    ) => {
      setObservationState(submittedState);
      setPrecomputedAiReport(aiReport);
      setCurrentScreen('parent_summary');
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
          setEditDomainIdFromReview(null);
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
        setCurrentScreen(observationState.isSubmitted ? 'parent_summary' : 'important_question');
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
  const isParentVerified = Boolean(observationState.championDetails.phoneVerified);

  return (
    <div
      dir={direction}
      className="min-h-screen flex flex-col bg-[#fff8f4] text-[#261907] font-sans selection:bg-[#abedff] selection:text-[#001f26] relative overflow-x-clip"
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

      {/* Exact 6-Step Screening Sequence */}
      <div
        key={currentScreen}
        className="flex-1 flex flex-col justify-start animate-screen-enter"
      >
        {currentScreen === 'welcome' && (
          <WelcomeScreen
            onStart={handleStartNewScreening}
            onViewPreviousAssessments={() => setCurrentScreen('previous_assessments')}
          />
        )}

        {/* Page 2: Child Details (Section A) + Parent Details & Phone Verification (Section B) */}
        {(currentScreen === 'champion_details' ||
          (currentScreen === 'domain_selection' && !isParentVerified) ||
          (currentScreen === 'domain_questions' && !isParentVerified)) && (
          <ChampionDetailsScreen
            screeningId={observationState.screeningId || screeningService.generateScreeningId()}
            initialDetails={observationState.championDetails}
            isParentVerified={isParentVerified}
            onParentVerified={handleParentVerifiedOnPage2}
            onParentVerificationCleared={handleParentVerificationClearedOnPage2}
            onParentDraftChange={handleParentContactDraftChange}
            onChildDraftChange={handleChildDraftChange}
            onSave={handleSaveChampionDetails}
            onBack={() => setCurrentScreen('welcome')}
          />
        )}

        {/* Page 3: Single Developmental Area Selection (Accessible once Page 2 verification is complete) */}
        {currentScreen === 'domain_selection' && isParentVerified && (
          <DomainSelectionScreen
            selectedDomainId={activePrimaryDomainId}
            childAgeMonths={effectiveAge}
            ageGroupId={activeAgeGroupId}
            isPrematurityAdjusted={ageData.isPrematurityAdjusted}
            onSelectDomain={handleSelectDomain}
            onContinue={handleContinueFromDomainSelection}
            onBack={() => setCurrentScreen('champion_details')}
          />
        )}

        {/* Screening Questions (Guarded by verified parent + selected areas) */}
        {currentScreen === 'domain_questions' &&
          activeSelectedDomainIds.length > 0 &&
          isParentVerified && (
            <DomainQuestionScreen
              selectedDomainIds={activeSelectedDomainIds}
              editDomainId={editDomainIdFromReview}
              childAgeMonths={effectiveAge}
              ageGroupId={activeAgeGroupId}
              domainAnswers={observationState.domainAnswers}
              onAnswerQuestion={handleAnswerQuestion}
              onCompleteTenQuestions={handleCompleteQuestions}
              onBackToSelection={() => setCurrentScreen('domain_selection')}
              editModeFromReview={isEditModeFromReview}
              onReturnToReview={() => {
                setIsEditModeFromReview(false);
                setEditDomainIdFromReview(null);
                setCurrentScreen('review');
              }}
              startAtLastQuestion={startAtLastQuestion}
            />
          )}

        {currentScreen === 'important_question' && activePrimaryDomainId && (
          <ImportantQuestionScreen
            selectedDomainId={activePrimaryDomainId}
            selectedDomainIds={activeSelectedDomainIds}
            initialAnswer={observationState.oneImportantQuestion}
            onSubmitDirect={handleDirectSubmitFromQ11}
            onOpenReview={handleOpenOptionalReview}
            onBack={() => {
              setStartAtLastQuestion(true);
              setCurrentScreen('domain_questions');
            }}
          />
        )}

        {/* Answer Review Screen (Editable pre-submission; read-only post-submission) */}
        {currentScreen === 'review' && (
          <ReviewScreen
            observationState={observationState}
            onEditDomain={handleEditDomainFromReview}
            onEditImportantQuestion={() => setCurrentScreen('important_question')}
            onSubmitScreening={handleSubmitFromReview}
            onViewReport={() => setCurrentScreen('parent_summary')}
            onBack={() =>
              setCurrentScreen(
                observationState.isSubmitted ? 'parent_summary' : 'important_question'
              )
            }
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
            onReviewAnswers={() => setCurrentScreen('review')}
            onViewPreviousAssessments={() => setCurrentScreen('previous_assessments')}
            onStartNewScreening={handleStartAnotherCategory}
          />
        )}

        {/* Step 6: Redesigned Two-Stage Screening Result Landing Page & Full Detailed Summary */}
        {currentScreen === 'parent_summary' && (
          <ParentSummaryScreen
            observationState={observationState}
            precomputedAiReport={precomputedAiReport}
            onGoHome={() => setCurrentScreen('welcome')}
            onReviewAnswers={() => setCurrentScreen('review')}
            onViewPreviousAssessments={() => setCurrentScreen('previous_assessments')}
            onStartNewScreening={handleStartAnotherCategory}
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
