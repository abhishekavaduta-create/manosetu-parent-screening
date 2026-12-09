import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Cake,
  Check,
  CheckCircle2,
  Lock,
  MessageSquare,
  ShieldCheck,
} from 'lucide-react';
import { ChampionDetails, VerifiedParentPayload } from '../../types';
import { calculateDevelopmentalAge, formatCompactChildAge } from '../../utils/formatters';
import { screeningService } from '../../services/screeningService';
import {
  OtpDeliveryMode,
  SUPPORTED_COUNTRY_CODES,
  clearActiveVerificationToken,
  getActiveVerificationToken,
  isValidMobileForCountry,
  isValidOptionalEmail,
  maskMobileForCountry,
  normalizeMobileForCountry,
  sendPhoneOtp,
  verifyPhoneOtp,
} from '../../services/otpService';
import { useLanguage } from '../../i18n/LanguageContext';
import { ScrollDatePicker } from '../../components/ScrollDatePicker';

interface MobileChildAndParentScreenProps {
  screeningId: string;
  initialDetails: ChampionDetails;
  isParentVerified: boolean;
  onParentVerified: (payload: VerifiedParentPayload) => void;
  onParentVerificationCleared: () => void;
  onParentDraftChange?: (partial: {
    parentName?: string;
    parentEmail?: string;
    phoneCountryCode?: string;
  }) => void;
  onChildDraftChange?: (partial: Partial<ChampionDetails>) => void;
  onSave: (details: ChampionDetails) => void;
}

const HOME_LANGUAGES = ['English', 'Telugu', 'Hindi', 'Tamil', 'Kannada', 'Other'];

/**
 * Screen 2 – Continuous Mobile-First Child Details & Parent OTP Verification
 * - All inputs use 16px (`text-base`) so iOS Safari never auto-zooms on focus
 * - Reuses ScrollDatePicker (Day / Month / Year wheel) instead of desktop calendar
 * - Compact 1-line verified status feedback, honest standalone preview OTP behavior
 * - BottomNav stays hidden on this form screen so virtual keyboard never clashes
 */
