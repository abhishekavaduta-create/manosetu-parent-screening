import React, { useState, useMemo, useEffect } from 'react';
import { ChampionDetails } from '../types';
import { calculateDevelopmentalAge, formatCompactChildAge } from '../utils/formatters';
import { screeningService } from '../services/screeningService';
import {
  isValidIndianMobile,
  maskIndianMobile,
  normalizeIndianMobile,
  OtpDeliveryMode,
  sendPhoneOtp,
  verifyPhoneOtp,
} from '../services/otpService';
import { useLanguage } from '../i18n/LanguageContext';

interface ChampionDetailsScreenProps {
  initialDetails: ChampionDetails;
  onSave: (details: ChampionDetails, verifiedParentId?: string) => void;
  onBack: () => void;
}

const COMMON_LANGUAGES = [
  'English',
  'Hindi',
  'Telugu',
  'Tamil',
  'Kannada',
  'Bengali',
  'Marathi',
  'Gujarati',
  'Other',
];

export const ChampionDetailsScreen: React.FC<ChampionDetailsScreenProps> = ({
  initialDetails,
  onSave,
  onBack,
}) => {
  const { t, language } = useLanguage();

  // Check if a verified anonymous identity is already active for this session/browser
  const savedVerified = useMemo(() => screeningService.getVerifiedAnonymousIdentity(), []);
  const initiallyVerified = Boolean(initialDetails.phoneVerified || savedVerified?.phoneVerified);

  // Phone OTP Verification State (no parent name or unnecessary personal info collected)
  const [mobileInput, setMobileInput] = useState<string>('');
  const [consentChecked, setConsentChecked] = useState<boolean>(
    Boolean(initialDetails.phoneConsentGranted || savedVerified?.phoneConsentGranted)
  );
  const [otpStep, setOtpStep] = useState<'enter_phone' | 'enter_otp' | 'verified'>(
    initiallyVerified ? 'verified' : 'enter_phone'
  );
  const [challengeId, setChallengeId] = useState<string>('');
  const [otpInput, setOtpInput] = useState<string>('');
  const [cooldownSeconds, setCooldownSeconds] = useState<number>(0);
  const [isSendingOtp, setIsSendingOtp] = useState<boolean>(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState<boolean>(false);
  const [deliveryMode, setDeliveryMode] = useState<OtpDeliveryMode>(
    initialDetails.phoneVerificationMode ||
      savedVerified?.phoneVerificationMode ||
      'preview_not_configured'
  );
  const [previewTestCode, setPreviewTestCode] = useState<string | null>(null);
  const [otpError, setOtpError] = useState<string | null>(null);

  // Verified anonymous identifiers (never exposes raw mobile number)
  const [verifiedAnonymousId, setVerifiedAnonymousId] = useState<string>(
    initialDetails.phoneVerified
      ? initialDetails.anonymousId
      : savedVerified?.anonymousId || initialDetails.anonymousId || ''
  );
  const [verifiedParentId, setVerifiedParentId] = useState<string | undefined>(
    savedVerified?.parentId
  );
  const [verifiedMaskedPhone, setVerifiedMaskedPhone] = useState<string>(
    initialDetails.phoneMasked || savedVerified?.phoneMasked || ''
  );
  const [verifiedPhoneHash, setVerifiedPhoneHash] = useState<string>(
    initialDetails.phoneHash || savedVerified?.phoneHash || ''
  );
  const [consentTimestamp, setConsentTimestamp] = useState<string>(
    initialDetails.phoneConsentTimestamp || savedVerified?.phoneConsentTimestamp || ''
  );

  // Cooldown countdown timer for Resend OTP
  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setCooldownSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldownSeconds]);

  // Child details state
  const [dob, setDob] = useState(initialDetails.dob || '');
  const sessionScreeningDate = useMemo(() => {
    if (initialDetails.screeningDate) return initialDetails.screeningDate;
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }, [initialDetails.screeningDate]);

  const sessionScreeningTimestamp = useMemo(
    () => initialDetails.screeningTimestamp || new Date().toISOString(),
    [initialDetails.screeningTimestamp]
  );

  const [gender, setGender] = useState<'boy' | 'girl' | 'prefer_not_to_say'>(
    initialDetails.gender || 'boy'
  );
  const [prematurity, setPrematurity] = useState<'yes' | 'no' | 'notsure'>(
    initialDetails.prematurity || 'no'
  );
  const [weeksEarly, setWeeksEarly] = useState<number>(initialDetails.weeksEarly ?? 4);
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>(
    initialDetails.languages.length > 0 ? initialDetails.languages : ['English']
  );
  const [otherLanguage, setOtherLanguage] = useState(initialDetails.otherLanguage || '');
  const [completedBy, setCompletedBy] = useState<'parent' | 'grandparent' | 'other'>(
    initialDetails.completedBy || 'parent'
  );

  // Live developmental age calculation
  const ageResult = calculateDevelopmentalAge(dob, prematurity, weeksEarly, sessionScreeningDate);

  const isPhoneVerified = otpStep === 'verified' && Boolean(verifiedAnonymousId);

  const canProceed = Boolean(
    isPhoneVerified &&
      dob &&
      ageResult.isValid &&
      !ageResult.isFuture &&
      ageResult.isEligibleForPrimaryScreening &&
      ageResult.ageGroup
  );

  const mapOtpError = (code?: string, meta?: { attempts?: number; seconds?: number }): string => {
    switch (code) {
      case 'invalid_phone':
        return t('otp.err_invalid_phone');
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
      default:
        return t('otp.err_generic');
    }
  };

  const handleSendOtp = async () => {
    setOtpError(null);
    const normalized = normalizeIndianMobile(mobileInput);

    if (!isValidIndianMobile(normalized)) {
      setOtpError(t('otp.err_invalid_phone'));
      return;
    }
    if (!consentChecked) {
      setOtpError(t('otp.err_consent_required'));
      return;
    }

    setIsSendingOtp(true);
    const result = await sendPhoneOtp(normalized, true);
    setIsSendingOtp(false);

    if (!result.ok || !result.challengeId) {
      if (result.retryAfterSeconds && result.retryAfterSeconds > 0) {
        setCooldownSeconds(result.retryAfterSeconds);
      }
      setOtpError(mapOtpError(result.error, { seconds: result.retryAfterSeconds }));
      return;
    }

    setChallengeId(result.challengeId);
    setDeliveryMode(result.deliveryMode);
    setPreviewTestCode(result.previewVerificationCode || null);
    setCooldownSeconds(result.cooldownSeconds || 45);
    setOtpInput('');
    setConsentTimestamp(new Date().toISOString());
    setOtpStep('enter_otp');
  };

  const handleVerifyOtp = async () => {
    setOtpError(null);
    const cleanOtp = otpInput.replace(/\D/g, '').trim();
    if (!/^\d{6}$/.test(cleanOtp)) {
      setOtpError(t('otp.err_invalid_otp_format'));
      return;
    }

    setIsVerifyingOtp(true);
    const result = await verifyPhoneOtp(challengeId, mobileInput, cleanOtp);
    setIsVerifyingOtp(false);

    if (!result.ok || !result.verified || !result.anonymousId || !result.parentId) {
      setOtpError(mapOtpError(result.error, { attempts: result.attemptsRemaining }));
      if (result.error === 'otp_expired' || result.error === 'too_many_attempts') {
        setChallengeId('');
      }
      return;
    }

    const masked = result.maskedPhone || maskIndianMobile(mobileInput);
    const mode = result.verificationMode || deliveryMode;
    const confirmedConsentTs = consentTimestamp || new Date().toISOString();

    setVerifiedAnonymousId(result.anonymousId);
    setVerifiedParentId(result.parentId);
    setVerifiedMaskedPhone(masked);
    setVerifiedPhoneHash(result.phoneHash || '');
    setDeliveryMode(mode);
    setPreviewTestCode(null);
    setOtpInput('');
    setMobileInput(''); // Clear raw phone number from memory right after verification
    setOtpStep('verified');

    screeningService.saveVerifiedAnonymousIdentity({
      anonymousId: result.anonymousId,
      parentId: result.parentId,
      phoneMasked: masked,
      phoneHash: result.phoneHash || '',
      phoneVerified: true,
      phoneConsentGranted: true,
      phoneConsentTimestamp: confirmedConsentTs,
      phoneVerificationMode: mode,
    });
  };

  const handleChangePhoneNumber = () => {
    screeningService.clearVerifiedAnonymousIdentity();
    setOtpStep('enter_phone');
    setChallengeId('');
    setOtpInput('');
    setPreviewTestCode(null);
    setOtpError(null);
    setCooldownSeconds(0);
    setVerifiedAnonymousId('');
    setVerifiedParentId(undefined);
    setVerifiedMaskedPhone('');
    setVerifiedPhoneHash('');
  };

  const toggleLanguage = (lang: string) => {
    if (selectedLanguages.includes(lang)) {
      if (selectedLanguages.length > 1) {
        setSelectedLanguages(selectedLanguages.filter((l) => l !== lang));
      }
    } else {
      setSelectedLanguages([...selectedLanguages, lang]);
    }
  };

  const handleContinue = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canProceed || !ageResult.ageGroup) return;

    onSave(
      {
        parentMode: 'anonymous',
        parentName: '',
        parentPhone: undefined,
        phoneVerified: true,
        phoneMasked: verifiedMaskedPhone,
        phoneHash: verifiedPhoneHash,
        phoneConsentGranted: true,
        phoneConsentTimestamp: consentTimestamp || new Date().toISOString(),
        phoneVerificationMode: deliveryMode,
        dob,
        screeningDate: sessionScreeningDate,
        screeningTimestamp: sessionScreeningTimestamp,
        gender,
        calculatedAgeMonths: ageResult.chronologicalAgeMonths,
        correctedAgeMonths: ageResult.correctedAgeMonths,
        effectiveAgeMonths: ageResult.effectiveAgeMonths,
        ageGroupId: ageResult.ageGroupId ?? undefined,
        questionBankId: ageResult.ageGroup.questionBankId,
        isPrematurityAdjusted: ageResult.isPrematurityAdjusted,
        prematurity,
        weeksEarly: prematurity === 'yes' ? weeksEarly : undefined,
        languages: selectedLanguages.length > 0 ? selectedLanguages : ['English'],
        otherLanguage,
        completedBy,
        anonymousId: verifiedAnonymousId || screeningService.generateProfileId(),
      },
      verifiedParentId
    );
  };

  return (
    <main className="flex-1 px-4 sm:px-6 pt-4 sm:pt-6 pb-28 md:pb-16 max-w-2xl mx-auto w-full animate-fadeIn">
      {/* Compact Header */}
      <div className="mb-4">
        <h1 className="font-display font-bold text-xl sm:text-2xl text-[#1b1c1c] tracking-tight">
          {t('step1.title')}
        </h1>
        <p className="text-xs sm:text-sm text-[#3d494c] mt-0.5 leading-snug">
          {t('step1.subtitle')}
        </p>
      </div>

      <form onSubmit={handleContinue} className="space-y-4">
        {/* 1. Private Mobile Verification for Anonymous Screening */}
        <section className="bg-white rounded-2xl p-4 sm:p-5 shadow-[0_4px_20px_rgba(29,166,194,0.06)] border border-[#f9dec0]">
          <div className="flex items-start justify-between gap-2 mb-2.5">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-xl bg-[#1DB2C7]/15 text-[#006879] flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-lg">shield_lock</span>
              </span>
              <div>
                <h2 className="font-display font-bold text-sm sm:text-base text-[#1b1c1c] leading-tight">
                  {t('otp.section_title')}
                </h2>
                <p className="text-[11px] sm:text-xs text-[#556063] leading-snug mt-0.5">
                  {t('otp.why_collect')}
                </p>
              </div>
            </div>
          </div>

          {/* Verified State */}
          {otpStep === 'verified' && (
            <div className="mt-3 p-3.5 rounded-xl bg-[#7DC7AB]/15 border border-[#7DC7AB] space-y-2 animate-fadeIn">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-[#003927]">
                  <span className="material-symbols-outlined text-lg fill text-[#1F7A5A]">
                    verified_user
                  </span>
                  <span className="font-display font-bold text-xs sm:text-sm">
                    {t('otp.verified_badge')}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleChangePhoneNumber}
                  className="text-xs font-semibold text-[#006879] underline hover:text-[#004e5c] cursor-pointer"
                >
                  {t('otp.change_number')}
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#1b1c1c]">
                <span>
                  <span className="text-[#556063]">{t('otp.anonymous_id_label')}:</span>{' '}
                  <strong className="font-mono text-[#006879]">{verifiedAnonymousId}</strong>
                </span>
                {verifiedMaskedPhone && (
                  <span className="text-[#3d494c] font-medium">{verifiedMaskedPhone}</span>
                )}
              </div>

              <p className="text-[11px] text-[#003927]/90 leading-snug">
                {t('otp.privacy_guarantee')}
              </p>
            </div>
          )}

          {/* Enter Mobile Number Step */}
          {otpStep === 'enter_phone' && (
            <div className="space-y-3 mt-3">
              <div>
                <label
                  htmlFor="parent-mobile"
                  className="block text-xs font-semibold text-[#1b1c1c] mb-1"
                >
                  {t('otp.mobile_label')} <span className="text-red-500">*</span>
                </label>
                <div className="flex gap-2">
                  <div className="flex flex-1">
                    <span className="inline-flex items-center px-3 rounded-l-xl border border-r-0 border-[#bcc9cc] bg-[#fff1e5] text-xs font-bold text-[#783d01]">
                      +91
                    </span>
                    <input
                      id="parent-mobile"
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel-national"
                      value={mobileInput}
                      onChange={(e) => {
                        setOtpError(null);
                        setMobileInput(normalizeIndianMobile(e.target.value));
                      }}
                      placeholder={t('otp.mobile_placeholder')}
                      maxLength={10}
                      className="w-full min-h-[44px] rounded-r-xl border border-[#bcc9cc] bg-[#fff8f4] px-3.5 py-2 text-sm font-medium text-[#1b1c1c] focus:border-[#006879] focus:bg-white outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleSendOtp}
                    disabled={isSendingOtp || cooldownSeconds > 0}
                    className={`min-h-[44px] px-4 rounded-xl font-display font-bold text-xs sm:text-sm whitespace-nowrap transition-all shrink-0 ${
                      isSendingOtp || cooldownSeconds > 0
                        ? 'bg-[#e4e2e2] text-[#6d797d] cursor-not-allowed'
                        : 'bg-[#006879] text-white hover:bg-[#004e5c] active:scale-95 cursor-pointer'
                    }`}
                  >
                    {isSendingOtp
                      ? t('otp.sending_btn')
                      : cooldownSeconds > 0
                        ? t('otp.resend_cooldown', { seconds: cooldownSeconds })
                        : t('otp.send_btn')}
                  </button>
                </div>
              </div>

              {/* Mandatory Privacy Consent Checkbox */}
              <label className="flex items-start gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={consentChecked}
                  onChange={(e) => {
                    setOtpError(null);
                    setConsentChecked(e.target.checked);
                  }}
                  className="mt-0.5 w-4 h-4 rounded border-[#bcc9cc] accent-[#006879] shrink-0 cursor-pointer"
                />
                <span className="text-[11px] sm:text-xs text-[#3d494c] leading-snug">
                  {t('otp.consent_label')}
                </span>
              </label>

              {otpError && (
                <div
                  role="alert"
                  className="px-3 py-2 rounded-xl bg-[#fff4f2] border border-[#ba1a1a]/35 text-xs text-[#93000a] font-semibold flex items-center gap-2"
                >
                  <span className="material-symbols-outlined text-base shrink-0">error_outline</span>
                  <span>{otpError}</span>
                </div>
              )}
            </div>
          )}

          {/* Enter & Verify OTP Step */}
          {otpStep === 'enter_otp' && (
            <div className="space-y-3 mt-3 animate-fadeIn">
              {/* Honest Delivery Status Notice */}
              {deliveryMode === 'live_sms' ? (
                <div className="px-3 py-2.5 rounded-xl bg-[#1DB2C7]/10 border border-[#1DB2C7]/35 text-xs text-[#004e5c] flex items-center gap-2">
                  <span className="material-symbols-outlined text-base shrink-0">sms</span>
                  <span>
                    {t('otp.live_sms_sent', { phone: maskIndianMobile(mobileInput) })}
                  </span>
                </div>
              ) : (
                <div className="p-3 rounded-xl bg-[#fff1e5] border border-[#F39157]/70 text-xs text-[#783d01] space-y-1.5">
                  <div className="flex items-center gap-1.5 font-bold text-[#783d01]">
                    <span className="material-symbols-outlined text-base shrink-0">info</span>
                    <span>{t('otp.preview_banner_title')}</span>
                  </div>
                  <p className="leading-snug text-[#5a2f02]">{t('otp.preview_banner_body')}</p>
                  {previewTestCode && (
                    <div className="inline-flex items-center gap-2 bg-white px-3 py-1 rounded-lg border border-[#FCCD9C] mt-1">
                      <span className="text-[11px] font-semibold text-[#556063]">
                        {t('otp.preview_code_label')}:
                      </span>
                      <span className="font-mono font-extrabold text-sm tracking-widest text-[#006879]">
                        {previewTestCode}
                      </span>
                    </div>
                  )}
                </div>
              )}

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor="otp-code" className="text-xs font-semibold text-[#1b1c1c]">
                    {t('otp.otp_label')}
                  </label>
                  <button
                    type="button"
                    onClick={handleChangePhoneNumber}
                    className="text-xs font-semibold text-[#006879] hover:underline cursor-pointer"
                  >
                    {t('otp.change_number')}
                  </button>
                </div>

                <div className="flex gap-2">
                  <input
                    id="otp-code"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    value={otpInput}
                    onChange={(e) => {
                      setOtpError(null);
                      setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 6));
                    }}
                    placeholder={t('otp.otp_placeholder')}
                    className="flex-1 min-h-[44px] rounded-xl border border-[#bcc9cc] bg-[#fff8f4] px-3.5 py-2 text-base font-mono font-bold tracking-[0.25em] text-[#1b1c1c] focus:border-[#006879] focus:bg-white outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleVerifyOtp}
                    disabled={isVerifyingOtp || otpInput.length !== 6}
                    className={`min-h-[44px] px-5 rounded-xl font-display font-bold text-xs sm:text-sm whitespace-nowrap transition-all shrink-0 ${
                      isVerifyingOtp || otpInput.length !== 6
                        ? 'bg-[#e4e2e2] text-[#6d797d] cursor-not-allowed'
                        : 'bg-[#006879] text-white hover:bg-[#004e5c] active:scale-95 cursor-pointer'
                    }`}
                  >
                    {isVerifyingOtp ? t('otp.verifying_btn') : t('otp.verify_btn')}
                  </button>
                </div>
              </div>

              {/* Resend OTP with Cooldown */}
              <div className="flex items-center justify-between text-xs pt-0.5">
                <span className="text-[#556063]">{maskIndianMobile(mobileInput)}</span>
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

              {otpError && (
                <div
                  role="alert"
                  className="px-3 py-2 rounded-xl bg-[#fff4f2] border border-[#ba1a1a]/35 text-xs text-[#93000a] font-semibold flex items-center gap-2"
                >
                  <span className="material-symbols-outlined text-base shrink-0">error_outline</span>
                  <span>{otpError}</span>
                </div>
              )}
            </div>
          )}
        </section>

        {/* 2. Child Date of Birth & Age */}
        <section className="bg-white rounded-2xl p-4 sm:p-5 shadow-[0_4px_20px_rgba(29,166,194,0.06)] border border-[#f9dec0] space-y-3">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-1 mb-1">
              <label htmlFor="dob" className="block font-display font-semibold text-sm text-[#1b1c1c]">
                {t('step1.dob_label')} <span className="text-red-500">*</span>
              </label>
              <span className="text-[11px] text-[#6d797d] flex items-center gap-1">
                <span className="material-symbols-outlined text-xs text-[#006879]">schedule</span>
                <span>{sessionScreeningDate}</span>
              </span>
            </div>
            <input
              id="dob"
              type="date"
              value={dob}
              max={sessionScreeningDate}
              onChange={(e) => setDob(e.target.value)}
              className="w-full min-h-[44px] rounded-xl border border-[#bcc9cc] bg-[#fff8f4] px-3.5 py-2 text-sm font-medium text-[#1b1c1c] focus:border-[#006879] focus:ring-2 focus:ring-[#20a7c1]/20 transition-all outline-none"
              required
            />
          </div>

          {ageResult.isFuture && (
            <div className="p-3 bg-red-50 rounded-xl border border-red-200 text-red-800 text-xs flex items-start gap-2 animate-fadeIn">
              <span className="material-symbols-outlined text-base text-red-600 shrink-0">error</span>
              <div>
                <p className="font-bold text-red-900">{t('step1.future_date_title')}</p>
                <p className="text-red-700 leading-snug">{t('step1.future_date_desc')}</p>
              </div>
            </div>
          )}

          {dob && !ageResult.isFuture && !ageResult.isEligibleForPrimaryScreening && (
            <div className="p-3 bg-[#fff1e5] rounded-xl border border-[#ffab69] text-[#783d01] text-xs flex items-start gap-2 animate-fadeIn">
              <span className="material-symbols-outlined text-base text-[#8e4e14] shrink-0">info</span>
              <div>
                <p className="font-bold text-[#8e4e14]">
                  {t('step1.age_exceeds_title')} ({ageResult.chronologicalDisplay})
                </p>
                <p className="text-[#783d01] leading-snug">{t('step1.age_exceeds_desc')}</p>
              </div>
            </div>
          )}

          {dob && !ageResult.isFuture && ageResult.isEligibleForPrimaryScreening && ageResult.ageGroup && (
            <div className="p-3 bg-[#fff1e5] rounded-xl border border-[#f9dec0] animate-fadeIn">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-full bg-[#20a7c1]/20 text-[#006879] flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-lg">cake</span>
                  </div>
                  <div>
                    <p className="text-[11px] font-bold text-[#783d01] uppercase tracking-wider">
                      {t('screening.child_age_prefix')}
                    </p>
                    <p className="font-display font-bold text-base text-[#006879]">
                      {formatCompactChildAge(ageResult.chronologicalAgeMonths, language)}
                    </p>
                  </div>
                </div>

                {ageResult.isPrematurityAdjusted ? (
                  <div className="text-right">
                    <span className="text-[11px] font-bold text-[#003927] block">
                      {t('step1.corrected_prematurity')}
                    </span>
                    <p className="font-display font-bold text-sm text-[#006879]">
                      {formatCompactChildAge(ageResult.effectiveAgeMonths, language)}
                    </p>
                  </div>
                ) : (
                  ageResult.ageGroupId && (
                    <div className="text-right">
                      <span className="text-[11px] font-bold text-[#783d01] uppercase tracking-wider block">
                        {t('screening.age_group_prefix')}
                      </span>
                      <p className="font-display font-bold text-sm text-[#006879]">
                        {t(`age_group_short.${ageResult.ageGroupId}`)}
                      </p>
                    </div>
                  )
                )}
              </div>

              {ageResult.isPrematurityAdjusted && (
                <p className="text-xs text-[#004e5c] bg-[#abedff]/30 p-2 rounded-lg border border-[#20a7c1]/30 mt-2">
                  {t('step1.clinical_adjustment')}
                </p>
              )}
            </div>
          )}

          {/* Compact Gender & Prematurity inside the same Child Details card */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2 border-t border-[#f2dfd0]">
            <div>
              <p className="font-display font-semibold text-xs sm:text-sm text-[#1b1c1c] mb-1.5">
                {t('step1.gender_title')}
              </p>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { id: 'boy', label: t('gender.boy') },
                  { id: 'girl', label: t('gender.girl') },
                  { id: 'prefer_not_to_say', label: t('gender.prefer_not_to_say') },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setGender(item.id as 'boy' | 'girl' | 'prefer_not_to_say')}
                    className={`min-h-[42px] border rounded-xl px-2 py-2 text-center transition-all text-xs cursor-pointer leading-tight ${
                      gender === item.id
                        ? 'border-[#006879] bg-[#abedff]/20 text-[#006879] font-bold shadow-[inset_0_0_0_1px_#006879]'
                        : 'border-[#bcc9cc] hover:bg-[#fff8f4] text-[#1b1c1c]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="font-display font-semibold text-xs sm:text-sm text-[#1b1c1c] mb-1.5">
                {t('step1.prematurity_title')}
              </p>
              <div className="grid grid-cols-3 gap-1.5">
                {(['yes', 'no', 'notsure'] as const).map((option) => (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setPrematurity(option)}
                    className={`min-h-[42px] border rounded-xl px-2 py-2 text-center transition-all text-xs font-medium cursor-pointer ${
                      prematurity === option
                        ? 'border-[#006879] bg-[#abedff]/20 text-[#006879] shadow-[inset_0_0_0_1px_#006879] font-bold'
                        : 'border-[#bcc9cc] hover:bg-[#fff8f4] text-[#1b1c1c]'
                    }`}
                  >
                    {option === 'yes'
                      ? t('prematurity.yes')
                      : option === 'no'
                        ? t('prematurity.no')
                        : t('prematurity.notsure')}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {prematurity === 'yes' && (
            <div className="pt-2.5 border-t border-[#f2dfd0] animate-fadeIn space-y-2">
              <label className="block text-xs font-semibold text-[#1b1c1c]">
                {t('step1.weeks_early_title')}
              </label>
              <div className="grid grid-cols-4 gap-2">
                {[2, 4, 6, 8].map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => setWeeksEarly(w)}
                    className={`min-h-[38px] py-1.5 rounded-lg text-xs font-semibold transition-all border cursor-pointer ${
                      weeksEarly === w
                        ? 'border-[#006879] bg-[#006879] text-white'
                        : 'border-[#bcc9cc] bg-[#fff8f4] hover:bg-[#fff1e5] text-[#1b1c1c]'
                    }`}
                  >
                    {w} {t('step1.weeks_early_label')}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-[#6d797d]">{t('step1.exact_weeks')}</span>
                <input
                  type="number"
                  min={1}
                  max={18}
                  value={weeksEarly}
                  onChange={(e) => setWeeksEarly(Math.max(1, parseInt(e.target.value, 10) || 1))}
                  className="w-20 px-2 py-1 text-xs border border-[#bcc9cc] rounded-lg bg-white outline-none focus:border-[#006879]"
                />
              </div>
            </div>
          )}
        </section>

        {/* 3. Home Languages & Respondent (Compact Combined Section) */}
        <section className="bg-white rounded-2xl p-4 sm:p-5 shadow-[0_4px_20px_rgba(29,166,194,0.06)] border border-[#f9dec0] space-y-4">
          <div>
            <p className="font-display font-semibold text-xs sm:text-sm text-[#1b1c1c] mb-2">
              {t('step1.languages_title')}
            </p>
            <div className="grid grid-cols-3 gap-2">
              {COMMON_LANGUAGES.map((lang) => {
                const isSelected = selectedLanguages.includes(lang);
                return (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => toggleLanguage(lang)}
                    className={`min-h-[40px] border rounded-xl py-2 px-2.5 flex items-center justify-between text-xs sm:text-sm transition-all cursor-pointer ${
                      isSelected
                        ? 'border-[#006879] bg-[#abedff]/20 text-[#006879] font-semibold shadow-[inset_0_0_0_1px_#006879]'
                        : 'border-[#bcc9cc] hover:bg-[#fff8f4] text-[#1b1c1c]'
                    }`}
                  >
                    <span className="truncate">{lang}</span>
                    {isSelected && (
                      <span className="material-symbols-outlined text-base text-[#006879] shrink-0">
                        check
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {selectedLanguages.includes('Other') && (
              <div className="mt-2.5 animate-fadeIn">
                <input
                  type="text"
                  value={otherLanguage}
                  onChange={(e) => setOtherLanguage(e.target.value)}
                  placeholder={t('step1.other_language_placeholder')}
                  className="w-full min-h-[42px] rounded-xl border border-[#bcc9cc] bg-[#fff8f4] px-3.5 py-2 text-sm text-[#1b1c1c] focus:border-[#006879] outline-none"
                />
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-[#f2dfd0]">
            <p className="font-display font-semibold text-xs sm:text-sm text-[#1b1c1c] mb-2">
              {t('step1.completed_by_title')}
            </p>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'parent', label: t('completed_by.parent') },
                { id: 'grandparent', label: t('completed_by.grandparent') },
                { id: 'other', label: t('completed_by.other') },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setCompletedBy(item.id as 'parent' | 'grandparent' | 'other')}
                  className={`min-h-[42px] border rounded-xl px-2.5 py-2 text-center transition-all text-xs cursor-pointer leading-tight ${
                    completedBy === item.id
                      ? 'border-[#006879] bg-[#abedff]/20 text-[#006879] font-bold shadow-[inset_0_0_0_1px_#006879]'
                      : 'border-[#bcc9cc] hover:bg-[#fff8f4] text-[#1b1c1c]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Continue CTA */}
        <div className="pt-2 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[48px] px-4 py-3 rounded-full text-[#006879] bg-white font-display font-semibold text-sm hover:bg-[#fff1e5] active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer border border-[#bcc9cc]"
          >
            <span className="material-symbols-outlined text-base">arrow_back</span>
            <span>{t('btn.back')}</span>
          </button>

          <button
            type="submit"
            disabled={!canProceed}
            className={`flex-1 min-h-[48px] font-display font-semibold text-sm sm:text-base py-3 px-5 rounded-full shadow-md transition-all flex items-center justify-center gap-2 ${
              canProceed
                ? 'bg-[#006879] text-white hover:bg-[#004e5c] active:scale-[0.98] cursor-pointer shadow-[#006879]/20'
                : 'bg-[#e4e2e2] text-[#6d797d] cursor-not-allowed opacity-70 shadow-none'
            }`}
          >
            <span>
              {!isPhoneVerified
                ? t('btn.verify_phone_to_continue')
                : !dob
                  ? t('btn.enter_dob_to_begin')
                  : ageResult.isFuture
                    ? t('btn.select_valid_dob')
                    : !ageResult.isEligibleForPrimaryScreening
                      ? t('btn.age_exceeds_flow')
                      : t('btn.choose_focus_areas')}
            </span>
            <span className="material-symbols-outlined text-lg">arrow_forward</span>
          </button>
        </div>
      </form>
    </main>
  );
};
