import React, { useState, useEffect } from 'react';
import { ObservationState, DomainId, CdcReferralSlip } from '../types';
import { generateParentOutcomeReport, ParentOutcomeReport } from '../utils/observationInterpreter';
import { WhatsAppDeliveryModal } from './WhatsAppDeliveryModal';
import { CdcReferralModal } from './CdcReferralModal';
import { generateAiParentReport, generateSafeDeterministicReport, AiParentReport } from '../services/aiReportService';

interface ParentSummaryScreenProps {
  observationState: ObservationState;
  onGoHome: () => void;
  onViewTherapistBrief: () => void;
  onViewTherapistProcess: () => void;
}

export const ParentSummaryScreen: React.FC<ParentSummaryScreenProps> = ({
  observationState,
  onGoHome,
  onViewTherapistBrief,
  onViewTherapistProcess,
}) => {
  const [showWhatsAppModal, setShowWhatsAppModal] = useState(false);
  const [showCdcModal, setShowCdcModal] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeViewTab, setActiveViewTab] = useState<'ai_guide' | 'clinical_detail'>('ai_guide');
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'strengths' | 'discussion' | 'unobserved'>('all');
  const [referralSlip, setReferralSlip] = useState<CdcReferralSlip | null>(observationState.cdcReferral || null);

  const report: ParentOutcomeReport = generateParentOutcomeReport(observationState);

  // Initialize with safe deterministic report immediately, then enhance with AI if server proxy is available
  const [aiReport, setAiReport] = useState<AiParentReport>(() => generateSafeDeterministicReport(report));
  const [isAiLoading, setIsAiLoading] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;
    setIsAiLoading(true);

    generateAiParentReport(report)
      .then((res) => {
        if (isMounted) {
          setAiReport(res);
          setIsAiLoading(false);
        }
      })
      .catch(() => {
        if (isMounted) {
          setAiReport(generateSafeDeterministicReport(report));
          setIsAiLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [report.profileId, report.totalAnsweredQuestions]);

  const handleCopyId = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(report.profileId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <main className="w-full max-w-4xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 pb-32 animate-fadeIn print:p-0 print:m-0">
      {/* Top Banner & Non-Diagnostic Clinical Safety Callout */}
      <div className="mb-6 pb-4 border-b border-[#f9dec0] flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="bg-[#b1f0d2] text-[#003927] px-3 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider border border-[#69a58a]/30">
              Observational Summary
            </span>
            <span className="text-xs font-semibold text-[#8e4e14] bg-[#ffdcc4] px-2.5 py-0.5 rounded-full">
              Question Bank {report.questionBankVersion}
            </span>
          </div>
          <h1 className="font-display font-bold text-2xl sm:text-3xl text-[#006879] tracking-tight">
            Champion Developmental Summary
          </h1>
          <p className="text-xs sm:text-sm text-[#3d494c] mt-1">
            Empowering parents with gentle, observation-led developmental understanding.
          </p>
        </div>

        {/* Action Toolbar */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handlePrint}
            className="px-3.5 py-2 bg-white hover:bg-[#fff8f4] text-[#006879] border border-[#006879] rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
            title="Print or export as PDF"
          >
            <span className="material-symbols-outlined text-base">print</span>
            <span className="hidden sm:inline">Print / PDF</span>
          </button>

          <button
            type="button"
            onClick={() => setShowWhatsAppModal(true)}
            className="px-3.5 py-2 bg-[#25D366] hover:bg-[#20ba59] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
          >
            <span className="material-symbols-outlined text-base">share</span>
            <span>WhatsApp</span>
          </button>

          <button
            type="button"
            onClick={onViewTherapistBrief}
            className="px-3.5 py-2 bg-[#006879] hover:bg-[#004e5c] text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
          >
            <span className="material-symbols-outlined text-base">clinical_notes</span>
            <span>Specialist View</span>
          </button>
        </div>
      </div>

      {/* Reassurance Disclaimer Callout */}
      <div className="bg-[#fff1e5] border border-[#ffab69] rounded-2xl p-4 sm:p-5 mb-6 flex items-start gap-3.5">
        <div className="w-9 h-9 rounded-full bg-[#ffab69]/30 text-[#783d01] flex items-center justify-center shrink-0 mt-0.5">
          <span className="material-symbols-outlined text-xl">info</span>
        </div>
        <div className="text-xs sm:text-sm text-[#3d494c] leading-relaxed">
          <p className="font-bold text-[#783d01] mb-1">
            Parent-Facing Observational Summary (Non-Diagnostic)
          </p>
          <p>
            This summary reflects your observations during daily routines at home. ManoSetu never computes automated diagnostic labels or risk categories. Qualified developmental professionals use these structured notes to prepare supportive, child-centered guidance.
          </p>
        </div>
      </div>

      {/* Champion Metadata Hero Card */}
      <section className="bg-gradient-to-br from-[#006879] to-[#004e5c] text-white rounded-3xl p-5 sm:p-7 shadow-lg mb-8 relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#abedff] bg-white/10 px-2.5 py-0.5 rounded-full">
                Profile ID
              </span>
              <span className="text-xs font-bold text-[#b1f0d2] bg-white/10 px-2.5 py-0.5 rounded-full">
                Status: Under Professional Review
              </span>
            </div>
            <div className="flex items-center gap-3">
              <h2 className="font-display font-black text-2xl sm:text-3xl tracking-widest text-white">
                {report.profileId}
              </h2>
              <button
                type="button"
                onClick={handleCopyId}
                className="p-1.5 bg-white/10 hover:bg-white/20 rounded-lg text-white text-xs flex items-center gap-1 cursor-pointer transition-colors"
                title="Copy Profile ID"
              >
                <span className="material-symbols-outlined text-sm">
                  {copied ? 'check' : 'content_copy'}
                </span>
                <span className="text-[10px]">{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>

          <div className="text-left sm:text-right">
            <span className="text-xs text-[#abedff] block">Screening Date</span>
            <span className="font-bold text-sm text-white">{report.screeningDate}</span>
          </div>
        </div>

        {/* 4-Stat Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs pt-4 border-t border-white/15">
          <div className="bg-white/10 rounded-xl p-3">
            <span className="text-[#abedff] block text-[10px] font-semibold uppercase">
              Developmental Age
            </span>
            <span className="font-bold text-white text-sm mt-0.5 block">
              {report.childAgeDisplay}
            </span>
            {report.isPrematurityAdjusted && (
              <span className="text-[10px] text-[#b1f0d2] block mt-0.5 font-medium">
                Corrected for Prematurity
              </span>
            )}
          </div>

          <div className="bg-white/10 rounded-xl p-3">
            <span className="text-[#abedff] block text-[10px] font-semibold uppercase">
              Gender & Languages
            </span>
            <span className="font-bold text-white text-sm mt-0.5 block truncate" title={report.languagesDisplay}>
              {report.genderDisplay} • {report.languagesDisplay}
            </span>
          </div>

          <div className="bg-white/10 rounded-xl p-3">
            <span className="text-[#abedff] block text-[10px] font-semibold uppercase">
              Areas Explored
            </span>
            <span className="font-bold text-white text-sm mt-0.5 block">
              {report.domainsExplored.length} Functional Domains
            </span>
          </div>

          <div className="bg-white/10 rounded-xl p-3">
            <span className="text-[#abedff] block text-[10px] font-semibold uppercase">
              Observations Logged
            </span>
            <span className="font-bold text-white text-sm mt-0.5 block">
              {report.totalAnsweredQuestions} Total Questions
            </span>
          </div>
        </div>

        {report.prematurityNote && (
          <div className="mt-4 pt-3 border-t border-white/10 text-xs text-[#b1f0d2] flex items-center gap-2">
            <span className="material-symbols-outlined text-sm">schedule</span>
            <span>{report.prematurityNote}</span>
          </div>
        )}
      </section>

      {/* Safety Gate Alert if present */}
      {report.hasSafetySkillLoss && report.safetyAlertDetails && (
        <section className="bg-white rounded-3xl p-5 sm:p-6 border-2 border-[#ba1a1a] shadow-sm mb-8 animate-fadeIn">
          <div className="flex items-center gap-3 mb-2 text-[#ba1a1a]">
            <span className="material-symbols-outlined text-2xl font-bold">priority_high</span>
            <div>
              <h3 className="font-display font-bold text-base text-[#ba1a1a]">
                Priority Focus: Skill Change Reported
              </h3>
              <p className="text-xs text-[#3d494c]">
                Clinical review priority will be assigned to evaluate skill continuity.
              </p>
            </div>
          </div>
          <div className="bg-[#fff8f4] p-4 rounded-xl border border-[#ba1a1a]/30 mt-3 text-xs sm:text-sm text-[#1b1c1c] space-y-2">
            <p className="font-semibold text-[#8e4e14]">
              {report.safetyAlertDetails.lossReported}
            </p>
            {report.safetyAlertDetails.affectedAreas.length > 0 && (
              <p className="text-xs text-[#3d494c]">
                <strong>Reported areas: </strong>
                {report.safetyAlertDetails.affectedAreas.join(', ')}
              </p>
            )}
            <p className="text-xs text-[#6d797d]">
              Our intake specialist prioritizes evaluations when developmental pauses or regressions are reported to ensure early support.
            </p>
          </div>
        </section>
      )}

      {/* Primary Concern Highlight */}
      <section className="bg-white border-2 border-[#ffab69] rounded-3xl p-5 sm:p-6 shadow-sm mb-8 relative">
        <div className="flex items-center gap-2.5 mb-2">
          <div className="w-8 h-8 rounded-full bg-[#ffab69]/20 text-[#783d01] flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-lg fill">star</span>
          </div>
          <div>
            <h3 className="font-display font-bold text-base text-[#783d01]">
              Your Primary Focus & Concern
            </h3>
            <span className="text-xs text-[#6d797d]">
              Directly routed to the reviewing clinician
            </span>
          </div>
        </div>

        <p className="text-sm sm:text-base text-[#1b1c1c] italic bg-[#fff8f4] p-4 rounded-xl border border-[#ffab69]/30 leading-relaxed mt-3">
          "{report.primaryConcern.question || 'No specific note added.'}"
        </p>
        <p className="text-xs text-[#783d01] mt-2.5 flex items-center gap-1.5">
          <span className="material-symbols-outlined text-sm">support_agent</span>
          <span>{report.primaryConcern.therapistPerspective}</span>
        </p>
      </section>

      {/* View Mode Switcher: AI Parent Guide vs Clinical Breakdown */}
      <div className="flex items-center justify-between gap-3 mb-6 p-1.5 bg-[#fff8f4] border border-[#f9dec0] rounded-2xl print:hidden">
        <button
          type="button"
          onClick={() => setActiveViewTab('ai_guide')}
          className={`flex-1 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
            activeViewTab === 'ai_guide'
              ? 'bg-[#006879] text-white shadow-sm'
              : 'text-[#3d494c] hover:bg-white/60'
          }`}
        >
          <span className="material-symbols-outlined text-base">auto_awesome</span>
          <span>AI Parent Guide & Home Activities</span>
          {aiReport.isAiGenerated && (
            <span className="text-[10px] bg-white/20 px-2 py-0.5 rounded-full font-normal hidden sm:inline">
              Gemini AI
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveViewTab('clinical_detail')}
          className={`flex-1 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
            activeViewTab === 'clinical_detail'
              ? 'bg-[#006879] text-white shadow-sm'
              : 'text-[#3d494c] hover:bg-white/60'
          }`}
        >
          <span className="material-symbols-outlined text-base">clinical_notes</span>
          <span>Detailed Observational Breakdown</span>
        </button>
      </div>

      {/* CDC Referral Action Banner */}
      <section className="bg-gradient-to-r from-[#abedff]/40 via-[#b1f0d2]/30 to-[#ffe4c6]/40 border border-[#20a7c1]/40 rounded-3xl p-5 sm:p-6 mb-8 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-[#006879] text-white flex items-center justify-center shrink-0 shadow-xs">
              <span className="material-symbols-outlined text-2xl">local_hospital</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] uppercase font-bold text-[#006879] tracking-wider">
                  Specialist Consultation Pathway
                </span>
                {referralSlip && (
                  <span className="text-[10px] uppercase font-bold text-[#003927] bg-[#b1f0d2] px-2 py-0.5 rounded-full">
                    Referral Active ({referralSlip.referralId})
                  </span>
                )}
              </div>
              <h3 className="font-display font-bold text-base sm:text-lg text-[#1b1c1c]">
                Explore Child Development Centre Referral (Demo)
              </h3>
              <p className="text-xs sm:text-sm text-[#3d494c] mt-0.5 leading-relaxed">
                {report.hasSafetySkillLoss || report.discussionAreas.length > 0
                  ? 'Based on your observations, a friendly multidisciplinary evaluation with a developmental pediatrician or therapist is recommended.'
                  : 'No discussion signals were identified in the answers provided. This does not rule out a developmental concern. You can discuss your observations with a qualified professional.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowCdcModal(true)}
            className="px-5 py-3 bg-[#006879] hover:bg-[#004e5c] text-white rounded-full font-bold text-xs sm:text-sm shadow-md shrink-0 flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95"
          >
            <span className="material-symbols-outlined text-base">share_location</span>
            <span>{referralSlip ? 'View Referral Voucher' : 'Discover CDCs & Generate Referral Slip'}</span>
          </button>
        </div>
      </section>

      {/* TAB 1: AI PARENT GUIDE VIEW */}
      {activeViewTab === 'ai_guide' && (
        <div className="space-y-8 animate-fadeIn">
          {/* Executive Summary Card */}
          <section className="bg-white rounded-3xl p-6 sm:p-8 border border-[#f9dec0] shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-xl bg-[#abedff] text-[#006879] flex items-center justify-center">
                  <span className="material-symbols-outlined text-lg">sentiment_satisfied</span>
                </span>
                <h3 className="font-display font-bold text-lg text-[#006879]">
                  Parent Summary & Guidance
                </h3>
              </div>
              <span className="text-[11px] font-bold text-[#783d01] bg-[#fff1e5] px-2.5 py-1 rounded-full border border-[#f9dec0]">
                {aiReport.isAiGenerated ? 'AI-Assisted Explanation' : 'Deterministic Clinical Template'}
              </span>
            </div>

            <p className="text-sm sm:text-base text-[#1b1c1c] leading-relaxed">
              {aiReport.executiveSummary}
            </p>
          </section>

          {/* Celebrated Strengths */}
          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-xl bg-[#b1f0d2] text-[#003927] flex items-center justify-center font-bold">
                <span className="material-symbols-outlined text-lg">thumb_up</span>
              </span>
              <div>
                <h3 className="font-display font-bold text-lg text-[#003927]">
                  What Your Champion Is Doing Well
                </h3>
                <p className="text-xs text-[#3d494c]">
                  Healthy milestones and skills observed during everyday family routines.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {aiReport.celebratedStrengths.map((s, idx) => (
                <div key={idx} className="bg-white p-5 rounded-2xl border border-[#b1f0d2] shadow-xs space-y-2">
                  <span className="text-[11px] uppercase tracking-wider font-bold text-[#006879] bg-[#abedff]/20 px-2.5 py-0.5 rounded-full inline-block">
                    {s.domainTitle}
                  </span>
                  <h4 className="font-display font-bold text-sm sm:text-base text-[#1b1c1c]">
                    {s.title}
                  </h4>
                  <p className="text-xs text-[#3d494c] leading-relaxed">
                    <strong>Reported: </strong>{s.observation}
                  </p>
                  <p className="text-xs text-[#003927] bg-[#b1f0d2]/20 p-2.5 rounded-xl border border-[#69a58a]/20">
                    💡 <em>{s.everydayStrength}</em>
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Areas to Explore Gently */}
          {aiReport.areasToExploreGently.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-xl bg-[#ffdcc4] text-[#783d01] flex items-center justify-center font-bold">
                  <span className="material-symbols-outlined text-lg">lightbulb</span>
                </span>
                <div>
                  <h3 className="font-display font-bold text-lg text-[#783d01]">
                    Everyday Moments to Explore Gently
                  </h3>
                  <p className="text-xs text-[#3d494c]">
                    Skills that are emerging or where your child may appreciate extra play support.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {aiReport.areasToExploreGently.map((area, idx) => (
                  <div key={idx} className="bg-white p-5 rounded-2xl border border-[#ffdcc4] shadow-xs space-y-2">
                    <span className="text-[11px] uppercase tracking-wider font-bold text-[#8e4e14] bg-[#ffdcc4]/50 px-2.5 py-0.5 rounded-full inline-block">
                      {area.domainTitle}
                    </span>
                    <h4 className="font-display font-bold text-sm sm:text-base text-[#1b1c1c]">
                      {area.title}
                    </h4>
                    <p className="text-xs text-[#3d494c] leading-relaxed">
                      {area.supportiveContext}
                    </p>
                    <p className="text-xs text-[#783d01] bg-[#fff1e5] p-2.5 rounded-xl border border-[#ffab69]/30">
                      🔍 <strong>What to notice: </strong>{area.whatParentsCanNotice}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Practical Home Activities */}
          <section className="bg-white rounded-3xl p-6 sm:p-8 border border-[#f9dec0] shadow-sm space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-xl bg-[#abedff] text-[#006879] flex items-center justify-center">
                <span className="material-symbols-outlined text-lg">sports_esports</span>
              </span>
              <div>
                <h3 className="font-display font-bold text-lg text-[#006879]">
                  Fun Home Activities for Everyday Routines
                </h3>
                <p className="text-xs text-[#3d494c]">
                  Simple, developmentally enriching ideas designed for Indian households.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              {aiReport.practicalHomeActivities.map((act, idx) => (
                <div key={idx} className="p-4 rounded-2xl bg-[#fff8f4] border border-[#f9dec0] space-y-2 flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#006879] bg-[#abedff]/30 px-2 py-0.5 rounded-md inline-block mb-1">
                      {act.targetDomain}
                    </span>
                    <h4 className="font-display font-bold text-sm text-[#1b1c1c] leading-snug">
                      {act.title}
                    </h4>
                    <p className="text-xs text-[#3d494c] mt-2 leading-relaxed">
                      {act.ageAppropriateActivity}
                    </p>
                  </div>
                  <div className="pt-2 border-t border-[#f9dec0]/60 space-y-1 text-[11px]">
                    <div className="text-[#006879] font-semibold">✨ {act.whyItHelps}</div>
                    <div className="text-gray-500">📦 Needs: {act.householdItemsNeeded}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Questions to Ask Doctor or CDC Specialist */}
          <section className="bg-[#fff8f4] rounded-3xl p-6 border border-[#f9dec0] space-y-3">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-xl text-[#006879]">help_outline</span>
              <h3 className="font-display font-bold text-base text-[#006879]">
                Questions You Can Ask Your Pediatrician or CDC Specialist
              </h3>
            </div>
            <ul className="text-xs sm:text-sm text-gray-700 space-y-2 list-disc list-inside">
              {aiReport.questionsForSpecialist.map((q, i) => (
                <li key={i} className="leading-relaxed">{q}</li>
              ))}
            </ul>
          </section>
        </div>
      )}

      {/* TAB 2: DETAILED OBSERVATIONAL BREAKDOWN VIEW */}
      {activeViewTab === 'clinical_detail' && (
        <div className="animate-fadeIn space-y-6">
          {/* Summary Filter Tabs */}
          <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-1 print:hidden">
            {[
              { id: 'all', label: `All Observations (${report.totalAnsweredQuestions})` },
              { id: 'strengths', label: `Observed Strengths (${report.strengths.length})`, icon: 'thumb_up' },
              { id: 'discussion', label: `Topics for Discussion (${report.discussionAreas.length})`, icon: 'lightbulb' },
              { id: 'unobserved', label: `Not Yet Observed (${report.unobservedSkills.length})`, icon: 'visibility_off' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedFilter(tab.id as any)}
                className={`px-3.5 py-2 rounded-full text-xs font-bold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                  selectedFilter === tab.id
                    ? 'bg-[#006879] text-white shadow-sm'
                    : 'bg-white border border-[#bcc9cc] text-[#3d494c] hover:bg-[#fff8f4]'
                }`}
              >
                {tab.icon && <span className="material-symbols-outlined text-sm">{tab.icon}</span>}
                <span>{tab.label}</span>
              </button>
            ))}
          </div>

      {/* Section 1: Positive Strengths Reported */}
      {(selectedFilter === 'all' || selectedFilter === 'strengths') && (
        <section className="mb-8 space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <span className="w-8 h-8 rounded-xl bg-[#b1f0d2] text-[#003927] flex items-center justify-center font-bold">
              <span className="material-symbols-outlined text-lg">thumb_up</span>
            </span>
            <div>
              <h3 className="font-display font-bold text-lg text-[#1b1c1c]">
                Strengths & Positive Observations
              </h3>
              <p className="text-xs text-[#6d797d]">
                Areas where you observed spontaneous, consistent, or emerging developmental assets.
              </p>
            </div>
          </div>

          {report.strengths.length === 0 ? (
            <p className="text-xs text-[#6d797d] italic bg-white p-4 rounded-xl border border-[#f9dec0]">
              No specific items categorized under strength in current selection.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {report.strengths.map((item, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-2xl p-4 sm:p-5 border border-[#69a58a]/40 shadow-xs flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-[11px] font-bold text-[#003927] bg-[#b1f0d2]/60 px-2 py-0.5 rounded-md">
                        {item.domainTitle}
                      </span>
                      <span className="material-symbols-outlined text-base text-[#2d6952]">check_circle</span>
                    </div>
                    <h4 className="font-display font-bold text-sm text-[#1b1c1c] mb-1">
                      {item.title}
                    </h4>
                    <p className="text-xs font-semibold text-[#006879] mb-2">
                      {item.parentObservation}
                    </p>
                    <p className="text-xs text-[#3d494c] leading-relaxed bg-[#fff8f4] p-2.5 rounded-lg border border-[#f9dec0]/50">
                      💡 {item.practicalHomeTip}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Section 2: Areas for Discussion with Specialist */}
      {(selectedFilter === 'all' || selectedFilter === 'discussion') && (
        <section className="mb-8 space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <span className="w-8 h-8 rounded-xl bg-[#ffdcc4] text-[#783d01] flex items-center justify-center font-bold">
              <span className="material-symbols-outlined text-lg">lightbulb</span>
            </span>
            <div>
              <h3 className="font-display font-bold text-lg text-[#1b1c1c]">
                Areas for Supportive Discussion & Observation
              </h3>
              <p className="text-xs text-[#6d797d]">
                Areas where your Champion may benefit from gentle home play strategies or clinical coaching.
              </p>
            </div>
          </div>

          {report.discussionAreas.length === 0 ? (
            <p className="text-xs text-[#6d797d] italic bg-white p-4 rounded-xl border border-[#f9dec0]">
              No areas flagged for special discussion in current selection.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {report.discussionAreas.map((item, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-2xl p-4 sm:p-5 border border-[#ffab69] shadow-xs flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-[11px] font-bold text-[#783d01] bg-[#ffe4c6] px-2 py-0.5 rounded-md">
                        {item.domainTitle}
                      </span>
                      <span className="material-symbols-outlined text-base text-[#8e4e14]">help_outline</span>
                    </div>
                    <h4 className="font-display font-bold text-sm text-[#1b1c1c] mb-1">
                      {item.title}
                    </h4>
                    <p className="text-xs font-semibold text-[#8e4e14] mb-2">
                      {item.parentObservation}
                    </p>
                    <p className="text-xs text-[#3d494c] leading-relaxed bg-[#fff8f4] p-2.5 rounded-lg border border-[#f9dec0]/50">
                      🤝 {item.practicalHomeTip}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Section 3: Not Yet Observed Skills */}
      {(selectedFilter === 'all' || selectedFilter === 'unobserved') && (
        <section className="mb-8 space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <span className="w-8 h-8 rounded-xl bg-[#fff1e5] text-[#006879] flex items-center justify-center font-bold">
              <span className="material-symbols-outlined text-lg">visibility_off</span>
            </span>
            <div>
              <h3 className="font-display font-bold text-lg text-[#1b1c1c]">
                Skills in Early Development / Unobserved
              </h3>
              <p className="text-xs text-[#6d797d]">
                Milestones not yet observed at home. These are not failures—they give you fun things to watch for!
              </p>
            </div>
          </div>

          {report.unobservedSkills.length === 0 ? (
            <p className="text-xs text-[#6d797d] italic bg-white p-4 rounded-xl border border-[#f9dec0]">
              All eligible questions had observed responses recorded.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {report.unobservedSkills.map((item, idx) => (
                <div
                  key={idx}
                  className="bg-white rounded-2xl p-4 sm:p-5 border border-[#bcc9cc]/70 shadow-xs"
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-[10px] font-bold text-[#6d797d] bg-[#fff1e5] px-2 py-0.5 rounded-md">
                      {item.domainTitle}
                    </span>
                    <span className="text-[10px] text-[#783d01] font-semibold">Ready to observe</span>
                  </div>
                  <h4 className="font-display font-bold text-sm text-[#1b1c1c] mb-1">
                    {item.title}
                  </h4>
                  <p className="text-xs text-[#3d494c] leading-relaxed bg-[#fff8f4] p-2.5 rounded-lg border border-[#f9dec0]/50">
                    🔍 {item.practicalHomeTip}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Educational Modules: ManoSetu Courses */}
      <section className="bg-white rounded-3xl p-5 sm:p-7 border border-[#f9dec0] shadow-sm mb-8">
        <div className="flex items-center gap-2.5 mb-2">
          <span className="material-symbols-outlined text-xl text-[#006879]">menu_book</span>
          <div>
            <h3 className="font-display font-bold text-base sm:text-lg text-[#1b1c1c]">
              Recommended ManoSetu Educational Courses
            </h3>
            <p className="text-xs text-[#6d797d]">
              Empowering home strategies curated for the developmental areas you explored today.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mt-4">
          {report.recommendedCourses.map((c) => (
            <div
              key={c.code}
              className="bg-[#fff8f4] p-4 rounded-2xl border border-[#f9dec0] flex items-start gap-3"
            >
              <div className="w-9 h-9 rounded-xl bg-[#006879] text-white flex items-center justify-center font-display font-bold text-xs shrink-0 mt-0.5">
                {c.code}
              </div>
              <div>
                <h4 className="font-display font-bold text-sm text-[#006879] leading-tight">
                  {c.name}
                </h4>
                <p className="text-xs text-[#3d494c] mt-1 leading-relaxed">
                  {c.focus}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Professional Review Process Timeline */}
      <section className="bg-white rounded-3xl p-5 sm:p-7 border border-[#f9dec0] shadow-sm mb-8">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <span className="material-symbols-outlined text-xl text-[#006879]">timeline</span>
            <h3 className="font-display font-bold text-base sm:text-lg text-[#1b1c1c]">
              Professional Review Timeline
            </h3>
          </div>
          <button
            type="button"
            onClick={onViewTherapistProcess}
            className="text-xs font-bold text-[#006879] hover:underline cursor-pointer"
          >
            How it works →
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          {report.reviewStatusTimeline.map((step, idx) => (
            <div
              key={idx}
              className={`p-3.5 rounded-2xl border text-xs ${
                step.status === 'completed'
                  ? 'bg-[#b1f0d2]/30 border-[#69a58a]/40 text-[#003927]'
                  : step.status === 'in_progress'
                    ? 'bg-[#abedff]/20 border-[#20a7c1] text-[#003741]'
                    : 'bg-[#fff8f4] border-[#bcc9cc]/50 text-[#6d797d]'
              }`}
            >
              <div className="flex items-center justify-between gap-1 mb-1.5">
                <span className="font-bold uppercase tracking-wider text-[10px]">
                  Step {idx + 1}
                </span>
                <span className="material-symbols-outlined text-base">
                  {step.status === 'completed'
                    ? 'check_circle'
                    : step.status === 'in_progress'
                      ? 'pending'
                      : 'schedule'}
                </span>
              </div>
              <h4 className="font-display font-bold text-sm mb-1 leading-tight">
                {step.step}
              </h4>
              <p className="text-[11px] leading-relaxed opacity-90">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </section>
      </div>
      )}

      {/* Bottom Navigation Actions */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-[#f9dec0] print:hidden">
        <button
          type="button"
          onClick={onGoHome}
          className="w-full sm:w-auto px-6 py-3 rounded-full text-[#006879] font-display font-semibold text-sm hover:bg-[#fff1e5] active:scale-95 transition-all flex items-center justify-center gap-1.5 cursor-pointer border border-[#bcc9cc]"
        >
          <span className="material-symbols-outlined text-base">home</span>
          <span>Return Home</span>
        </button>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <button
            type="button"
            onClick={() => setShowWhatsAppModal(true)}
            className="w-full sm:w-auto px-6 py-3 rounded-full bg-[#25D366] hover:bg-[#20ba59] text-white font-display font-semibold text-sm shadow-sm active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <span className="material-symbols-outlined text-base">chat</span>
            <span>Get Report on WhatsApp</span>
          </button>
        </div>
      </div>

      {/* WhatsApp Delivery Modal */}
      {showWhatsAppModal && (
        <WhatsAppDeliveryModal
          anonymousId={report.profileId}
          isOpen={showWhatsAppModal}
          onClose={() => setShowWhatsAppModal(false)}
          onVerified={(_phone: string) => {
            setShowWhatsAppModal(false);
          }}
        />
      )}

      {/* CDC Referral Discovery & Consent Modal */}
      {showCdcModal && (
        <CdcReferralModal
          isOpen={showCdcModal}
          onClose={() => setShowCdcModal(false)}
          report={report}
          parentName={observationState.championDetails.parentName}
          parentPhone={observationState.championDetails.parentPhone || observationState.championDetails.whatsAppNumber}
          onConfirmBooking={(slip) => {
            setReferralSlip(slip);
          }}
        />
      )}
    </main>
  );
};
