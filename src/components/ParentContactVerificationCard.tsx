import React, { useEffect, useRef, useState } from 'react';
import { ChampionDetails, VerifiedParentPayload } from '../types';
import { screeningService } from '../services/screeningService';
import {
  SUPPORTED_COUNTRY_CODES,
  OtpDeliveryMode,
  clearActiveVerificationToken,
  getActiveVerificationToken,
  isValidMobileForCountry,
  isValidOptionalEmail,
  maskMobileForCountry,
  normalizeMobileForCountry,
  sendPhoneOtp,
  verifyPhoneOtp,
} from '../services/otpService';
import { useLanguage } from '../i18n/LanguageContext';

interface ParentContactVerificationCardProps {
  screeningId: string;
  championDetails: ChampionDetails;
  highlightRequired?: boolean;
  onVerified: (payload: VerifiedParentPayload) => void;
  onVerificationCleared: () => void;
  onDraftChange?: (partial: {
    parentName?: string;
    parentEmail?: string;
    phoneCountryCode?: string;
  }) => void;
}

/**
 * Simplified Parent Details & Mobile OTP Verification section embedded in Step 1.
 * - Clean single heading: "Parent Details"
 * - Compact verified confirmation: single line ("Mobile Verified" + "Change Number")
 * - Clean preview-vs-production OTP separation (no technical warning walls; never claims SMS sent in preview mode)
 * - Single concise privacy line
 */
