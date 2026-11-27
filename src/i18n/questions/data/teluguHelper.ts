import { DomainId } from '../../../types';
import { TranslatedQuestion } from '../types';

export type TeluguCompactOption = readonly [value: string, label: string];
export type TeluguCompactQuestion = readonly [
  questionId: string,
  domainId: DomainId,
  title: string,
  options: readonly TeluguCompactOption[]
];

export function buildTeluguQuestionBatch(
  entries: readonly TeluguCompactQuestion[]
): TranslatedQuestion[] {
  return entries.map(([questionId, domainId, title, options]) => ({
    questionId,
    language: 'te',
    domainId,
    englishTitle: '',
    title,
    options: options.map(([value, label]) => ({
      value,
      englishLabel: '',
      label,
    })),
    reviewStatus: 'pending_clinical_review',
    clinicalReviewNotes:
      'Parent-friendly Telugu developmental translation; pending formal pediatric clinical and linguistic review. Canonical English remains the authoritative clinical baseline.',
  }));
}
