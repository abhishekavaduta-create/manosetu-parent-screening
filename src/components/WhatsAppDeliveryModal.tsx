import React, { useState, useEffect } from 'react';
import { ObservationState } from '../types';
import { useLanguage } from '../i18n/LanguageContext';
import { getDomainById } from '../data/domains';
import { isStandaloneHtmlMode } from '../utils/runtimeEnv';

interface WhatsAppDeliveryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onVerified: (phoneNumber: string) => void;
  observationState?: ObservationState;
  anonymousId?: string;
  initialPhone?: string;
}

export const WhatsAppDeliveryModal: React.FC<WhatsAppDeliveryModalProps> = ({
  isOpen,
  onClose,
  onVerified,
  observationState,
  anonymousId,
  initialPhone = '',
}) => {
  const { t, language } = useLanguage();
  const [step, setStep] = useState<'form' | 'sent'>('form');
  const [phoneNumber, setPhoneNumber] = useState(initialPhone.replace(/\D/g, '').slice(-10));
  const [consentChecked, setConsentChecked] = useState(false);
  const [phoneError, setPhoneError] = useState('');
  const [consentError, setConsentError] = useState('');
  const [copiedSummary, setCopiedSummary] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setPhoneNumber(initialPhone.replace(/\D/g, '').slice(-10));
      setPhoneError('');
      setConsentError('');
      setCopiedSummary(false);
    }
  }, [isOpen, initialPhone]);

  if (!isOpen) return null;

  const refId =
    observationState?.screeningId ||
    anonymousId ||
    observationState?.championDetails.anonymousId ||
    'MS-SCR-00000';

  const activeDomainId =
    observationState?.selectedDomainId || observationState?.selectedDomainIds[0];
  const domainInfo = activeDomainId ? getDomainById(activeDomainId) : undefined;
  const areaTitle = activeDomainId
    ? t(`domain.${activeDomainId}`) !== `domain.${activeDomainId}`
      ? t(`domain.${activeDomainId}`)
      : domainInfo?.title || ''
    : '';
  const ageGroupLabel = observationState?.ageGroupId
    ? t(`age_group_short.${observationState.ageGroupId}`)
    : '';
  const standaloneMode = isStandaloneHtmlMode();
  const summaryScore =
    observationState?.generatedReport?.summaryScore ??
    observationState?.scoringResult?.domainSummaries[0]?.averageScore ??
    null;

  // Build privacy-safe summary message (no private PII exposed on public URLs)
  const buildPrivacySafeSummary = (): string => {
    const dateStr =
      observationState?.screeningDate ||
      observationState?.championDetails.screeningDate ||
      new Date().toISOString().split('T')[0];

    if (language === 'te') {
      return [
        `మనోసేతు అభివృద్ధి స్క్రీనింగ్ సారాంశం`,
        `స్క్రీనింగ్ ID: ${refId}`,
        areaTitle ? `అభివృద్ధి విభాగం: ${areaTitle}` : '',
        ageGroupLabel ? `వయస్సు సమూహం: ${ageGroupLabel}` : '',
        `తేదీ: ${dateStr}`,
        summaryScore !== null ? `సారాంశ సూచిక: ${summaryScore}/100` : '',
        `గమనిక: ఇది తల్లిదండ్రుల పరిశీలన ఆధారిత స్క్రీనింగ్ మాత్రమే, వైద్య నిర్ధారణ కాదు.`,
      ]
        .filter(Boolean)
        .join('\n');
    }

    return [
      `ManoSetu Developmental Screening Summary`,
      `Screening ID: ${refId}`,
      areaTitle ? `Developmental Area: ${areaTitle}` : '',
      ageGroupLabel ? `Age Group: ${ageGroupLabel}` : '',
      `Date: ${dateStr}`,
      summaryScore !== null ? `Screening Summary Indicator: ${summaryScore}/100` : '',
      `Note: Parent-guided developmental screening only — not a medical diagnosis.`,
    ]
      .filter(Boolean)
      .join('\n');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanNumber = phoneNumber.replace(/\D/g, '');
    let hasError = false;

    if (cleanNumber.length !== 10) {
      setPhoneError(t('whatsapp.phone_error'));
      hasError = true;
    } else {
      setPhoneError('');
    }

    if (!consentChecked) {
      setConsentError(t('whatsapp.consent_error'));
      hasError = true;
    } else {
      setConsentError('');
    }

    if (hasError) return;

    onVerified(cleanNumber);
    setStep('sent');
  };

  const handleCopySummary = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(buildPrivacySafeSummary());
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2500);
    }
  };

  const handleClose = () => {
    setStep('form');
    setPhoneError('');
    setConsentError('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-[#FCCD9C] relative overflow-hidden">
        {/* Close Button */}
        <button
          type="button"
          onClick={handleClose}
          className="absolute top-4 right-4 w-9 h-9 rounded-full text-[#6d797d] hover:bg-[#fff1e5] flex items-center justify-center transition-colors cursor-pointer"
          aria-label="Close"
        >
          <span className="material-symbols-outlined text-xl">close</span>
        </button>

        {step === 'form' && (
          <div className="space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-[#7DC7AB]/25 text-[#003927] flex items-center justify-center mx-auto">
              <span className="material-symbols-outlined text-3xl">chat</span>
            </div>

            <div className="text-center">
              <h3 className="font-display font-bold text-xl text-[#1b1c1c]">
                {t('whatsapp.title')}
              </h3>
              <p className="text-xs sm:text-sm text-[#3d494c] mt-1.5 leading-relaxed">
                {t('whatsapp.subtitle')}
              </p>
            </div>

            {/* Privacy Safeguard Note */}
            <div className="bg-[#fffaf5] border border-[#FCCD9C] rounded-2xl p-3.5 text-left flex items-start gap-2.5">
              <span className="material-symbols-outlined text-[#006879] text-lg shrink-0 mt-0.5">
                shield
              </span>
              <div className="text-xs text-[#3d494c] leading-relaxed">
                <p className="font-bold text-[#006879]">{t('whatsapp.privacy_title')}</p>
                <p className="mt-0.5">{t('whatsapp.privacy_body')}</p>
              </div>
            </div>

            {standaloneMode && (
              <div className="bg-[#fff1e5] border border-[#F39157]/60 rounded-2xl p-3 text-left text-xs text-[#783d01] leading-relaxed">
                {t('standalone.whatsapp_notice')}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="whatsapp-phone-input"
                  className="block text-xs font-bold text-[#1b1c1c] mb-1.5"
                >
                  {t('whatsapp.phone_label')}
                </label>
                <div className="flex">
                  <span className="inline-flex items-center px-3.5 rounded-l-xl border border-r-0 border-[#bcc9cc] bg-[#fff1e5] text-xs font-bold text-[#783d01]">
                    +91
                  </span>
                  <input
                    id="whatsapp-phone-input"
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => {
                      setPhoneNumber(e.target.value.replace(/\D/g, '').slice(0, 10));
                      if (phoneError) setPhoneError('');
                    }}
                    placeholder="98765 43210"
                    maxLength={10}
                    autoFocus
                    className="w-full rounded-r-xl border border-[#bcc9cc] bg-[#fffaf5] px-3.5 py-2.5 text-sm font-medium text-[#1b1c1c] focus:border-[#006879] focus:bg-white outline-none tracking-wider"
                  />
                </div>
                {phoneError && (
                  <p className="text-xs text-[#93000a] mt-1 font-semibold">{phoneError}</p>
                )}
              </div>

              {/* Explicit Sharing Consent Checkbox */}
              <div>
                <label className="flex items-start gap-2.5 cursor-pointer text-left">
                  <input
                    type="checkbox"
                    checked={consentChecked}
                    onChange={(e) => {
                      setConsentChecked(e.target.checked);
                      if (consentError) setConsentError('');
                    }}
                    className="mt-0.5 w-4 h-4 accent-[#006879] shrink-0"
                  />
                  <span className="text-xs text-[#3d494c] leading-relaxed">
                    {t('whatsapp.consent_label')}
                  </span>
                </label>
                {consentError && (
                  <p className="text-xs text-[#93000a] mt-1 font-semibold">{consentError}</p>
                )}
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={handleClose}
                  className="min-h-[46px] px-4 py-2.5 rounded-full bg-[#fff1e5] hover:bg-[#ffe4c6] text-[#783d01] font-display font-semibold text-xs sm:text-sm transition-all cursor-pointer"
                >
                  {t('whatsapp.cancel_btn')}
                </button>
                <button
                  type="submit"
                  className="flex-1 min-h-[46px] bg-[#1F7A5A] hover:bg-[#165c43] text-white font-display font-semibold py-2.5 px-5 rounded-full shadow-md transition-all cursor-pointer text-xs sm:text-sm flex items-center justify-center gap-1.5"
                >
                  <span className="material-symbols-outlined text-base">send</span>
                  <span>{t('whatsapp.send_btn')}</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {step === 'sent' && (
          <div className="space-y-4 text-center animate-fadeIn">
            <div className="w-16 h-16 rounded-full bg-[#7DC7AB]/25 text-[#003927] flex items-center justify-center mx-auto">
              <span className="material-symbols-outlined text-4xl">verified</span>
            </div>

            <div>
              <h3 className="font-display font-bold text-xl text-[#1b1c1c]">
                {t('whatsapp.success_title')}
              </h3>
              <p className="text-xs sm:text-sm text-[#3d494c] mt-1.5 leading-relaxed">
                {t('whatsapp.success_body', { phone: phoneNumber })}
              </p>
            </div>

            <div className="bg-[#fffaf5] border border-[#f2dfd0] rounded-2xl p-3.5 text-left text-xs text-[#3d494c] whitespace-pre-line font-sans leading-relaxed">
              {buildPrivacySafeSummary()}
            </div>

            <div className="flex flex-col gap-2.5 pt-1">
              <button
                type="button"
                onClick={handleCopySummary}
                className="w-full min-h-[46px] bg-[#006879] hover:bg-[#004e5c] text-white font-display font-semibold py-2.5 px-5 rounded-full transition-all cursor-pointer text-xs sm:text-sm flex items-center justify-center gap-2"
              >
                <span className="material-symbols-outlined text-base">
                  {copiedSummary ? 'check' : 'content_copy'}
                </span>
                <span>
                  {copiedSummary
                    ? t('whatsapp.copied_summary')
                    : t('whatsapp.copy_summary_btn')}
                </span>
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                className="w-full min-h-[44px] bg-white hover:bg-[#fff8f4] text-[#006879] border border-[#006879]/40 font-display font-semibold py-2.5 px-5 rounded-full transition-all cursor-pointer text-xs sm:text-sm flex items-center justify-center gap-2"
              >
                <span className="material-symbols-outlined text-base">print</span>
                <span>{t('whatsapp.download_pdf_btn')}</span>
              </button>

              <button
                type="button"
                onClick={handleClose}
                className="text-xs font-semibold text-[#556063] hover:text-[#006879] py-2 cursor-pointer"
              >
                {t('whatsapp.done_btn')}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
