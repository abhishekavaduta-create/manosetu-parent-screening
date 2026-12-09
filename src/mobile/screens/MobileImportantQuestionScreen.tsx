import React, { useRef, useState } from 'react';
import { ArrowLeft, CheckCircle2, ClipboardCheck } from 'lucide-react';
import { DomainId } from '../../types';
import { getDomainById } from '../../data/domains';
import { useLanguage } from '../../i18n/LanguageContext';

interface MobileImportantQuestionScreenProps {
  selectedDomainId: DomainId;
  initialAnswer: string;
  onSubmitDirect: (answer: string) => void;
  onOpenReview: (answer: string) => void;
  onBack: () => void;
}

/**
 * Question 11 – Optional Additional Observations (Mobile-First)
 * - Single clean multiline plain text box (16px font to prevent iOS auto-zoom)
 * - ZERO microphone button, ZERO speech-to-text, ZERO voice recording
 * - Parents can submit immediately without entering anything
 */
export const MobileImportantQuestionScreen: React.FC<MobileImportantQuestionScreenProps> = ({
  selectedDomainId,
  initialAnswer,
  onSubmitDirect,
  onOpenReview,
  onBack,
}) => {
  const { t } = useLanguage();
  const [answer, setAnswer] = useState(initialAnswer || '');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const lockRef = useRef(false);

  const domainInfo = getDomainById(selectedDomainId);
  const localizedDomainTitle =
    t(`domain.${selectedDomainId}`) !== `domain.${selectedDomainId}`
      ? t(`domain.${selectedDomainId}`)
      : domainInfo?.title || '';

  const handleSubmit = () => {
    if (lockRef.current || isSubmitting) return;
    lockRef.current = true;
    setIsSubmitting(true);
    onSubmitDirect(answer.trim());
  };

  return (
    <main
      data-testid="mobile-q11-screen"
      className="flex-1 w-full max-w-[430px] mx-auto px-3.5 pt-4 pb-10 mobile-enter"
    >
      <div className="mb-3 space-y-1">
        <div className="flex items-center justify-between gap-2 text-[11px] font-bold">
          <span className="text-[#006879]">{t('q11.step_label')}</span>
          {localizedDomainTitle && (
            <span className="text-[#556063] truncate">{localizedDomainTitle}</span>
          )}
        </div>
        <h1 className="font-display font-extrabold text-xl text-[#1b1c1c] leading-snug">
          {t('q11.title')}
        </h1>
      </div>

      {/* Optional Plain Textarea (No Voice / Mic / Speech-to-Text) */}
      <section className="bg-white rounded-2xl p-4 border border-[#EFE2D3] shadow-[0_2px_14px_rgba(29,178,199,0.05)]">
        <textarea
          id="m-q11-input"
          aria-label={t('q11.title')}
          data-testid="q11-observation-textarea"
          rows={5}
          maxLength={4000}
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          placeholder={t('q11.text_placeholder')}
          className="w-full rounded-xl border border-[#bcc9cc] bg-[#fffaf5] px-3.5 py-3 text-base text-[#1b1c1c] leading-relaxed outline-none resize-y placeholder:text-[#7c878a] focus:border-[#006879] focus:bg-white"
        />
      </section>

      {/* Primary Submit + Secondary Review & Previous */}
      <div className="mt-4 space-y-2.5 pb-safe">
        <button
          type="button"
          data-testid="q11-submit-btn"
          onClick={handleSubmit}
          disabled={isSubmitting}
          className="mobile-tap w-full min-h-[50px] px-5 py-3 rounded-full bg-[#006879] hover:bg-[#004e5c] text-white font-display font-bold text-[15px] shadow-md shadow-[#006879]/20 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
        >
          <span>{t('btn.submit_screening')}</span>
          <CheckCircle2 className="w-4.5 h-4.5 shrink-0" aria-hidden="true" />
        </button>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onBack}
            disabled={isSubmitting}
            className="mobile-tap min-h-[46px] px-3 py-2 rounded-full bg-white border border-[#bcc9cc] text-[#006879] font-display font-semibold text-xs min-[360px]:text-sm flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t('btn.previous')}</span>
          </button>

          <button
            type="button"
            data-testid="q11-review-btn"
            onClick={() => {
              if (!lockRef.current && !isSubmitting) onOpenReview(answer.trim());
            }}
            disabled={isSubmitting}
            className="mobile-tap min-h-[46px] px-3 py-2 rounded-full bg-[#fffaf5] border border-[#006879] text-[#006879] font-display font-bold text-xs min-[360px]:text-sm flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <ClipboardCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t('btn.review_answers')}</span>
          </button>
        </div>
      </div>
    </main>
  );
};