export const ParentContactVerificationCard: React.FC<ParentContactVerificationCardProps> = ({
  screeningId,
  championDetails,
  highlightRequired = false,
  onVerified,
  onVerificationCleared,
  onDraftChange,
}) => {
  const { t } = useLanguage();
  const savedIdentity = screeningService.getVerifiedAnonymousIdentity();

  const hasActiveSessionVerification = Boolean(
    championDetails.phoneVerified &&
      championDetails.anonymousId &&
      championDetails.phoneMasked
  );

  const [parentName, setParentName] = useState<string>(
    championDetails.parentName || savedIdentity?.parentName || ''
  );
  const [countryCode, setCountryCode] = useState<string>(
    championDetails.phoneCountryCode || savedIdentity?.phoneCountryCode || '+91'
  );
  const [mobileInput, setMobileInput] = useState<string>('');
  const [emailInput, setEmailInput] = useState<string>(
    championDetails.parentEmail || savedIdentity?.parentEmail || ''
  );
  const [consentChecked, setConsentChecked] = useState<boolean>(
    Boolean(championDetails.phoneConsentGranted)
  );

  const [otpStep, setOtpStep] = useState<'enter_contact' | 'enter_otp' | 'verified'>(
    hasActiveSessionVerification ? 'verified' : 'enter_contact'
  );
  const [challengeId, setChallengeId] = useState<string>('');
  const [otpInput, setOtpInput] = useState<string>('');
  const [cooldownSeconds, setCooldownSeconds] = useState<number>(0);
  const [isSendingOtp, setIsSendingOtp] = useState<boolean>(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState<boolean>(false);
  const [deliveryMode, setDeliveryMode] = useState<OtpDeliveryMode>(
    championDetails.phoneVerificationMode ||
      savedIdentity?.phoneVerificationMode ||
      'preview_not_configured'
  );
  const [previewTestCode, setPreviewTestCode] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const sendInFlightRef = useRef<boolean>(false);
  const verifyInFlightRef = useRef<boolean>(false);

  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setCooldownSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldownSeconds]);

  useEffect(() => {
    onDraftChange?.({
      parentName,
      parentEmail: emailInput,
      phoneCountryCode: countryCode,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [parentName, emailInput, countryCode]);

  const selectedCountryConfig =
    SUPPORTED_COUNTRY_CODES.find((c) => c.code === countryCode) || SUPPORTED_COUNTRY_CODES[0];

  const mapOtpError = (code?: string, meta?: { attempts?: number; seconds?: number }): string => {
    switch (code) {
      case 'invalid_phone':
        return countryCode === '+91'
          ? t('otp.err_invalid_phone')
          : t('step3.err_invalid_mobile_generic');
      case 'invalid_email':
        return t('step3.err_invalid_email');
      case 'consent_required':
        return t('otp.err_consent_required');
      case 'invalid_otp_format':
        return t('otp.err_invalid_otp_format');
      case 'incorrect_otp':
        return t('otp.err_incorrect_otp', { attempts: meta?.attempts ?? 1 });
      case 'otp_expired':
        return t('otp.err_otp_expired');
      case 'too_many_attempts':
        return t('otp.err_too_many_attempts');
      case 'cooldown_active':
      case 'too_many_requests':
        return t('otp.err_cooldown', { seconds: meta?.seconds ?? 45 });
      case 'sms_not_configured':
      case 'sms_delivery_failed':
        return t('otp.err_sms_unavailable');
      case 'network_error':
        return t('step3.err_network');
      default:
        return t('otp.err_generic');
    }
  };

  const validateContactFields = (): boolean => {
    const cleanName = parentName.trim();
    if (!cleanName) {
      setFormError(t('step3.err_parent_name_required'));
      return false;
    }

    const normalized = normalizeMobileForCountry(mobileInput, countryCode);
    if (!isValidMobileForCountry(normalized, countryCode)) {
      setFormError(
        countryCode === '+91'
          ? t('otp.err_invalid_phone')
          : t('step3.err_invalid_mobile_generic')
      );
      return false;
    }

    if (emailInput.trim() && !isValidOptionalEmail(emailInput)) {
      setFormError(t('step3.err_invalid_email'));
      return false;
    }

    if (!consentChecked) {
      setFormError(t('otp.err_consent_required'));
      return false;
    }

    return true;
  };

  const handleSendOtp = async () => {
    if (sendInFlightRef.current || cooldownSeconds > 0) return;
    setFormError(null);

    if (!validateContactFields()) return;

    const normalized = normalizeMobileForCountry(mobileInput, countryCode);
    sendInFlightRef.current = true;
    setIsSendingOtp(true);

    try {
      const result = await sendPhoneOtp(normalized, true, {
        countryCode,
        parentName: parentName.trim(),
        parentEmail: emailInput.trim() || undefined,
      });

      if (!result.ok || !result.challengeId) {
        if (result.retryAfterSeconds && result.retryAfterSeconds > 0) {
          setCooldownSeconds(result.retryAfterSeconds);
        }
        setFormError(mapOtpError(result.error, { seconds: result.retryAfterSeconds }));
        return;
      }

      setChallengeId(result.challengeId);
      setDeliveryMode(result.deliveryMode);
      setPreviewTestCode(result.previewVerificationCode || null);
      setCooldownSeconds(result.cooldownSeconds || 45);
      setOtpInput('');
      setOtpStep('enter_otp');
    } finally {
      sendInFlightRef.current = false;
      setIsSendingOtp(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (verifyInFlightRef.current) return;
    setFormError(null);

    const cleanName = parentName.trim();
    if (!cleanName) {
      setFormError(t('step3.err_parent_name_required'));
      return;
    }

    const cleanOtp = otpInput.replace(/\D/g, '').trim();
    if (!/^\d{6}$/.test(cleanOtp)) {
      setFormError(t('otp.err_invalid_otp_format'));
      return;
    }

    verifyInFlightRef.current = true;
    setIsVerifyingOtp(true);

    try {
      const result = await verifyPhoneOtp(challengeId, mobileInput, cleanOtp, {
        countryCode,
        parentName: cleanName,
        parentEmail: emailInput.trim() || undefined,
        screeningId,
      });

      if (!result.ok || !result.verified || !result.anonymousId || !result.parentId) {
        setFormError(mapOtpError(result.error, { attempts: result.attemptsRemaining }));
        if (result.error === 'otp_expired' || result.error === 'too_many_attempts') {
          setChallengeId('');
        }
        return;
      }

      const masked = result.maskedPhone || maskMobileForCountry(mobileInput, countryCode);
      const mode = result.verificationMode || deliveryMode;
      const verifiedAt = result.verifiedAt || new Date().toISOString();
      const accountStatus =
        result.accountStatus || (result.isExistingAccount ? 'existing' : 'created');

      // Persist non-secret verified parent identity (never stores raw phone digits or bearer token)
      screeningService.saveVerifiedAnonymousIdentity({
        anonymousId: result.anonymousId,
        parentId: result.parentId,
        parentName: cleanName,
        parentEmail: emailInput.trim() || undefined,
        phoneCountryCode: countryCode,
        phoneMasked: masked,
        phoneHash: result.phoneHash || '',
        phoneVerified: true,
        phoneConsentGranted: true,
        phoneConsentTimestamp: verifiedAt,
        phoneVerificationMode: mode,
        parentAccountStatus: accountStatus,
        verifiedAt,
      });

      const payload: VerifiedParentPayload = {
        parentName: cleanName,
        parentEmail: emailInput.trim() || undefined,
        phoneCountryCode: countryCode,
        phoneMasked: masked,
        phoneHash: result.phoneHash || '',
        parentId: result.parentId,
        anonymousId: result.anonymousId,
        isExistingAccount: Boolean(result.isExistingAccount),
        accountStatus,
        verificationMode: mode,
        verifiedAt,
        serverVerified: Boolean(getActiveVerificationToken()),
      };

      // Clear raw phone digits & preview code from component state immediately
      setMobileInput('');
      setOtpInput('');
      setPreviewTestCode(null);
      setOtpStep('verified');

      onVerified(payload);
    } finally {
      verifyInFlightRef.current = false;
      setIsVerifyingOtp(false);
    }
  };

  const handleUseDifferentNumber = () => {
    clearActiveVerificationToken();
    screeningService.clearVerifiedAnonymousIdentity();
    setOtpStep('enter_contact');
    setChallengeId('');
    setOtpInput('');
    setMobileInput('');
    setPreviewTestCode(null);
    setFormError(null);
    setCooldownSeconds(0);
    onVerificationCleared();
  };

  return (
    <section
      id="parent-verification-section"
      data-testid="child-details-parent-verification"
      aria-labelledby="parent-verification-heading"
      className={`bg-white rounded-2xl p-4 sm:p-5 shadow-[0_4px_20px_rgba(29,166,194,0.06)] border transition-colors ${
        otpStep === 'verified'
          ? 'border-[#7DC7AB]'
          : highlightRequired
            ? 'border-[#ba1a1a]/60 ring-2 ring-[#ba1a1a]/15'
            : 'border-[#f9dec0]'
      }`}
    >
      {/* Single Clean Heading: Parent Details */}
      <h2
        id="parent-verification-heading"
        className="font-display font-bold text-base sm:text-lg text-[#1b1c1c] pb-2.5 mb-3.5 border-b border-[#f2dfd0]"
      >
        {t('step3.title')}
      </h2>

      {/* Compact Single-Line Verified Confirmation */}
      {otpStep === 'verified' && (
        <div
          data-testid="mobile-verified-banner"
          className="px-3.5 py-2.5 rounded-xl bg-[#7DC7AB]/15 border border-[#7DC7AB] flex items-center justify-between gap-2 animate-fadeIn"
        >
          <div className="flex items-center gap-2 text-[#003927]">
            <span className="material-symbols-outlined text-lg text-[#1F7A5A]">check_circle</span>
            <span className="font-display font-bold text-sm">
              {t('page2.mobile_verified_status')}
            </span>
          </div>
          <button
            type="button"
            data-testid="change-verified-number-btn"
            onClick={handleUseDifferentNumber}
            className="text-xs font-semibold text-[#006879] hover:underline cursor-pointer shrink-0"
          >
            {t('otp.change_number')}
          </button>
        </div>
      )}

      {/* Contact Form & 6-Digit OTP Verification */}
      {otpStep !== 'verified' && (
        <div className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {/* Parent / Caregiver Name */}
            <div>
              <label
                htmlFor="page2-parent-name"
                className="block text-xs font-display font-semibold text-[#1b1c1c] mb-1"
              >
                {t('step3.parent_name_label')} <span className="text-red-500">*</span>
              </label>
              <input
                id="page2-parent-name"
                type="text"
                autoComplete="name"
                maxLength={120}
                value={parentName}
                onChange={(e) => {
                  setFormError(null);
                  setParentName(e.target.value);
                }}
                placeholder={t('step3.parent_name_placeholder')}
                className="w-full min-h-[44px] rounded-xl border border-[#bcc9cc] bg-[#fff8f4] px-3.5 py-2 text-sm font-medium text-[#1b1c1c] focus:border-[#006879] focus:bg-white focus:ring-2 focus:ring-[#20a7c1]/20 outline-none"
              />
            </div>

            {/* Optional Email Address */}
            <div>
              <label
                htmlFor="page2-parent-email"
                className="block text-xs font-display font-semibold text-[#1b1c1c] mb-1"
              >
                {t('step3.email_label')}{' '}
                <span className="font-normal text-[#6d797d]">{t('step1.optional_tag')}</span>
              </label>
              <input
                id="page2-parent-email"
                type="email"
                autoComplete="email"
                maxLength={254}
                value={emailInput}
                onChange={(e) => {
                  setFormError(null);
                  setEmailInput(e.target.value);
                }}
                placeholder={t('step3.email_placeholder')}
                className="w-full min-h-[44px] rounded-xl border border-[#bcc9cc] bg-[#fff8f4] px-3.5 py-2 text-sm font-medium text-[#1b1c1c] focus:border-[#006879] focus:bg-white focus:ring-2 focus:ring-[#20a7c1]/20 outline-none"
              />
            </div>
          </div>

          {/* Mobile Number with Country Code Selector */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-1">
              <label
                htmlFor="page2-mobile-number"
                className="block text-xs font-display font-semibold text-[#1b1c1c]"
              >
                {t('otp.mobile_label')} <span className="text-red-500">*</span>
              </label>
              {otpStep === 'enter_otp' && (
                <button
                  type="button"
                  onClick={() => {
                    setOtpStep('enter_contact');
                    setChallengeId('');
                    setOtpInput('');
                    setPreviewTestCode(null);
                    setFormError(null);
                  }}
                  className="text-xs font-semibold text-[#006879] hover:underline cursor-pointer"
                >
                  {t('otp.change_number')}
                </button>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <div className="flex gap-2 flex-1">
                <select
                  aria-label={t('step3.country_code_label')}
                  disabled={otpStep === 'enter_otp'}
                  value={countryCode}
                  onChange={(e) => {
                    setFormError(null);
                    setCountryCode(e.target.value);
                    setMobileInput('');
                  }}
                  className="min-h-[44px] rounded-xl border border-[#bcc9cc] bg-[#fff1e5] px-2.5 py-2 text-xs sm:text-sm font-bold text-[#783d01] focus:border-[#006879] outline-none disabled:opacity-65 cursor-pointer"
                >
                  {SUPPORTED_COUNTRY_CODES.map((opt) => (
                    <option key={opt.code} value={opt.code}>
                      {opt.shortLabel}
                    </option>
                  ))}
                </select>

                <input
                  id="page2-mobile-number"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  disabled={otpStep === 'enter_otp'}
                  value={mobileInput}
                  onChange={(e) => {
                    setFormError(null);
                    setMobileInput(normalizeMobileForCountry(e.target.value, countryCode));
                  }}
                  placeholder={
                    countryCode === '+91'
                      ? t('otp.mobile_placeholder')
                      : t('step3.mobile_placeholder')
                  }
                  maxLength={selectedCountryConfig.maxLength}
                  className="flex-1 min-h-[44px] rounded-xl border border-[#bcc9cc] bg-[#fff8f4] px-3.5 py-2 text-sm font-medium text-[#1b1c1c] focus:border-[#006879] focus:bg-white focus:ring-2 focus:ring-[#20a7c1]/20 outline-none disabled:opacity-70"
                />
              </div>

              {otpStep === 'enter_contact' && (
                <button
                  type="button"
                  onClick={handleSendOtp}
                  disabled={isSendingOtp || cooldownSeconds > 0}
                  className={`min-h-[44px] px-5 py-2 rounded-xl font-display font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 ${
                    isSendingOtp || cooldownSeconds > 0
                      ? 'bg-[#e4e2e2] text-[#6d797d] cursor-not-allowed'
                      : 'ms-btn-primary bg-[#006879] hover:bg-[#004e5c] text-white cursor-pointer shadow-sm shadow-[#006879]/20'
                  }`}
                >
                  <span className="material-symbols-outlined text-base">sms</span>
                  <span>
                    {isSendingOtp
                      ? t('otp.sending_btn')
                      : cooldownSeconds > 0
                        ? t('otp.resend_cooldown', { seconds: cooldownSeconds })
                        : t('otp.send_btn')}
                  </span>
                </button>
              )}
            </div>
          </div>

          {/* Compact Consent Checkbox */}
          {otpStep === 'enter_contact' && (
            <label className="flex items-start gap-2 cursor-pointer select-none">
              <input
                id="page2-otp-consent"
                type="checkbox"
                checked={consentChecked}
                onChange={(e) => {
                  setFormError(null);
                  setConsentChecked(e.target.checked);
                }}
                className="mt-0.5 w-4 h-4 rounded border-[#bcc9cc] accent-[#006879] shrink-0 cursor-pointer"
              />
              <span className="text-xs text-[#3d494c] leading-snug">
                {t('otp.consent_label')}
              </span>
            </label>
          )}

          {/* 6-Digit OTP Verification Interface */}
          {otpStep === 'enter_otp' && (
            <div className="pt-3 border-t border-[#f2dfd0] space-y-3 animate-fadeIn">
              {deliveryMode === 'live_sms' ? (
                <p className="text-xs text-[#004e5c] font-medium">
                  {t('otp.live_sms_sent', {
                    phone: maskMobileForCountry(mobileInput, countryCode),
                  })}
                </p>
              ) : (
                previewTestCode && (
                  <div
                    data-testid="otp-preview-strip"
                    className="px-3 py-2 rounded-xl bg-[#f4fbfd] border border-[#1DB2C7]/35 flex flex-wrap items-center justify-between gap-2 text-xs text-[#004e5c]"
                  >
                    <span className="font-medium text-[#3d494c]">
                      {t('otp.preview_compact_note')}
                    </span>
                    <span className="inline-flex items-center gap-1.5 bg-white px-2.5 py-0.5 rounded-lg border border-[#1DB2C7]/40">
                      <span className="text-[11px] font-semibold text-[#556063]">
                        {t('otp.preview_code_label')}:
                      </span>
                      <span
                        data-testid="otp-preview-code"
                        className="font-mono font-extrabold text-sm tracking-widest text-[#006879]"
                      >
                        {previewTestCode}
                      </span>
                    </span>
                  </div>
                )
              )}

              <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-2.5">
                <div className="flex-1">
                  <label
                    htmlFor="page2-otp-code"
                    className="block text-xs font-semibold text-[#1b1c1c] mb-1"
                  >
                    {t('otp.otp_label')}
                  </label>
                  <input
                    id="page2-otp-code"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    value={otpInput}
                    onChange={(e) => {
                      setFormError(null);
                      setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 6));
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && otpInput.length === 6) {
                        e.preventDefault();
                        handleVerifyOtp();
                      }
                    }}
                    placeholder={t('otp.otp_placeholder')}
                    className="w-full min-h-[44px] rounded-xl border border-[#bcc9cc] bg-[#fff8f4] px-3.5 py-2 text-base font-mono font-bold tracking-[0.28em] text-[#1b1c1c] focus:border-[#006879] focus:bg-white outline-none"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleVerifyOtp}
                  disabled={isVerifyingOtp || otpInput.length !== 6}
                  className={`min-h-[44px] px-6 py-2 rounded-xl font-display font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 ${
                    isVerifyingOtp || otpInput.length !== 6
                      ? 'bg-[#e4e2e2] text-[#6d797d] cursor-not-allowed'
                      : 'ms-btn-primary bg-[#006879] hover:bg-[#004e5c] text-white cursor-pointer shadow-sm shadow-[#006879]/20'
                  }`}
                >
                  <span className="material-symbols-outlined text-base">verified</span>
                  <span>{isVerifyingOtp ? t('otp.verifying_btn') : t('otp.verify_btn')}</span>
                </button>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-[#556063]">
                  {maskMobileForCountry(mobileInput, countryCode)}
                </span>
                <button
                  type="button"
                  onClick={handleSendOtp}
                  disabled={cooldownSeconds > 0 || isSendingOtp}
                  className={`font-semibold transition-colors ${
                    cooldownSeconds > 0 || isSendingOtp
                      ? 'text-[#6d797d] cursor-not-allowed'
                      : 'text-[#006879] hover:underline cursor-pointer'
                  }`}
                >
                  {cooldownSeconds > 0
                    ? t('otp.resend_cooldown', { seconds: cooldownSeconds })
                    : t('otp.resend_btn')}
                </button>
              </div>
            </div>
          )}

          {/* Inline Error Alert */}
          {formError && (
            <div
              role="alert"
              className="px-3 py-2.5 rounded-xl bg-[#fff4f2] border border-[#ba1a1a]/35 text-xs text-[#93000a] font-semibold flex items-center gap-2 animate-fadeIn"
            >
              <span className="material-symbols-outlined text-base shrink-0">error_outline</span>
              <span>{formError}</span>
            </div>
          )}

          {/* Single Short Privacy Line */}
          <p
            data-testid="otp-privacy-line"
            className="text-[11px] text-[#556063] pt-1.5 border-t border-[#f2dfd0]/80 flex items-center gap-1.5 leading-snug"
          >
            <span className="material-symbols-outlined text-sm text-[#006879] shrink-0">lock</span>
            <span>{t('otp.privacy_guarantee')}</span>
          </p>
        </div>
      )}
    </section>
  );
};