export const MobileChildAndParentScreen: React.FC<MobileChildAndParentScreenProps> = ({
  screeningId,
  initialDetails,
  isParentVerified,
  onParentVerified,
  onParentVerificationCleared,
  onParentDraftChange,
  onChildDraftChange,
  onSave,
}) => {
  const { t, language } = useLanguage();
  const savedIdentity = screeningService.getVerifiedAnonymousIdentity();

  // Child details state
  const [childName, setChildName] = useState(initialDetails.childName || '');
  const [preferAnonymous, setPreferAnonymous] = useState(Boolean(initialDetails.isAnonymousChild));
  const [dob, setDob] = useState(initialDetails.dob || '');
  const [gender, setGender] = useState<'boy' | 'girl' | 'other'>(
    initialDetails.gender === 'girl'
      ? 'girl'
      : initialDetails.gender === 'other'
        ? 'other'
        : 'boy'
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

  // Parent contact & OTP state
  const hasActiveSessionVerification = Boolean(
    initialDetails.phoneVerified && initialDetails.anonymousId && initialDetails.phoneMasked
  );
  const [parentName, setParentName] = useState(
    initialDetails.parentName || savedIdentity?.parentName || ''
  );
  const [emailInput, setEmailInput] = useState(
    initialDetails.parentEmail || savedIdentity?.parentEmail || ''
  );
  const [countryCode, setCountryCode] = useState(
    initialDetails.phoneCountryCode || savedIdentity?.phoneCountryCode || '+91'
  );
  const [mobileInput, setMobileInput] = useState('');
  const [consentChecked, setConsentChecked] = useState(
    Boolean(initialDetails.phoneConsentGranted)
  );
  const [otpStep, setOtpStep] = useState<'enter_contact' | 'enter_otp' | 'verified'>(
    hasActiveSessionVerification ? 'verified' : 'enter_contact'
  );
  const [challengeId, setChallengeId] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [cooldownSeconds, setCooldownSeconds] = useState(0);
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [deliveryMode, setDeliveryMode] = useState<OtpDeliveryMode>(
    initialDetails.phoneVerificationMode ||
      savedIdentity?.phoneVerificationMode ||
      'preview_not_configured'
  );
  const [previewTestCode, setPreviewTestCode] = useState<string | null>(null);
  const [otpError, setOtpError] = useState<string | null>(null);
  const [showVerifyError, setShowVerifyError] = useState(false);

  const sendInFlightRef = useRef(false);
  const verifyInFlightRef = useRef(false);

  const sessionScreeningDate = useMemo(() => {
    if (initialDetails.screeningDate) return initialDetails.screeningDate;
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  }, [initialDetails.screeningDate]);

  const sessionScreeningTimestamp = useMemo(
    () => initialDetails.screeningTimestamp || new Date().toISOString(),
    [initialDetails.screeningTimestamp]
  );

  const ageResult = calculateDevelopmentalAge(dob, prematurity, weeksEarly, sessionScreeningDate);
  const canProceedChild = Boolean(
    dob &&
      ageResult.isValid &&
      !ageResult.isFuture &&
      ageResult.isEligibleForPrimaryScreening &&
      ageResult.ageGroup
  );
  const canProceed = canProceedChild && isParentVerified;

  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setCooldownSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldownSeconds]);

  useEffect(() => {
    onChildDraftChange?.({
      childName: preferAnonymous ? '' : childName.replace(/\s+/g, ' ').trim(),
      isAnonymousChild: preferAnonymous,
      dob,
      gender,
      prematurity,
      weeksEarly: prematurity === 'yes' ? weeksEarly : undefined,
      languages: selectedLanguages.length > 0 ? selectedLanguages : ['English'],
      otherLanguage: selectedLanguages.includes('Other') ? otherLanguage.trim() : '',
      completedBy,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    childName,
    preferAnonymous,
    dob,
    gender,
    prematurity,
    weeksEarly,
    selectedLanguages,
    otherLanguage,
    completedBy,
  ]);

  useEffect(() => {
    onParentDraftChange?.({
      parentName,
      parentEmail: emailInput,
      phoneCountryCode: countryCode,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [parentName, emailInput, countryCode]);

  const selectedCountryConfig =
    SUPPORTED_COUNTRY_CODES.find((c) => c.code === countryCode) || SUPPORTED_COUNTRY_CODES[0];

  const toggleLanguage = (lang: string) => {
    if (selectedLanguages.includes(lang)) {
      if (selectedLanguages.length > 1) {
        setSelectedLanguages(selectedLanguages.filter((l) => l !== lang));
      }
    } else {
      setSelectedLanguages([...selectedLanguages, lang]);
    }
  };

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

  const handleSendOtp = async () => {
    if (sendInFlightRef.current || cooldownSeconds > 0) return;
    setOtpError(null);

    if (!parentName.trim()) {
      setOtpError(t('step3.err_parent_name_required'));
      return;
    }
    const normalized = normalizeMobileForCountry(mobileInput, countryCode);
    if (!isValidMobileForCountry(normalized, countryCode)) {
      setOtpError(
        countryCode === '+91' ? t('otp.err_invalid_phone') : t('step3.err_invalid_mobile_generic')
      );
      return;
    }
    if (emailInput.trim() && !isValidOptionalEmail(emailInput)) {
      setOtpError(t('step3.err_invalid_email'));
      return;
    }
    if (!consentChecked) {
      setOtpError(t('otp.err_consent_required'));
      return;
    }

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
        setOtpError(mapOtpError(result.error, { seconds: result.retryAfterSeconds }));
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
    setOtpError(null);

    const cleanName = parentName.trim();
    if (!cleanName) {
      setOtpError(t('step3.err_parent_name_required'));
      return;
    }
    const cleanOtp = otpInput.replace(/\D/g, '').trim();
    if (!/^\d{6}$/.test(cleanOtp)) {
      setOtpError(t('otp.err_invalid_otp_format'));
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
        setOtpError(mapOtpError(result.error, { attempts: result.attemptsRemaining }));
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

      setMobileInput('');
      setOtpInput('');
      setPreviewTestCode(null);
      setOtpStep('verified');
      setShowVerifyError(false);
      onParentVerified(payload);
    } finally {
      verifyInFlightRef.current = false;
      setIsVerifyingOtp(false);
    }
  };

  const handleChangeNumber = () => {
    clearActiveVerificationToken();
    screeningService.clearVerifiedAnonymousIdentity();
    setOtpStep('enter_contact');
    setChallengeId('');
    setOtpInput('');
    setMobileInput('');
    setPreviewTestCode(null);
    setOtpError(null);
    setCooldownSeconds(0);
    onParentVerificationCleared();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canProceedChild || !ageResult.ageGroup) return;

    if (!isParentVerified) {
      setShowVerifyError(true);
      document
        .getElementById('mobile-parent-verification')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }

    const trimmedChildName = preferAnonymous ? '' : childName.replace(/\s+/g, ' ').trim();
    onSave({
      ...initialDetails,
      childName: trimmedChildName,
      isAnonymousChild: preferAnonymous || trimmedChildName.length === 0,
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
      otherLanguage: selectedLanguages.includes('Other') ? otherLanguage.trim() : '',
      completedBy,
      anonymousId: initialDetails.anonymousId || screeningService.generateProfileId(),
    });
  };

  return (
    <main
      data-testid="mobile-child-parent-screen"
      className="flex-1 w-full max-w-[430px] mx-auto px-3.5 pt-4 pb-10 mobile-enter"
    >
      {/* Compact Step Progress */}
      <div className="mb-3.5 space-y-1">
        <p className="text-[11px] font-bold text-[#006879]">{t('step1.step_indicator')}</p>
        <h1 className="font-display font-extrabold text-xl text-[#1b1c1c] leading-snug">
          {t('step1.title')}
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3.5">
        {/* SECTION 1: CHILD DETAILS */}
        <section
          data-testid="mobile-child-details-card"
          className="bg-white rounded-2xl p-4 border border-[#EFE2D3] shadow-[0_2px_14px_rgba(29,178,199,0.05)] space-y-3.5"
        >
          <h2 className="font-display font-bold text-[15px] text-[#006879] pb-2 border-b border-[#f2dfd0]">
            {t('step1.section_a_title')}
          </h2>

          {/* Child Name + Optional Anonymous */}
          <div>
            <label
              htmlFor="m-child-name"
              className="block font-display font-semibold text-xs text-[#1b1c1c] mb-1"
            >
              {t('step1.child_name_label')}
            </label>
            <input
              id="m-child-name"
              data-testid="child-name-input"
              type="text"
              maxLength={80}
              disabled={preferAnonymous}
              value={preferAnonymous ? '' : childName}
              onChange={(e) => setChildName(e.target.value)}
              placeholder={
                preferAnonymous
                  ? t('step1.anonymous_champion_label')
                  : t('step1.child_name_placeholder')
              }
              className={`w-full min-h-[46px] rounded-xl border border-[#bcc9cc] px-3.5 py-2 text-base font-medium outline-none transition-colors ${
                preferAnonymous
                  ? 'bg-[#f4f1ee] text-[#6d797d] cursor-not-allowed'
                  : 'bg-[#fff8f4] text-[#1b1c1c] focus:border-[#006879] focus:bg-white'
              }`}
            />
            <label className="mt-2 inline-flex items-center gap-2 cursor-pointer select-none min-h-[36px]">
              <input
                type="checkbox"
                data-testid="keep-anonymous-checkbox"
                checked={preferAnonymous}
                onChange={(e) => {
                  setPreferAnonymous(e.target.checked);
                  if (e.target.checked) setChildName('');
                }}
                className="w-4 h-4 accent-[#006879] shrink-0 cursor-pointer"
              />
              <span className="text-xs text-[#3d494c] leading-snug">
                {t('step1.child_name_anonymous_toggle')}
              </span>
            </label>
          </div>

          {/* Date of Birth Scroll Selector */}
          <div className="pt-2.5 border-t border-[#f2dfd0]">
            <label
              htmlFor="m-dob"
              className="block font-display font-semibold text-xs text-[#1b1c1c] mb-1.5"
            >
              {t('step1.dob_label')} <span className="text-red-600">*</span>
            </label>
            <ScrollDatePicker
              id="m-dob"
              value={dob}
              maxDate={sessionScreeningDate}
              language={language}
              onChange={setDob}
            />
          </div>

          {/* Age Validation / Live Compact Readout */}
          {ageResult.isFuture && (
            <div
              role="alert"
              className="p-2.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{t('step1.future_date_desc')}</span>
            </div>
          )}

          {dob && !ageResult.isFuture && !ageResult.isEligibleForPrimaryScreening && (
            <div
              role="alert"
              className="p-2.5 rounded-xl bg-[#fff1e5] border border-[#F39157] text-[#783d01] text-xs flex items-start gap-2"
            >
              <AlertCircle className="w-4 h-4 text-[#F39157] shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                <strong>{t('step1.age_exceeds_title')}:</strong> {t('step1.age_exceeds_desc')}
              </span>
            </div>
          )}

          {dob &&
            !ageResult.isFuture &&
            ageResult.isEligibleForPrimaryScreening &&
            ageResult.ageGroup && (
              <div
                data-testid="live-age-summary"
                className="px-3 py-2.5 rounded-xl bg-[#f4fbfd] border border-[#1DB2C7]/35 flex items-center justify-between gap-2"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <Cake className="w-4 h-4 text-[#006879] shrink-0" aria-hidden="true" />
                  <span className="font-display font-bold text-xs text-[#006879] truncate">
                    {formatCompactChildAge(ageResult.effectiveAgeMonths, language)}
                    {ageResult.isPrematurityAdjusted ? ` (${t('step2.corrected')})` : ''}
                  </span>
                </div>
                {ageResult.ageGroupId && (
                  <span className="text-xs font-bold text-[#3d494c] whitespace-nowrap">
                    {t(`age_group_short.${ageResult.ageGroupId}`)}
                  </span>
                )}
              </div>
            )}

          {/* Gender */}
          <div className="pt-2.5 border-t border-[#f2dfd0]">
            <p className="font-display font-semibold text-xs text-[#1b1c1c] mb-1.5">
              {t('step1.gender_title')}
            </p>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'boy', label: t('gender.boy') },
                { id: 'girl', label: t('gender.girl') },
                { id: 'other', label: t('gender.other') },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setGender(item.id as 'boy' | 'girl' | 'other')}
                  className={`mobile-tap min-h-[44px] rounded-xl border px-2 text-xs font-semibold cursor-pointer ${
                    gender === item.id
                      ? 'border-[#006879] bg-[#eef8fa] text-[#006879] font-bold'
                      : 'border-[#bcc9cc] bg-white text-[#1b1c1c]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Premature Birth Status */}
          <div className="pt-2.5 border-t border-[#f2dfd0]">
            <p className="font-display font-semibold text-xs text-[#1b1c1c] mb-1.5">
              {t('step1.prematurity_title')}
            </p>
            <div className="grid grid-cols-3 gap-2">
              {(['yes', 'no', 'notsure'] as const).map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setPrematurity(option)}
                  className={`mobile-tap min-h-[44px] rounded-xl border px-2 text-xs font-semibold cursor-pointer ${
                    prematurity === option
                      ? 'border-[#006879] bg-[#eef8fa] text-[#006879] font-bold'
                      : 'border-[#bcc9cc] bg-white text-[#1b1c1c]'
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

            {prematurity === 'yes' && (
              <div className="mt-2.5 pt-2 border-t border-[#f2dfd0] space-y-2">
                <p className="text-xs font-semibold text-[#1b1c1c]">
                  {t('step1.weeks_early_title')}
                </p>
                <div className="grid grid-cols-4 gap-1.5">
                  {[2, 4, 6, 8].map((w) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => setWeeksEarly(w)}
                      className={`mobile-tap min-h-[40px] rounded-lg border text-xs font-bold cursor-pointer ${
                        weeksEarly === w
                          ? 'border-[#006879] bg-[#006879] text-white'
                          : 'border-[#bcc9cc] bg-[#fff8f4] text-[#1b1c1c]'
                      }`}
                    >
                      {w}w
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Home Languages & Completed By (Compact) */}
          <div className="pt-2.5 border-t border-[#f2dfd0] space-y-3">
            <div>
              <p className="font-display font-semibold text-xs text-[#1b1c1c] mb-1.5">
                {t('step1.languages_title')}
              </p>
              <div className="grid grid-cols-3 gap-1.5">
                {HOME_LANGUAGES.map((lang) => {
                  const isSelected = selectedLanguages.includes(lang);
                  return (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => toggleLanguage(lang)}
                      aria-pressed={isSelected}
                      className={`mobile-tap min-h-[40px] rounded-xl border px-2 text-xs flex items-center justify-between gap-1 cursor-pointer ${
                        isSelected
                          ? 'border-[#006879] bg-[#eef8fa] text-[#006879] font-bold'
                          : 'border-[#bcc9cc] bg-white text-[#1b1c1c]'
                      }`}
                    >
                      <span className="truncate">{lang}</span>
                      {isSelected && <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
                    </button>
                  );
                })}
              </div>
              {selectedLanguages.includes('Other') && (
                <input
                  type="text"
                  maxLength={80}
                  value={otherLanguage}
                  onChange={(e) => setOtherLanguage(e.target.value)}
                  placeholder={t('step1.other_language_placeholder')}
                  className="mt-2 w-full min-h-[44px] rounded-xl border border-[#bcc9cc] bg-[#fff8f4] px-3 py-2 text-base text-[#1b1c1c] outline-none focus:border-[#006879] focus:bg-white"
                />
              )}
            </div>

            <div>
              <p className="font-display font-semibold text-xs text-[#1b1c1c] mb-1.5">
                {t('step1.completed_by_title')}
              </p>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { id: 'parent', label: t('completed_by.parent') },
                  { id: 'grandparent', label: t('completed_by.grandparent') },
                  { id: 'other', label: t('completed_by.other') },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setCompletedBy(item.id as 'parent' | 'grandparent' | 'other')}
                    className={`mobile-tap min-h-[42px] rounded-xl border px-1.5 text-xs font-semibold cursor-pointer ${
                      completedBy === item.id
                        ? 'border-[#006879] bg-[#eef8fa] text-[#006879] font-bold'
                        : 'border-[#bcc9cc] bg-white text-[#1b1c1c]'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: PARENT DETAILS & OTP VERIFICATION */}
        <section
          id="mobile-parent-verification"
          data-testid="mobile-parent-verification-card"
          className={`bg-white rounded-2xl p-4 border shadow-[0_2px_14px_rgba(29,178,199,0.05)] space-y-3 ${
            otpStep === 'verified'
              ? 'border-[#7DC7AB]'
              : showVerifyError && !isParentVerified
                ? 'border-[#ba1a1a]/60'
                : 'border-[#EFE2D3]'
          }`}
        >
          <h2 className="font-display font-bold text-[15px] text-[#006879] pb-2 border-b border-[#f2dfd0]">
            {t('step3.title')}
          </h2>

          {/* Compact Single-Line Verified Status */}
          {otpStep === 'verified' ? (
            <div
              data-testid="mobile-verified-banner"
              className="px-3 py-2.5 rounded-xl bg-[#f5fbf8] border border-[#7DC7AB] flex items-center justify-between gap-2"
            >
              <span className="inline-flex items-center gap-1.5 font-display font-bold text-xs text-[#003927]">
                <CheckCircle2 className="w-4 h-4 text-[#2d6952] shrink-0" aria-hidden="true" />
                <span>{t('page2.mobile_verified_status')}</span>
              </span>
              <button
                type="button"
                data-testid="change-verified-number-btn"
                onClick={handleChangeNumber}
                className="text-xs font-bold text-[#006879] underline cursor-pointer shrink-0 py-1"
              >
                {t('otp.change_number')}
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {/* Parent Name */}
              <div>
                <label
                  htmlFor="m-parent-name"
                  className="block font-display font-semibold text-xs text-[#1b1c1c] mb-1"
                >
                  {t('step3.parent_name_label')} <span className="text-red-600">*</span>
                </label>
                <input
                  id="m-parent-name"
                  type="text"
                  autoComplete="name"
                  maxLength={120}
                  value={parentName}
                  onChange={(e) => {
                    setOtpError(null);
                    setParentName(e.target.value);
                  }}
                  placeholder={t('step3.parent_name_placeholder')}
                  className="w-full min-h-[46px] rounded-xl border border-[#bcc9cc] bg-[#fff8f4] px-3.5 py-2 text-base font-medium text-[#1b1c1c] outline-none focus:border-[#006879] focus:bg-white"
                />
              </div>

              {/* Optional Email */}
              <div>
                <label
                  htmlFor="m-parent-email"
                  className="block font-display font-semibold text-xs text-[#1b1c1c] mb-1"
                >
                  {t('step3.email_label')}{' '}
                  <span className="font-normal text-[#6d797d]">{t('step1.optional_tag')}</span>
                </label>
                <input
                  id="m-parent-email"
                  type="email"
                  autoComplete="email"
                  maxLength={254}
                  value={emailInput}
                  onChange={(e) => {
                    setOtpError(null);
                    setEmailInput(e.target.value);
                  }}
                  placeholder={t('step3.email_placeholder')}
                  className="w-full min-h-[46px] rounded-xl border border-[#bcc9cc] bg-[#fff8f4] px-3.5 py-2 text-base font-medium text-[#1b1c1c] outline-none focus:border-[#006879] focus:bg-white"
                />
              </div>

              {/* Mobile Number + Country Code */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <label
                    htmlFor="m-mobile-number"
                    className="block font-display font-semibold text-xs text-[#1b1c1c]"
                  >
                    {t('otp.mobile_label')} <span className="text-red-600">*</span>
                  </label>
                  {otpStep === 'enter_otp' && (
                    <button
                      type="button"
                      onClick={() => {
                        setOtpStep('enter_contact');
                        setChallengeId('');
                        setOtpInput('');
                        setPreviewTestCode(null);
                        setOtpError(null);
                      }}
                      className="text-xs font-bold text-[#006879] underline cursor-pointer"
                    >
                      {t('otp.change_number')}
                    </button>
                  )}
                </div>

                <div className="flex gap-1.5">
                  <select
                    aria-label={t('step3.country_code_label')}
                    disabled={otpStep === 'enter_otp'}
                    value={countryCode}
                    onChange={(e) => {
                      setOtpError(null);
                      setCountryCode(e.target.value);
                      setMobileInput('');
                    }}
                    className="min-h-[46px] rounded-xl border border-[#bcc9cc] bg-[#fff1e5] px-2 text-xs font-bold text-[#783d01] outline-none focus:border-[#006879] shrink-0"
                  >
                    {SUPPORTED_COUNTRY_CODES.map((opt) => (
                      <option key={opt.code} value={opt.code}>
                        {opt.shortLabel}
                      </option>
                    ))}
                  </select>

                  <input
                    id="m-mobile-number"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel-national"
                    disabled={otpStep === 'enter_otp'}
                    value={mobileInput}
                    onChange={(e) => {
                      setOtpError(null);
                      setMobileInput(normalizeMobileForCountry(e.target.value, countryCode));
                    }}
                    placeholder={
                      countryCode === '+91'
                        ? t('otp.mobile_placeholder')
                        : t('step3.mobile_placeholder')
                    }
                    maxLength={selectedCountryConfig.maxLength}
                    className="flex-1 min-w-0 min-h-[46px] rounded-xl border border-[#bcc9cc] bg-[#fff8f4] px-3 py-2 text-base font-medium text-[#1b1c1c] outline-none focus:border-[#006879] focus:bg-white disabled:opacity-65"
                  />
                </div>
              </div>

              {/* Consent + Send OTP */}
              {otpStep === 'enter_contact' && (
                <>
                  <label className="flex items-start gap-2 cursor-pointer select-none">
                    <input
                      id="m-otp-consent"
                      type="checkbox"
                      checked={consentChecked}
                      onChange={(e) => {
                        setOtpError(null);
                        setConsentChecked(e.target.checked);
                      }}
                      className="mt-0.5 w-4 h-4 accent-[#006879] shrink-0 cursor-pointer"
                    />
                    <span className="text-xs text-[#3d494c] leading-snug">
                      {t('otp.consent_label')}
                    </span>
                  </label>

                  <button
                    type="button"
                    data-testid="mobile-send-otp-btn"
                    onClick={handleSendOtp}
                    disabled={isSendingOtp || cooldownSeconds > 0}
                    className={`w-full min-h-[46px] rounded-xl font-display font-bold text-sm flex items-center justify-center gap-1.5 ${
                      isSendingOtp || cooldownSeconds > 0
                        ? 'bg-[#e4e2e2] text-[#6d797d] cursor-not-allowed'
                        : 'mobile-tap bg-[#006879] hover:bg-[#004e5c] text-white cursor-pointer'
                    }`}
                  >
                    <MessageSquare className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>
                      {isSendingOtp
                        ? t('otp.sending_btn')
                        : cooldownSeconds > 0
                          ? t('otp.resend_cooldown', { seconds: cooldownSeconds })
                          : t('otp.send_btn')}
                    </span>
                  </button>
                </>
              )}

              {/* OTP Entry & Honest Standalone Preview Strip */}
              {otpStep === 'enter_otp' && (
                <div className="pt-2.5 border-t border-[#f2dfd0] space-y-2.5">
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
                        className="px-3 py-2 rounded-xl bg-[#f4fbfd] border border-[#1DB2C7]/40 flex items-center justify-between gap-2 text-xs"
                      >
                        <span className="text-[#3d494c] font-medium leading-tight">
                          {t('otp.preview_compact_note')}
                        </span>
                        <span
                          data-testid="otp-preview-code"
                          className="font-mono font-extrabold text-sm tracking-widest text-[#006879] bg-white px-2.5 py-0.5 rounded-lg border border-[#1DB2C7]/40 shrink-0"
                        >
                          {previewTestCode}
                        </span>
                      </div>
                    )
                  )}

                  <div>
                    <label
                      htmlFor="m-otp-code"
                      className="block text-xs font-semibold text-[#1b1c1c] mb-1"
                    >
                      {t('otp.otp_label')}
                    </label>
                    <input
                      id="m-otp-code"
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
                      className="w-full min-h-[46px] rounded-xl border border-[#bcc9cc] bg-[#fff8f4] px-3.5 py-2 text-base font-mono font-bold tracking-[0.25em] text-[#1b1c1c] outline-none focus:border-[#006879] focus:bg-white"
                    />
                  </div>

                  <button
                    type="button"
                    data-testid="mobile-verify-otp-btn"
                    onClick={handleVerifyOtp}
                    disabled={isVerifyingOtp || otpInput.length !== 6}
                    className={`w-full min-h-[46px] rounded-xl font-display font-bold text-sm flex items-center justify-center gap-1.5 ${
                      isVerifyingOtp || otpInput.length !== 6
                        ? 'bg-[#e4e2e2] text-[#6d797d] cursor-not-allowed'
                        : 'mobile-tap bg-[#006879] hover:bg-[#004e5c] text-white cursor-pointer'
                    }`}
                  >
                    <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{isVerifyingOtp ? t('otp.verifying_btn') : t('otp.verify_btn')}</span>
                  </button>

                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#556063] tabular-nums">
                      {maskMobileForCountry(mobileInput, countryCode)}
                    </span>
                    <button
                      type="button"
                      onClick={handleSendOtp}
                      disabled={cooldownSeconds > 0 || isSendingOtp}
                      className={`font-semibold ${
                        cooldownSeconds > 0 || isSendingOtp
                          ? 'text-[#6d797d] cursor-not-allowed'
                          : 'text-[#006879] underline cursor-pointer'
                      }`}
                    >
                      {cooldownSeconds > 0
                        ? t('otp.resend_cooldown', { seconds: cooldownSeconds })
                        : t('otp.resend_btn')}
                    </button>
                  </div>
                </div>
              )}

              {otpError && (
                <div
                  role="alert"
                  className="px-3 py-2 rounded-xl bg-[#fff4f2] border border-[#ba1a1a]/35 text-xs text-[#93000a] font-semibold flex items-center gap-1.5"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{otpError}</span>
                </div>
              )}

              <p className="text-[11px] text-[#556063] pt-1 border-t border-[#f2dfd0]/80 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-[#006879] shrink-0" aria-hidden="true" />
                <span>{t('otp.privacy_guarantee')}</span>
              </p>
            </div>
          )}
        </section>

        {showVerifyError && !isParentVerified && (
          <div
            role="alert"
            className="px-3 py-2.5 rounded-xl bg-[#fff4f2] border border-[#ba1a1a]/35 text-xs text-[#93000a] font-semibold flex items-center gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t('page2.verify_required_error')}</span>
          </div>
        )}

        {/* Single Primary CTA */}
        <div className="pt-1 pb-safe">
          <button
            type="submit"
            data-testid="step1-continue-btn"
            disabled={!canProceedChild}
            aria-disabled={!canProceed}
            className={`w-full min-h-[50px] px-5 py-3 rounded-full font-display font-bold text-[15px] flex items-center justify-center gap-2 ${
              canProceed
                ? 'mobile-tap bg-[#006879] hover:bg-[#004e5c] text-white shadow-md shadow-[#006879]/20 cursor-pointer'
                : 'bg-[#e4e2e2] text-[#6d797d] cursor-not-allowed'
            }`}
          >
            <span>
              {!dob
                ? t('btn.enter_dob_to_begin')
                : ageResult.isFuture
                  ? t('btn.select_valid_dob')
                  : !ageResult.isEligibleForPrimaryScreening
                    ? t('btn.age_exceeds_flow')
                    : !isParentVerified
                      ? t('btn.verify_phone_to_continue')
                      : t('step2.continue_btn')}
            </span>
            {canProceedChild && !isParentVerified ? (
              <Lock className="w-4 h-4 shrink-0" aria-hidden="true" />
            ) : (
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            )}
          </button>
        </div>
      </form>
    </main>
  );
};
