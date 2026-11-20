import React, { useState, useEffect } from 'react';
import { ObservationState } from '../types';
import { screeningService } from '../services/screeningService';
import { getDomainById } from '../data/domains';
import { calculateDevelopmentalAge } from '../utils/formatters';

interface PreviousAssessmentsScreenProps {
  onSelectObservation: (state: ObservationState, targetScreen: 'parent_summary' | 'therapist_brief' | 'review') => void;
  onStartNewObservation: () => void;
  onGoHome: () => void;
}

export const PreviousAssessmentsScreen: React.FC<PreviousAssessmentsScreenProps> = ({
  onSelectObservation,
  onStartNewObservation,
  onGoHome,
}) => {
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

  const handleDelete = (anonymousId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm(`Are you sure you want to remove assessment ${anonymousId}?`)) {
      screeningService.deleteObservation(anonymousId);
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
      setLookupMessage(`No saved assessment found with Profile ID "${searchQuery.trim()}". Check the format (e.g., MS-CH-84920).`);
    }
  };

  const filteredAssessments = assessments.filter((a) => {
    const id = a.championDetails.anonymousId.toLowerCase();
    const concern = (a.oneImportantQuestion || '').toLowerCase();
    const query = searchQuery.toLowerCase().trim();
    return id.includes(query) || concern.includes(query);
  });

  return (
    <main className="w-full max-w-4xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 pb-32 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-[#f9dec0]">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="bg-[#b1f0d2] text-[#003927] px-3 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider border border-[#69a58a]/30">
              Previous Assessments
            </span>
            <span className="text-xs font-semibold text-[#8e4e14] bg-[#ffdcc4] px-2.5 py-0.5 rounded-full">
              {assessments.length} Stored Profile{assessments.length === 1 ? '' : 's'}
            </span>
          </div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#006879] tracking-tight">
            Saved Champion Observations
          </h1>
          <p className="text-xs sm:text-sm text-[#3d494c] mt-1">
            Access previous developmental screenings, review specialist briefs, and track observational progress over time.
          </p>
        </div>

        <button
          type="button"
          onClick={onStartNewObservation}
          className="px-5 py-3 bg-[#006879] hover:bg-[#004e5c] text-white rounded-full font-display font-semibold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm transition-all active:scale-95 cursor-pointer shrink-0"
        >
          <span className="material-symbols-outlined text-base">add</span>
          <span>Start New Observation</span>
        </button>
      </div>

      {/* Profile ID Search & Lookup Bar */}
      <section className="bg-white rounded-3xl p-4 sm:p-5 border border-[#f9dec0] shadow-sm mb-6">
        <form onSubmit={handleSearchLookup} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <span className="material-symbols-outlined absolute left-3.5 top-3 text-[#6d797d] text-lg">
              search
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by Profile ID (e.g. MS-CH-84920) or concern..."
              className="w-full rounded-2xl border border-[#bcc9cc] bg-[#fff8f4] pl-10 pr-4 py-2.5 text-xs sm:text-sm text-[#1b1c1c] focus:border-[#006879] outline-none"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 bg-[#006879] hover:bg-[#004e5c] text-white rounded-2xl font-display font-semibold text-xs sm:text-sm cursor-pointer transition-all"
          >
            Lookup Profile
          </button>
        </form>

        {lookupMessage && (
          <p className="text-xs text-[#ba1a1a] mt-2 bg-[#ffdad6]/30 p-2.5 rounded-xl border border-[#ba1a1a]/30">
            {lookupMessage}
          </p>
        )}
      </section>

      {/* List of Previous Assessments */}
      <div className="space-y-4">
        {filteredAssessments.length === 0 ? (
          <div className="bg-white rounded-3xl p-8 border border-[#f9dec0] text-center space-y-3">
            <div className="w-16 h-16 rounded-full bg-[#fff1e5] text-[#006879] mx-auto flex items-center justify-center">
              <span className="material-symbols-outlined text-3xl">history_edu</span>
            </div>
            <h3 className="font-display font-bold text-lg text-[#1b1c1c]">
              No matching assessments found
            </h3>
            <p className="text-xs sm:text-sm text-[#6d797d] max-w-sm mx-auto">
              You can start a new developmental observation for your Champion or search with another Profile ID.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={onStartNewObservation}
                className="px-6 py-2.5 bg-[#006879] text-white rounded-full text-xs font-semibold hover:bg-[#004e5c]"
              >
                Start Observation
              </button>
            </div>
          </div>
        ) : (
          filteredAssessments.map((item) => {
            const ageData = calculateDevelopmentalAge(
              item.championDetails.dob,
              item.championDetails.prematurity,
              item.championDetails.weeksEarly ?? 4,
              item.championDetails.screeningDate
            );

            return (
              <div
                key={item.championDetails.anonymousId}
                className="bg-white rounded-3xl p-5 sm:p-6 border border-[#f9dec0] shadow-sm hover:border-[#20a7c1] hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  {/* Top Row: Profile ID + Status + Delete */}
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-display font-black text-lg text-[#006879] tracking-wider">
                        {item.championDetails.anonymousId}
                      </span>
                      {item.isSubmitted ? (
                        <span className="bg-[#b1f0d2]/70 text-[#003927] text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-[#69a58a]/40">
                          Intake Submitted
                        </span>
                      ) : (
                        <span className="bg-[#ffdcc4] text-[#783d01] text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                          Draft Session
                        </span>
                      )}
                      <span className="text-[11px] text-[#6d797d]">
                        {item.championDetails.screeningDate || (item.submittedAt ? item.submittedAt.split('T')[0] : 'Recent')}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => handleDelete(item.championDetails.anonymousId, e)}
                      className="p-1 text-[#6d797d] hover:text-[#ba1a1a] rounded-lg transition-colors cursor-pointer"
                      title="Remove assessment"
                    >
                      <span className="material-symbols-outlined text-base">delete_outline</span>
                    </button>
                  </div>

                  {/* Metadata Chips */}
                  <div className="flex flex-wrap items-center gap-2 mb-3 text-xs">
                    <span className="bg-[#fff1e5] text-[#783d01] font-semibold px-2.5 py-1 rounded-lg">
                      Age: {ageData.effectiveDisplay} {ageData.isPrematurityAdjusted ? '(Corrected)' : ''}
                    </span>
                    <span className="bg-[#fff1e5] text-[#3d494c] px-2.5 py-1 rounded-lg capitalize">
                      {item.championDetails.gender ? `Gender: ${item.championDetails.gender}` : 'Child'}
                    </span>
                    <span className="bg-[#fff1e5] text-[#3d494c] px-2.5 py-1 rounded-lg">
                      {item.championDetails.languages.join(', ') || 'English'}
                    </span>
                    <span className="bg-[#abedff]/25 text-[#006879] font-medium px-2.5 py-1 rounded-lg">
                      v{item.questionBankVersion || '2.1.0'}
                    </span>
                  </div>

                  {/* Domains Explored Icons */}
                  <div className="flex flex-wrap items-center gap-1.5 mb-3">
                    <span className="text-[11px] font-bold text-[#8e4e14] mr-1">Areas:</span>
                    {item.selectedDomainIds.map((dId) => {
                      const domain = getDomainById(dId);
                      if (!domain) return null;
                      return (
                        <span
                          key={domain.id}
                          className="inline-flex items-center gap-1 bg-[#fff8f4] text-[#006879] border border-[#f9dec0] px-2 py-0.5 rounded-md text-[11px] font-semibold"
                        >
                          <span className="material-symbols-outlined text-xs">{domain.icon}</span>
                          <span>{domain.title.split('&')[0]}</span>
                        </span>
                      );
                    })}
                  </div>

                  {/* Primary Concern snippet */}
                  {item.oneImportantQuestion && (
                    <div className="bg-[#fff8f4] p-3 rounded-xl border border-[#f9dec0]/60 text-xs text-[#3d494c] italic mb-4">
                      "{item.oneImportantQuestion}"
                    </div>
                  )}
                </div>

                {/* Card Actions */}
                <div className="pt-3 border-t border-[#f9dec0]/60 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] text-[#6d797d]">
                    {Object.keys(item.domainAnswers).length} observations recorded
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectObservation(item, 'therapist_brief')}
                      className="px-3 py-1.5 bg-white hover:bg-[#fff8f4] text-[#006879] border border-[#006879] rounded-xl text-xs font-semibold cursor-pointer"
                    >
                      Specialist Brief
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectObservation(item, 'parent_summary')}
                      className="px-4 py-1.5 bg-[#006879] hover:bg-[#004e5c] text-white rounded-xl text-xs font-semibold cursor-pointer shadow-xs"
                    >
                      View Parent Summary
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Return Home */}
      <div className="pt-8">
        <button
          type="button"
          onClick={onGoHome}
          className="px-5 py-2.5 rounded-full border border-[#bcc9cc] text-[#006879] text-xs font-semibold hover:bg-[#fff1e5] cursor-pointer flex items-center gap-1.5"
        >
          <span className="material-symbols-outlined text-sm">arrow_back</span>
          <span>Back to Home</span>
        </button>
      </div>
    </main>
  );
};
