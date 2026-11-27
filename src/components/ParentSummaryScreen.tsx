import React, { useState, useEffect, useMemo } from 'react';
import { ObservationState, CdcReferralSlip } from '../types';
import { generateParentOutcomeReport, ParentOutcomeReport } from '../utils/observationInterpreter';
import { calculateScreeningScoringResult } from '../utils/scoringEngine';
import { getDomainById } from '../data/domains';
import { calculateDevelopmentalAge, formatCompactChildAge } from '../utils/formatters';
import {
  getLearningRecommendationsForDomain,
  pickLocalized,
} from '../data/learningRecommendations';
import { useLanguage } from '../i18n/LanguageContext';
import { WhatsAppDeliveryModal } from './WhatsAppDeliveryModal';
import { CdcReferralModal } from './CdcReferralModal';
import {
  generateAiParentReport,
  generateSafeDeterministicReport,
  AiParentReport,
} from '../services/aiReportService';

interface ParentSummaryScreenProps {
  observationState: ObservationState;
  precomputedAiReport?: AiParentReport | null;
  onGoHome: () => void;
  onViewPreviousAssessments: () => void;
  onStartNewScreening: () => void;
  onVerifyWhatsApp?: (phoneNumber: string) => void;
}

export const ParentSummaryScreen: React.FC<ParentSummaryScreenProps> = ({
  observationState,
  precomputedAiReport,
  onViewPreviousAssessments,
  onStartNewScreening,
  onVerifyWhatsApp,
}) => {
  const { t, language } = useLanguage();
  const [showWhatsAppModal, setShowWhatsAppModal] = useState(false);
  const [showCdcModal, setShowCdcModal] = useState(false);
  const [referralSlip, setReferralSlip] = useState<CdcReferralSlip | null>(
    observationState.cdcReferral || null
  );

  const activeDomainId =
    observationState.selectedDomainId || observationState.selectedDomainIds[0] || 'communication';
  const domainInfo = getDomainById(activeDomainId);
  const localizedDomainTitle =
    t(`domain.${activeDomainId}`) !== `domain.${activeDomainId}`
      ? t(`domain.${activeDomainId}`)
      : domainInfo?.title || activeDomainId;

  const report: ParentOutcomeReport = useMemo(
    () => generateParentOutcomeReport(observationState),
    [observationState]
  );

  const scoringResult = useMemo(
    () => observationState.scoringResult || calculateScreeningScoringResult(observationState),
    [observationState]
  );

  const ageData = useMemo(
    () =>
      calculateDevelopmentalAge(
        observationState.championDetails.dob,
        observationState.championDetails.prematurity,
        observationState.championDetails.weeksEarly ?? 4,
        observationState.screeningDate || observationState.championDetails.screeningDate
      ),
    [observationState]
  );

  const activeAgeGroupId = observationState.ageGroupId || scoringResult.ageGroupId || undefined;
  const activeAgeGroupLabel = activeAgeGroupId
    ? t(`age_group_short.${activeAgeGroupId}`)
    : formatCompactChildAge(ageData.effectiveAgeMonths, language);
  const compactChildAge = ageData.isValid
    ? formatCompactChildAge(ageData.effectiveAgeMonths, language)
    : '';

  // Single-area summary indicator: explicitly documented unweighted mean across the 10 answered questions (0–100)
  const primaryDomainSummary =
    scoringResult.domainSummaries.find((d) => d.domainId === activeDomainId) ||
    scoringResult.domainSummaries[0];

  const summaryIndicatorScore =
    primaryDomainSummary?.averageScore ??
    observationState.generatedReport?.summaryScore ??
    null;

  const questionsAnsweredCount = primaryDomainSummary?.answeredCount ?? 10;
  const totalAreaQuestions = primaryDomainSummary?.totalEligibleQuestions || 10;

  // Learning & Fun-at-Home content matched strictly to selected area + age group
  const learningBundle = useMemo(
    () => getLearningRecommendationsForDomain(activeDomainId, activeAgeGroupId),
    [activeDomainId, activeAgeGroupId]
  );

  // Parent-friendly explanation in the currently selected language
  const [aiReport, setAiReport] = useState<AiParentReport>(() => {
    if (precomputedAiReport && precomputedAiReport.language === language) {
      return precomputedAiReport;
    }
    return generateSafeDeterministicReport(report, language, localizedDomainTitle);
  });

  useEffect(() => {
    if (precomputedAiReport && precomputedAiReport.language === language) {
      setAiReport(precomputedAiReport);
      return;
    }

    let isMounted = true;
    // Show immediate localized deterministic summary, then upgrade gently if server AI returns
    setAiReport(generateSafeDeterministicReport(report, language, localizedDomainTitle));

    generateAiParentReport(report, language, localizedDomainTitle)
      .then((res) => {
        if (isMounted) setAiReport(res);
      })
      .catch(() => {
        if (isMounted) {
          setAiReport(generateSafeDeterministicReport(report, language, localizedDomainTitle));
        }
      });

    return () => {
      isMounted = false;
    };
  }, [precomputedAiReport, report, language, localizedDomainTitle]);

  const screeningId =
    observationState.screeningId || observationState.championDetails.anonymousId;
  const screeningDateDisplay =
    observationState.screeningDate ||
    observationState.championDetails.screeningDate ||
    report.screeningDate;

  const initialWhatsAppPhone =
    observationState.championDetails.whatsAppNumber ||
    observationState.championDetails.parentPhone ||
    '';

  return (
    <main className="w-full max-w-3xl mx-auto px-4 sm:px-6 pt-5 sm:pt-8 pb-44 md:pb-28 animate-fadeIn print:p-0 print:m-0">
      {/* Clean Top Utility Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6 print:hidden">
        <button
          type="button"
          onClick={onViewPreviousAssessments}
          className="min-h-[42px] px-4 py-2 rounded-full bg-white hover:bg-[#fff1e5] text-[#006879] border border-[#FCCD9C] text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
        >
          <span className="material-symbols-outlined text-base">arrow_back</span>
          <span>{t('report.back_to_history')}</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="min-h-[42px] px-3.5 py-2 rounded-full bg-white hover:bg-[#fff1e5] text-[#006879] border border-[#bcc9cc] text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <span className="material-symbols-outlined text-base">print</span>
            <span className="hidden sm:inline">{t('report.print_btn')}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowWhatsAppModal(true)}
            className="min-h-[42px] px-4 py-2 rounded-full bg-[#1F7A5A] hover:bg-[#165c43] text-white text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
          >
            <span className="material-symbols-outlined text-base">chat</span>
            <span>{t('report.whatsapp_btn')}</span>
          </button>
        </div>
      </div>

      {/* =====================================================================
          SECTION 1: SCREENING SUMMARY
      ====================================================================== */}
      <section className="bg-white rounded-3xl p-6 sm:p-8 border border-[#FCCD9C] shadow-[0_8px_32px_rgba(29,178,199,0.08)] mb-8 space-y-6">
        <div className="pb-5 border-b border-[#f2dfd0]">
          <p className="text-xs font-bold uppercase tracking-wider text-[#006879] mb-1">
            {t('report.sec1_tag')}
          </p>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#1b1c1c] tracking-tight">
            {t('report.sec1_title')}
          </h1>
          <p className="text-xs sm:text-sm text-[#556063] mt-1">
            {t('ready.screening_id_label')}:{' '}
            <span className="font-mono font-bold text-[#006879]">{screeningId}</span>
          </p>
        </div>

        {/* Child Profile & Screening Metadata Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-sm">
          <div className="p-4 rounded-2xl bg-[#fffaf5] border border-[#f2dfd0]">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#6d797d] block mb-1">
              {t('report.sec1_area_label')}
            </span>
            <div className="flex items-center gap-2 font-display font-bold text-[#006879] text-base">
              {domainInfo && (
                <span className="material-symbols-outlined text-xl text-[#1DB2C7]">
                  {domainInfo.icon}
                </span>
              )}
              <span>{localizedDomainTitle}</span>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-[#fffaf5] border border-[#f2dfd0]">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#6d797d] block mb-1">
              {t('report.sec1_age_group_label')}
            </span>
            <p className="font-display font-bold text-[#1b1c1c] text-base">
              {activeAgeGroupLabel}
            </p>
            {compactChildAge && activeAgeGroupId && (
              <p className="text-xs text-[#556063] mt-0.5">
                {t('screening.child_age_prefix')}: {compactChildAge}
                {report.isPrematurityAdjusted ? ` ${t('step2.corrected')}` : ''}
              </p>
            )}
          </div>

          <div className="p-4 rounded-2xl bg-[#fffaf5] border border-[#f2dfd0]">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#6d797d] block mb-1">
              {t('report.sec1_date_label')}
            </span>
            <p className="font-display font-bold text-[#1b1c1c]">{screeningDateDisplay}</p>
          </div>

          <div className="p-4 rounded-2xl bg-[#fffaf5] border border-[#f2dfd0]">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#6d797d] block mb-1">
              {t('report.sec1_answered_label')}
            </span>
            <p className="font-display font-bold text-[#003927]">
              {questionsAnsweredCount} / {totalAreaQuestions}
            </p>
          </div>
        </div>

        {/* Simple, Parent-Friendly Informational Screening Summary Indicator */}
        {summaryIndicatorScore !== null && (
          <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-br from-[#006879] to-[#004e5c] text-white space-y-3">
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-xs sm:text-sm font-semibold text-[#abedff]">
                {t('report.sec1_score_label')}
              </span>
              <span className="font-display font-black text-3xl sm:text-4xl tracking-tight">
                {summaryIndicatorScore}
                <span className="text-base sm:text-lg font-semibold text-[#abedff]"> / 100</span>
              </span>
            </div>

            <div
              className="w-full h-3 bg-white/20 rounded-full overflow-hidden"
              role="progressbar"
              aria-valuenow={summaryIndicatorScore}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#7DC7AB] to-[#FCCD9C] transition-all duration-500"
                style={{ width: `${Math.min(100, Math.max(0, summaryIndicatorScore))}%` }}
              />
            </div>

            <p className="text-xs text-[#dff7ff] leading-relaxed">
              {t('report.sec1_score_note')}
            </p>
          </div>
        )}

        {/* Short Parent-Friendly Explanation */}
        <div className="space-y-2">
          <h2 className="font-display font-bold text-base sm:text-lg text-[#006879]">
            {t('report.sec1_explanation_heading')}
          </h2>
          <p className="text-sm sm:text-base text-[#261907] leading-relaxed">
            {aiReport.executiveSummary}
          </p>
        </div>

        {/* Parent's Question 11 Additional Information (only if shared) */}
        {observationState.oneImportantQuestion?.trim() && (
          <div className="p-4 sm:p-5 rounded-2xl bg-[#fff8f4] border border-[#FCCD9C]">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#783d01] mb-1.5">
              {t('report.sec1_parent_note_heading')}
            </h3>
            <p className="text-sm text-[#1b1c1c] leading-relaxed">
              “{observationState.oneImportantQuestion.trim()}”
            </p>
          </div>
        )}

        {/* Clear Non-Diagnostic Disclaimer */}
        <div className="p-4 rounded-2xl bg-[#fff1e5] border border-[#F39157]/60 flex items-start gap-3 text-xs sm:text-sm text-[#3d494c] leading-relaxed">
          <span className="material-symbols-outlined text-xl text-[#783d01] shrink-0 mt-0.5">
            info
          </span>
          <p>{t('report.sec1_disclaimer')}</p>
        </div>
      </section>

      {/* =====================================================================
          SECTION 2: MANOSETU RECOMMENDED LEARNING & ACTIVITIES
      ====================================================================== */}
      <section className="bg-white rounded-3xl p-6 sm:p-8 border border-[#FCCD9C] shadow-[0_8px_32px_rgba(29,178,199,0.08)] mb-8 space-y-8">
        <div className="pb-5 border-b border-[#f2dfd0]">
          <p className="text-xs font-bold uppercase tracking-wider text-[#006879] mb-1">
            {t('report.sec2_tag')}
          </p>
          <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#1b1c1c] tracking-tight">
            {t('report.sec2_title')}
          </h2>
          <p className="text-xs sm:text-sm text-[#556063] mt-1">
            {t('report.sec2_subtitle', {
              area: localizedDomainTitle,
              ageGroup: activeAgeGroupLabel,
            })}
          </p>
        </div>

        {/* Sub-section A: ManoAcademy Recommended Videos */}
        <div className="space-y-3.5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#1DB2C7]/15 text-[#006879] flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-xl">play_circle</span>
            </div>
            <h3 className="font-display font-bold text-lg text-[#1b1c1c]">
              {t('report.videos_heading')}
            </h3>
          </div>

          {learningBundle.manoAcademyCourses.length > 0 && (
            <div className="space-y-2.5">
              <p className="text-xs text-[#556063]">{t('report.videos_catalog_note')}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {learningBundle.manoAcademyCourses.map((course) => (
                  <div
                    key={course.code}
                    className="p-4 rounded-2xl bg-[#fffaf5] border border-[#f2dfd0] flex items-start gap-3"
                  >
                    <span className="w-9 h-9 rounded-xl bg-[#006879] text-white font-display font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                      {course.code}
                    </span>
                    <div className="min-w-0">
                      <h4 className="font-display font-bold text-sm text-[#1b1c1c] leading-snug">
                        {pickLocalized(course.title, language)}
                      </h4>
                      <p className="text-xs text-[#556063] mt-1 leading-relaxed">
                        {pickLocalized(course.focus, language)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {!learningBundle.hasConfiguredVideoUrls && (
            <div className="p-4 rounded-2xl bg-[#fff8f4] border border-dashed border-[#FCCD9C] text-xs text-[#556063] flex items-start gap-2.5">
              <span className="material-symbols-outlined text-lg text-[#006879] shrink-0">
                video_library
              </span>
              <div>
                <p className="font-bold text-[#1b1c1c]">{t('report.videos_pending_title')}</p>
                <p className="mt-0.5 leading-relaxed">{t('report.videos_pending_body')}</p>
              </div>
            </div>
          )}
        </div>

        {/* Sub-section B: Recommended Blogs */}
        <div className="space-y-3.5 pt-2 border-t border-[#f2dfd0]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#FCCD9C]/45 text-[#783d01] flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-xl">article</span>
            </div>
            <h3 className="font-display font-bold text-lg text-[#1b1c1c]">
              {t('report.blogs_heading')}
            </h3>
          </div>

          {learningBundle.hasConfiguredBlogs ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {learningBundle.blogs.map((blog) => (
                <a
                  key={blog.id}
                  href={blog.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-4 rounded-2xl bg-[#fffaf5] border border-[#f2dfd0] hover:border-[#1DB2C7] transition-all block"
                >
                  <h4 className="font-display font-bold text-sm text-[#006879]">
                    {pickLocalized(blog.title, language)}
                  </h4>
                  <p className="text-xs text-[#556063] mt-1 leading-relaxed">
                    {pickLocalized(blog.summary, language)}
                  </p>
                </a>
              ))}
            </div>
          ) : (
            <div className="p-4 rounded-2xl bg-[#fff8f4] border border-dashed border-[#FCCD9C] text-xs text-[#556063] flex items-start gap-2.5">
              <span className="material-symbols-outlined text-lg text-[#8e4e14] shrink-0">
                menu_book
              </span>
              <div>
                <p className="font-bold text-[#1b1c1c]">{t('report.blogs_empty_title')}</p>
                <p className="mt-0.5 leading-relaxed">{t('report.blogs_empty_body')}</p>
              </div>
            </div>
          )}
        </div>

        {/* Sub-section C: Fun at Home – Activities & Suggestions */}
        <div className="space-y-4 pt-2 border-t border-[#f2dfd0]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#7DC7AB]/25 text-[#003927] flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-xl">toys</span>
            </div>
            <div>
              <h3 className="font-display font-bold text-lg text-[#1b1c1c]">
                {t('report.activities_heading')}
              </h3>
              <p className="text-xs text-[#556063]">{t('report.activities_subtitle')}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {learningBundle.funAtHomeActivities.map((activity) => (
              <article
                key={activity.id}
                className="p-5 rounded-2xl bg-[#fffaf5] border border-[#FCCD9C]/80 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="font-display font-bold text-base text-[#006879]">
                    {pickLocalized(activity.title, language)}
                  </h4>
                  <span className="text-xs font-bold text-[#003927] bg-[#7DC7AB]/25 px-3 py-1 rounded-full">
                    {t('report.activity_duration')}: {pickLocalized(activity.duration, language)}
                  </span>
                </div>

                <dl className="space-y-2.5 text-xs sm:text-sm text-[#3d494c] leading-relaxed">
                  <div>
                    <dt className="font-bold text-[#1b1c1c] inline">
                      {t('report.activity_needs')}:{' '}
                    </dt>
                    <dd className="inline">{pickLocalized(activity.whatYouNeed, language)}</dd>
                  </div>

                  <div>
                    <dt className="font-bold text-[#1b1c1c] inline">
                      {t('report.activity_how')}:{' '}
                    </dt>
                    <dd className="inline">{pickLocalized(activity.howToDoIt, language)}</dd>
                  </div>

                  <div className="pt-2 border-t border-[#f2dfd0] text-[#004e5c]">
                    <dt className="font-bold inline">
                      {t('report.activity_purpose')}:{' '}
                    </dt>
                    <dd className="inline">
                      {pickLocalized(activity.developmentalPurpose, language)}
                    </dd>
                  </div>
                </dl>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          FINAL PROMINENT CALL TO ACTION: EXPLORE CHILD DEVELOPMENT CENTRES
      ====================================================================== */}
      <section className="rounded-3xl p-6 sm:p-8 bg-gradient-to-br from-[#006879] via-[#005868] to-[#004652] text-white shadow-lg mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="space-y-2 max-w-xl">
            <h2 className="font-display font-extrabold text-xl sm:text-2xl tracking-tight">
              {t('report.cdc_cta_heading')}
            </h2>
            <p className="text-sm text-[#dff7ff] leading-relaxed">
              {t('report.cdc_cta_body')}
            </p>
            {referralSlip && (
              <p className="text-xs font-bold text-[#b1f0d2] pt-1">
                {t('report.cdc_active_ref', { id: referralSlip.referralId })}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => setShowCdcModal(true)}
            className="min-h-[50px] px-6 py-3.5 rounded-full bg-white hover:bg-[#fff8f4] text-[#006879] font-display font-bold text-sm sm:text-base shadow-md transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-2 shrink-0 whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-xl">local_hospital</span>
            <span>{t('report.cdc_cta_btn')}</span>
          </button>
        </div>
      </section>

      {/* Clean Footer Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 print:hidden">
        <button
          type="button"
          onClick={onViewPreviousAssessments}
          className="min-h-[46px] px-5 py-2.5 rounded-full bg-white hover:bg-[#fff1e5] text-[#006879] border border-[#bcc9cc] font-display font-semibold text-sm flex items-center gap-1.5 cursor-pointer"
        >
          <span className="material-symbols-outlined text-base">history</span>
          <span>{t('report.back_to_history')}</span>
        </button>

        <button
          type="button"
          onClick={onStartNewScreening}
          className="min-h-[46px] px-6 py-2.5 rounded-full bg-[#fff1e5] hover:bg-[#ffe4c6] text-[#783d01] border border-[#FCCD9C] font-display font-semibold text-sm flex items-center gap-1.5 cursor-pointer"
        >
          <span className="material-symbols-outlined text-base">add_circle</span>
          <span>{t('report.start_new_area_btn')}</span>
        </button>
      </div>

      {/* Floating Explore CDCs Action Button (Visible Throughout Scroll, Mobile Safe-Area Aware) */}
      {!showCdcModal && !showWhatsAppModal && (
        <button
          type="button"
          onClick={() => setShowCdcModal(true)}
          aria-label={t('report.floating_cdc_btn')}
          className="fixed z-40 right-4 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] md:right-6 md:bottom-[calc(1.5rem+env(safe-area-inset-bottom))] min-h-[48px] px-4 sm:px-5 py-2.5 rounded-full bg-[#006879] hover:bg-[#004e5c] text-white font-display font-bold text-xs sm:text-sm shadow-[0_8px_24px_rgba(0,104,121,0.34)] border border-white/25 flex items-center gap-2 transition-all active:scale-95 cursor-pointer print:hidden whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-lg sm:text-xl">local_hospital</span>
          <span>{t('report.floating_cdc_btn')}</span>
        </button>
      )}

      {/* WhatsApp Share Modal */}
      <WhatsAppDeliveryModal
        isOpen={showWhatsAppModal}
        onClose={() => setShowWhatsAppModal(false)}
        onVerified={(phone) => {
          if (onVerifyWhatsApp) onVerifyWhatsApp(phone);
        }}
        observationState={observationState}
        initialPhone={initialWhatsAppPhone}
      />

      {/* CDC Discovery & Referral Modal */}
      <CdcReferralModal
        isOpen={showCdcModal}
        onClose={() => setShowCdcModal(false)}
        report={report}
        parentName={observationState.championDetails.parentName || ''}
        parentPhone={initialWhatsAppPhone}
        onConfirmBooking={(slip: CdcReferralSlip) => setReferralSlip(slip)}
      />
    </main>
  );
};
