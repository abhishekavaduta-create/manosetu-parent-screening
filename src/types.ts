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
  dob: string;
  calculatedAgeMonths: number;
  correctedAgeMonths?: number;
  effectiveAgeMonths?: number;
  ageGroupId?: AgeGroupId;
  questionBankId?: string;
  isPrematurityAdjusted?: boolean;
  prematurity: 'yes' | 'no' | 'notsure';
  weeksEarly?: number;
  gender?: 'boy' | 'girl' | 'prefer_not_to_say';
  screeningDate?: string;
  screeningTimestamp?: string;
  languages: string[];
  otherLanguage: string;
  completedBy: 'parent' | 'grandparent' | 'other';
  anonymousId: string;
  parentMode?: 'anonymous' | 'verified';
  parentName?: string;
  parentPhone?: string;
  whatsAppNumber?: string;
  whatsAppVerified?: boolean;
}

export interface QuestionOption {
  value: string;
  label: string;
  subLabel?: string;
  icon?: string;
  interpretation?: 'strength' | 'emerging' | 'needs_discussion' | 'unobserved' | 'neutral';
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

export interface ObservationState {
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
  conditionalAnswers: Record<string, string | string[]>;
  oneImportantQuestion: string;
  isSubmitted: boolean;
  submittedAt?: string;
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
  | 'final_confirmation'
  | 'parent_summary'
  | 'previous_assessments'
  | 'therapist_process'
  | 'therapist_brief';


