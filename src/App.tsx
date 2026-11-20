import React, { useState } from 'react';
import { AppScreen, ChampionDetails, DomainId, ObservationState, ScreeningIntakeMode } from './types';
import { DEMO_OBSERVATION, DOMAINS } from './data/domains';
import { PARENT_CONCERN_AREAS } from './config/adaptiveEngine';
import {
  SCENARIO_1_ALL_EXPECTED,
  SCENARIO_2_SINGLE_DOMAIN_EXPLORATION,
  SCENARIO_3_MULTI_DOMAIN_AND_SAFETY,
} from './data/demonstrationDatasets';
import { Header } from './components/Header';
import { BottomNav } from './components/BottomNav';
import { WelcomeScreen } from './components/WelcomeScreen';
import { ChampionDetailsScreen } from './components/ChampionDetailsScreen';
import { DomainSelectionScreen } from './components/DomainSelectionScreen';
import { SafetyGateScreen } from './components/SafetyGateScreen';
import { DomainQuestionScreen } from './components/DomainQuestionScreen';
import { ImportantQuestionScreen } from './components/ImportantQuestionScreen';
import { ReviewScreen } from './components/ReviewScreen';
import { ChampionProfileScreen } from './components/ChampionProfileScreen';
import { FinalConfirmationScreen } from './components/FinalConfirmationScreen';
import { ParentSummaryScreen } from './components/ParentSummaryScreen';
import { PreviousAssessmentsScreen } from './components/PreviousAssessmentsScreen';
import { TherapistReviewProcessScreen } from './components/TherapistReviewProcessScreen';
import { TherapistBriefScreen } from './components/TherapistBriefScreen';
import { PuzzleBackground } from './components/PuzzleBackground';
import { WebsiteFooter } from './components/WebsiteFooter';
import { calculateDevelopmentalAge } from './utils/formatters';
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

const initialDateInfo = getInitialDateInfo();

const INITIAL_CHAMPION_DETAILS: ChampionDetails = {
  dob: '',
  calculatedAgeMonths: 0,
  screeningDate: initialDateInfo.screeningDate,
  screeningTimestamp: initialDateInfo.sessionCreatedAt,
  prematurity: 'no',
  gender: 'boy',
  languages: ['English'],
  otherLanguage: '',
  completedBy: 'parent',
  anonymousId: screeningService.generateProfileId(),
};

const INITIAL_OBSERVATION_STATE: ObservationState = {
  questionBankVersion: '2.1.0-age-aware',
  screeningDate: initialDateInfo.screeningDate,
  sessionCreatedAt: initialDateInfo.sessionCreatedAt,
  championDetails: INITIAL_CHAMPION_DETAILS,
  selectedDomainIds: ['communication', 'social', 'movement'],
  domainAnswers: {},
  conditionalAnswers: {},
  oneImportantQuestion: '',
  isSubmitted: false,
};

