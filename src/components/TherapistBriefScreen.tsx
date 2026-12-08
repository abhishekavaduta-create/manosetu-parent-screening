import React, { useMemo, useState } from 'react';
import { ObservationState } from '../types';
import { getDomainById, getEligibleQuestionsForDomain } from '../data/domains';
import { calculateDevelopmentalAge } from '../utils/formatters';
import { calculateScreeningScoringResult } from '../utils/scoringEngine';
import { generateParentOutcomeReport } from '../utils/observationInterpreter';
import { analyzeParentAdditionalObservation } from '../utils/q11Analysis';

interface TherapistBriefScreenProps {
  observationState: ObservationState;
  onUpdateTherapistNotes: (notes: string) => void;
  onBackToParentView: () => void;
}

export const TherapistBriefScreen: React.FC<TherapistBriefScreenProps> = ({
  observationState,
  onUpdateTherapistNotes,
  onBackToParentView,
}) => {
  const {
    championDetails,
    selectedDomainIds,
    domainAnswers,
    conditionalAnswers,
    oneImportantQuestion,
    therapistNotes,
  } = observationState;

  const [notes, setNotes] = useState(therapistNotes || '');
  const [savedSuccess, setSavedSuccess] = useState(false);

  const ageData = calculateDevelopmentalAge(
    championDetails.dob,
    championDetails.prematurity,
    championDetails.weeksEarly ?? 4,
    championDetails.screeningDate
  );

  const scoringResult = useMemo(
    () => observationState.scoringResult || calculateScreeningScoringResult(observationState),
    [observationState]
  );

  const formatAnswer = (q: any, val: any) => {
    if (!val) return '—';
    if (val === 'unobserved') return 'Not yet observed in daily routines (Caregiver)';
    if (Array.isArray(val)) {
      return val
        .map((v) => {
          const match = q.options?.find((o: any) => o.value === v);
          return match ? match.label : v;
        })
        .join(', ');
    }
    const match = q.options?.find((o: any) => o.value === val);
    return match ? match.label : String(val);
  };

  const handleSaveNotes = () => {
    onUpdateTherapistNotes(notes);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  const genderLabel =
    championDetails.gender === 'boy'
      ? 'Male'
      : championDetails.gender === 'girl'
        ? 'Female'
        : 'Not specified';

  return (
    <main className="w-full max-w-5xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 pb-32 animate-fadeIn print:p-0 print:m-0">
      {/* Top Clinical Header & Print Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-[#bcc9cc]/40 print:border-b-2">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="bg-[#20a7c1] text-white px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider">
              Clinical Intake Brief
            </span>
            <span className="text-xs font-semibold text-[#6d797d]">
              ManoSetu Professional Portal • Question Bank v{observationState.questionBankVersion || '2.1.0'}
            </span>
          </div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#006879] tracking-tight">
            Developmental Observation Brief
          </h1>
        </div>

        <div className="flex items-center gap-2.5 print:hidden">
          <button
            type="button"
            onClick={handlePrint}
            className="px-4 py-2 bg-white hover:bg-[#fff8f4] text-[#006879] border border-[#006879] rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
          >
            <span className="material-symbols-outlined text-sm">print</span>
            <span>Print / Export PDF</span>
          </button>

          <button
            type="button"
            onClick={onBackToParentView}
            className="px-4 py-2 bg-[#006879] hover:bg-[#004e5c] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
          >
            <span className="material-symbols-outlined text-sm">arrow_back</span>
            <span>Parent Journey View</span>
          </button>
        </div>
      </div>

      {/* Clinical Disclaimer Notice */}
      <div className="bg-[#fff1e5] p-4 rounded-xl border border-[#FCCD9C] mb-6 flex items-start gap-3 text-xs sm:text-sm text-[#783d01]">
        <span className="material-symbols-outlined text-[#8e4e14] text-xl shrink-0 mt-0.5">
          clinical_notes
        </span>
        <div>
          <strong className="font-bold">Therapist Orientation Notice: </strong>
          This document compiles structured parent-reported observations and answer-level 0–100 response scores collected via ManoSetu. No automated clinical diagnoses, severity bands, or unapproved composite clinical cutoffs have been applied. It serves as a structured observational brief for licensed multidisciplinary professionals (developmental pediatricians, SLPs, OTs, child psychologists).
        </div>
      </div>

      {/* Universal Safety Gate Alert Banner if flagged */}
      {(domainAnswers['safety_skill_loss'] === 'yes' || domainAnswers['safety_skill_loss'] === 'unsure') && (
        <div className="bg-[#fff4f2] p-4 rounded-xl border-2 border-[#ba1a1a]/40 mb-6 flex items-start gap-3 text-xs sm:text-sm text-[#93000a]">
          <span className="material-symbols-outlined text-[#ba1a1a] text-xl shrink-0 mt-0.5">
            flag
          </span>
          <div>
            <strong className="font-bold">Priority Clinical Consideration (Skill Continuity): </strong>
            Parent reported possible pause or loss of a previously established developmental skill.
            {conditionalAnswers['safety_skill_loss_detail'] && (
              <span className="block mt-1 text-[#410002]">
                <strong>Areas Noted by Caregiver: </strong>
                {Array.isArray(conditionalAnswers['safety_skill_loss_detail'])
                  ? (conditionalAnswers['safety_skill_loss_detail'] as string[]).join(', ')
                  : String(conditionalAnswers['safety_skill_loss_detail'])}
              </span>
            )}
          </div>
        </div>
      )}

      {/* Champion Demographics Summary Matrix */}
      <section className="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-[#f9dec0] mb-6">
        <h2 className="font-display font-bold text-base sm:text-lg text-[#1b1c1c] mb-4 pb-2 border-b border-[#f9dec0]/60 flex items-center gap-2">
          <span className="material-symbols-outlined text-[#20a7c1]">assignment_ind</span>
          Champion Intake Summary
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs sm:text-sm">
          <div className="p-3 bg-[#fff8f4] rounded-xl border border-[#f9dec0]/50">
            <span className="text-[#6d797d] font-medium block">Anonymous Reference</span>
            <span className="font-bold text-[#1b1c1c] text-sm sm:text-base mt-0.5 block">
              {championDetails.anonymousId || 'MS-CH-84920'}
            </span>
          </div>

          <div className="p-3 bg-[#fff8f4] rounded-xl border border-[#f9dec0]/50">
            <span className="text-[#6d797d] font-medium block">Developmental Age</span>
            <span className="font-bold text-[#006879] text-sm sm:text-base mt-0.5 block">
              {ageData.effectiveDisplay} ({ageData.effectiveAgeMonths} Mo)
            </span>
            {ageData.isPrematurityAdjusted && (
              <span className="text-[10px] text-[#2d6952] block mt-0.5 font-medium">
                Corrected (Chrono: {ageData.chronologicalDisplay})
              </span>
            )}
          </div>

          <div className="p-3 bg-[#fff8f4] rounded-xl border border-[#f9dec0]/50">
            <span className="text-[#6d797d] font-medium block">Gender & Prematurity</span>
            <span className="font-bold text-[#1b1c1c] capitalize mt-0.5 block">
              {genderLabel} • {championDetails.prematurity === 'yes'
                ? `Premature (${championDetails.weeksEarly ?? 4}w early)`
                : championDetails.prematurity === 'no'
                  ? 'Full Term'
                  : 'Not Sure'}
            </span>
          </div>

          <div className="p-3 bg-[#fff8f4] rounded-xl border border-[#f9dec0]/50">
            <span className="text-[#6d797d] font-medium block">Informant (Completed By)</span>
            <span className="font-bold text-[#1b1c1c] capitalize mt-0.5 block">
              {championDetails.completedBy}
              {championDetails.parentName ? ` (${championDetails.parentName})` : ''}
            </span>
          </div>

          <div className="p-3 bg-[#fff8f4] rounded-xl border border-[#f9dec0]/50 col-span-2">
            <span className="text-[#6d797d] font-medium block">Languages Used at Home</span>
            <span className="font-bold text-[#1b1c1c] mt-0.5 block">
              {championDetails.languages.join(', ') || 'English'}
              {championDetails.otherLanguage ? ` (${championDetails.otherLanguage})` : ''}
            </span>
          </div>

          <div className="p-3 bg-[#fff8f4] rounded-xl border border-[#f9dec0]/50 col-span-2">
            <span className="text-[#6d797d] font-medium block">Screening Context</span>
            <span className="font-bold text-[#006879] mt-0.5 block">
              {selectedDomainIds.length} Focus Areas • Bank v{observationState.questionBankVersion || '2.1.0'}
            </span>
          </div>
        </div>
      </section>

      {/* Parent's Additional Observations (Question 11) + AI Clinical Review Summary */}
      <section className="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border-2 border-[#ffab69] mb-6 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#ffab69] fill text-xl">star</span>
            <h2 className="font-display font-bold text-base sm:text-lg text-[#783d01]">
              Parent's Additional Observations (Question 11)
            </h2>
          </div>
          {oneImportantQuestion?.trim() && (
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#006879]">
              Original Text Preserved
            </span>
          )}
        </div>
        <p className="text-sm sm:text-base text-[#1b1c1c] bg-[#fff8f4] p-4 rounded-xl border border-[#ffab69]/30 italic leading-relaxed whitespace-pre-line">
          "{oneImportantQuestion?.trim() || 'No additional observation shared by parent.'}"
        </p>

        {(() => {
          const q11Analysis =
            observationState.generatedReport?.parentObservationAnalysis ||
            (oneImportantQuestion?.trim()
              ? analyzeParentAdditionalObservation({
                  observationText: oneImportantQuestion,
                  report: generateParentOutcomeReport(observationState),
                  scoringResult,
                  conditionalAnswers,
                  language: 'en',
                })
              : null);

          if (!q11Analysis || q11Analysis.status === 'skipped') return null;

          return (
            <div className="rounded-xl bg-[#f7fbfc] border border-[#1DB2C7]/35 p-4 space-y-2.5 text-xs sm:text-sm text-[#1b1c1c]">
              <p className="font-bold text-[#004e5c]">
                AI Observation Synthesis ({q11Analysis.relationshipToStructured.replace(/_/g, ' ')})
              </p>
              <p className="leading-relaxed text-[#261907]">{q11Analysis.interpretationSummary}</p>

              {q11Analysis.relevantDomains.length > 0 && (
                <p>
                  <strong className="text-[#006879]">Mapped Domains: </strong>
                  {q11Analysis.relevantDomains.map((d) => d.domainTitle).join(' · ')}
                </p>
              )}

              {q11Analysis.directObservations.length > 0 && (
                <p>
                  <strong className="text-[#006879]">Direct Behaviours Reported: </strong>
                  {q11Analysis.directObservations.join('; ')}
                </p>
              )}

              {q11Analysis.assumptionsOrGeneralConcerns.length > 0 && (
                <p>
                  <strong className="text-[#783d01]">General Worries / Questions: </strong>
                  {q11Analysis.assumptionsOrGeneralConcerns.join('; ')}
                </p>
              )}

              {q11Analysis.discrepancies.length > 0 && (
                <div className="p-3 rounded-lg bg-[#fff7ee] border border-[#F39157]/70 space-y-1">
                  <p className="font-bold text-[#b5551b]">
                    Discrepancy Flagged for Clinical Clarification (Structured Scores Unchanged):
                  </p>
                  {q11Analysis.discrepancies.map((d, idx) => (
                    <p key={idx} className="text-xs leading-relaxed">
                      {d.structuredSummary} — Parent noted: “{d.parentNoteSummary}”. {d.clarificationNote}
                    </p>
                  ))}
                </div>
              )}
            </div>
          );
        })()}
      </section>

      {/* Authorized Clinical & CDC Scoring Summary (0–100 Answer-Level Engine) */}
      <section className="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-[#1DB2C7]/40 mb-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4 pb-3 border-b border-[#FCCD9C]/60">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#1DB2C7]">analytics</span>
            <h2 className="font-display font-bold text-base sm:text-lg text-[#006879]">
              Authorized Answer-Level Scoring Summary (0–100 Engine)
            </h2>
          </div>
          <span className="text-[11px] font-bold text-[#006879] bg-[#1DB2C7]/12 px-2.5 py-1 rounded-full">
            Engine v{scoringResult.engineVersion} • {scoringResult.totalQuestionsAnswered} Scored
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-4">
          {scoringResult.safetyGateScore && (
            <div className="p-3.5 rounded-xl bg-[#fff8f4] border border-[#FCCD9C]">
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-xs font-bold text-[#783d01]">Universal Safety Gate</span>
                <span className="text-xs font-extrabold text-[#006879]">
                  {scoringResult.safetyGateScore.score} / {scoringResult.safetyGateScore.maxScore}
                </span>
              </div>
              <div className="w-full h-2 bg-[#FFF1E5] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#F39157] rounded-full"
                  style={{ width: `${scoringResult.safetyGateScore.score}%` }}
                />
              </div>
            </div>
          )}

          {scoringResult.domainSummaries.map((ds) => (
            <div
              key={ds.domainId}
              className="p-3.5 rounded-xl bg-[#fff8f4] border border-[#FCCD9C]/80"
            >
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-xs font-bold text-[#1b1c1c] truncate" title={ds.domainTitle}>
                  {ds.domainTitle}
                </span>
                <span className="text-xs font-extrabold text-[#006879] shrink-0">
                  {ds.averageScore !== null ? `${ds.averageScore} / 100` : '—'}
                </span>
              </div>
              <div className="w-full h-2 bg-[#FFF1E5] rounded-full overflow-hidden mb-1">
                <div
                  className="h-full bg-gradient-to-r from-[#1DB2C7] to-[#7DC7AB] rounded-full"
                  style={{ width: `${ds.averageScore ?? 0}%` }}
                />
              </div>
              <span className="text-[10px] text-[#6d797d]">
                {ds.answeredCount} of {ds.totalEligibleQuestions} items scored
              </span>
            </div>
          ))}
        </div>

        <p className="text-[11px] text-[#783d01] bg-[#fff1e5] px-3.5 py-2.5 rounded-xl border border-[#FCCD9C]">
          <strong>Clinical Governance:</strong> Overall cross-domain composite scoring and clinical cutoff bands are intentionally marked <em>Pending Clinical Approval</em> (<code>overallScore: null</code>) until formally ratified by the clinical advisory board.
        </p>
      </section>

      {/* Structured Domain Observation Matrix (Only Parent-Selected Domains & Age-Eligible) */}
      <section className="space-y-6 mb-8">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-bold text-xl text-[#1b1c1c]">
            Structured Domain Observations (Age-Matched)
          </h2>
          <span className="text-xs font-semibold text-[#6d797d]">
            Showing {selectedDomainIds.length} requested area{selectedDomainIds.length > 1 ? 's' : ''}
          </span>
        </div>

        <div className="space-y-5">
          {selectedDomainIds.map((domainId) => {
            const domain = getDomainById(domainId);
            if (!domain) return null;

            const eligibleQuestions = getEligibleQuestionsForDomain(
              domain.id,
              ageData.effectiveAgeMonths,
              observationState.ageGroupId
            );

            return (
              <div
                key={domain.id}
                className="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-[#f9dec0]"
              >
                {/* Domain Title Header */}
                <div className="flex items-center justify-between gap-3 mb-4 pb-3 border-b border-[#f9dec0]/60">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-[#fff1e5] text-[#006879] flex items-center justify-center shrink-0">
                      <span className="material-symbols-outlined text-2xl">
                        {domain.icon}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-lg text-[#006879]">
                        {domain.title}
                      </h3>
                      <p className="text-xs text-[#6d797d]">{domain.subtitle}</p>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-[#006879] bg-[#abedff]/20 px-2.5 py-1 rounded-md">
                    {eligibleQuestions.length} Eligible Items
                  </span>
                </div>

                {/* Table / Structured list of items */}
                <div className="divide-y divide-[#f9dec0]/50">
                  {eligibleQuestions.map((q, idx) => {
                    const ans = domainAnswers[q.id];
                    const ansFormatted = formatAnswer(q, ans);
                    const isUnobserved = ans === 'unobserved';

                    return (
                      <div key={q.id} className="py-3.5 first:pt-0 last:pb-0">
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                          <div className="sm:w-3/5">
                            <span className="text-xs font-bold text-[#8e4e14] block mb-0.5">
                              Item {idx + 1}: {q.title}
                            </span>
                            {q.everydayBehaviour && (
                              <p className="text-xs text-[#3d494c] leading-normal mb-1">
                                <span className="font-semibold text-[#6d797d]">Behavioral Intent: </span>
                                {q.everydayBehaviour}
                              </p>
                            )}
                            {q.professionalUtility && (
                              <p className="text-[11px] text-[#6d797d] italic">
                                <strong>Clinical Utility: </strong> {q.professionalUtility}
                              </p>
                            )}
                          </div>

                          <div className="sm:w-2/5 sm:text-right">
                            <span className="text-xs text-[#6d797d] block">Parent Observation</span>
                            <span className={`font-display font-bold text-sm ${
                              isUnobserved ? 'text-[#783d01]' : 'text-[#006879]'
                            }`}>
                              {ansFormatted}
                            </span>
                            <div className="flex flex-wrap sm:justify-end items-center gap-1.5 mt-1">
                              {scoringResult.answerScores[q.id] && (
                                <span className="text-[10px] text-[#006879] bg-[#1DB2C7]/15 border border-[#1DB2C7]/30 px-2 py-0.5 rounded-full font-bold">
                                  Score: {scoringResult.answerScores[q.id].score} / {scoringResult.answerScores[q.id].maxScore}
                                </span>
                              )}
                              {q.clinicalApprovalStatus && (
                                <span className="text-[10px] text-[#003927] bg-[#b1f0d2] px-2 py-0.5 rounded-full inline-block font-semibold">
                                  {q.clinicalApprovalStatus === 'approved' ? 'Validated' : 'Pending Review'}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Conditional Details if recorded */}
                        {q.conditionalFollowUp &&
                          conditionalAnswers[q.conditionalFollowUp.questionId] && (
                            <div className="mt-2.5 p-2.5 bg-[#fff8f4] rounded-lg border border-[#f9dec0]/60 text-xs">
                              <span className="font-bold text-[#783d01]">
                                Follow-up Specifics:{' '}
                              </span>
                              <span className="text-[#3d494c]">
                                {formatAnswer(
                                  q.conditionalFollowUp,
                                  conditionalAnswers[q.conditionalFollowUp.questionId]
                                )}
                              </span>
                            </div>
                          )}

                        {conditionalAnswers[`${q.id}_other_note`] && (
                          <div className="mt-2.5 p-2.5 bg-[#fff8f4] rounded-lg border border-[#f9dec0]/60 text-xs">
                            <span className="font-bold text-[#783d01]">
                              Parent Note:{' '}
                            </span>
                            <span className="text-[#3d494c]">
                              {String(conditionalAnswers[`${q.id}_other_note`])}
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

      {/* Therapist Scratchpad & Clinical Action Section */}
      <section className="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-[#20a7c1]/40 mb-8 print:border-2">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#006879]">edit_note</span>
            <h3 className="font-display font-bold text-base sm:text-lg text-[#1b1c1c]">
              Therapist Review Notes &amp; Action Plan
            </h3>
          </div>
          {savedSuccess && (
            <span className="text-xs font-bold text-[#003927] bg-[#b1f0d2] px-2.5 py-1 rounded-full animate-fadeIn">
              Notes Saved!
            </span>
          )}
        </div>

        <textarea
          rows={4}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Record clinical impressions, recommendations for video/in-person consultation, parent guidance points, or follow-up milestones..."
          className="w-full rounded-xl border border-[#bcc9cc] bg-[#fff8f4] p-3.5 text-sm text-[#1b1c1c] leading-relaxed focus:border-[#006879] focus:ring-1 focus:ring-[#006879] outline-none"
        />

        <div className="flex justify-end gap-3 mt-3 print:hidden">
          <button
            type="button"
            onClick={handleSaveNotes}
            className="px-5 py-2 rounded-full bg-[#20a7c1] hover:bg-[#006879] text-white font-display font-semibold text-xs transition-all cursor-pointer shadow-sm"
          >
            Save Clinical Notes
          </button>
        </div>
      </section>

      {/* Return Action */}
      <div className="flex justify-between items-center print:hidden">
        <button
          type="button"
          onClick={onBackToParentView}
          className="px-6 py-3 rounded-full bg-[#006879] text-white font-display font-semibold text-sm hover:bg-[#004e5c] transition-all flex items-center gap-2 shadow-sm cursor-pointer"
        >
          <span className="material-symbols-outlined text-base">arrow_back</span>
          <span>Back to Observation Journey</span>
        </button>
      </div>
    </main>
  );
};
