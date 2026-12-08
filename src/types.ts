import { AgeGroupId } from './config/ageGroups';

export type DomainId =
  | 'communication'
  | 'understanding'
  | 'social'
  | 'play'
  | 'movement'
  | 'fine_motor'
  | 'sensory'
  | 'feeding'
  | 'behaviour'
  | 'routines';

export interface ChampionDetails {
  /** Optional child's name; blank when parent prefers anonymous mode */
  childName?: string;
  /** True when parent leaves child's name blank or selects anonymous identification */
  isAnonymousChild?: boolean;
  dob: string;
  calculatedAgeMonths: number;
  correctedAgeMonths?: number;
  effectiveAgeMonths?: number;
  ageGroupId?: AgeGroupId;
  questionBankId?: string;
  isPrematurityAdjusted?: boolean;
  prematurity: 'yes' | 'no' | 'notsure';
  weeksEarly?: number;
  gender?: 'boy' | 'girl' | 'other' | 'prefer_not_to_say';
  screeningDate?: string;
  screeningTimestamp?: string;
  languages: string[];
  otherLanguage: string;
  completedBy: 'parent' | 'grandparent' | 'other';
  anonymousId: string;
  parentMode?: 'anonymous' | 'verified';
  parentName?: string;
  parentEmail?: string;
  parentPhone?: string;
  phoneCountryCode?: string;
  phoneVerified?: boolean;
  phoneMasked?: string;
  phoneHash?: string;
  phoneConsentGranted?: boolean;
  phoneConsentTimestamp?: string;
  phoneVerificationMode?: 'live_sms' | 'preview_not_configured';
  parentAccountStatus?: 'existing' | 'created';
  otpVerifiedAt?: string;
  serverVerifiedSessionId?: string;
  whatsAppNumber?: string;
  whatsAppVerified?: boolean;
}

export interface VerifiedParentPayload {
  parentName: string;
  parentEmail?: string;
  phoneCountryCode: string;
  phoneMasked: string;
  phoneHash: string;
  parentId: string;
  anonymousId: string;
  isExistingAccount: boolean;
  accountStatus: 'existing' | 'created';
  verificationMode: 'live_sms' | 'preview_not_configured';
  verifiedAt: string;
  serverVerified: boolean;
}

export type AnswerChoiceLetter = 'A' | 'B' | 'C' | 'D' | 'E';

export interface QuestionOption {
  value: string;
  label: string;
  subLabel?: string;
  icon?: string;
  interpretation?: 'strength' | 'emerging' | 'needs_discussion' | 'unobserved' | 'neutral';
  /** Standardized parent-facing choice letter: A (0), B (25), C (50), D (100), E (Not observed = 0) */
  choiceLetter?: AnswerChoiceLetter;
  /** Explicit numeric score (0, 25, 50, or 100) assigned to this option */
  scoreValue?: number;
}

export interface ConditionalFollowUp {
  triggerValues: string[];
  questionId: string;
  title: string;
  helperText?: string;
  type: 'single_choice' | 'multi_choice' | 'text';
  options?: QuestionOption[];
  placeholder?: string;
}

export interface QuestionDefinition {
  id: string;
  domainId?: DomainId;
  title: string;
  helperText?: string;
  categoryTag?: string;
  type: 'single_choice' | 'multi_choice' | 'text';
  options: QuestionOption[];
  conditionalFollowUp?: ConditionalFollowUp;
  courseMappings?: string[];
  ageBand?: string;
  minAgeMonths?: number;
  maxAgeMonths?: number;
  everydayBehaviour?: string;
  professionalUtility?: string;
  safetyNote?: string;
  isSafetyGate?: boolean;
  scoringRule?: string;
  clinicalRationale?: string;
  clinicalApprovalStatus?: 'approved' | 'pending_clinical_review' | 'provisional_screening_v2';
  ageSpecificWording?: Record<string, string>;
  allowsUnobserved?: boolean;
}

