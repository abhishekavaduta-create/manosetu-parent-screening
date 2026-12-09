import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AppScreen,
  ChampionDetails,
  DomainId,
  ObservationState,
  ScreeningScoringResult,
  VerifiedParentPayload,
} from '../types';
import { DOMAINS } from '../data/domains';
import { calculateDevelopmentalAge } from '../utils/formatters';
import { scoreAnswerOption } from '../utils/scoringEngine';
import { AiParentReport } from '../services/aiReportService';
import { screeningService } from '../services/screeningService';
import { getActiveVerificationToken, linkVerifiedScreeningSession } from '../services/otpService';
import { AGE_GROUP_CONFIGS } from '../config/ageGroups';
import { useLanguage } from '../i18n/LanguageContext';
import { useMobileKeyboard } from './hooks/useMobileKeyboard';
import { MobileTopBar } from './components/MobileTopBar';
import { MobileBottomNav } from './components/MobileBottomNav';
import { MobileHomeScreen } from './screens/MobileHomeScreen';
import { MobileChildAndParentScreen } from './screens/MobileChildAndParentScreen';
import { MobileAreaSelectionScreen } from './screens/MobileAreaSelectionScreen';
import { MobileQuestionScreen } from './screens/MobileQuestionScreen';
import { MobileImportantQuestionScreen } from './screens/MobileImportantQuestionScreen';
import { MobileReviewScreen } from './screens/MobileReviewScreen';
import { MobileProcessingScreen } from './screens/MobileProcessingScreen';
import { MobileResultAndReportScreen } from './screens/MobileResultAndReportScreen';
import { MobileHistoryScreen } from './screens/MobileHistoryScreen';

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
          phoneVerified: false,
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

  // Never bypass OTP verification from stored onboarding draft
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

  return {
    screen: 'champion_details',
    state: {
      ...baseState,
      championDetails: restoredDetails,
      selectedDomainId: restoredDomains[0],
      selectedDomainIds: restoredDomains,
    },
  };
}

/**
 * Independent Mobile-First ManoSetu Developmental Screening Application
 * Designed specifically for 320px–430px Android Chrome & iOS Safari browsers.
 */
