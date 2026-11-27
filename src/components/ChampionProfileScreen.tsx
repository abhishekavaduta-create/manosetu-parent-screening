import React from 'react';
import { ObservationState } from '../types';
import { getDomainById, getEligibleQuestionsForDomain, UNIVERSAL_SAFETY_QUESTION } from '../data/domains';
import { calculateDevelopmentalAge } from '../utils/formatters';
import { useLanguage } from '../i18n/LanguageContext';
import { getEffectiveQuestion, getLocalizedOptionLabel } from '../i18n/questions/registry';

interface ChampionProfileScreenProps {
  observationState: ObservationState;
  onSubmitForReview: () => void;
  onEdit: () => void;
  onBack: () => void;
}

export const ChampionProfileScreen: React.FC<ChampionProfileScreenProps> = ({
  observationState,
  onSubmitForReview,
  onEdit,
  onBack,
}) => {
  const { t, language } = useLanguage();
  const { championDetails, selectedDomainIds, domainAnswers, conditionalAnswers, oneImportantQuestion } =
    observationState;

  const ageData = calculateDevelopmentalAge(
    championDetails.dob,
    championDetails.prematurity,
    championDetails.weeksEarly ?? 4,
    championDetails.screeningDate
  );

  const effectiveAge = ageData.effectiveAgeMonths;

  const formatAnswer = (q: any, val: any) => {
    if (!val) return '—';
    if (val === 'unobserved') return t('review.not_yet_observed');
    if (Array.isArray(val)) {
      return val
        .map((v) => getLocalizedOptionLabel(q, String(v), language))
        .join(', ');
    }
    return getLocalizedOptionLabel(q, String(val), language);
  };

  const genderLabel =
    championDetails.gender === 'boy'
      ? t('gender.boy')
      : championDetails.gender === 'girl'
        ? t('gender.girl')
        : t('gender.prefer_not_to_say');

  return (
    <main className="w-full max-w-4xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 pb-32 animate-fadeIn">
      {/* Title & Non-Clinical Guardrail Note */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-2">
          <span className="bg-[#1DB2C7]/15 text-[#006879] px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border border-[#1DB2C7]/30">
            {t('profile.badge')}
          </span>
          <span className="text-xs text-[#6d797d]">
            ID: {championDetails.anonymousId || 'MS-CH-8492'}
          </span>
        </div>
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#1b1c1c] mb-2 tracking-tight">
          {t('profile.title')}
        </h1>
        <p className="text-sm text-[#3d494c] leading-relaxed">
          {t('profile.subtitle', { count: selectedDomainIds.length })}
        </p>
      </div>

      {/* Champion Metadata Hero Card */}
      <section className="bg-gradient-to-br from-[#006879] to-[#004e5c] text-white rounded-3xl p-5 sm:p-7 shadow-lg mb-8 relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-white/15 text-white flex items-center justify-center shrink-0 border border-white/20">
              <span className="material-symbols-outlined text-2xl">child_care</span>
            </div>
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#abedff] block">
                {t('profile.record_label')}
              </span>
              <h2 className="font-display font-bold text-xl sm:text-2xl text-white">
                {championDetails.anonymousId}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="bg-white/10 text-white text-xs font-semibold px-3 py-1 rounded-full border border-white/20">
              {t('profile.screening_date')}: {championDetails.screeningDate || new Date().toISOString().split('T')[0]}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="bg-black/10 rounded-xl p-3">
            <span className="text-white/70 block text-[11px] font-semibold uppercase">
              {t('profile.dev_age')}
            </span>
            <span className="font-bold text-white mt-0.5 block">
              {ageData.effectiveDisplay}
            </span>
            {ageData.isPrematurityAdjusted && (
              <span className="text-[10px] text-[#b1f0d2] block mt-0.5">
                ({t('step1.corrected_prematurity')})
              </span>
            )}
          </div>

          <div className="bg-black/10 rounded-xl p-3">
            <span className="text-white/70 block text-[11px] font-semibold uppercase">
              {t('profile.gender_birth')}
            </span>
            <span className="font-bold text-white capitalize mt-0.5 block">
              {genderLabel} • {championDetails.prematurity === 'yes' ? t('prematurity.yes') : t('prematurity.no')}
            </span>
          </div>

          <div className="bg-black/10 rounded-xl p-3">
            <span className="text-white/70 block text-[11px] font-semibold uppercase">
              {t('profile.languages')}
            </span>
            <span className="font-bold text-white mt-0.5 block truncate" title={championDetails.languages.join(', ')}>
              {championDetails.languages.join(', ') || 'English'}
            </span>
          </div>

          <div className="bg-black/10 rounded-xl p-3">
            <span className="text-white/70 block text-[11px] font-semibold uppercase">
              {t('profile.question_bank')}
            </span>
            <span className="font-bold text-white mt-0.5 block">
              {observationState.ageGroupId
                ? t(`age_group.${observationState.ageGroupId}`)
                : 'v2.1.0'}
            </span>
          </div>
        </div>
      </section>

      {/* Safety Gate Continuity Note if filled */}
      {domainAnswers[UNIVERSAL_SAFETY_QUESTION.id] && (
        <section className="bg-white rounded-2xl p-5 border border-[#FCCD9C] shadow-sm mb-6">
          <div className="flex items-center gap-2.5 mb-2">
            <span className="material-symbols-outlined text-lg text-[#1DB2C7]">verified_user</span>
            <h3 className="font-display font-bold text-sm text-[#1b1c1c]">
              {t('profile.safety_heading')}
            </h3>
          </div>
          <p className="text-xs text-[#3d494c] leading-relaxed">
            {t('profile.status_label')}:{' '}
            <span className="font-bold text-[#006879]">
              {formatAnswer(UNIVERSAL_SAFETY_QUESTION, domainAnswers[UNIVERSAL_SAFETY_QUESTION.id])}
            </span>
          </p>
        </section>
      )}

      {/* Focus Areas Explored Badges */}
      <div className="mb-6">
        <h3 className="text-xs font-bold text-[#8e4e14] uppercase tracking-wider mb-2.5">
          {t('profile.selected_areas')}
        </h3>
        <div className="flex flex-wrap gap-2">
          {selectedDomainIds.map((domainId) => {
            const domain = getDomainById(domainId);
            if (!domain) return null;
            const localizedDomainTitle = t(`domain.${domain.id}`) !== `domain.${domain.id}`
              ? t(`domain.${domain.id}`)
              : domain.title;
            return (
              <div
                key={domain.id}
                className="flex items-center gap-2 bg-[#fff1e5] text-[#006879] px-3.5 py-1.5 rounded-full border border-[#FCCD9C] text-xs font-bold shadow-sm"
              >
                <span className="material-symbols-outlined text-sm">{domain.icon}</span>
                <span>{localizedDomainTitle}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* One Important Question / Main Concern Banner */}
      <section className="bg-white border-2 border-[#F39157]/70 rounded-2xl p-5 sm:p-6 shadow-sm mb-8 relative">
        <div className="flex items-center gap-2.5 mb-2">
          <div className="w-8 h-8 rounded-full bg-[#F39157]/20 text-[#783d01] flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-lg fill">star</span>
          </div>
          <div>
            <h3 className="font-display font-bold text-base text-[#783d01]">
              {t('profile.concern_title')}
            </h3>
            <span className="text-xs text-[#6d797d]">
              {t('profile.concern_sub')}
            </span>
          </div>
        </div>
        <p className="text-sm sm:text-base text-[#1b1c1c] italic bg-[#fff8f4] p-4 rounded-xl border border-[#FCCD9C]/60 leading-relaxed mt-2">
          "{oneImportantQuestion || t('review.no_note')}"
        </p>
      </section>

      {/* Domain Observations Section */}
      <section className="space-y-6 mb-8">
        <h3 className="font-display font-bold text-xl text-[#1b1c1c]">
          {t('profile.observations_heading')}
        </h3>
        <div className="space-y-4">
          {selectedDomainIds.map((domainId) => {
            const domain = getDomainById(domainId);
            if (!domain) return null;

            const eligibleQuestions = getEligibleQuestionsForDomain(domain.id, effectiveAge, observationState.ageGroupId);
            const answeredQuestions = eligibleQuestions.filter((q) => Boolean(domainAnswers[q.id]));
            const localizedDomainTitle = t(`domain.${domain.id}`) !== `domain.${domain.id}`
              ? t(`domain.${domain.id}`)
              : domain.title;

            return (
              <div
                key={domain.id}
                className="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-[#FCCD9C] relative"
              >
                <div className="flex items-center justify-between gap-3 mb-4 pb-3 border-b border-[#FCCD9C]/50">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[#fff1e5] text-[#006879] flex items-center justify-center">
                      <span className="material-symbols-outlined text-xl">
                        {domain.icon}
                      </span>
                    </div>
                    <div>
                      <h4 className="font-display font-bold text-base sm:text-lg text-[#1b1c1c]">
                        {localizedDomainTitle}
                      </h4>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-[#006879] bg-[#1DB2C7]/12 px-2.5 py-1 rounded-md">
                    {answeredQuestions.length} / {eligibleQuestions.length} {t('review.age_matched_label')}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {answeredQuestions.map((q) => {
                    const ans = domainAnswers[q.id];
                    const locQ = getEffectiveQuestion(q, language, effectiveAge);
                    const ansText = formatAnswer(q, ans);
                    const isUnobserved = ans === 'unobserved';

                    return (
                      <div
                        key={q.id}
                        className={`p-3.5 rounded-xl border flex flex-col justify-between ${
                          isUnobserved
                            ? 'bg-[#fff1e5]/60 border-[#F39157]/40'
                            : 'bg-[#fff8f4] border-[#FCCD9C]/60'
                        }`}
                      >
                        <div>
                          <p className="text-xs font-semibold text-[#6d797d] mb-1">
                            {locQ.title}
                          </p>
                          <p className={`font-display font-bold text-sm ${
                            isUnobserved ? 'text-[#783d01]' : 'text-[#006879]'
                          }`}>
                            {ansText}
                          </p>
                        </div>

                        {q.conditionalFollowUp &&
                          conditionalAnswers[q.conditionalFollowUp.questionId] && (
                            <div className="mt-2 pt-2 border-t border-[#f9dec0]/40 text-xs text-[#783d01]">
                              <span className="font-semibold">{t('review.details_label')}</span>
                              <span>
                                {formatAnswer(
                                  q.conditionalFollowUp,
                                  conditionalAnswers[q.conditionalFollowUp.questionId]
                                )}
                              </span>
                            </div>
                          )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Pre-submission Reassurance & CTAs */}
      <div className="bg-[#fff1e5] p-5 rounded-2xl border border-[#FCCD9C] mb-8 flex items-center gap-3.5">
        <span className="material-symbols-outlined text-[#1DB2C7] text-2xl shrink-0">
          verified_user
        </span>
        <p className="text-xs sm:text-sm text-[#3d494c] leading-relaxed">
          {t('profile.ready_note')}
        </p>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-between gap-3.5 pt-4 border-t border-[#f9dec0]">
        <div className="flex gap-2 w-full sm:w-auto">
          <button
            type="button"
            onClick={onBack}
            className="px-5 py-3 min-h-[48px] rounded-full text-[#006879] font-display font-semibold text-sm hover:bg-[#fff1e5] active:scale-95 transition-all flex items-center justify-center gap-1.5 cursor-pointer border border-[#bcc9cc]/50"
          >
            <span className="material-symbols-outlined text-base">arrow_back</span>
            <span>{t('btn.back')}</span>
          </button>
          <button
            type="button"
            onClick={onEdit}
            className="px-5 py-3 min-h-[48px] rounded-full bg-white text-[#783d01] font-display font-semibold text-sm hover:bg-[#fff1e5] active:scale-95 transition-all flex items-center justify-center gap-1.5 cursor-pointer border border-[#F39157]"
          >
            <span className="material-symbols-outlined text-base">edit</span>
            <span>{t('profile.edit_btn')}</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onSubmitForReview}
          className="w-full sm:w-auto bg-[#006879] hover:bg-[#004e5c] text-white font-display font-semibold text-base py-3.5 px-8 min-h-[48px] rounded-full shadow-lg shadow-[#006879]/25 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>{t('profile.submit_btn')}</span>
          <span className="material-symbols-outlined text-lg">auto_awesome</span>
        </button>
      </div>
    </main>
  );
};