export interface DomainInfo {
  id: DomainId;
  title: string;
  subtitle: string;
  description: string;
  icon: string;
  color: string;
  courseMappings?: string[];
  questions: QuestionDefinition[];
}

export type ScreeningIntakeMode = 'general' | 'specific_concerns';

export type DomainAdaptiveStatus =
  | 'not_started'
  | 'core_in_progress'
  | 'core_cleared'
  | 'probes_unlocked'
  | 'deep_dive'
  | 'completed';

export interface DomainAdaptiveBranchState {
  domainId?: DomainId;
  status: DomainAdaptiveStatus;
  coreAnswersCount: number;
  probesAnswersCount: number;
  hasCoreSignal: boolean;
  isDeepDiveRequested?: boolean;
  completedAt?: string;
  coreAnswers?: Record<string, string | string[]>;
  probeAnswers?: Record<string, string | string[]>;
  deepDiveAnswers?: Record<string, string | string[]>;
}

export interface CdcPartnerInfo {
  id: string;
  name: string;
  isDemoRecord: true;
  city: string;
  state: string;
  pincode: string;
  address: string;
  specialties: string[];
  teamMembers: string[];
  consultationTypes: ('in_clinic' | 'online_video')[];
  estimatedDistanceKm?: number;
  contactPhone: string;
  operatingHours: string;
}

export interface CdcReferralSlip {
  referralId: string;
  anonymousProfileId: string;
  childAgeDisplay: string;
  chronologicalAgeMonths: number;
  effectiveAgeMonths: number;
  isPrematurityAdjusted: boolean;
  screeningDate: string;
  targetCdc: CdcPartnerInfo;
  parentConsentGranted: boolean;
  consentTimestamp: string;
  parentName?: string;
  parentPhone?: string;
  flaggedDomains: {
    domainId: DomainId;
    domainTitle: string;
    reason: string;
  }[];
  hasSafetySkillLoss: boolean;
  safetyAlertDetails?: {
    lossReported: string;
    affectedAreas: string[];
  };
  therapistIntakeNotes?: string;
  bookingStatus: 'draft' | 'consent_granted' | 'requested' | 'confirmed';
}

export interface OptionScoreDefinition {
  optionValue: string;
  optionIndex: number;
  choiceLetter?: AnswerChoiceLetter;
  isUnobserved?: boolean;
  score: number;
  maxScore: number;
  ascendingRank: number;
}

export interface QuestionScoringConfig {
  questionId: string;
  domainId?: DomainId;
  ageGroupId?: AgeGroupId | 'universal';
  optionCount: number;
  scale: number[];
  optionsByValue: Record<string, OptionScoreDefinition>;
  optionsByLetter?: Partial<Record<AnswerChoiceLetter, OptionScoreDefinition>>;
  optionsOrderedAscending: OptionScoreDefinition[];
}

export interface AnswerScoreRecord {
  questionId: string;
  domainId?: DomainId;
  selectedOptionValue: string;
  choiceLetter?: AnswerChoiceLetter;
  isUnobserved?: boolean;
  score: number;
  maxScore: number;
  optionCount: number;
  scoredAt: string;
}

export interface DomainScoreSummary {
  domainId: DomainId;
  domainTitle: string;
  answeredCount: number;
  unobservedCount?: number;
  totalEligibleQuestions: number;
  totalScore: number;
  maxPossibleScore: number;
  averageScore: number | null;
  itemScores: AnswerScoreRecord[];
}

export interface ScreeningScoringResult {
  engineVersion: string;
  calculatedAt: string;
  ageGroupId: AgeGroupId | null;
  totalQuestionsAnswered: number;
  totalEligibleQuestions: number;
  safetyGateScore: AnswerScoreRecord | null;
  answerScores: Record<string, AnswerScoreRecord>;
  domainSummaries: DomainScoreSummary[];
  /**
   * Overall cross-domain aggregated score is intentionally left null until
   * formally defined and approved by clinical governance.
   */
  overallScore: number | null;
  overallAggregationStatus: 'pending_clinical_approval';
  clinicalGovernanceNotices: string[];
}

