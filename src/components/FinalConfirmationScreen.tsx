import React from 'react';
import { ObservationState } from '../types';
import { useLanguage } from '../i18n/LanguageContext';
import { getDomainById } from '../data/domains';

interface FinalConfirmationScreenProps {
  observationState: ObservationState;
  onViewReport: () => void;
  onReviewAnswers: () => void;
  onViewPreviousAssessments: () => void;
  onStartNewScreening: () => void;
}

/**
 * Minimal Report-Ready Confirmation Screen (Change 7).
 * Shows only: Developmental area, Age group, Screening ID, and the 4 core actions.
 */
export const FinalConfirmationScreen: React.FC<FinalConfirmationScreenProps> = ({
  observationState,
  onViewReport,
  onReviewAnswers,
  onViewPreviousAssessments,
  onStartNewScreening,
}) => {
  const { t } = useLanguage();

  const screeningId =
    observationState.screeningId || observationState.championDetails.anonymousId;
  const allDomainIds =
    observationState.selectedDomainIds.length > 0
      ? observationState.selectedDomainIds
      : observationState.selectedDomainId
        ? [observationState.selectedDomainId]
        : [];
  const primaryDomainId = allDomainIds[0];
  const domainInfo = primaryDomainId ? getDomainById(primaryDomainId) : undefined;
  const primaryTitle = primaryDomainId
    ? t(`domain.${primaryDomainId}`) !== `domain.${primaryDomainId}`
      ? t(`domain.${primaryDomainId}`)
      : domainInfo?.title || ''
    : '';
  const localizedDomainTitle =
    allDomainIds.length > 1
      ? `${primaryTitle} +${allDomainIds.length - 1}`
      : primaryTitle;

  const ageGroupLabel = observationState.ageGroupId
    ? t(`age_group_short.${observationState.ageGroupId}`)
    : '';

  return (
    <main className="flex-grow flex items-center justify-center px-4 sm:px-6 py-10 sm:py-14 relative z-20 min-h-[68vh] animate-fadeIn">
      <div className="max-w-md w-full mx-auto bg-white rounded-3xl p-6 sm:p-8 border border-[#FCCD9C] shadow-[0_10px_32px_-8px_rgba(29,178,199,0.14)] text-center relative overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#1DB2C7] via-[#7DC7AB] to-[#F39157]" />

        <div className="w-14 h-14 rounded-full bg-[#7DC7AB]/20 text-[#006879] mx-auto mb-4 flex items-center justify-center border border-[#7DC7AB]/50">
          <span className="material-symbols-outlined text-[32px]">task_alt</span>
        </div>

        <h1 className="font-display font-extrabold text-xl sm:text-2xl text-[#1b1c1c] tracking-tight mb-4">
          {t('ready.title')}
        </h1>

        {/* Concise Metadata Only: Area, Age Group, Screening ID */}
        <div className="bg-[#fffaf5] border border-[#f2dfd0] rounded-2xl px-4 py-3 mb-6 text-xs text-[#3d494c] space-y-1">
          <p className="font-bold text-[#006879]">
            {localizedDomainTitle}
            {ageGroupLabel ? ` · ${ageGroupLabel}` : ''}
          </p>
          <p className="text-[#556063]">
            {t('ready.screening_id_label')}:{' '}
            <span className="font-mono font-bold text-[#1b1c1c]">{screeningId}</span>
          </p>
        </div>

        {/* Clean Action Buttons */}
        <div className="space-y-2.5">
          <button
            type="button"
            onClick={onViewReport}
            className="ms-btn-primary w-full min-h-[48px] bg-[#006879] hover:bg-[#004e5c] text-white font-display font-bold text-sm sm:text-base py-3 px-6 rounded-full shadow-md shadow-[#006879]/25 cursor-pointer flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined text-xl">description</span>
            <span>{t('ready.view_report_btn')}</span>
          </button>

          <button
            type="button"
            data-testid="confirmation-review-btn"
            onClick={onReviewAnswers}
            className="ms-btn-secondary w-full min-h-[46px] bg-white hover:bg-[#fff1e5] text-[#006879] border-2 border-[#006879]/75 hover:border-[#006879] font-display font-bold text-sm py-2.5 px-6 rounded-full cursor-pointer flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined text-lg text-[#006879]">fact_check</span>
            <span>{t('btn.review_answers')}</span>
          </button>

          <button
            type="button"
            onClick={onStartNewScreening}
            className="ms-btn-secondary w-full min-h-[46px] bg-white hover:bg-[#fff1e5] text-[#006879] border border-[#1DB2C7]/75 hover:border-[#006879] font-display font-semibold text-sm py-2.5 px-6 rounded-full cursor-pointer flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined text-lg text-[#1DB2C7]">add_circle</span>
            <span>{t('ready.start_another_area')}</span>
          </button>
        </div>

        <div className="mt-5 pt-4 border-t border-[#f2dfd0] flex items-center justify-center">
          <button
            type="button"
            onClick={onViewPreviousAssessments}
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#556063] hover:text-[#006879] transition-colors cursor-pointer py-1.5 px-3 rounded-lg hover:bg-[#fffaf5]"
          >
            <span className="material-symbols-outlined text-base">history</span>
            <span>{t('ready.view_history_link')}</span>
          </button>
        </div>
      </div>
    </main>
  );
};
