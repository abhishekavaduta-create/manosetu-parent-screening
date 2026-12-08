import React, { useState, useEffect } from 'react';
import { ObservationState } from '../types';
import { screeningService } from '../services/screeningService';
import { getDomainById } from '../data/domains';
import { calculateDevelopmentalAge, formatCompactChildAge } from '../utils/formatters';
import { useLanguage } from '../i18n/LanguageContext';
import { isStandaloneHtmlMode } from '../utils/runtimeEnv';
import { ScrollReveal } from './ScrollReveal';

interface PreviousAssessmentsScreenProps {
  onSelectObservation: (
    state: ObservationState,
    targetScreen: 'parent_summary' | 'therapist_brief' | 'review'
  ) => void;
  onStartNewObservation: () => void;
  onGoHome: () => void;
}

export const PreviousAssessmentsScreen: React.FC<PreviousAssessmentsScreenProps> = ({
  onSelectObservation,
  onStartNewObservation,
  onGoHome,
}) => {
  const { t, language } = useLanguage();
  const [assessments, setAssessments] = useState<ObservationState[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [lookupMessage, setLookupMessage] = useState<string | null>(null);

  useEffect(() => {
    loadSavedAssessments();
  }, []);

  const loadSavedAssessments = () => {
    const list = screeningService.getSavedObservations();
    setAssessments(list);
  };

  const handleDelete = (identifier: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm(t('history.delete_confirm', { id: identifier }))) {
      screeningService.deleteObservation(identifier);
      loadSavedAssessments();
    }
  };

  const handleSearchLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setLookupMessage(null);
    const found = await screeningService.getObservationById(searchQuery.trim());
    if (found) {
      onSelectObservation(found, 'parent_summary');
    } else {
      setLookupMessage(t('history.not_found', { query: searchQuery.trim() }));
    }
  };

  const filteredAssessments = assessments.filter((a) => {
    const query = searchQuery.toLowerCase().trim();
    if (!query) return true;
    const screenId = (a.screeningId || '').toLowerCase();
    const profileId = a.championDetails.anonymousId.toLowerCase();
    const childName = (a.championDetails.childName || '').toLowerCase();
    const allIds =
      a.selectedDomainIds.length > 0
        ? a.selectedDomainIds
        : a.selectedDomainId
          ? [a.selectedDomainId]
          : [];
    const areaMatches = allIds.some((id) => {
      const title = (getDomainById(id)?.title || '').toLowerCase();
      return id.toLowerCase().includes(query) || title.includes(query);
    });
    const note = (a.oneImportantQuestion || '').toLowerCase();
    return (
      screenId.includes(query) ||
      profileId.includes(query) ||
      childName.includes(query) ||
      areaMatches ||
      note.includes(query)
    );
  });

  return (
    <main className="w-full max-w-4xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 pb-32 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-[#f9dec0]">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#006879] mb-1">
            {t('history.badge')} · {t('history.count_label', { count: assessments.length })}
          </p>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#1b1c1c] tracking-tight">
            {t('history.title')}
          </h1>
          <p className="text-xs sm:text-sm text-[#3d494c] mt-1 max-w-xl leading-relaxed">
            {t('history.subtitle')}
          </p>
        </div>

        <button
          type="button"
          onClick={onStartNewObservation}
          className="ms-btn-primary min-h-[46px] px-5 py-2.5 bg-[#006879] hover:bg-[#004e5c] text-white rounded-full font-display font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm cursor-pointer shrink-0 whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-base">add</span>
          <span>{t('history.start_new_btn')}</span>
        </button>
      </div>

      {/* Standalone Browser Storage Notice */}
      {isStandaloneHtmlMode() && (
        <div className="mb-5 rounded-2xl bg-[#fff1e5] border border-[#FCCD9C] px-4 py-3 text-xs text-[#783d01] leading-relaxed">
          {t('standalone.storage_notice')}
        </div>
      )}

      {/* Search & Lookup Bar */}
      <section className="bg-white rounded-3xl p-4 sm:p-5 border border-[#FCCD9C] shadow-xs mb-6">
        <form onSubmit={handleSearchLookup} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <span className="material-symbols-outlined absolute left-3.5 top-3 text-[#6d797d] text-lg">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('history.search_placeholder')}
              className="w-full rounded-2xl border border-[#bcc9cc] bg-[#fffaf5] pl-10 pr-4 py-2.5 text-xs sm:text-sm text-[#1b1c1c] focus:border-[#006879] focus:bg-white outline-none"
            />
          </div>
          <button
            type="submit"
            className="ms-btn-primary min-h-[44px] px-5 py-2.5 bg-[#006879] hover:bg-[#004e5c] text-white rounded-2xl font-display font-semibold text-xs sm:text-sm cursor-pointer whitespace-nowrap"
          >
            {t('history.lookup_btn')}
          </button>
        </form>

        {lookupMessage && (
          <p className="text-xs text-[#93000a] mt-2.5 bg-[#fff4f2] p-2.5 rounded-xl border border-[#ba1a1a]/30">
            {lookupMessage}
          </p>
        )}
      </section>

      {/* Saved Screenings List */}
      <div className="space-y-4">
        {filteredAssessments.length === 0 ? (
          <div className="bg-white rounded-3xl p-8 border border-[#FCCD9C] text-center space-y-3">
            <div className="w-16 h-16 rounded-full bg-[#fff1e5] text-[#006879] mx-auto flex items-center justify-center">
              <span className="material-symbols-outlined text-3xl">history_edu</span>
            </div>
            <h3 className="font-display font-bold text-lg text-[#1b1c1c]">
              {t('history.empty_title')}
            </h3>
            <p className="text-xs sm:text-sm text-[#556063] max-w-sm mx-auto leading-relaxed">
              {t('history.empty_desc')}
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={onStartNewObservation}
                className="ms-btn-primary min-h-[44px] px-6 py-2.5 bg-[#006879] text-white rounded-full text-xs sm:text-sm font-semibold hover:bg-[#004e5c] cursor-pointer"
              >
                {t('history.start_new_btn')}
              </button>
            </div>
          </div>
        ) : (
          filteredAssessments.map((item, idx) => {
            const recordId = item.screeningId || item.championDetails.anonymousId;
            const allAreaIds =
              item.selectedDomainIds.length > 0
                ? item.selectedDomainIds
                : item.selectedDomainId
                  ? [item.selectedDomainId]
                  : [];
            const primaryAreaId = allAreaIds[0];
            const domain = primaryAreaId ? getDomainById(primaryAreaId) : undefined;
            const primaryTitle = primaryAreaId
              ? t(`domain.${primaryAreaId}`) !== `domain.${primaryAreaId}`
                ? t(`domain.${primaryAreaId}`)
                : domain?.title || primaryAreaId
              : '';
            const areaTitle =
              allAreaIds.length > 1
                ? `${primaryTitle} +${allAreaIds.length - 1}`
                : primaryTitle;

            const ageData = calculateDevelopmentalAge(
              item.championDetails.dob,
              item.championDetails.prematurity,
              item.championDetails.weeksEarly ?? 4,
              item.championDetails.screeningDate
            );
            const ageGroupLabel = item.ageGroupId
              ? t(`age_group_short.${item.ageGroupId}`)
              : formatCompactChildAge(ageData.effectiveAgeMonths, language);

            const dateStr =
              item.screeningDate ||
              item.championDetails.screeningDate ||
              (item.submittedAt ? item.submittedAt.split('T')[0] : '');

            const langLabel =
              item.language === 'te'
                ? 'తెలుగు'
                : item.language === 'hi'
                  ? 'हिंदी'
                  : item.language === 'ur'
                    ? 'اردو'
                    : 'English';

            return (
              <ScrollReveal key={recordId} delayMs={Math.min(idx * 45, 135)}>
                <article className="ms-card-subtle bg-white rounded-3xl p-5 sm:p-6 border border-[#FCCD9C] shadow-xs hover:border-[#1DB2C7] flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        {domain && (
                          <div className="w-11 h-11 rounded-2xl bg-[#fff1e5] text-[#006879] flex items-center justify-center shrink-0">
                            <span className="material-symbols-outlined text-xl">{domain.icon}</span>
                          </div>
                        )}
                        <div className="min-w-0">
                          <h2 className="font-display font-bold text-base sm:text-lg text-[#1b1c1c] leading-snug">
                            {areaTitle}
                          </h2>
                          <p className="text-xs text-[#556063]">
                            <span className="font-mono font-bold text-[#006879]">{recordId}</span>
                            {dateStr ? ` · ${dateStr}` : ''}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => handleDelete(recordId, e)}
                        className="ms-btn-icon w-9 h-9 rounded-full text-[#6d797d] hover:text-[#ba1a1a] hover:bg-[#fff4f2] flex items-center justify-center cursor-pointer shrink-0"
                        aria-label="Remove"
                      >
                        <span className="material-symbols-outlined text-lg">delete_outline</span>
                      </button>
                    </div>

                    {/* Clean Metadata Row */}
                    <div className="text-xs text-[#3d494c] flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span>
                        <strong>{t('history.age_label')}:</strong> {ageGroupLabel}
                      </span>
                      <span className="text-[#bcc9cc]">·</span>
                      <span>
                        <strong>{t('history.language_label')}:</strong> {langLabel}
                      </span>
                      <span className="text-[#bcc9cc]">·</span>
                      <span>
                        {t('history.answered_badge', {
                          count: Object.keys(item.domainAnswers).length,
                        })}
                      </span>
                    </div>

                    {item.oneImportantQuestion?.trim() && (
                      <p className="text-xs text-[#3d494c] bg-[#fffaf5] p-3 rounded-xl border border-[#f2dfd0] italic line-clamp-2">
                        “{item.oneImportantQuestion.trim()}”
                      </p>
                    )}
                  </div>

                  {/* Action Row */}
                  <div className="pt-3 border-t border-[#f2dfd0] flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectObservation(item, 'parent_summary')}
                      className="ms-btn-primary min-h-[42px] px-5 py-2 bg-[#006879] hover:bg-[#004e5c] text-white rounded-full text-xs sm:text-sm font-display font-semibold cursor-pointer shadow-xs flex items-center gap-1.5"
                    >
                      <span>{t('history.view_report_btn')}</span>
                      <span className="material-symbols-outlined text-base">arrow_forward</span>
                    </button>
                  </div>
                </article>
              </ScrollReveal>
            );
          })
        )}
      </div>

      {/* Back to Home */}
      <div className="pt-8">
        <button
          type="button"
          onClick={onGoHome}
          className="ms-btn-secondary min-h-[44px] px-5 py-2.5 rounded-full border border-[#bcc9cc] bg-white text-[#006879] text-xs sm:text-sm font-semibold hover:bg-[#fff1e5] cursor-pointer flex items-center gap-1.5"
        >
          <span className="material-symbols-outlined text-base">arrow_back</span>
          <span>{t('history.back_home')}</span>
        </button>
      </div>
    </main>
  );
};