export type ParentObservationStatus = 'skipped' | 'analyzed' | 'unclear_or_irrelevant';

export type ParentObservationRelationship =
  | 'none'
  | 'supports'
  | 'adds_context'
  | 'contradicts'
  | 'needs_clarification';

export interface ParentObservationDomainMatch {
  domainId: DomainId;
  domainTitle: string;
}

export interface ParentObservationDiscrepancy {
  domainId?: DomainId;
  domainTitle?: string;
  structuredSummary: string;
  parentNoteSummary: string;
  clarificationNote: string;
}

export interface ParentObservationAiAnalysis {
  status: ParentObservationStatus;
  originalResponse: string;
  relationshipToStructured: ParentObservationRelationship;
  relevantDomains: ParentObservationDomainMatch[];
  identifiedConcerns: string[];
  identifiedStrengths: string[];
  directObservations: string[];
  assumptionsOrGeneralConcerns: string[];
  additionalUncapturedConcerns: string[];
  discrepancies: ParentObservationDiscrepancy[];
  interpretationSummary: string;
  combinedInterpretationNote: string;
  needsProfessionalClarification: boolean;
  scoringImpactNote: string;
  analysisSource: 'gemini_ai' | 'deterministic_clinical_rules';
}

export interface StoredGeneratedReport {
  summaryScore: number | null;
  summaryExplanation: string;
  generatedAt: string;
  language: string;
  isAiGenerated: boolean;
  parentObservationAnalysis?: ParentObservationAiAnalysis;
}

export interface ObservationState {
  /** Unique ID per single-area screening session (e.g. MS-SCR-XXXXX) */
  screeningId?: string;
  /** Parent / device account identifier preserved across multiple separate screenings */
  parentId?: string;
  /** Primary single developmental area selected for this screening session */
  selectedDomainId?: DomainId;
  /** Language active when the parent completed this screening */
  language?: string;
  /** Indicates whether the parent used voice-to-text transcription for Question 11 (raw audio is never stored) */
  voiceInputUsed?: boolean;
  /** Stored snapshot of the generated parent report summary */
  generatedReport?: StoredGeneratedReport;
  questionBankVersion?: string;
  questionBankId?: string;
  ageGroupId?: AgeGroupId;
  screeningDate?: string;
  sessionCreatedAt?: string;
  championDetails: ChampionDetails;
  selectedDomainIds: DomainId[];
  intakeMode?: ScreeningIntakeMode;
  parentSelectedConcerns?: string[];
  adaptiveBranchStates?: Partial<Record<DomainId, DomainAdaptiveBranchState>>;
  domainAnswers: Record<string, string | string[]>;
  /**
   * Language-independent answer-level 0–100 score records stored separately
   * from raw selected answer IDs to maintain strict separation & backward compatibility.
   */
  answerScores?: Record<string, AnswerScoreRecord>;
  scoringResult?: ScreeningScoringResult;
  conditionalAnswers: Record<string, string | string[]>;
  oneImportantQuestion: string;
  /** Optional parent-reviewed, AI-organised observation summary from Question 11 */
  parentObservationSummary?: string;
  isSubmitted: boolean;
  submittedAt?: string;
  /** Whether the backend verified the parent account and linked this screening session */
  serverVerified?: boolean;
  parentAccountStatus?: 'existing' | 'created';
  therapistNotes?: string;
  summaryFeedbackNotes?: string;
  cdcReferral?: CdcReferralSlip;
}

export type AppScreen =
  | 'welcome'
  | 'champion_details'
  | 'domain_selection'
  | 'safety_gate'
  | 'domain_questions'
  | 'important_question'
  | 'review'
  | 'champion_profile'
  | 'processing_report'
  | 'final_confirmation'
  | 'parent_summary'
  | 'previous_assessments'
  | 'therapist_process'
  | 'therapist_brief';



