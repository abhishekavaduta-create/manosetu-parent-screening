import React, { useEffect, useState } from 'react';
import { ArrowRight, History, Plus, Search, Trash2 } from 'lucide-react';
import { ObservationState } from '../../types';
import { screeningService } from '../../services/screeningService';
import { getDomainById } from '../../data/domains';
import { calculateDevelopmentalAge, formatCompactChildAge } from '../../utils/formatters';
import { useLanguage } from '../../i18n/LanguageContext';
import { isStandaloneHtmlMode } from '../../utils/runtimeEnv';
import { MobileDomainIcon } from '../utils/mobileIcons';

interface MobileHistoryScreenProps {
  onSelectObservation: (
    state: ObservationState,
    targetScreen: 'parent_summary' | 'review'
  ) => void;
  onStartNewObservation: () => void;
}

/**
 * Previous Assessments screen optimized for mobile smartphones (320px–430px).
 * Uses inline 2-tap delete confirmation instead of native window.confirm.
 */
export const MobileHistoryScreen: React.FC<MobileHistoryScreenProps> = ({
  onSelectObservation,
  onStartNewObservation,
}) => {
  const { t, language } = useLanguage();
  const [assessments, setAssessments] = useState<ObservationState[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const loadList = () => {
    setAssessments(screeningService.getSavedObservations());
  };

  useEffect(() => {
    loadList();
  }, []);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setLookupError(null);
    const found = await screeningService.getObservationById(searchQuery.trim());
    if (found) {
      onSelectObservation(found, 'parent_summary');
    } else {
      setLookupError(t('history.not_found', { query: searchQuery.trim() }));
    }
  };

  const handleConfirmDelete = (id: string) => {
    screeningService.deleteObservation(id);
    setPendingDeleteId(null);
    loadList();
  };

  const filtered = assessments.filter((a) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    const screenId = (a.screeningId || '').toLowerCase();
    const profileId = a.championDetails.anonymousId.toLowerCase();
    const childName = (a.championDetails.childName || '').toLowerCase();
    const areaIds =
      a.selectedDomainIds.length > 0
        ? a.selectedDomainIds
        : a.selectedDomainId
          ? [a.selectedDomainId]
          : [];
    const areaMatch = areaIds.some((id) => {
      const title = (getDomainById(id)?.title || '').toLowerCase();
      return id.toLowerCase().includes(q) || title.includes(q);
    });
    return screenId.includes(q) || profileId.includes(q) || childName.includes(q) || areaMatch;
  });

  return (
    <main
      data-testid="mobile-history-screen"
      className="flex-1 w-full max-w-[430px] mx-auto px-3.5 pt-4 pb-24 mobile-enter"
    >
      {/* Compact Header */}
      <div className="flex items-center justify-between gap-2 mb-3.5">
        <div className="min-w-0">
          <p className="text-[11px] font-bold text-[#006879]">
            {t('history.count_label', { count: assessments.length })}
          </p>
          <h1 className="font-display font-extrabold text-xl text-[#1b1c1c] leading-snug truncate">
            {t('history.title')}
          </h1>
        </div>

        <button
          type="button"
          data-testid="mobile-history-new-btn"
          onClick={onStartNewObservation}
          className="mobile-tap min-h-[40px] px-3.5 py-2 rounded-full bg-[#006879] text-white font-display font-bold text-xs inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>{language === 'te' ? 'కొత్త స్క్రీనింగ్' : 'New'}</span>
        </button>
      </div>

      {isStandaloneHtmlMode() && (
        <p className="mb-3 rounded-xl bg-[#fffaf5] border border-[#FCCD9C] px-3 py-2 text-[11.5px] text-[#783d01] leading-snug">
          {t('standalone.storage_notice')}
        </p>
      )}

      {/* Search / Screening ID Lookup */}
      <form onSubmit={handleLookup} className="mb-3.5 flex gap-1.5">
        <div className="relative flex-1 min-w-0">
          <Search className="w-4 h-4 text-[#6d797d] absolute left-3 top-3.5" aria-hidden="true" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setLookupError(null);
              setSearchQuery(e.target.value);
            }}
            placeholder={t('history.search_placeholder')}
            className="w-full min-h-[44px] rounded-xl border border-[#bcc9cc] bg-white pl-9 pr-3 py-2 text-base text-[#1b1c1c] outline-none focus:border-[#006879]"
          />
        </div>
        <button
          type="submit"
          className="mobile-tap min-h-[44px] px-3.5 rounded-xl bg-[#006879] text-white font-display font-bold text-xs cursor-pointer whitespace-nowrap shrink-0"
        >
          {t('history.lookup_btn')}
        </button>
      </form>

      {lookupError && (
        <p className="mb-3 text-xs text-[#93000a] bg-[#fff4f2] p-2.5 rounded-xl border border-[#ba1a1a]/30">
          {lookupError}
        </p>
      )}

      {/* Saved Screenings List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="bg-white rounded-2xl p-6 border border-[#EFE2D3] text-center space-y-2.5">
            <div className="w-12 h-12 rounded-full bg-[#fff1e5] text-[#006879] mx-auto flex items-center justify-center">
              <History className="w-6 h-6" aria-hidden="true" />
            </div>
            <h2 className="font-display font-bold text-base text-[#1b1c1c]">
              {t('history.empty_title')}
            </h2>
            <p className="text-xs text-[#556063] leading-relaxed">{t('history.empty_desc')}</p>
            <button
              type="button"
              onClick={onStartNewObservation}
              className="mobile-tap mt-1 min-h-[44px] px-5 py-2 rounded-full bg-[#006879] text-white font-display font-bold text-xs cursor-pointer"
            >
              {t('history.start_new_btn')}
            </button>
          </div>
        ) : (
          filtered.map((item) => {
            const recordId = item.screeningId || item.championDetails.anonymousId;
            const areaIds =
              item.selectedDomainIds.length > 0
                ? item.selectedDomainIds
                : item.selectedDomainId
                  ? [item.selectedDomainId]
                  : [];
            const primaryAreaId = areaIds[0];
            const domain = primaryAreaId ? getDomainById(primaryAreaId) : undefined;
            const areaTitle = primaryAreaId
              ? t(`domain.${primaryAreaId}`) !== `domain.${primaryAreaId}`
                ? t(`domain.${primaryAreaId}`)
                : domain?.title || primaryAreaId
              : '';
            const ageData = calculateDevelopmentalAge(
              item.championDetails.dob,
              item.championDetails.prematurity,
              item.championDetails.weeksEarly ?? 4,
              item.championDetails.screeningDate
            );
            const ageLabel = item.ageGroupId
              ? t(`age_group_short.${item.ageGroupId}`)
              : formatCompactChildAge(ageData.effectiveAgeMonths, language);
            const dateStr =
              item.screeningDate ||
              item.championDetails.screeningDate ||
              (item.submittedAt ? item.submittedAt.split('T')[0] : '');
            const savedScore = item.generatedReport?.summaryScore;

            return (
              <article
                key={recordId}
                className="bg-white rounded-2xl p-3.5 border border-[#EFE2D3] shadow-[0_2px_12px_rgba(29,178,199,0.05)] space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {primaryAreaId && (
                      <span className="w-9 h-9 rounded-xl bg-[#fff1e5] text-[#006879] flex items-center justify-center shrink-0">
                        <MobileDomainIcon domainId={primaryAreaId} className="w-4.5 h-4.5" />
                      </span>
                    )}
                    <div className="min-w-0">
                      <h2 className="font-display font-bold text-sm text-[#1b1c1c] leading-snug truncate">
                        {areaTitle}
                      </h2>
                      <p className="text-[11px] text-[#556063] tabular-nums truncate">
                        <span className="font-mono font-bold text-[#006879]">{recordId}</span>
                        {dateStr ? ` · ${dateStr}` : ''}
                      </p>
                    </div>
                  </div>

                  {typeof savedScore === 'number' && (
                    <span className="font-display font-extrabold text-sm text-[#006879] whitespace-nowrap tabular-nums shrink-0">
                      {savedScore} / 100
                    </span>
                  )}
                </div>

                <div className="text-[11.5px] text-[#4e5b5e] flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <span>{ageLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {t('history.answered_badge', {
                      count: Object.keys(item.domainAnswers).length,
                    })}
                  </span>
                </div>

                {pendingDeleteId === recordId ? (
                  <div className="pt-2 border-t border-[#f2dfd0] flex items-center justify-between gap-2 text-xs">
                    <span className="text-[#93000a] font-semibold">
                      {language === 'te' ? 'తొలగించాలా?' : 'Delete record?'}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setPendingDeleteId(null)}
                        className="min-h-[34px] px-3 rounded-full border border-[#bcc9cc] text-[#4e5b5e] font-semibold cursor-pointer"
                      >
                        {language === 'te' ? 'రద్దు' : 'Cancel'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleConfirmDelete(recordId)}
                        className="min-h-[34px] px-3 rounded-full bg-[#ba1a1a] text-white font-bold cursor-pointer"
                      >
                        {language === 'te' ? 'తొలగించు' : 'Delete'}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="pt-2 border-t border-[#f2dfd0] flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setPendingDeleteId(recordId)}
                      aria-label={`Remove ${recordId}`}
                      className="mobile-tap w-9 h-9 rounded-full text-[#6d797d] hover:text-[#ba1a1a] flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={() => onSelectObservation(item, 'parent_summary')}
                      className="mobile-tap min-h-[40px] px-4 py-1.5 rounded-full bg-[#006879] text-white font-display font-bold text-xs inline-flex items-center gap-1 cursor-pointer"
                    >
                      <span>{t('history.view_report_btn')}</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                )}
              </article>
            );
          })
        )}
      </div>
    </main>
  );
};
