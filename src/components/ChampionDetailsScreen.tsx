import React, { useState, useMemo, useEffect } from 'react';
import { ChampionDetails, VerifiedParentPayload } from '../types';
import { calculateDevelopmentalAge, formatCompactChildAge } from '../utils/formatters';
import { screeningService } from '../services/screeningService';
import { useLanguage } from '../i18n/LanguageContext';
import { ParentContactVerificationCard } from './ParentContactVerificationCard';
import { ScrollDatePicker } from './ScrollDatePicker';

interface ChampionDetailsScreenProps {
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
  onBack: () => void;
}

const HOME_LANGUAGES = ['English', 'Telugu', 'Hindi', 'Tamil', 'Kannada', 'Other'];

export const ChampionDetailsScreen: React.FC<ChampionDetailsScreenProps> = ({
  screeningId,
  initialDetails,
  isParentVerified,
  onParentVerified,
  onParentVerificationCleared,
  onParentDraftChange,
  onChildDraftChange,
  onSave,
  onBack,
}) => {
  const { t, language } = useLanguage();
  const [showVerifyError, setShowVerifyError] = useState(false);

  // Direct Child Name entry by default; Keep anonymous starts unchecked unless explicitly chosen
  const [childName, setChildName] = useState<string>(initialDetails.childName || '');
  const [preferAnonymous, setPreferAnonymous] = useState<boolean>(
    Boolean(initialDetails.isAnonymousChild)
  );

  // Required Date of Birth & auto-captured observation date
  const [dob, setDob] = useState<string>(initialDetails.dob || '');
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
  const [otherLanguage, setOtherLanguage] = useState<string>(initialDetails.otherLanguage || '');
  const [completedBy, setCompletedBy] = useState<'parent' | 'grandparent' | 'other'>(
    initialDetails.completedBy || 'parent'
  );

  // Live developmental age calculation
  const ageResult = calculateDevelopmentalAge(dob, prematurity, weeksEarly, sessionScreeningDate);

  const canProceedChild = Boolean(
    dob &&
      ageResult.isValid &&
      !ageResult.isFuture &&
      ageResult.isEligibleForPrimaryScreening &&
      ageResult.ageGroup
  );
  const canProceed = canProceedChild && isParentVerified;

  // Keep non-secret child draft fields synced for reliable reload/back restoration
  useEffect(() => {
    if (!onChildDraftChange) return;
    const trimmedChildName = preferAnonymous ? '' : childName.replace(/\s+/g, ' ').trim();
    onChildDraftChange({
      childName: trimmedChildName,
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

  const toggleLanguage = (lang: string) => {
    if (selectedLanguages.includes(lang)) {
      if (selectedLanguages.length > 1) {
        setSelectedLanguages(selectedLanguages.filter((l) => l !== lang));
      }
    } else {
      setSelectedLanguages([...selectedLanguages, lang]);
    }
  };

  const handleToggleAnonymous = (checked: boolean) => {
    setPreferAnonymous(checked);
    if (checked) {
      setChildName('');
    }
  };

  const handleParentVerifiedLocal = (payload: VerifiedParentPayload) => {
    setShowVerifyError(false);
    onParentVerified(payload);
  };

  const handleContinue = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canProceedChild || !ageResult.ageGroup) return;

    if (!isParentVerified) {
      setShowVerifyError(true);
      const el = document.getElementById('parent-verification-section');
      if (el && typeof el.scrollIntoView === 'function') {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      return;
    }

    setShowVerifyError(false);
    const trimmedChildName = preferAnonymous ? '' : childName.replace(/\s+/g, ' ').trim();
    const isAnonymousChild = preferAnonymous || trimmedChildName.length === 0;

    onSave({
      ...initialDetails,
      childName: trimmedChildName,
      isAnonymousChild,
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
    <main className="flex-1 px-4 sm:px-6 pt-4 sm:pt-6 pb-32 md:pb-16 max-w-2xl mx-auto w-full animate-fadeIn">
      {/* Compact Step Header (No Long Intro Copy) */}
      <div className="mb-3.5">
        <p className="text-[11px] sm:text-xs font-bold uppercase tracking-wider text-[#006879] mb-1">
          {t('step1.step_indicator')}
        </p>
        <h1 className="font-display font-bold text-xl sm:text-2xl text-[#1b1c1c] tracking-tight">
          {t('step1.title')}
        </h1>
      </div>

      <form onSubmit={handleContinue} className="space-y-4">
        {/* CHILD INFORMATION */}
        <section
          data-testid="child-details-section-a"
          className="bg-white rounded-2xl p-4 sm:p-5 shadow-[0_4px_20px_rgba(29,166,194,0.06)] border border-[#f9dec0] space-y-4"
        >
          <h2 className="font-display font-bold text-base sm:text-lg text-[#1b1c1c] pb-2.5 border-b border-[#f2dfd0]">
            {t('step1.section_a_title')}
          </h2>

          {/* Child's Name (Editable by Default) + Optional Anonymous Checkbox */}
          <div>
            <label
              htmlFor="champion-name"
              className="block font-display font-semibold text-sm text-[#1b1c1c] mb-1"
            >
              {t('step1.child_name_label')}
            </label>
            <input
              id="champion-name"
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
              className={`w-full min-h-[44px] rounded-xl border border-[#bcc9cc] px-3.5 py-2 text-sm font-medium outline-none transition-all ${
                preferAnonymous
                  ? 'bg-[#f4f1ee] text-[#6d797d] cursor-not-allowed'
                  : 'bg-[#fff8f4] text-[#1b1c1c] focus:border-[#006879] focus:bg-white focus:ring-2 focus:ring-[#20a7c1]/20'
              }`}
            />
            <label className="mt-2 inline-flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                data-testid="keep-anonymous-checkbox"
                checked={preferAnonymous}
                onChange={(e) => handleToggleAnonymous(e.target.checked)}
                className="w-4 h-4 rounded border-[#bcc9cc] accent-[#006879] shrink-0 cursor-pointer"
              />
              <span className="text-xs text-[#3d494c] leading-snug">
                {t('step1.child_name_anonymous_toggle')}
              </span>
            </label>
          </div>

          {/* Scroll-Based Date of Birth Selector (Day | Month | Year) */}
          <div className="pt-3 border-t border-[#f2dfd0]">
            <label
              htmlFor="dob"
              className="block font-display font-semibold text-sm text-[#1b1c1c] mb-1.5"
            >
              {t('step1.dob_label')} <span className="text-red-500">*</span>
            </label>
            <ScrollDatePicker
              id="dob"
              value={dob}
              maxDate={sessionScreeningDate}
              language={language}
              onChange={setDob}
            />
          </div>

          {ageResult.isFuture && (
            <div
              role="alert"
              className="p-3 bg-red-50 rounded-xl border border-red-200 text-red-800 text-xs flex items-start gap-2 animate-fadeIn"
            >
              <span className="material-symbols-outlined text-base text-red-600 shrink-0">
                error
              </span>
              <div>
                <p className="font-bold text-red-900">{t('step1.future_date_title')}</p>
                <p className="text-red-700 leading-snug">{t('step1.future_date_desc')}</p>
              </div>
            </div>
          )}

          {dob && !ageResult.isFuture && !ageResult.isEligibleForPrimaryScreening && (
            <div
              role="alert"
              className="p-3 bg-[#fff1e5] rounded-xl border border-[#ffab69] text-[#783d01] text-xs flex items-start gap-2 animate-fadeIn"
            >
              <span className="material-symbols-outlined text-base text-[#8e4e14] shrink-0">
                info
              </span>
              <div>
                <p className="font-bold text-[#8e4e14]">
                  {t('step1.age_exceeds_title')} ({ageResult.chronologicalDisplay})
                </p>
                <p className="text-[#783d01] leading-snug">{t('step1.age_exceeds_desc')}</p>
              </div>
            </div>
          )}

          {dob &&
            !ageResult.isFuture &&
            ageResult.isEligibleForPrimaryScreening &&
            ageResult.ageGroup && (
              <div
                data-testid="live-age-summary"
                className="p-3 bg-[#fff1e5] rounded-xl border border-[#f9dec0] animate-fadeIn"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-[#20a7c1]/20 text-[#006879] flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-base">cake</span>
                    </div>
                    <div>
                      <p className="text-[11px] font-bold text-[#783d01] uppercase tracking-wider">
                        {t('screening.child_age_prefix')}
                      </p>
                      <p className="font-display font-bold text-sm sm:text-base text-[#006879]">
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

          {/* Gender & Prematurity */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-3 border-t border-[#f2dfd0]">
            <div>
              <p className="font-display font-semibold text-xs sm:text-sm text-[#1b1c1c] mb-1.5">
                {t('step1.gender_title')}
              </p>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { id: 'boy', label: t('gender.boy') },
                  { id: 'girl', label: t('gender.girl') },
                  { id: 'other', label: t('gender.other') },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setGender(item.id as 'boy' | 'girl' | 'other')}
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

        {/* Home Languages & Caregiver Role */}
        <section className="bg-white rounded-2xl p-4 sm:p-5 shadow-[0_4px_20px_rgba(29,166,194,0.06)] border border-[#f9dec0] space-y-4">
          <div>
            <p className="font-display font-semibold text-xs sm:text-sm text-[#1b1c1c] mb-2">
              {t('step1.languages_title')}
            </p>
            <div className="grid grid-cols-3 gap-2">
              {HOME_LANGUAGES.map((lang) => {
                const isSelected = selectedLanguages.includes(lang);
                return (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => toggleLanguage(lang)}
                    aria-pressed={isSelected}
                    className={`min-h-[42px] border rounded-xl py-2 px-2.5 flex items-center justify-between text-xs sm:text-sm transition-all cursor-pointer ${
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
                  maxLength={80}
                  value={otherLanguage}
                  onChange={(e) => setOtherLanguage(e.target.value)}
                  placeholder={t('step1.other_language_placeholder')}
                  className="w-full min-h-[42px] rounded-xl border border-[#bcc9cc] bg-[#fff8f4] px-3.5 py-2 text-sm text-[#1b1c1c] focus:border-[#006879] focus:bg-white outline-none"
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
                  className={`min-h-[44px] border rounded-xl px-2.5 py-2 text-center transition-all text-xs cursor-pointer leading-tight ${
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

        {/* PARENT DETAILS & OTP VERIFICATION */}
        <ParentContactVerificationCard
          screeningId={screeningId}
          championDetails={initialDetails}
          highlightRequired={showVerifyError && !isParentVerified}
          onVerified={handleParentVerifiedLocal}
          onVerificationCleared={onParentVerificationCleared}
          onDraftChange={onParentDraftChange}
        />

        {showVerifyError && !isParentVerified && (
          <div
            role="alert"
            className="px-3.5 py-2.5 rounded-xl bg-[#fff4f2] border border-[#ba1a1a]/35 text-xs sm:text-sm text-[#93000a] font-semibold flex items-center gap-2 animate-fadeIn"
          >
            <span className="material-symbols-outlined text-base shrink-0">error_outline</span>
            <span>{t('page2.verify_required_error')}</span>
          </div>
        )}

        {/* Primary CTA: Continue to Step 2 (Developmental Areas) */}
        <div className="pt-2 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="ms-btn-secondary min-h-[48px] px-4 py-3 rounded-full text-[#006879] bg-white font-display font-semibold text-sm hover:bg-[#fff1e5] flex items-center gap-1.5 cursor-pointer border border-[#bcc9cc]"
          >
            <span className="material-symbols-outlined text-base">arrow_back</span>
            <span>{t('btn.back')}</span>
          </button>

          <button
            type="submit"
            data-testid="step1-continue-btn"
            disabled={!canProceedChild}
            aria-disabled={!canProceed}
            className={`flex-1 min-h-[48px] font-display font-semibold text-sm sm:text-base py-3 px-5 rounded-full shadow-md flex items-center justify-center gap-2 ${
              canProceed
                ? 'ms-btn-primary bg-[#006879] text-white hover:bg-[#004e5c] cursor-pointer shadow-[#006879]/20'
                : canProceedChild
                  ? 'bg-[#e4e2e2] text-[#6d797d] cursor-pointer shadow-none transition-colors'
                  : 'bg-[#e4e2e2] text-[#6d797d] cursor-not-allowed opacity-70 shadow-none transition-colors'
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
            <span className="material-symbols-outlined text-lg">
              {canProceedChild && !isParentVerified ? 'lock' : 'arrow_forward'}
            </span>
          </button>
        </div>
      </form>
    </main>
  );
};
