import { DomainId, QuestionDefinition, QuestionOption } from '../../types';
import { LanguageCode } from '../translations';

export type ClinicalReviewStatus =
  | 'canonical_english_baseline'
  | 'pending_clinical_review'
  | 'in_linguistic_review'
  | 'verified_clinically';

export interface TranslatedOption {
  value: string; // Option ID / value, e.g. "inf-sen-001_a" or "yes"
  englishLabel: string; // Canonical English label
  label: string; // Translated label
  subLabel?: string; // Optional translated sub-label
}

export interface TranslatedConditionalFollowUp {
  title: string;
  helperText?: string;
  options?: TranslatedOption[];
}

export interface TranslatedQuestion {
  questionId: string;
  language: LanguageCode;
  domainId?: DomainId;
  englishTitle: string;
  title: string;
  helperText?: string;
  options: TranslatedOption[];
  conditionalFollowUp?: TranslatedConditionalFollowUp;
  reviewStatus: ClinicalReviewStatus;
  clinicalReviewNotes: string;
  translatedAt?: string;
}

export interface LocalizedOptionView {
  value: string;
  label: string;
  subLabel?: string;
  icon?: string;
  interpretation?: QuestionOption['interpretation'];
  choiceLetter?: QuestionOption['choiceLetter'];
  scoreValue?: number;
}

export interface LocalizedQuestionView {
  id: string;
  domainId?: DomainId;
  title: string;
  englishTitle: string;
  helperText?: string;
  categoryTag?: string;
  type: QuestionDefinition['type'];
  options: LocalizedOptionView[];
  conditionalFollowUp?: QuestionDefinition['conditionalFollowUp'];
  isTranslationFallback: boolean;
  language: LanguageCode;
  reviewStatus: ClinicalReviewStatus;
  allowsUnobserved?: boolean;
  ageBand?: string;
}

export interface LanguageCoverageReport {
  languageCode: LanguageCode;
  languageName: string;
  nativeLabel: string;
  totalSourceQuestions: number;
  translatedQuestionsCount: number;
  untranslatedQuestionsCount: number;
  coveragePercentage: number;
  reviewStatus: ClinicalReviewStatus;
  clinicalReviewNotes: string;
}

export interface TranslationCoverageManifest {
  manifestVersion: string;
  generatedDate: string;
  canonicalSource: string;
  totalCanonicalQuestions: number;
  totalCanonicalOptionsEstimated: number;
  coverageByLanguage: Record<LanguageCode, LanguageCoverageReport>;
}
