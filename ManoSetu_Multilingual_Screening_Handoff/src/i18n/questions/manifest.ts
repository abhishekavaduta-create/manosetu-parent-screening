import { LanguageCode, SUPPORTED_LANGUAGES } from '../translations';
import {
  LanguageCoverageReport,
  TranslationCoverageManifest,
} from './types';
import { getRegisteredQuestionsCountForLanguage } from './registry';

export const TOTAL_CANONICAL_QUESTIONS = 401; // 400 age-group questions + 1 universal safety gate question
export const ESTIMATED_OPTIONS_PER_QUESTION = 5;
export const TOTAL_CANONICAL_OPTIONS = 2005;

/**
 * Returns a live, accurate manifest of translation coverage across all supported languages.
 * Note: Coverage is reported strictly separately from clinical review status.
 */
export function getTranslationCoverageManifest(): TranslationCoverageManifest {
  const coverageByLanguage: Record<LanguageCode, LanguageCoverageReport> = {} as any;

  SUPPORTED_LANGUAGES.forEach((lang) => {
    const code = lang.code;
    const translatedCount = getRegisteredQuestionsCountForLanguage(code);
    const untranslatedCount = Math.max(0, TOTAL_CANONICAL_QUESTIONS - translatedCount);
    const coveragePercentage = Math.round((translatedCount / TOTAL_CANONICAL_QUESTIONS) * 1000) / 10;

    let reviewNotes = '';
    if (code === 'en') {
      reviewNotes = 'Canonical authoritative source. Reviewed against AAP & CDC developmental milestone surveillance protocols.';
    } else {
      reviewNotes = 'Machine-assisted developmental translations marked as "Draft for Qualified Clinical Review". Not clinically validated without documented pediatric specialist review.';
    }

    coverageByLanguage[code] = {
      languageCode: code,
      languageName: lang.label,
      nativeLabel: lang.nativeLabel,
      totalSourceQuestions: TOTAL_CANONICAL_QUESTIONS,
      translatedQuestionsCount: translatedCount,
      untranslatedQuestionsCount: untranslatedCount,
      coveragePercentage,
      reviewStatus: code === 'en' ? 'canonical_english_baseline' : 'pending_clinical_review',
      clinicalReviewNotes: reviewNotes,
    };
  });

  return {
    manifestVersion: '1.0.0-multilingual-questions',
    generatedDate: '2026-10-29',
    canonicalSource: 'ManoSetu Developmental Question Banks (0–3y, 4–5y, 6–8y, 9–12y + Universal Safety Gate)',
    totalCanonicalQuestions: TOTAL_CANONICAL_QUESTIONS,
    totalCanonicalOptionsEstimated: TOTAL_CANONICAL_OPTIONS,
    coverageByLanguage,
  };
}
