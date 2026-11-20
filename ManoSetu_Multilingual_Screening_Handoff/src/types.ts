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

export interface ObservationState {
  questionBankVersion?: string;
  questionBankId?: string;
  ageGroupId?: AgeGroupId;
  screeningDate?: string;
  sessionCreatedAt?: string;
  championDetails: ChampionDetails;
  selectedDomainIds: DomainId[];
  domainAnswers: Record<string, string | string[]>;
  conditionalAnswers: Record<string, string | string[]>;
  oneImportantQuestion: string;
  isSubmitted: boolean;
  submittedAt?: string;
  therapistNotes?: string;
  summaryFeedbackNotes?: string;
}

export type AppScreen =
  | 'welcome'
  | 'champion_details'
  | 'domain_selection'
  | 'domain_questions'
  | 'important_question'
  | 'review'
  | 'champion_profile'
  | 'final_confirmation'
  | 'parent_summary'
  | 'previous_assessments'
  | 'therapist_process'
  | 'therapist_brief';

