import React, { useState } from 'react';
import { ObservationState } from '../types';
import { WhatsAppDeliveryModal } from './WhatsAppDeliveryModal';
import { PlayStoreButton } from './PlayStoreButton';

interface TherapistReviewProcessScreenProps {
  observationState: ObservationState;
  onBack: () => void;
  onVerifyWhatsApp: (phoneNumber: string) => void;
}

export const TherapistReviewProcessScreen: React.FC<TherapistReviewProcessScreenProps> = ({
  observationState,
  onBack,
  onVerifyWhatsApp,
}) => {
  const { championDetails } = observationState;
  const isAnonymous = championDetails.parentMode !== 'verified';
  const isWhatsAppVerified = Boolean(championDetails.whatsAppVerified);
  const [showWhatsAppModal, setShowWhatsAppModal] = useState(false);

  return (
    <main className="w-full max-w-4xl mx-auto px-4 sm:px-6 pt-6 sm:pt-8 pb-32 animate-fadeIn">
      {/* Top Breadcrumb / Back Link */}
      <div className="mb-4">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#006879] hover:text-[#004e5c] transition-colors cursor-pointer bg-[#fff1e5] px-3 py-1.5 rounded-full border border-[#f9dec0]"
        >
          <span className="material-symbols-outlined text-sm">arrow_back</span>
          <span>Back to Observation Confirmation</span>
        </button>
      </div>

      {/* Screen Title & Subtitle */}
      <div className="text-center max-w-2xl mx-auto mb-10">
        <span className="text-xs uppercase tracking-wider font-extrabold text-[#006879] bg-[#abedff]/40 px-3.5 py-1 rounded-full border border-[#20a7c1]/30 inline-block mb-3">
          Transparent Professional Review
        </span>
        <h1 className="font-display font-extrabold text-2xl sm:text-4xl text-[#1b1c1c] tracking-tight mb-3">
          What Will Your Therapist Do?
        </h1>
        <p className="text-sm sm:text-base text-[#3d494c] leading-relaxed">
          Here's how your observations are reviewed and turned into your developmental report.
        </p>
      </div>

      {/* Quick Summary Pill Banner */}
      <div className="mb-10 bg-white rounded-2xl p-4 sm:p-5 border border-[#f9dec0] shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3 text-left">
          <div className="w-10 h-10 rounded-xl bg-[#006879]/10 text-[#006879] flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-2xl">verified_user</span>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#6d797d]">
              Developmental Profile ID
            </p>
            <p className="font-mono font-black text-lg text-[#006879]">
              {championDetails.anonymousId || 'MS-CH-8492'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-[#783d01] bg-[#fff1e5] px-3.5 py-2 rounded-xl border border-[#ffab69]/50">
          <span className="material-symbols-outlined text-base">info</span>
          <span>Qualified therapists review your responses — no automated clinical labels.</span>
        </div>
      </div>

      {/* Visual Connected Flowchart Timeline */}
      <div className="relative mb-12">
        {/* Central Connecting Vertical Line (visible on md screens) */}
        <div className="hidden md:block absolute left-1/2 top-8 bottom-8 w-0.5 bg-gradient-to-b from-[#20a7c1] via-[#006879] to-[#ffab69] -translate-x-1/2" />

        <div className="space-y-8 relative z-10">
          {/* STEP 1 */}
          <div className="flex flex-col md:flex-row items-center gap-6">
            <div className="md:w-1/2 md:text-right flex flex-col md:items-end">
              <div className="bg-white rounded-3xl p-5 sm:p-6 shadow-[0_4px_24px_rgba(29,166,194,0.08)] border border-[#f9dec0] max-w-md w-full relative">
                <div className="flex items-center gap-2 mb-2 md:justify-end">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#006879] bg-[#abedff]/30 px-2.5 py-0.5 rounded-full">
                    Step 1
                  </span>
                </div>
                <h3 className="font-display font-bold text-base sm:text-lg text-[#1b1c1c] mb-2">
                  Your Champion's Information Reaches the Therapist
                </h3>
                <p className="text-xs sm:text-sm text-[#3d494c] leading-relaxed">
                  Your Champion's information is organised into a structured observation profile and sent for professional review.
                </p>

                {/* Visual Concept badge */}
                <div className="mt-4 pt-3 border-t border-[#f9dec0]/60 flex items-center gap-2 text-xs text-[#006879] font-semibold bg-[#fff8f4] p-2.5 rounded-xl">
                  <span className="material-symbols-outlined text-sm">assignment</span>
                  <span>Champion Profile</span>
                  <span className="material-symbols-outlined text-sm text-[#ffab69]">arrow_forward</span>
                  <span className="material-symbols-outlined text-sm">clinical_notes</span>
                  <span>Therapist</span>
                </div>
              </div>
            </div>

            {/* Central Node Icon */}
            <div className="w-12 h-12 rounded-full bg-[#006879] text-white flex items-center justify-center font-bold text-base shadow-md border-4 border-[#fff8f4] shrink-0 z-20">
              1
            </div>

            <div className="md:w-1/2 hidden md:block pl-2">
              <div className="p-4 rounded-2xl bg-[#fff1e5]/60 border border-[#f9dec0] max-w-sm text-xs text-[#783d01]">
                <div className="flex items-center gap-2 font-bold mb-1">
                  <span className="material-symbols-outlined text-sm">lock</span>
                  <span>Privacy Preserved</span>
                </div>
                The therapist receives your observations categorized by developmental domain without requiring personal names.
              </div>
            </div>
          </div>

          {/* STEP 2 */}
          <div className="flex flex-col md:flex-row-reverse items-center gap-6">
            <div className="md:w-1/2 md:text-left flex flex-col md:items-start">
              <div className="bg-white rounded-3xl p-5 sm:p-6 shadow-[0_4px_24px_rgba(29,166,194,0.08)] border border-[#f9dec0] max-w-md w-full relative">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#006879] bg-[#abedff]/30 px-2.5 py-0.5 rounded-full">
                    Step 2
                  </span>
                </div>
                <h3 className="font-display font-bold text-base sm:text-lg text-[#1b1c1c] mb-2">
                  Your Therapist Reviews
                </h3>
                <p className="text-xs sm:text-sm text-[#3d494c] leading-relaxed">
                  The therapist reviews the information you provided across the developmental areas you explored.
                </p>

                {/* Visual Concept badge */}
                <div className="mt-4 pt-3 border-t border-[#f9dec0]/60 flex items-center gap-2 text-xs text-[#006879] font-semibold bg-[#fff8f4] p-2.5 rounded-xl">
                  <span className="material-symbols-outlined text-sm">person_search</span>
                  <span>Professional Specialist</span>
                  <span className="material-symbols-outlined text-sm text-[#ffab69]">arrow_forward</span>
                  <span className="material-symbols-outlined text-sm">grid_view</span>
                  <span>All Explored Areas</span>
                </div>
              </div>
            </div>

            {/* Central Node Icon */}
            <div className="w-12 h-12 rounded-full bg-[#20a7c1] text-white flex items-center justify-center font-bold text-base shadow-md border-4 border-[#fff8f4] shrink-0 z-20">
              2
            </div>

            <div className="md:w-1/2 hidden md:block pr-2 text-right">
              <div className="p-4 rounded-2xl bg-[#fff1e5]/60 border border-[#f9dec0] max-w-sm ml-auto text-xs text-[#783d01] text-left">
                <div className="flex items-center gap-2 font-bold mb-1">
                  <span className="material-symbols-outlined text-sm">verified</span>
                  <span>Holistic Assessment</span>
                </div>
                Every domain you completed (Speech, Movement, Play, Sensory, etc.) is examined together as a connected picture.
              </div>
            </div>
          </div>

          {/* STEP 3 */}
          <div className="flex flex-col md:flex-row items-center gap-6">
            <div className="md:w-1/2 md:text-right flex flex-col md:items-end">
              <div className="bg-white rounded-3xl p-5 sm:p-6 shadow-[0_4px_24px_rgba(29,166,194,0.08)] border border-[#f9dec0] max-w-md w-full relative">
                <div className="flex items-center gap-2 mb-2 md:justify-end">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#006879] bg-[#abedff]/30 px-2.5 py-0.5 rounded-full">
                    Step 3
                  </span>
                </div>
                <h3 className="font-display font-bold text-base sm:text-lg text-[#1b1c1c] mb-2">
                  Your Therapist Understands the Observations
                </h3>
                <p className="text-xs sm:text-sm text-[#3d494c] leading-relaxed">
                  The therapist reviews the reported patterns, everyday context and observations, and records relevant professional notes.
                </p>

                {/* Visual Concept: Observations -> Context -> Professional Understanding -> Notes */}
                <div className="mt-4 pt-3 border-t border-[#f9dec0]/60 flex flex-wrap items-center gap-1.5 text-[11px] text-[#006879] font-bold bg-[#fff8f4] p-2.5 rounded-xl">
                  <span>Observations</span>
                  <span className="material-symbols-outlined text-xs text-[#ffab69]">arrow_forward</span>
                  <span>Context</span>
                  <span className="material-symbols-outlined text-xs text-[#ffab69]">arrow_forward</span>
                  <span>Clinical Reasoning</span>
                  <span className="material-symbols-outlined text-xs text-[#ffab69]">arrow_forward</span>
                  <span>Notes</span>
                </div>
              </div>
            </div>

            {/* Central Node Icon */}
            <div className="w-12 h-12 rounded-full bg-[#006879] text-white flex items-center justify-center font-bold text-base shadow-md border-4 border-[#fff8f4] shrink-0 z-20">
              3
            </div>

            <div className="md:w-1/2 hidden md:block pl-2">
              <div className="p-4 rounded-2xl bg-[#fff1e5]/60 border border-[#f9dec0] max-w-sm text-xs text-[#783d01]">
                <div className="flex items-center gap-2 font-bold mb-1">
                  <span className="material-symbols-outlined text-sm">psychology</span>
                  <span>Human Clinical Care</span>
                </div>
                A licensed professional interprets everyday nuances, adjusting for age, prematurity, and language environment.
              </div>
            </div>
          </div>

          {/* STEP 4 */}
          <div className="flex flex-col md:flex-row-reverse items-center gap-6">
            <div className="md:w-1/2 md:text-left flex flex-col md:items-start">
              <div className="bg-white rounded-3xl p-5 sm:p-6 shadow-[0_4px_24px_rgba(29,166,194,0.08)] border border-[#f9dec0] max-w-md w-full relative">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#006879] bg-[#abedff]/30 px-2.5 py-0.5 rounded-full">
                    Step 4
                  </span>
                </div>
                <h3 className="font-display font-bold text-base sm:text-lg text-[#1b1c1c] mb-2">
                  Your Therapist Prepares Your Report
                </h3>
                <p className="text-xs sm:text-sm text-[#3d494c] leading-relaxed">
                  The therapist prepares your developmental report based on their professional review of the information you provided.
                </p>

                {/* Visual Concept badge */}
                <div className="mt-4 pt-3 border-t border-[#f9dec0]/60 flex items-center gap-2 text-xs text-[#006879] font-semibold bg-[#fff8f4] p-2.5 rounded-xl">
                  <span className="material-symbols-outlined text-sm">edit_note</span>
                  <span>Therapist</span>
                  <span className="material-symbols-outlined text-sm text-[#ffab69]">arrow_forward</span>
                  <span className="material-symbols-outlined text-sm">article</span>
                  <span>Developmental Report</span>
                </div>
              </div>
            </div>

            {/* Central Node Icon */}
            <div className="w-12 h-12 rounded-full bg-[#ffab69] text-[#783d01] flex items-center justify-center font-bold text-base shadow-md border-4 border-[#fff8f4] shrink-0 z-20">
              4
            </div>

            <div className="md:w-1/2 hidden md:block pr-2 text-right">
              <div className="p-4 rounded-2xl bg-[#fff1e5]/60 border border-[#f9dec0] max-w-sm ml-auto text-xs text-[#783d01] text-left">
                <div className="flex items-center gap-2 font-bold mb-1">
                  <span className="material-symbols-outlined text-sm">favorite</span>
                  <span>Constructive &amp; Clear</span>
                </div>
                The report highlights strengths, explains developmental nuances in plain language, and provides home enrichment steps.
              </div>
            </div>
          </div>

          {/* STEP 5 */}
          <div className="flex flex-col md:flex-row items-center gap-6">
            <div className="md:w-1/2 md:text-right flex flex-col md:items-end">
              <div className="bg-white rounded-3xl p-5 sm:p-6 shadow-[0_4px_24px_rgba(29,166,194,0.08)] border border-[#f9dec0] max-w-md w-full relative">
                <div className="flex items-center gap-2 mb-2 md:justify-end">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#006879] bg-[#abedff]/30 px-2.5 py-0.5 rounded-full">
                    Step 5
                  </span>
                </div>
                <h3 className="font-display font-bold text-base sm:text-lg text-[#1b1c1c] mb-2">
                  You Receive Your Report
                </h3>
                <p className="text-xs sm:text-sm text-[#3d494c] leading-relaxed">
                  Once the professional review is complete, your developmental report is prepared for you.
                </p>

                {/* Delivery timing pill */}
                <div className="mt-4 pt-3 border-t border-[#f9dec0]/60 flex items-center gap-2 text-xs text-[#2d6952] font-bold bg-[#b1f0d2]/30 p-2.5 rounded-xl">
                  <span className="material-symbols-outlined text-sm">schedule</span>
                  <span>Turnaround: 24 to 48 Hours</span>
                </div>
              </div>
            </div>

            {/* Central Node Icon */}
            <div className="w-12 h-12 rounded-full bg-[#006879] text-white flex items-center justify-center font-bold text-base shadow-md border-4 border-[#fff8f4] shrink-0 z-20">
              5
            </div>

            <div className="md:w-1/2 hidden md:block pl-2">
              <div className="p-4 rounded-2xl bg-[#fff1e5]/60 border border-[#f9dec0] max-w-sm text-xs text-[#783d01]">
                <div className="flex items-center gap-2 font-bold mb-1">
                  <span className="material-symbols-outlined text-sm">mark_email_read</span>
                  <span>Direct Delivery</span>
                </div>
                Choose the delivery method that fits your preference best: ManoSetu App or private WhatsApp message.
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 7: TWO REPORT DELIVERY PATHS */}
      <section className="mb-10 bg-white rounded-3xl p-6 sm:p-8 shadow-[0_4px_24px_rgba(29,166,194,0.06)] border border-[#f9dec0]">
        <div className="text-center max-w-xl mx-auto mb-6">
          <span className="text-xs font-bold uppercase tracking-wider text-[#006879] bg-[#fff1e5] px-3 py-1 rounded-full border border-[#f9dec0] inline-block mb-2">
            Flexible Delivery Options
          </span>
          <h2 className="font-display font-bold text-xl sm:text-2xl text-[#1b1c1c]">
            How You Receive Your Report
          </h2>
          <p className="text-xs sm:text-sm text-[#3d494c] mt-1">
            We support both verified accounts and 100% anonymous observations.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* PATH A: Verified Parent */}
          <div className={`p-6 rounded-3xl border-2 flex flex-col justify-between transition-all ${
            !isAnonymous ? 'border-[#006879] bg-[#abedff]/10 ring-1 ring-[#006879]' : 'border-[#bcc9cc]/60 bg-[#fff8f4]'
          }`}>
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#006879] bg-[#abedff]/40 px-2.5 py-0.5 rounded-full">
                  Path A • Verified Parent
                </span>
                <span className="w-8 h-8 rounded-full bg-[#006879]/10 text-[#006879] flex items-center justify-center">
                  <span className="material-symbols-outlined text-lg">account_circle</span>
                </span>
              </div>
              <h3 className="font-display font-bold text-lg text-[#1b1c1c] mb-2">
                ManoSetu Account
              </h3>
              <p className="text-xs sm:text-sm text-[#3d494c] leading-relaxed mb-4">
                If you verified your mobile number, your report can be linked to your ManoSetu account.
              </p>

              {/* Visual Concept */}
              <div className="bg-white p-3 rounded-2xl border border-[#f9dec0] flex items-center justify-center gap-2 text-xs font-semibold text-[#006879]">
                <span>Professional Report</span>
                <span className="material-symbols-outlined text-xs text-[#ffab69]">arrow_forward</span>
                <span>ManoSetu Account</span>
                <span className="material-symbols-outlined text-xs text-[#ffab69]">arrow_forward</span>
                <span>Parent</span>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-[#f9dec0]/60 text-xs text-[#6d797d]">
              Linked to your registered profile securely.
            </div>
          </div>

          {/* PATH B: Anonymous Parent */}
          <div className={`p-6 rounded-3xl border-2 flex flex-col justify-between transition-all ${
            isAnonymous ? 'border-[#2d6952] bg-[#b1f0d2]/15 ring-1 ring-[#2d6952]' : 'border-[#bcc9cc]/60 bg-[#fff8f4]'
          }`}>
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#2d6952] bg-[#b1f0d2]/40 px-2.5 py-0.5 rounded-full">
                  Path B • Anonymous Parent
                </span>
                <span className="w-8 h-8 rounded-full bg-[#2d6952]/10 text-[#2d6952] flex items-center justify-center">
                  <span className="material-symbols-outlined text-lg">chat</span>
                </span>
              </div>
              <h3 className="font-display font-bold text-lg text-[#1b1c1c] mb-2">
                WhatsApp Delivery
              </h3>
              <p className="text-xs sm:text-sm text-[#3d494c] leading-relaxed mb-4">
                If you chose to continue anonymously, you can provide a WhatsApp number when you're ready to receive your report.
              </p>

              {/* Visual Concept */}
              <div className="bg-white p-3 rounded-2xl border border-[#f9dec0] flex flex-wrap items-center justify-center gap-1.5 text-xs font-semibold text-[#2d6952]">
                <span>Report</span>
                <span className="material-symbols-outlined text-xs text-[#ffab69]">arrow_forward</span>
                <span>WhatsApp</span>
                <span className="material-symbols-outlined text-xs text-[#ffab69]">arrow_forward</span>
                <span>Verification</span>
                <span className="material-symbols-outlined text-xs text-[#ffab69]">arrow_forward</span>
                <span>Delivery</span>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-[#f9dec0]/60 flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#783d01] flex items-center gap-1">
                <span className="material-symbols-outlined text-xs">shield</span>
                Champion's name is not required.
              </span>

              {isAnonymous && !isWhatsAppVerified && (
                <button
                  type="button"
                  onClick={() => setShowWhatsAppModal(true)}
                  className="bg-[#2d6952] hover:bg-[#003927] text-white text-xs font-bold px-3 py-1.5 rounded-full transition-all cursor-pointer shadow-sm active:scale-95"
                >
                  Set Delivery No.
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Download ManoSetu App on Google Play for More Content */}
      <div className="my-6">
        <PlayStoreButton variant="card" />
      </div>

      {/* Bottom Action CTAs */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-[#f9dec0]">
        <button
          type="button"
          onClick={onBack}
          className="w-full sm:w-auto px-6 py-3.5 rounded-full bg-white text-[#006879] font-display font-semibold text-sm hover:bg-[#fff1e5] active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer border border-[#bcc9cc]"
        >
          <span className="material-symbols-outlined text-base">arrow_back</span>
          <span>Back to Observation Confirmation</span>
        </button>

        {isAnonymous && !isWhatsAppVerified && (
          <button
            type="button"
            onClick={() => setShowWhatsAppModal(true)}
            className="w-full sm:w-auto bg-[#2d6952] hover:bg-[#003927] text-white font-display font-semibold text-sm px-6 py-3.5 rounded-full shadow-md shadow-[#2d6952]/25 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <span className="material-symbols-outlined text-base">chat</span>
            <span>Get Your Report on WhatsApp</span>
          </button>
        )}
      </div>

      {/* WhatsApp Modal Dialog */}
      <WhatsAppDeliveryModal
        isOpen={showWhatsAppModal}
        onClose={() => setShowWhatsAppModal(false)}
        onVerified={(phone) => {
          onVerifyWhatsApp(phone);
          setShowWhatsAppModal(false);
        }}
        anonymousId={championDetails.anonymousId || 'MS-CH-8492'}
        initialPhone={championDetails.whatsAppNumber || championDetails.parentPhone || ''}
      />
    </main>
  );
};
