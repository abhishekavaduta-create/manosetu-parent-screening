import { QuestionDefinition, QuestionOption } from '../../types';
import { LanguageCode } from '../translations';
import {
  LocalizedOptionView,
  LocalizedQuestionView,
  TranslatedQuestion,
} from './types';
import { SAFETY_QUESTION_TRANSLATIONS } from './data/safetyQuestion.translations';
import { HINDI_QUESTION_TRANSLATIONS } from './data/batch_hindi';
import { URDU_QUESTION_TRANSLATIONS } from './data/batch_urdu';
import { REGIONAL_QUESTION_TRANSLATIONS } from './data/batch_regional';
import { TELUGU_0_3_TRANSLATIONS } from './data/batch_telugu_0_3';
import { TELUGU_4_5_TRANSLATIONS } from './data/batch_telugu_4_5';
import { TELUGU_6_8_TRANSLATIONS } from './data/batch_telugu_6_8';
import { TELUGU_9_12_TRANSLATIONS } from './data/batch_telugu_9_12';
import { getEffectiveQuestionTitle } from '../../utils/formatters';

// Assemble all registered question translation batches
const ALL_TRANSLATIONS: TranslatedQuestion[] = [
  ...SAFETY_QUESTION_TRANSLATIONS,
  ...HINDI_QUESTION_TRANSLATIONS,
  ...URDU_QUESTION_TRANSLATIONS,
  ...REGIONAL_QUESTION_TRANSLATIONS,
  ...TELUGU_0_3_TRANSLATIONS,
  ...TELUGU_4_5_TRANSLATIONS,
  ...TELUGU_6_8_TRANSLATIONS,
  ...TELUGU_9_12_TRANSLATIONS,
];

// Fast O(1) lookup table keyed by `${language}:${questionId}`
const TRANSLATION_MAP = new Map<string, TranslatedQuestion>();

ALL_TRANSLATIONS.forEach((t) => {
  TRANSLATION_MAP.set(`${t.language}:${t.questionId}`, t);
});

/**
 * Registers an additional batch of question translations at runtime or in tests.
 */
export function registerQuestionTranslations(translations: TranslatedQuestion[]): void {
  translations.forEach((t) => {
    TRANSLATION_MAP.set(`${t.language}:${t.questionId}`, t);
  });
}

/**
 * Returns all currently registered question translations.
 */
export function getAllRegisteredTranslations(): TranslatedQuestion[] {
  return Array.from(TRANSLATION_MAP.values());
}

/**
 * Look up a translated question entry for a specific language and question ID.
 */
export function getQuestionTranslation(
  questionId: string,
  language: LanguageCode
): TranslatedQuestion | undefined {
  return TRANSLATION_MAP.get(`${language}:${questionId}`);
}

/**
 * Counts how many unique questions have translations for a given language.
 */
export function getRegisteredQuestionsCountForLanguage(language: LanguageCode): number {
  if (language === 'en') {
    return 401; // Canonical source questions (400 age questions + 1 safety gate)
  }
  let count = 0;
  TRANSLATION_MAP.forEach((t) => {
    if (t.language === language && t.title && t.options.length > 0) {
      count += 1;
    }
  });
  return count;
}

/**
 * Resolves a question for UI presentation in the requested language.
 *
 * Rules:
 * - English ('en') is the canonical baseline: returns the original text immediately.
 * - For non-English languages: returns the translated question and translated options if available.
 * - If translation is not yet in the active batch, gracefully falls back to canonical English and sets
 *   isTranslationFallback: true so the UI displays the appropriate bilingual reassurance notice.
 * - All option IDs (option.value), ordering, and scoring interpretations are strictly preserved.
 */