export default function App() {
  const { direction } = useLanguage();
  const [currentScreen, setCurrentScreen] = useState<AppScreen>('welcome');
  const [observationState, setObservationState] = useState<ObservationState>(INITIAL_OBSERVATION_STATE);

  // Tracking domain question navigation
  const [activeDomainIndex, setActiveDomainIndex] = useState<number>(0);
  const [isEditModeFromReview, setIsEditModeFromReview] = useState<boolean>(false);

  // Calculate live developmental age for age-aware filtering
  const ageData = calculateDevelopmentalAge(
    observationState.championDetails.dob,
    observationState.championDetails.prematurity,
    observationState.championDetails.weeksEarly ?? 4,
    observationState.screeningDate || observationState.championDetails.screeningDate
  );

  const effectiveAge = ageData.effectiveAgeMonths;
  const activeAgeGroupId = observationState.ageGroupId || observationState.championDetails.ageGroupId || ageData.ageGroupId || undefined;

  // Quick Load Demo dataset for Nitin / Therapist demo
  const handleLoadDemo = () => {
    setObservationState({ ...DEMO_OBSERVATION });
    setCurrentScreen('parent_summary');
  };

  // Load one of the 3 canonical demonstration scenarios
  const handleLoadScenario = (scenarioId: 1 | 2 | 3) => {
    let targetScenario: ObservationState;
    if (scenarioId === 1) {
      targetScenario = SCENARIO_1_ALL_EXPECTED;
    } else if (scenarioId === 2) {
      targetScenario = SCENARIO_2_SINGLE_DOMAIN_EXPLORATION;
    } else {
      targetScenario = SCENARIO_3_MULTI_DOMAIN_AND_SAFETY;
    }
    setObservationState({ ...targetScenario });
    setCurrentScreen('parent_summary');
  };

  // Reset all to clean new observation with fresh local timestamp
  const handleReset = () => {
    const freshDateInfo = getInitialDateInfo();
    setObservationState({
      questionBankVersion: '2.1.0-age-aware',
      screeningDate: freshDateInfo.screeningDate,
      sessionCreatedAt: freshDateInfo.sessionCreatedAt,
      championDetails: {
        ...INITIAL_CHAMPION_DETAILS,
        anonymousId: screeningService.generateProfileId(),
        screeningDate: freshDateInfo.screeningDate,
        screeningTimestamp: freshDateInfo.sessionCreatedAt,
      },
      selectedDomainIds: ['communication', 'understanding', 'social'],
      domainAnswers: {},
      conditionalAnswers: {},
      oneImportantQuestion: '',
      isSubmitted: false,
    });
    setActiveDomainIndex(0);
    setIsEditModeFromReview(false);
    setCurrentScreen('welcome');
  };

  const handleResetAndStart = () => {
    handleReset();
    setCurrentScreen('champion_details');
  };

  // Navigation handlers
  const handleStartObservation = () => {
    setCurrentScreen('champion_details');
  };

  const handleSaveChampionDetails = (details: ChampionDetails) => {
    const ageGroup = details.ageGroupId ? AGE_GROUP_CONFIGS[details.ageGroupId] : null;
    setObservationState((prev) => ({
      ...prev,
      ageGroupId: details.ageGroupId || ageGroup?.id,
      questionBankId: details.questionBankId || ageGroup?.questionBankId,
      questionBankVersion: ageGroup?.questionBankVersion || prev.questionBankVersion,
      screeningDate: details.screeningDate || prev.screeningDate,
      sessionCreatedAt: details.screeningTimestamp || prev.sessionCreatedAt,
      championDetails: details,
    }));
    setCurrentScreen('domain_selection');
  };

  const handleToggleDomain = (domainId: DomainId) => {
    setObservationState((prev) => {
      const exists = prev.selectedDomainIds.includes(domainId);
      const updated = exists
        ? prev.selectedDomainIds.filter((id) => id !== domainId)
        : [...prev.selectedDomainIds, domainId];
      return {
        ...prev,
        selectedDomainIds: updated,
      };
    });
  };

  const handleToggleSelectAllDomains = () => {
    setObservationState((prev) => {
      if (prev.selectedDomainIds.length === DOMAINS.length) {
        return { ...prev, selectedDomainIds: [] };
      }
      return { ...prev, selectedDomainIds: DOMAINS.map((d) => d.id) };
    });
  };

  const handleSelectIntakeMode = (mode: ScreeningIntakeMode) => {
    setObservationState((prev) => {
      let updatedDomainIds = prev.selectedDomainIds;
      if (mode === 'general') {
        updatedDomainIds = DOMAINS.map((d) => d.id);
      }
      return {
        ...prev,
        intakeMode: mode,
        selectedDomainIds: updatedDomainIds,
      };
    });
  };

  const handleToggleConcern = (concernId: string) => {
    setObservationState((prev) => {
      const prevConcerns = prev.parentSelectedConcerns || [];
      const isSelected = prevConcerns.includes(concernId);
      const nextConcerns = isSelected
        ? prevConcerns.filter((c) => c !== concernId)
        : [...prevConcerns, concernId];

      const autoDomainIds = new Set<DomainId>(prev.selectedDomainIds);
      if (!isSelected) {
        const found = PARENT_CONCERN_AREAS.find((c) => c.id === concernId);
        if (found) {
          found.recommendedDomainIds.forEach((d) => autoDomainIds.add(d));
        }
      }

      return {
        ...prev,
        parentSelectedConcerns: nextConcerns,
        selectedDomainIds: Array.from(autoDomainIds),
      };
    });
  };

  const handleContinueFromDomainSelection = () => {
    if (observationState.selectedDomainIds.length === 0) return;
    setActiveDomainIndex(0);
    setIsEditModeFromReview(false);
    setCurrentScreen('safety_gate');
  };

  const handleAnswerQuestion = (questionId: string, answer: string | string[]) => {
    setObservationState((prev) => ({
      ...prev,
      domainAnswers: {
        ...prev.domainAnswers,
        [questionId]: answer,
      },
    }));
  };

  const handleAnswerConditional = (followUpId: string, answer: string | string[]) => {
    setObservationState((prev) => ({
      ...prev,
      conditionalAnswers: {
        ...prev.conditionalAnswers,
        [followUpId]: answer,
      },
    }));
  };

  const handleNextDomain = () => {
    if (activeDomainIndex < observationState.selectedDomainIds.length - 1) {
      setActiveDomainIndex((prev) => prev + 1);
    }
  };

  const handlePrevDomain = () => {
    if (activeDomainIndex > 0) {
      setActiveDomainIndex((prev) => prev - 1);
    }
  };

  const handleFinishAllDomains = () => {
    if (isEditModeFromReview) {
      setIsEditModeFromReview(false);
      setCurrentScreen('review');
    } else {
      setCurrentScreen('important_question');
    }
  };

  const handleSaveImportantQuestion = (answer: string) => {
    setObservationState((prev) => ({
      ...prev,
      oneImportantQuestion: answer,
    }));
    setCurrentScreen('review');
  };

  const handleEditDomainFromReview = (domainId: DomainId) => {
    const idx = observationState.selectedDomainIds.indexOf(domainId);
    if (idx !== -1) {
      setActiveDomainIndex(idx);
      setIsEditModeFromReview(true);
      setCurrentScreen('domain_questions');
    }
  };

  const handleEditImportantQuestionFromReview = () => {
    setCurrentScreen('important_question');
  };

  const handleContinueToProfile = () => {
    setCurrentScreen('champion_profile');
  };

  const handleSubmitForProfessionalReview = async () => {
    const now = new Date();
    const formattedTime = `Submitted on ${now.toLocaleDateString()} at ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;

    const submittedState: ObservationState = {
      ...observationState,
      isSubmitted: true,
      submittedAt: formattedTime,
      questionBankVersion: '2.1.0-age-aware',
    };

    setObservationState(submittedState);
    await screeningService.submitObservation(submittedState);
    setCurrentScreen('final_confirmation');
  };

  const handleUpdateTherapistNotes = (notes: string) => {
    setObservationState((prev) => ({
      ...prev,
      therapistNotes: notes,
    }));
  };

  const handleVerifyWhatsApp = (phoneNumber: string) => {
    setObservationState((prev) => ({
      ...prev,
      championDetails: {
        ...prev.championDetails,
        whatsAppNumber: phoneNumber,
        whatsAppVerified: true,
      },
    }));
  };

  // Generic Back Navigation determination
  const handleGenericBack = () => {
    switch (currentScreen) {
      case 'champion_details':
        setCurrentScreen('welcome');
        break;
      case 'domain_selection':
        setCurrentScreen('champion_details');
        break;
      case 'safety_gate':
        setCurrentScreen('domain_selection');
        break;
      case 'domain_questions':
        if (isEditModeFromReview) {
          setIsEditModeFromReview(false);
          setCurrentScreen('review');
        } else if (activeDomainIndex > 0) {
          setActiveDomainIndex((prev) => prev - 1);
        } else {
          setCurrentScreen('safety_gate');
        }
        break;
      case 'important_question':
        setActiveDomainIndex(observationState.selectedDomainIds.length - 1);
        setCurrentScreen('domain_questions');
        break;
      case 'review':
        setCurrentScreen('important_question');
        break;
      case 'champion_profile':
        setCurrentScreen('review');
        break;
      case 'final_confirmation':
        setCurrentScreen('champion_profile');
        break;
      case 'parent_summary':
        if (observationState.isSubmitted) {
          setCurrentScreen('final_confirmation');
        } else {
          setCurrentScreen('review');
        }
        break;
      case 'previous_assessments':
        setCurrentScreen('welcome');
        break;
      case 'therapist_process':
        setCurrentScreen('final_confirmation');
        break;
      case 'therapist_brief':
        if (observationState.isSubmitted) {
          setCurrentScreen('parent_summary');
        } else {
          setCurrentScreen('champion_profile');
        }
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
        onBack={currentScreen !== 'welcome' ? handleGenericBack : undefined}
        onLoadDemo={handleLoadDemo}
        onLoadScenario={handleLoadScenario}
        onReset={handleReset}
        hasObservations={hasObservations}
        isSubmitted={observationState.isSubmitted}
      />

      {/* Screen Routing */}
      <div className="flex-1 flex flex-col justify-start">
        {currentScreen === 'welcome' && (
          <WelcomeScreen
            onStart={handleStartObservation}
            onUseDemo={handleLoadDemo}
            onLoadScenario={handleLoadScenario}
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
            selectedDomainIds={observationState.selectedDomainIds}
            childAgeMonths={effectiveAge}
            childAgeDisplay={ageData.effectiveDisplay}
            ageGroupId={activeAgeGroupId}
            isPrematurityAdjusted={ageData.isPrematurityAdjusted}
            intakeMode={observationState.intakeMode || 'general'}
            selectedConcerns={observationState.parentSelectedConcerns || []}
            onSelectIntakeMode={handleSelectIntakeMode}
            onToggleConcern={handleToggleConcern}
            onToggleDomain={handleToggleDomain}
            onSelectAll={handleToggleSelectAllDomains}
            onContinue={handleContinueFromDomainSelection}
            onBack={() => setCurrentScreen('champion_details')}
          />
        )}

        {currentScreen === 'safety_gate' && (
          <SafetyGateScreen
            initialAnswer={String(observationState.domainAnswers.safety_skill_loss || '')}
            initialDetails={(observationState.conditionalAnswers.safety_skill_loss_detail as string[]) || []}
            onBack={() => setCurrentScreen('domain_selection')}
            onContinue={(answer, details) => {
              setObservationState((prev) => ({
                ...prev,
                domainAnswers: { ...prev.domainAnswers, safety_skill_loss: answer },
                conditionalAnswers: { ...prev.conditionalAnswers, safety_skill_loss_detail: details },
              }));
              setCurrentScreen('domain_questions');
            }}
          />
        )}

        {currentScreen === 'domain_questions' && (
          <DomainQuestionScreen
            selectedDomainIds={observationState.selectedDomainIds}
            currentDomainIndex={activeDomainIndex}
            childAgeMonths={effectiveAge}
            childAgeDisplay={ageData.effectiveDisplay}
            ageGroupId={activeAgeGroupId}
            isPrematurityAdjusted={ageData.isPrematurityAdjusted}
            domainAnswers={observationState.domainAnswers}
            conditionalAnswers={observationState.conditionalAnswers}
            onAnswerQuestion={handleAnswerQuestion}
            onAnswerConditional={handleAnswerConditional}
            onNextDomain={handleNextDomain}
            onPrevDomain={handlePrevDomain}
            onFinishAllDomains={handleFinishAllDomains}
            onBackToSelection={() => setCurrentScreen('safety_gate')}
            editModeFromReview={isEditModeFromReview}
            onReturnToReview={() => {
              setIsEditModeFromReview(false);
              setCurrentScreen('review');
            }}
          />
        )}

        {currentScreen === 'important_question' && (
          <ImportantQuestionScreen
            selectedDomainIds={observationState.selectedDomainIds}
            initialAnswer={observationState.oneImportantQuestion}
            onSave={handleSaveImportantQuestion}
            onBack={() => {
              setActiveDomainIndex(observationState.selectedDomainIds.length - 1);
              setCurrentScreen('domain_questions');
            }}
          />
        )}

        {currentScreen === 'review' && (
          <ReviewScreen
            observationState={observationState}
            onEditDomain={handleEditDomainFromReview}
            onEditImportantQuestion={handleEditImportantQuestionFromReview}
            onContinueToProfile={handleContinueToProfile}
            onBack={() => setCurrentScreen('important_question')}
          />
        )}

        {currentScreen === 'champion_profile' && (
          <ChampionProfileScreen
            observationState={observationState}
            onSubmitForReview={handleSubmitForProfessionalReview}
            onEdit={() => setCurrentScreen('review')}
            onBack={() => setCurrentScreen('review')}
          />
        )}

        {currentScreen === 'final_confirmation' && (
          <FinalConfirmationScreen
            onGoHome={() => setCurrentScreen('welcome')}
            onViewTherapistProcess={() => setCurrentScreen('therapist_process')}
            onViewParentSummary={() => setCurrentScreen('parent_summary')}
            onViewTherapistBrief={() => setCurrentScreen('therapist_brief')}
            anonymousId={observationState.championDetails.anonymousId}
            isVerified={observationState.championDetails.parentMode === 'verified'}
            whatsAppPhone={observationState.championDetails.whatsAppNumber}
            isWhatsAppVerified={observationState.championDetails.whatsAppVerified}
            onVerifyWhatsApp={handleVerifyWhatsApp}
          />
        )}

        {currentScreen === 'parent_summary' && (
          <ParentSummaryScreen
            observationState={observationState}
            onGoHome={() => setCurrentScreen('welcome')}
            onViewTherapistBrief={() => setCurrentScreen('therapist_brief')}
            onViewTherapistProcess={() => setCurrentScreen('therapist_process')}
          />
        )}

        {currentScreen === 'previous_assessments' && (
          <PreviousAssessmentsScreen
            onSelectObservation={(saved, targetScreen) => {
              setObservationState(saved);
              setCurrentScreen(targetScreen);
            }}
            onStartNewObservation={handleResetAndStart}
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
            onBackToParentView={() => {
              if (observationState.isSubmitted) {
                setCurrentScreen('parent_summary');
              } else {
                setCurrentScreen('champion_profile');
              }
            }}
          />
        )}
      </div>

      {/* ManoSetu Website Footer */}
      {currentScreen !== 'domain_questions' && (
        <WebsiteFooter
          onNavigate={setCurrentScreen}
          hasObservations={hasObservations}
        />
      )}

      {/* Mobile Bottom Navigation */}
      <BottomNav
        currentScreen={currentScreen}
        onNavigate={setCurrentScreen}
        hasObservations={hasObservations}
      />
    </div>
  );
}
