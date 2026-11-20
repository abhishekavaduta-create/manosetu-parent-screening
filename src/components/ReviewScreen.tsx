import React, { useState } from 'react';
import { DomainId, ObservationState } from '../types';
import { getDomainById, getEligibleQuestionsForDomain, UNIVERSAL_SAFETY_QUESTION } from '../data/domains';
import { calculateDevelopmentalAge } from '../utils/formatters';
import { useLanguage } from '../i18n/LanguageContext';
import { getEffectiveQuestion, getLocalizedOptionLabel } from '../i18n/questions/registry';

interface ReviewScreenProps {
  observationState: ObservationState;
  onEditDomain: (domainId: DomainId) => void;
  onEditImportantQuestion: () => void;
  onContinueToProfile: () => void;
  onBack: () => void;
}

export const ReviewScreen: React.FC<ReviewScreenProps> = ({
  observationState,
  onEditDomain,
  onEditImportantQuestion,
  onContinueToProfile,
  onBack,
}) => {
  const { t, language } = useLanguage();
  const {
    championDetails,
    selectedDomainIds,
    domainAnswers,
    conditionalAnswers,
    oneImportantQuestion,
  } = observationState;

  const [copied, setCopied] = useState(false);

  const ageData = calculateDevelopmentalAge(
    championDetails.dob,
    championDetails.prematurity,
    championDetails.weeksEarly ?? 4,
    championDetails.screeningDate
  );

  const effectiveAge = ageData.effectiveAgeMonths;

  const handleCopyId = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(championDetails.anonymousId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  // Helper to format raw answer values into clean human-readable text
  const formatAnswerText = (question: any, rawValue: any) => {
    if (!rawValue) return t('review.not_answered_yet');
    if (rawValue === 'unobserved') return t('review.not_yet_observed');
    if (Array.isArray(rawValue)) {
      return rawValue
        .map((val) => getLocalizedOptionLabel(question, val, language))
        .join(', ');
    }
    return getLocalizedOptionLabel(question, String(rawValue), language);
  };

  const genderLabel =
    championDetails.gender === 'boy'
      ? t('gender.boy')
      : championDetails.gender === 'girl'
        ? t('gender.girl')
        : t('gender.prefer_not_to_say');

  return (
    <main className="w-full max-w-3xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 pb-32 animate-fadeIn">
      {/* Header */}
      <div className="mb-6 sm:mb-8">
        <div className="flex items-center gap-2 mb-2">
          <span className="bg-[#b1f0d2] text-[#003927] px-3 py-1 rounded-full font-display text-xs font-bold uppercase tracking-wider border border-[#69a58a]/40">
            {t('review.badge')}
          </span>
          <span className="text-xs font-semibold text-[#8e4e14] bg-[#ffdcc4] px-2.5 py-0.5 rounded-full">
            {t('review.age_aware')}
          </span>
        </div>
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#006879] mb-2 tracking-tight">
          {t('review.title')}
        </h1>
        <p className="text-sm sm:text-base text-[#3d494c] leading-relaxed">
          {t('review.subtitle')}
        </p>
      </div>

      {/* Prominent Developmental Profile ID Card */}
      <section className="mb-6 bg-gradient-to-br from-[#006879] to-[#004e5c] text-white rounded-3xl p-5 sm:p-6 shadow-md relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs uppercase tracking-wider font-extrabold text-[#abedff] bg-white/10 px-2.5 py-0.5 rounded-full">
                {t('review.profile_id_label')}
              </span>
              {championDetails.parentMode === 'verified' ? (
                <span className="text-[11px] font-bold text-[#b1f0d2] bg-black/20 px-2 py-0.5 rounded-full flex items-center gap-1">
                  <span className="material-symbols-outlined text-xs">verified</span>
                  {t('review.verified_badge')} ({championDetails.parentName || 'Parent'})
                </span>
              ) : (
                <span className="text-[11px] font-bold text-[#ffdcc4] bg-black/20 px-2 py-0.5 rounded-full flex items-center gap-1">
                  <span className="material-symbols-outlined text-xs">shield</span>
                  {t('review.anonymous_badge')}
                </span>
              )}
            </div>
            <p className="font-display font-black text-2xl sm:text-3xl tracking-widest text-white mt-1">
              {championDetails.anonymousId || 'MS-CH-78429'}
            </p>
            <p className="text-xs text-[#abedff]/90 mt-1">
              {language === 'hi'
                ? 'अपने विशेषज्ञ या सहायता टीम के साथ इस अवलोकन का संदर्भ देने के लिए इस अद्वितीय आईडी का उपयोग करें।'
                : 'Use this unique ID to reference this observation with your therapist or support team.'}
            </p>
          </div>

          <button
            type="button"
            onClick={handleCopyId}
            className="self-start sm:self-center bg-white/15 hover:bg-white/25 active:scale-95 text-white border border-white/30 rounded-2xl px-4 py-2.5 text-xs font-bold font-display flex items-center gap-2 transition-all cursor-pointer shrink-0 shadow-sm"
          >
            <span className="material-symbols-outlined text-base">
              {copied ? 'check' : 'content_copy'}
            </span>
            <span>{copied ? t('review.copied') : t('review.copy_id')}</span>
          </button>
        </div>

        {/* Quick Champion Info Pills */}
        <div className="mt-4 pt-4 border-t border-white/15 grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
          <div className="bg-white/10 rounded-xl p-2.5">
            <span className="text-[10px] text-[#abedff] block font-semibold uppercase">{t('step1.calc_age')}</span>
            <span className="font-bold">{ageData.effectiveDisplay}</span>
            {ageData.isPrematurityAdjusted && (
              <span className="text-[9px] text-[#b1f0d2] block">({t('step1.corrected_prematurity')})</span>
            )}
          </div>
          <div className="bg-white/10 rounded-xl p-2.5">
            <span className="text-[10px] text-[#abedff] block font-semibold uppercase">{t('step1.gender_title')}</span>
            <span className="font-bold">{genderLabel}</span>
          </div>
          <div className="bg-white/10 rounded-xl p-2.5">
            <span className="text-[10px] text-[#abedff] block font-semibold uppercase">{t('step1.languages_title')}</span>
            <span className="font-bold truncate block" title={championDetails.languages.join(', ')}>
              {championDetails.languages.join(', ') || 'English'}
            </span>
          </div>
          <div className="bg-white/10 rounded-xl p-2.5">
            <span className="text-[10px] text-[#abedff] block font-semibold uppercase">{t('step1.completed_by_title')}</span>
            <span className="font-bold capitalize">{championDetails.completedBy}</span>
          </div>
        </div>
      </section>

      {/* Safety Gate Alert if filled */}
      {domainAnswers[UNIVERSAL_SAFETY_QUESTION.id] && (
        <section className="mb-6 bg-white rounded-3xl p-5 border border-[#f9dec0] shadow-sm">
          <div className="flex items-center gap-2.5 mb-2">
            <span className="material-symbols-outlined text-xl text-[#006879]">verified_user</span>
            <h3 className="font-display font-bold text-sm sm:text-base text-[#1b1c1c]">
              {language === 'hi' ? 'विकासात्मक निरंतरता जांच' : 'Developmental Skill Continuity Check'}
            </h3>
          </div>
          <div className="bg-[#fff8f4] p-3.5 rounded-xl border border-[#f9dec0]/60">
            <p className="text-xs text-[#6d797d] mb-1">
              {UNIVERSAL_SAFETY_QUESTION.title}
            </p>
            <p className="text-sm font-semibold text-[#006879]">
              {formatAnswerText(UNIVERSAL_SAFETY_QUESTION, domainAnswers[UNIVERSAL_SAFETY_QUESTION.id])}
            </p>
            {conditionalAnswers['safety_skill_loss_detail'] && (
              <p className="text-xs text-[#783d01] mt-2 pt-2 border-t border-[#f9dec0]/40">
                <span className="font-semibold">{language === 'hi' ? 'उल्लेखित क्षेत्र: ' : 'Noted areas: '}</span>
                {Array.isArray(conditionalAnswers['safety_skill_loss_detail'])
                  ? (conditionalAnswers['safety_skill_loss_detail'] as string[]).join(', ')
                  : String(conditionalAnswers['safety_skill_loss_detail'])}
              </p>
            )}
          </div>
        </section>
      )}

      {/* Selected Domains Cards List (Strictly Age-Eligible) */}
      <div className="space-y-4 sm:space-y-5 mb-8">
        {selectedDomainIds.map((domainId) => {
          const domain = getDomainById(domainId);
          if (!domain) return null;

          const eligibleQuestions = getEligibleQuestionsForDomain(domain.id, effectiveAge, observationState.ageGroupId);
          const localizedDomainTitle = t(`domain.${domain.id}`) !== `domain.${domain.id}`
            ? t(`domain.${domain.id}`)
            : domain.title;

          return (
            <div
              key={domain.id}
              className="bg-white rounded-3xl p-5 sm:p-6 shadow-[0_4px_24px_rgba(29,166,194,0.06)] border border-[#f9dec0] relative group overflow-hidden transition-all hover:border-[#20a7c1]"
            >
              {/* Left Accent Bar */}
              <div className="absolute top-0 left-0 w-1.5 h-full bg-[#20a7c1]" />

              {/* Card Header with Status & Edit CTA */}
              <div className="flex items-center justify-between gap-3 mb-4 pl-1">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <div className="w-8 h-8 rounded-xl bg-[#fff1e5] text-[#006879] flex items-center justify-center">
                    <span className="material-symbols-outlined text-lg">
                      {domain.icon}
                    </span>
                  </div>
                  <h2 className="font-display font-bold text-base sm:text-lg text-[#1b1c1c]">
                    {localizedDomainTitle}
                  </h2>
                  <span className="bg-[#b1f0d2]/60 text-[#003927] px-2.5 py-0.5 rounded-full text-xs font-bold flex items-center gap-1 border border-[#69a58a]/30">
                    <span className="material-symbols-outlined text-xs fill font-bold">check_circle</span>
                    {eligibleQuestions.length} {language === 'hi' ? 'अवलोकन' : 'Age-Matched'}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => onEditDomain(domain.id)}
                  className="text-[#006879] hover:text-[#004e5c] bg-[#fff8f4] hover:bg-[#fff1e5] px-3 py-1.5 rounded-full border border-[#f9dec0] text-xs font-bold flex items-center gap-1 transition-all active:scale-95 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-sm">edit</span>
                  <span>{t('review.edit')}</span>
                </button>
              </div>

              {/* Recorded Answers */}
              <div className="space-y-3 pl-1">
                {eligibleQuestions.map((q) => {
                  const ans = domainAnswers[q.id];
                  if (!ans) return null;
                  const locQ = getEffectiveQuestion(q, language, effectiveAge);
                  const isUnobserved = ans === 'unobserved';
                  const formattedText = formatAnswerText(q, ans);

                  return (
                    <div
                      key={q.id}
                      className={`p-3.5 rounded-2xl border text-sm ${
                        isUnobserved
                          ? 'bg-[#fff1e5]/60 border-[#ffab69]/50'
                          : 'bg-[#fff8f4] border-[#f9dec0]/70'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <p className="font-semibold text-[#1b1c1c] text-xs sm:text-sm">
                          {locQ.title}
                        </p>
                        {isUnobserved && (
                          <span className="text-[10px] font-bold text-[#783d01] bg-[#ffdcc4] px-2 py-0.5 rounded-full shrink-0">
                            {t('review.unobserved_tag')}
                          </span>
                        )}
                      </div>

                      <p className={`font-medium text-xs sm:text-sm flex items-start gap-1.5 ${
                        isUnobserved ? 'text-[#783d01]' : 'text-[#006879]'
                      }`}>
                        <span className="material-symbols-outlined text-sm mt-0.5 text-[#20a7c1]">arrow_right</span>
                        <span>{formattedText}</span>
                      </p>

                      {/* Show conditional follow-up answer if recorded */}
                      {q.conditionalFollowUp &&
                        conditionalAnswers[q.conditionalFollowUp.questionId] && (
                          <div className="mt-2 pt-2 border-t border-[#f9dec0]/50 text-xs text-[#3d494c]">
                            <span className="font-semibold text-[#8e4e14]">{t('review.details_label')}</span>
                            <span>
                              {formatAnswerText(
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

      {/* One Important Question Card */}
      <div className="bg-white border-2 border-[#ffab69]/50 rounded-3xl p-5 sm:p-6 shadow-[0_4px_24px_rgba(29,166,194,0.06)] mb-8 relative">
        <div className="flex items-center justify-between gap-3 mb-3">
          <h3 className="font-display font-bold text-base sm:text-lg text-[#783d01] flex items-center gap-2">
            <span className="material-symbols-outlined text-[#ffab69] fill">star</span>
            {t('concern.badge')}
          </h3>
          <button
            type="button"
            onClick={onEditImportantQuestion}
            className="text-[#8e4e14] hover:text-[#783d01] bg-[#fff1e5] hover:bg-[#ffebd5] px-3 py-1.5 rounded-full border border-[#f9dec0] text-xs font-bold flex items-center gap-1 transition-all active:scale-95 cursor-pointer"
          >
            <span className="material-symbols-outlined text-sm">edit</span>
            <span>{t('review.edit')}</span>
          </button>
        </div>

        <div className="bg-[#fff8f4] p-4 rounded-2xl border border-[#ffab69]/30">
          <p className="text-xs font-bold text-[#8e4e14] uppercase tracking-wider mb-1.5">
            {language === 'hi' ? 'वह बात जो आप विशेषज्ञ को सबसे अधिक समझाना चाहते हैं:' : 'What you most want the professional to understand:'}
          </p>
          <p className="text-sm sm:text-base text-[#1b1c1c] italic leading-relaxed">
            "{oneImportantQuestion || (language === 'hi' ? 'कोई विशेष टिप्पणी नहीं जोड़ी गई।' : 'No specific note added.')}"
          </p>
        </div>
      </div>

      {/* Action Controls */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3.5 pt-4 border-t border-[#f9dec0]">
        <button
          type="button"
          onClick={onBack}
          className="w-full sm:w-auto px-5 py-3 rounded-full text-[#006879] font-display font-semibold text-sm hover:bg-[#fff1e5] active:scale-95 transition-all flex items-center justify-center gap-1.5 cursor-pointer border border-[#bcc9cc]/50"
        >
          <span className="material-symbols-outlined text-base">arrow_back</span>
          <span>{t('btn.back')}</span>
        </button>

        <button
          type="button"
          onClick={onContinueToProfile}
          className="w-full sm:w-auto bg-[#006879] hover:bg-[#004e5c] text-white font-display font-semibold text-base py-3.5 px-8 rounded-full transition-all shadow-md shadow-[#006879]/20 active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer"
        >
          <span>{t('btn.generate_profile')}</span>
          <span className="material-symbols-outlined text-lg">arrow_forward</span>
        </button>
      </div>
    </main>
  );
};