export const MobileApp: React.FC = () => {
  const { direction, language } = useLanguage();
  const isKeyboardOpen = useMobileKeyboard();
  const initialSession = useMemo(() => loadInitialSession(), []);

  const [currentScreen, setCurrentScreen] = useState<AppScreen>(initialSession.screen);
  const [observationState, setObservationState] = useState<ObservationState>(initialSession.state);
  const [precomputedAiReport, setPrecomputedAiReport] = useState<AiParentReport | null>(null);
  const [isEditModeFromReview, setIsEditModeFromReview] = useState(false);
  const [editDomainIdFromReview, setEditDomainIdFromReview] = useState<DomainId | null>(null);
  const [startAtLastQuestion, setStartAtLastQuestion] = useState(false);
  const [savedCount, setSavedCount] = useState(() => screeningService.getSavedObservations().length);

  // Scroll cleanly to top on screen transitions & refresh saved count
  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
    setSavedCount(screeningService.getSavedObservations().length);
  }, [currentScreen]);

  // Persist non-secret onboarding draft on Screen 2 & Screen 3
  useEffect(() => {
    if (currentScreen === 'champion_details' || currentScreen === 'domain_selection') {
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

  const handleReset = () => {
    screeningService.clearOnboardingDraft();
    setPrecomputedAiReport(null);
    setObservationState(createFreshObservationState(language));
    setIsEditModeFromReview(false);
    setEditDomainIdFromReview(null);
    setStartAtLastQuestion(false);
    setCurrentScreen('welcome');
  };

  const handleStartNewScreening = () => {
    screeningService.clearOnboardingDraft();
    setPrecomputedAiReport(null);
    setObservationState(createFreshObservationState(language));
    setIsEditModeFromReview(false);
    setEditDomainIdFromReview(null);
    setStartAtLastQuestion(false);
    setCurrentScreen('champion_details');
  };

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

  const handleChildDraftChange = useCallback((partial: Partial<ChampionDetails>) => {
    setObservationState((prev) => ({
      ...prev,
      championDetails: {
        ...prev.championDetails,
        ...partial,
      },
    }));
  }, []);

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

  const handleParentVerified = (payload: VerifiedParentPayload) => {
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

  const handleParentVerificationCleared = () => {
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

  // Strict single-area selection (replaces previous selection)
  const handleSelectDomain = (domainId: DomainId) => {
    setObservationState((prev) => {
      const isChangingCategory =
        prev.selectedDomainId !== undefined && prev.selectedDomainId !== domainId;
      return {
        ...prev,
        selectedDomainId: domainId,
        selectedDomainIds: [domainId],
        ...(isChangingCategory ? { domainAnswers: {}, answerScores: {} } : {}),
      };
    });
  };

  const handleContinueFromDomainSelection = async () => {
    if (!observationState.championDetails.phoneVerified || !activePrimaryDomainId) {
      return;
    }

    const singleSelectedDomainIds: DomainId[] = [activePrimaryDomainId];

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

  const handleBack = () => {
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
      data-testid="manosetu-mobile-app"
      className="min-h-[100dvh] w-full flex flex-col bg-[#fff8f4] text-[#261907] font-sans selection:bg-[#abedff] selection:text-[#001f26] overflow-x-clip"
    >
      <MobileTopBar
        currentScreen={currentScreen}
        onNavigateHome={() => setCurrentScreen('welcome')}
        onBack={
          currentScreen !== 'welcome' && currentScreen !== 'processing_report'
            ? handleBack
            : undefined
        }
        onReset={handleReset}
      />

      <div key={currentScreen} className="flex-1 flex flex-col w-full">
        {currentScreen === 'welcome' && (
          <MobileHomeScreen
            savedCount={savedCount}
            onStart={handleStartNewScreening}
            onViewPreviousAssessments={() => setCurrentScreen('previous_assessments')}
          />
        )}

        {(currentScreen === 'champion_details' ||
          (currentScreen === 'domain_selection' && !isParentVerified) ||
          (currentScreen === 'domain_questions' && !isParentVerified)) && (
          <MobileChildAndParentScreen
            screeningId={observationState.screeningId || screeningService.generateScreeningId()}
            initialDetails={observationState.championDetails}
            isParentVerified={isParentVerified}
            onParentVerified={handleParentVerified}
            onParentVerificationCleared={handleParentVerificationCleared}
            onParentDraftChange={handleParentContactDraftChange}
            onChildDraftChange={handleChildDraftChange}
            onSave={handleSaveChampionDetails}
          />
        )}

        {currentScreen === 'domain_selection' && isParentVerified && (
          <MobileAreaSelectionScreen
            selectedDomainId={activePrimaryDomainId}
            childAgeMonths={effectiveAge}
            ageGroupId={activeAgeGroupId}
            isPrematurityAdjusted={ageData.isPrematurityAdjusted}
            onSelectDomain={handleSelectDomain}
            onContinue={handleContinueFromDomainSelection}
          />
        )}

        {currentScreen === 'domain_questions' &&
          activeSelectedDomainIds.length > 0 &&
          isParentVerified && (
            <MobileQuestionScreen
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
          <MobileImportantQuestionScreen
            selectedDomainId={activePrimaryDomainId}
            initialAnswer={observationState.oneImportantQuestion}
            onSubmitDirect={handleDirectSubmitFromQ11}
            onOpenReview={handleOpenOptionalReview}
            onBack={() => {
              setStartAtLastQuestion(true);
              setCurrentScreen('domain_questions');
            }}
          />
        )}

        {currentScreen === 'review' && (
          <MobileReviewScreen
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
          <MobileProcessingScreen
            observationState={observationState}
            onComplete={handleProcessingComplete}
          />
        )}

        {currentScreen === 'parent_summary' && (
          <MobileResultAndReportScreen
            observationState={observationState}
            precomputedAiReport={precomputedAiReport}
            onReviewAnswers={() => setCurrentScreen('review')}
            onViewPreviousAssessments={() => setCurrentScreen('previous_assessments')}
            onStartNewScreening={handleStartAnotherCategory}
          />
        )}

        {currentScreen === 'previous_assessments' && (
          <MobileHistoryScreen
            onSelectObservation={(saved, targetScreen) => {
              setPrecomputedAiReport(null);
              setObservationState(saved);
              setCurrentScreen(targetScreen);
            }}
            onStartNewObservation={handleStartNewScreening}
          />
        )}
      </div>

      <MobileBottomNav
        currentScreen={currentScreen}
        hasObservations={hasObservations}
        isKeyboardOpen={isKeyboardOpen}
        onNavigate={(screen) => {
          if (screen === 'champion_details' && observationState.isSubmitted) {
            handleStartNewScreening();
          } else {
            setCurrentScreen(screen);
          }
        }}
      />
    </div>
  );
};

export default MobileApp;
