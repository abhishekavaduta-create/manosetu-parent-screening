import React, { useState, useMemo } from 'react';
import { ChampionDetails } from '../types';
import { calculateDevelopmentalAge } from '../utils/formatters';
import { screeningService } from '../services/screeningService';
import { useLanguage } from '../i18n/LanguageContext';

interface ChampionDetailsScreenProps {
  initialDetails: ChampionDetails;
  onSave: (details: ChampionDetails) => void;
  onBack: () => void;
}

const COMMON_LANGUAGES = ['English', 'Hindi', 'Telugu', 'Tamil', 'Kannada', 'Bengali', 'Marathi', 'Gujarati', 'Other'];

export const ChampionDetailsScreen: React.FC<ChampionDetailsScreenProps> = ({
  initialDetails,
  onSave,
  onBack,
}) => {
  const { t } = useLanguage();

  const [parentMode, setParentMode] = useState<'anonymous' | 'verified'>(
    initialDetails.parentMode || 'anonymous'
  );
  const [parentName, setParentName] = useState(initialDetails.parentName || '');
  const [parentPhone, setParentPhone] = useState(initialDetails.parentPhone || '');
  const [dob, setDob] = useState(initialDetails.dob || '');

  // Screening Date is automatically captured from the session creation date/time.
  // Parents never enter or edit this date manually.
  const sessionScreeningDate = useMemo(() => {
    if (initialDetails.screeningDate) {
      return initialDetails.screeningDate;
    }
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }, [initialDetails.screeningDate]);

  const sessionScreeningTimestamp = useMemo(() => {
    return initialDetails.screeningTimestamp || new Date().toISOString();
  }, [initialDetails.screeningTimestamp]);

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

  // Live developmental age calculation using automatically captured screening date and AAP/CDC clinical rules
  const ageResult = calculateDevelopmentalAge(dob, prematurity, weeksEarly, sessionScreeningDate);

  const canProceed = Boolean(
    dob &&
    ageResult.isValid &&
    !ageResult.isFuture &&
    ageResult.isEligibleForPrimaryScreening &&
    ageResult.ageGroup
  );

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

    onSave({
      parentMode,
      parentName: parentMode === 'verified' ? parentName : '',
      parentPhone: parentMode === 'verified' ? parentPhone : '',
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
      anonymousId: initialDetails.anonymousId || screeningService.generateProfileId(),
    });
  };

  return (
    <main className="flex-1 px-4 sm:px-6 py-6 sm:py-8 max-w-2xl mx-auto w-full animate-fadeIn pb-24">
      {/* Title & Privacy Subheading */}
      <div className="mb-6">
        <span className="text-xs uppercase tracking-wider font-bold text-[#006879] bg-[#fff1e5] px-3 py-1 rounded-full border border-[#f9dec0] inline-block mb-2">
          {t('step1.badge')}
        </span>
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#1b1c1c] mb-2 tracking-tight">
          {t('step1.title')}
        </h1>
        <p className="text-sm text-[#3d494c] leading-relaxed">
          {t('step1.subtitle')}
        </p>
      </div>

      <form onSubmit={handleContinue} className="space-y-6">
        {/* Identity & Account Mode Selector */}
        <section className="bg-white rounded-3xl p-5 sm:p-6 shadow-[0_4px_24px_rgba(29,166,194,0.06)] border border-[#f9dec0]">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display font-semibold text-base text-[#1b1c1c]">
              {t('step1.proceed_heading')}
            </h2>
            <span className="text-xs font-semibold text-[#8e4e14] bg-[#ffdcc4] px-2.5 py-0.5 rounded-full">
              {t('step1.choice_badge')}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
            <button
              type="button"
              onClick={() => setParentMode('anonymous')}
              className={`p-4 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                parentMode === 'anonymous'
                  ? 'border-[#006879] bg-[#abedff]/20 text-[#006879]'
                  : 'border-[#bcc9cc] hover:bg-[#fff8f4] text-[#3d494c]'
              }`}
            >
              <div className="flex items-center gap-2 mb-1">
                <span className="material-symbols-outlined text-xl">shield_person</span>
                <span className="font-display font-bold text-sm">{t('step1.anonymous_title')}</span>
              </div>
              <p className="text-xs text-[#6d797d] leading-relaxed">
                {t('step1.anonymous_desc')}
              </p>
            </button>

            <button
              type="button"
              onClick={() => setParentMode('verified')}
              className={`p-4 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                parentMode === 'verified'
                  ? 'border-[#006879] bg-[#abedff]/20 text-[#006879]'
                  : 'border-[#bcc9cc] hover:bg-[#fff8f4] text-[#3d494c]'
              }`}
            >
              <div className="flex items-center gap-2 mb-1">
                <span className="material-symbols-outlined text-xl">verified</span>
                <span className="font-display font-bold text-sm">{t('step1.verified_title')}</span>
              </div>
              <p className="text-xs text-[#6d797d] leading-relaxed">
                {t('step1.verified_desc')}
              </p>
            </button>
          </div>

          {parentMode === 'verified' && (
            <div className="space-y-3 pt-3 border-t border-[#f9dec0] animate-fadeIn">
              <div>
                <label className="block text-xs font-semibold text-[#1b1c1c] mb-1">
                  {t('step1.parent_name')}
                </label>
                <input
                  type="text"
                  value={parentName}
                  onChange={(e) => setParentName(e.target.value)}
                  placeholder={t('step1.parent_name_placeholder')}
                  className="w-full rounded-xl border border-[#bcc9cc] bg-[#fff8f4] px-3.5 py-2.5 text-sm text-[#1b1c1c] focus:border-[#006879] outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1b1c1c] mb-1">
                  {t('step1.whatsapp_number')}
                </label>
                <div className="flex">
                  <span className="inline-flex items-center px-3 rounded-l-xl border border-r-0 border-[#bcc9cc] bg-[#fff1e5] text-xs font-bold text-[#783d01]">
                    +91
                  </span>
                  <input
                    type="tel"
                    value={parentPhone}
                    onChange={(e) => setParentPhone(e.target.value)}
                    placeholder="98765 43210"
                    maxLength={10}
                    className="w-full rounded-r-xl border border-[#bcc9cc] bg-[#fff8f4] px-3.5 py-2.5 text-sm text-[#1b1c1c] focus:border-[#006879] outline-none"
                  />
                </div>
                <span className="text-[11px] text-[#6d797d] mt-1 block">
                  {t('step1.privacy_note')}
                </span>
              </div>
            </div>
          )}
        </section>

        {/* Date of Birth & Automated Developmental Age Calculation */}
        <section className="bg-white rounded-3xl p-5 sm:p-6 shadow-[0_4px_24px_rgba(29,166,194,0.06)] border border-[#f9dec0]">
          <div className="mb-4">
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="dob" className="block font-display font-semibold text-sm text-[#1b1c1c]">
                {t('step1.dob_label')} <span className="text-red-500">*</span>
              </label>
              <span className="text-[11px] text-[#6d797d] flex items-center gap-1">
                <span className="material-symbols-outlined text-xs text-[#006879]">schedule</span>
                <span>{t('step1.obs_date')}: {sessionScreeningDate} ({t('step1.auto_captured')})</span>
              </span>
            </div>
            <input
              id="dob"
              type="date"
              value={dob}
              max={sessionScreeningDate}
              onChange={(e) => setDob(e.target.value)}
              className="w-full rounded-xl border border-[#bcc9cc] bg-[#fff8f4] px-4 py-2.5 text-sm font-medium text-[#1b1c1c] focus:border-[#006879] focus:ring-2 focus:ring-[#20a7c1]/20 transition-all outline-none"
              required
            />
          </div>

          {/* Validation: Future Date */}
          {ageResult.isFuture && (
            <div className="p-4 bg-red-50 rounded-2xl border border-red-200 text-red-800 text-xs flex items-start gap-2.5 animate-fadeIn mb-3">
              <span className="material-symbols-outlined text-lg text-red-600 shrink-0">error</span>
              <div>
                <p className="font-bold text-red-900 mb-0.5">{t('step1.future_date_title')}</p>
                <p className="text-red-700 leading-relaxed">
                  {t('step1.future_date_desc')}
                </p>
              </div>
            </div>
          )}

          {/* Validation: Age 13+ (Outside Primary Screening Range) */}
          {dob && !ageResult.isFuture && !ageResult.isEligibleForPrimaryScreening && (
            <div className="p-4 bg-[#fff1e5] rounded-2xl border border-[#ffab69] text-[#783d01] text-xs flex items-start gap-2.5 animate-fadeIn mb-3">
              <span className="material-symbols-outlined text-lg text-[#8e4e14] shrink-0">info</span>
              <div>
                <p className="font-bold text-[#8e4e14] mb-0.5">
                  {t('step1.age_exceeds_title')} ({ageResult.chronologicalDisplay})
                </p>
                <p className="text-[#783d01] leading-relaxed">
                  {t('step1.age_exceeds_desc')}
                </p>
              </div>
            </div>
          )}

          {/* Valid DOB: Parent-Friendly Calculated Age Card */}
          {/* Note: Bug 1 fix — technical question bank metadata (Bank ID, Version, Question Counts) is hidden from parents */}
          {dob && !ageResult.isFuture && ageResult.isEligibleForPrimaryScreening && ageResult.ageGroup && (
            <div className="space-y-3 animate-fadeIn">
              <div className="p-4 bg-[#fff1e5] rounded-2xl border border-[#f9dec0]">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#20a7c1]/20 text-[#006879] flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-xl">cake</span>
                    </div>
                    <div>
                      <p className="text-[11px] font-bold text-[#783d01] uppercase tracking-wider">
                        {t('step1.calc_age')}
                      </p>
                      <p className="font-display font-bold text-lg text-[#006879]">
                        {ageResult.chronologicalDisplay}
                      </p>
                    </div>
                  </div>

                  {ageResult.isPrematurityAdjusted && (
                    <div className="text-right">
                      <span className="text-[10px] font-bold uppercase tracking-wider bg-[#b1f0d2] text-[#003927] px-2.5 py-0.5 rounded-full inline-block">
                        {t('step1.corrected_prematurity')}
                      </span>
                      <p className="font-display font-bold text-sm text-[#006879] mt-0.5">
                        {ageResult.effectiveDisplay}
                      </p>
                    </div>
                  )}
                </div>

                {ageResult.isPrematurityAdjusted && (
                  <p className="text-xs text-[#004e5c] bg-[#abedff]/30 p-2.5 rounded-xl border border-[#20a7c1]/30 mt-2.5">
                    {t('step1.clinical_adjustment')}
                  </p>
                )}
              </div>
            </div>
          )}

          {!dob && (
            <p className="text-xs text-[#6d797d] mt-2 italic flex items-center gap-1.5">
              <span className="material-symbols-outlined text-sm text-[#8e4e14]">help</span>
              <span>{t('step1.dob_help')}</span>
            </p>
          )}
        </section>

        {/* Gender Selection */}
        <section className="bg-white rounded-3xl p-5 sm:p-6 shadow-[0_4px_24px_rgba(29,166,194,0.06)] border border-[#f9dec0]">
          <p className="font-display font-semibold text-sm text-[#1b1c1c] mb-1">
            {t('step1.gender_title')}
          </p>
          <p className="text-xs text-[#6d797d] mb-3">
            {t('step1.gender_desc')}
          </p>
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
            {[
              { id: 'boy', label: t('gender.boy'), icon: 'face_6' },
              { id: 'girl', label: t('gender.girl'), icon: 'face_3' },
              { id: 'prefer_not_to_say', label: t('gender.prefer_not_to_say'), icon: 'favorite' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setGender(item.id as any)}
                className={`border rounded-xl p-3 text-center transition-all flex flex-col items-center justify-center gap-1.5 cursor-pointer ${
                  gender === item.id
                    ? 'border-[#006879] bg-[#abedff]/20 text-[#006879] font-semibold shadow-[inset_0_0_0_1px_#006879]'
                    : 'border-[#bcc9cc] hover:bg-[#fff8f4] text-[#1b1c1c]'
                }`}
              >
                <span className="material-symbols-outlined text-lg">{item.icon}</span>
                <span className="text-xs sm:text-sm">{item.label}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Premature Birth */}
        <section className="bg-white rounded-3xl p-5 sm:p-6 shadow-[0_4px_24px_rgba(29,166,194,0.06)] border border-[#f9dec0]">
          <p className="font-display font-semibold text-sm text-[#1b1c1c] mb-1">
            {t('step1.prematurity_title')}
          </p>
          <p className="text-xs text-[#6d797d] mb-3">
            {t('step1.prematurity_desc')}
          </p>
          <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
            {(['yes', 'no', 'notsure'] as const).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setPrematurity(option)}
                className={`border rounded-xl p-3 text-center transition-all text-sm font-medium cursor-pointer ${
                  prematurity === option
                    ? 'border-[#006879] bg-[#abedff]/20 text-[#006879] shadow-[inset_0_0_0_1px_#006879] font-semibold'
                    : 'border-[#bcc9cc] hover:bg-[#fff8f4] text-[#1b1c1c]'
                }`}
              >
                {option === 'yes' ? t('prematurity.yes') : option === 'no' ? t('prematurity.no') : t('prematurity.notsure')}
              </button>
            ))}
          </div>

          {prematurity === 'yes' && (
            <div className="mt-4 pt-4 border-t border-[#f9dec0] animate-fadeIn space-y-2">
              <label className="block text-xs font-semibold text-[#1b1c1c]">
                {t('step1.weeks_early_title')}
              </label>
              <div className="grid grid-cols-4 gap-2">
                {[2, 4, 6, 8].map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => setWeeksEarly(w)}
                    className={`py-2 rounded-lg text-xs font-semibold transition-all border cursor-pointer ${
                      weeksEarly === w
                        ? 'border-[#006879] bg-[#006879] text-white'
                        : 'border-[#bcc9cc] bg-[#fff8f4] hover:bg-[#fff1e5] text-[#1b1c1c]'
                    }`}
                  >
                    {w} {t('step1.weeks_early_label')}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2 mt-2">
                <span className="text-xs text-[#6d797d]">{t('step1.exact_weeks')}</span>
                <input
                  type="number"
                  min={1}
                  max={18}
                  value={weeksEarly}
                  onChange={(e) => setWeeksEarly(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-20 px-2 py-1 text-xs border border-[#bcc9cc] rounded-lg bg-white outline-none focus:border-[#006879]"
                />
              </div>
            </div>
          )}
        </section>

        {/* Languages Spoken or Understood */}
        <section className="bg-white rounded-3xl p-5 sm:p-6 shadow-[0_4px_24px_rgba(29,166,194,0.06)] border border-[#f9dec0]">
          <div className="mb-3">
            <p className="font-display font-semibold text-sm text-[#1b1c1c]">
              {t('step1.languages_title')}
            </p>
            <p className="text-xs text-[#6d797d]">{t('step1.languages_desc')}</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {COMMON_LANGUAGES.map((lang) => {
              const isSelected = selectedLanguages.includes(lang);
              return (
                <button
                  key={lang}
                  type="button"
                  onClick={() => toggleLanguage(lang)}
                  className="cursor-pointer relative flex items-center text-left"
                >
                  <div
                    className={`w-full border rounded-xl py-2.5 px-3.5 flex items-center justify-between text-sm transition-all ${
                      isSelected
                        ? 'border-[#006879] bg-[#abedff]/20 text-[#006879] font-semibold shadow-[inset_0_0_0_1px_#006879]'
                        : 'border-[#bcc9cc] hover:bg-[#fff8f4] text-[#1b1c1c]'
                    }`}
                  >
                    <span>{lang}</span>
                    <span
                      className={`material-symbols-outlined text-lg transition-opacity ${
                        isSelected ? 'opacity-100 text-[#006879] fill' : 'opacity-0'
                      }`}
                    >
                      check
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {selectedLanguages.includes('Other') && (
            <div className="mt-3 animate-fadeIn">
              <input
                type="text"
                value={otherLanguage}
                onChange={(e) => setOtherLanguage(e.target.value)}
                placeholder={t('step1.other_language_placeholder')}
                className="w-full rounded-xl border border-[#bcc9cc] bg-[#fff8f4] px-4 py-2.5 text-sm text-[#1b1c1c] focus:border-[#006879] focus:ring-1 focus:ring-[#006879] outline-none"
              />
            </div>
          )}
        </section>

        {/* Who is Completing This? */}
        <section className="bg-white rounded-3xl p-5 sm:p-6 shadow-[0_4px_24px_rgba(29,166,194,0.06)] border border-[#f9dec0]">
          <p className="font-display font-semibold text-sm text-[#1b1c1c] mb-3">
            {t('step1.completed_by_title')}
          </p>
          <div className="flex flex-col gap-2.5">
            {[
              { id: 'parent', label: t('completed_by.parent'), icon: 'person' },
              { id: 'grandparent', label: t('completed_by.grandparent'), icon: 'elderly' },
              { id: 'other', label: t('completed_by.other'), icon: 'groups' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setCompletedBy(item.id as any)}
                className={`border rounded-xl p-3 flex items-center gap-3 transition-all text-sm cursor-pointer text-left ${
                  completedBy === item.id
                    ? 'border-[#006879] bg-[#abedff]/20 text-[#006879] font-semibold shadow-[inset_0_0_0_1px_#006879]'
                    : 'border-[#bcc9cc] hover:bg-[#fff8f4] text-[#1b1c1c]'
                }`}
              >
                <span className="material-symbols-outlined text-[#6d797d]">
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Continue CTA */}
        <div className="pt-4 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="px-5 py-3.5 rounded-full text-[#006879] font-display font-semibold text-sm hover:bg-[#fff1e5] active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer border border-[#bcc9cc]/50"
          >
            <span className="material-symbols-outlined text-base">arrow_back</span>
            <span>{t('btn.back')}</span>
          </button>

          <button
            type="submit"
            disabled={!canProceed}
            className={`flex-1 font-display font-semibold text-base py-4 rounded-full shadow-md transition-all flex items-center justify-center gap-2 ${
              canProceed
                ? 'bg-[#006879] text-white hover:bg-[#004e5c] active:scale-[0.98] cursor-pointer shadow-[#006879]/20'
                : 'bg-[#e4e2e2] text-[#6d797d] cursor-not-allowed opacity-60 shadow-none'
            }`}
          >
            <span>
              {!dob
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
