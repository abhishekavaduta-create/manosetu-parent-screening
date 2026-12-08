import React, { useRef, useState } from 'react';
import { DomainId } from '../types';
import { getDomainById } from '../data/domains';
import { useLanguage } from '../i18n/LanguageContext';

interface ImportantQuestionScreenProps {
  selectedDomainId: DomainId;
  selectedDomainIds?: DomainId[];
  initialAnswer: string;
  onSubmitDirect: (answer: string) => void;
  onOpenReview: (answer: string) => void;
  onBack: () => void;
}

/**
 * Simplified Question 11 – Optional Parent Observation
 * - Clean heading: "Anything else to share?"
 * - Single plain multiline textarea (no voice/mic, no character counter, no repetitive labels)
 * - Clean action bar (Previous, Review, Submit) with duplicate-submission guard and mobile BottomNav clearance
 */
export const ImportantQuestionScreen: React.FC<ImportantQuestionScreenProps> = ({
  selectedDomainId,
  selectedDomainIds,
  initialAnswer,
  onSubmitDirect,
  onOpenReview,
  onBack,
}) => {
  const { t } = useLanguage();
  const [answer, setAnswer] = useState<string>(initialAnswer || '');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const submitLockRef = useRef<boolean>(false);

  const activeAreaIds =
    selectedDomainIds && selectedDomainIds.length > 0 ? selectedDomainIds : [selectedDomainId];
  const domainInfo = getDomainById(selectedDomainId);
  const localizedDomainTitle =
    activeAreaIds.length > 1
      ? t('step2.areas_selected_badge', { count: activeAreaIds.length })
      : t(`domain.${selectedDomainId}`) !== `domain.${selectedDomainId}`
        ? t(`domain.${selectedDomainId}`)
        : domainInfo?.title || '';

  const handleDirectSubmit = () => {
    if (submitLockRef.current || isSubmitting) return;
    submitLockRef.current = true;
    setIsSubmitting(true);
    onSubmitDirect(answer.trim());
  };

  const handleReviewClick = () => {
    if (submitLockRef.current || isSubmitting) return;
    onOpenReview(answer.trim());
  };

  return (
    <main className="w-full max-w-2xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7 pb-36 md:pb-16 animate-fadeIn">
      {/* Compact Step Label */}
      <div className="mb-2 flex items-center justify-between gap-2 text-xs font-semibold text-[#006879]">
        <span className="uppercase tracking-wider font-bold">{t('q11.step_label')}</span>
        {localizedDomainTitle && (
          <span className="text-[#556063] truncate">{localizedDomainTitle}</span>
        )}
      </div>

      {/* Concise Question 11 Heading */}
      <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#1b1c1c] mb-4 leading-snug tracking-tight">
        {t('q11.title')}
      </h1>

      {/* Single Clean Multiline Observation Text Box (Optional) */}
      <section className="bg-white rounded-2xl p-4 sm:p-5 shadow-[0_4px_20px_rgba(29,178,199,0.06)] border border-[#FCCD9C]">
        <textarea
          id="q11-additional-input"
          aria-label={t('q11.title')}
          data-testid="q11-observation-textarea"
          rows={5}
          maxLength={4000}
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          placeholder={t('q11.text_placeholder')}
          className="w-full rounded-xl border border-[#bcc9cc] bg-[#fffaf5] px-4 py-3 text-sm sm:text-base text-[#1b1c1c] leading-relaxed outline-none resize-y placeholder:text-[#7c878a] transition-colors focus:border-[#006879] focus:bg-white focus:ring-2 focus:ring-[#1DB2C7]/20"
        />
      </section>

      {/* Clean Action Bar: Previous, Review, Submit (Full BottomNav Clearance on Mobile) */}
      <div className="mt-5 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
        <button
          type="button"
          onClick={onBack}
          disabled={isSubmitting}
          className="ms-btn-secondary min-h-[48px] px-5 py-3 rounded-full text-[#006879] bg-white font-display font-semibold text-sm hover:bg-[#fff1e5] flex items-center justify-center gap-1.5 cursor-pointer border border-[#bcc9cc] whitespace-nowrap disabled:opacity-60"
        >
          <span className="material-symbols-outlined text-base">arrow_back</span>
          <span>{t('btn.previous')}</span>
        </button>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <button
            type="button"
            data-testid="q11-review-btn"
            onClick={handleReviewClick}
            disabled={isSubmitting}
            className="ms-btn-secondary min-h-[48px] px-6 py-3 rounded-full bg-white hover:bg-[#fff1e5] text-[#006879] border-2 border-[#006879] font-display font-semibold text-sm sm:text-base cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap disabled:opacity-60"
          >
            <span className="material-symbols-outlined text-lg">fact_check</span>
            <span>{t('btn.review_answers')}</span>
          </button>

          <button
            type="button"
            data-testid="q11-submit-btn"
            onClick={handleDirectSubmit}
            disabled={isSubmitting}
            className="ms-btn-primary min-h-[48px] px-8 py-3 rounded-full bg-[#006879] hover:bg-[#004e5c] text-white font-display font-semibold text-sm sm:text-base shadow-md shadow-[#006879]/25 cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap disabled:opacity-70 disabled:cursor-not-allowed"
          >
            <span>{t('btn.submit_screening')}</span>
            <span className="material-symbols-outlined text-lg">check_circle</span>
          </button>
        </div>
      </div>
    </main>
  );
};
