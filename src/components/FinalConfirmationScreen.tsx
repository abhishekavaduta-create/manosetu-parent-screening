import React, { useState } from 'react';
import { ObservationState } from '../types';
import { useLanguage } from '../i18n/LanguageContext';
import { WhatsAppDeliveryModal } from './WhatsAppDeliveryModal';
import { getDomainById } from '../data/domains';

interface FinalConfirmationScreenProps {
  observationState: ObservationState;
  onViewReport: () => void;
  onViewPreviousAssessments: () => void;
  onStartNewScreening: () => void;
  onVerifyWhatsApp: (phoneNumber: string) => void;
}

export const FinalConfirmationScreen: React.FC<FinalConfirmationScreenProps> = ({
  observationState,
  onViewReport,
  onViewPreviousAssessments,
  onStartNewScreening,
  onVerifyWhatsApp,
}) => {
  const { t } = useLanguage();
  const [showWhatsAppModal, setShowWhatsAppModal] = useState(false);

  const screeningId =
    observationState.screeningId || observationState.championDetails.anonymousId;
  const activeDomainId =
    observationState.selectedDomainId || observationState.selectedDomainIds[0];
  const domainInfo = activeDomainId ? getDomainById(activeDomainId) : undefined;
  const localizedDomainTitle = activeDomainId
    ? t(`domain.${activeDomainId}`) !== `domain.${activeDomainId}`
      ? t(`domain.${activeDomainId}`)
      : domainInfo?.title || ''
    : '';

  const ageGroupLabel = observationState.ageGroupId
    ? t(`age_group_short.${observationState.ageGroupId}`)
    : '';

  const initialPhone =
    observationState.championDetails.whatsAppNumber ||
    observationState.championDetails.parentPhone ||
    '';

  return (
    <main className="flex-grow flex items-center justify-center px-4 sm:px-6 py-10 sm:py-16 relative z-20 min-h-[70vh] animate-fadeIn">
      <div className="max-w-lg w-full mx-auto bg-white rounded-3xl p-7 sm:p-10 border border-[#FCCD9C] shadow-[0_12px_40px_-8px_rgba(29,178,199,0.14)] text-center relative overflow-hidden">
        {/* Brand Top Accent */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#1DB2C7] via-[#7DC7AB] to-[#F39157]" />

        {/* Ready Icon */}
        <div className="w-20 h-20 rounded-full bg-[#7DC7AB]/20 text-[#006879] mx-auto mb-5 flex items-center justify-center border border-[#7DC7AB]/50">
          <span className="material-symbols-outlined text-[42px]">task_alt</span>
        </div>

        {/* Required Ready Headline */}
        <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#1b1c1c] tracking-tight mb-2">
          {t('ready.title')}
        </h1>
        <p className="text-sm sm:text-base text-[#3d494c] leading-relaxed mb-5">
          {t('ready.subtitle')}
        </p>

        {/* Concise Metadata Line */}
        <div className="bg-[#fffaf5] border border-[#f2dfd0] rounded-2xl px-4 py-3 mb-7 text-xs text-[#3d494c] space-y-1">
          <p className="font-bold text-[#006879]">
            {localizedDomainTitle}
            {ageGroupLabel ? ` · ${ageGroupLabel}` : ''}
          </p>
          <p className="text-[#556063]">
            {t('ready.screening_id_label')}:{' '}
            <span className="font-mono font-bold text-[#1b1c1c]">{screeningId}</span>
          </p>
          {observationState.championDetails.whatsAppVerified &&
            observationState.championDetails.whatsAppNumber && (
              <p className="text-[#003927] font-semibold pt-1">
                {t('ready.whatsapp_sent_badge', {
                  phone: observationState.championDetails.whatsAppNumber,
                })}
              </p>
            )}
        </div>

        {/* EXACTLY TWO Primary Actions */}
        <div className="space-y-3">
          <button
            type="button"
            onClick={onViewReport}
            className="w-full min-h-[52px] bg-[#006879] hover:bg-[#004e5c] text-white font-display font-bold text-base py-3.5 px-6 rounded-full shadow-md shadow-[#006879]/25 transition-all active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined text-xl">description</span>
            <span>{t('ready.view_report_btn')}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowWhatsAppModal(true)}
            className="w-full min-h-[52px] bg-[#1F7A5A] hover:bg-[#165c43] text-white font-display font-bold text-base py-3.5 px-6 rounded-full shadow-md shadow-[#1F7A5A]/20 transition-all active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined text-xl">chat</span>
            <span>{t('ready.send_whatsapp_btn')}</span>
          </button>
        </div>

        {/* Clean Secondary Navigation Links */}
        <div className="mt-6 pt-5 border-t border-[#f2dfd0] flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-semibold text-[#006879]">
          <button
            type="button"
            onClick={onViewPreviousAssessments}
            className="hover:underline cursor-pointer py-1"
          >
            {t('ready.view_history_link')}
          </button>
          <span className="text-[#bcc9cc]">·</span>
          <button
            type="button"
            onClick={onStartNewScreening}
            className="hover:underline cursor-pointer py-1"
          >
            {t('ready.start_another_area')}
          </button>
        </div>
      </div>

      {/* Privacy-Safe Consented WhatsApp Share Modal */}
      <WhatsAppDeliveryModal
        isOpen={showWhatsAppModal}
        onClose={() => setShowWhatsAppModal(false)}
        onVerified={(phone) => onVerifyWhatsApp(phone)}
        observationState={observationState}
        initialPhone={initialPhone}
      />
    </main>
  );
};