export function getEffectiveQuestion(
  question: QuestionDefinition,
  language: LanguageCode,
  ageInMonths?: number
): LocalizedQuestionView {
  const englishTitle = ageInMonths !== undefined
    ? getEffectiveQuestionTitle(question, ageInMonths)
    : question.title;

  // Case 1: Active language is English (canonical baseline)
  if (language === 'en') {
    return {
      id: question.id,
      domainId: question.domainId,
      title: englishTitle,
      englishTitle,
      helperText: question.helperText,
      categoryTag: question.categoryTag,
      type: question.type,
      options: question.options.map((opt) => ({
        value: opt.value,
        label: opt.label,
        subLabel: opt.subLabel,
        icon: opt.icon,
        interpretation: opt.interpretation,
      })),
      conditionalFollowUp: question.conditionalFollowUp,
      isTranslationFallback: false,
      language: 'en',
      reviewStatus: 'canonical_english_baseline',
      allowsUnobserved: question.allowsUnobserved,
      ageBand: question.ageBand,
    };
  }

  // Case 2: Non-English language requested — search translation store
  const translation = getQuestionTranslation(question.id, language);

  if (translation && translation.title && translation.options.length > 0) {
    // Map translated options preserving original option values and ordering
    const localizedOptions: LocalizedOptionView[] = question.options.map((origOpt) => {
      const match = translation.options.find((tOpt) => tOpt.value === origOpt.value);
      return {
        value: origOpt.value,
        label: match?.label || origOpt.label,
        subLabel: match?.subLabel || origOpt.subLabel,
        icon: origOpt.icon,
        interpretation: origOpt.interpretation,
      };
    });

    // Localize conditional follow-up if defined
    let localizedConditional = question.conditionalFollowUp;
    if (question.conditionalFollowUp && translation.conditionalFollowUp) {
      const transCond = translation.conditionalFollowUp;
      localizedConditional = {
        ...question.conditionalFollowUp,
        title: transCond.title || question.conditionalFollowUp.title,
        helperText: transCond.helperText || question.conditionalFollowUp.helperText,
        options: question.conditionalFollowUp.options?.map((origCondOpt) => {
          const match = transCond.options?.find((tOpt) => tOpt.value === origCondOpt.value);
          return {
            ...origCondOpt,
            label: match?.label || origCondOpt.label,
            subLabel: match?.subLabel || origCondOpt.subLabel,
          };
        }),
      };
    }

    return {
      id: question.id,
      domainId: question.domainId,
      title: translation.title,
      englishTitle,
      helperText: translation.helperText || question.helperText,
      categoryTag: question.categoryTag,
      type: question.type,
      options: localizedOptions,
      conditionalFollowUp: localizedConditional,
      isTranslationFallback: false,
      language,
      reviewStatus: translation.reviewStatus,
      allowsUnobserved: question.allowsUnobserved,
      ageBand: question.ageBand,
    };
  }

  // Case 3: Translation missing -> fallback to canonical English
  return {
    id: question.id,
    domainId: question.domainId,
    title: englishTitle,
    englishTitle,
    helperText: question.helperText,
    categoryTag: question.categoryTag,
    type: question.type,
    options: question.options.map((opt) => ({
      value: opt.value,
      label: opt.label,
      subLabel: opt.subLabel,
      icon: opt.icon,
      interpretation: opt.interpretation,
    })),
    conditionalFollowUp: question.conditionalFollowUp,
    isTranslationFallback: true,
    language,
    reviewStatus: 'pending_clinical_review',
    allowsUnobserved: question.allowsUnobserved,
    ageBand: question.ageBand,
  };
}

/**
 * Retrieves the localized display label for an option by its stable option value.
 * Used in review, summary, and therapist screens to ensure consistent answer display.
 */
export function getLocalizedOptionLabel(
  question: QuestionDefinition,
  optionValue: string,
  language: LanguageCode
): string {
  if (language === 'en') {
    const opt = question.options?.find((o) => o.value === optionValue);
    return opt ? opt.label : optionValue;
  }

  const translation = getQuestionTranslation(question.id, language);
  if (translation) {
    const match = translation.options.find((o) => o.value === optionValue);
    if (match) return match.label;
  }

  // Fallback to English option label
  const fallback = question.options?.find((o) => o.value === optionValue);
  return fallback ? fallback.label : optionValue;
}
