import React, { useState } from 'react';
import { CdcPartnerInfo, CdcReferralSlip, DomainId } from '../types';
import { DEMO_CDC_PARTNERS, searchCdcs } from '../data/demonstrationCDCs';
import { ParentOutcomeReport } from '../utils/observationInterpreter';
import { AssessmentBookingContext } from '../services/assessmentBookingIntegration';

interface CdcReferralModalProps {
  isOpen: boolean;
  onClose: () => void;
  report: ParentOutcomeReport;
  bookingContext?: AssessmentBookingContext;
  phoneMasked?: string;
  onConfirmBooking?: (referralSlip: CdcReferralSlip) => void;
}

export const CdcReferralModal: React.FC<CdcReferralModalProps> = ({
  isOpen,
  onClose,
  report,
  bookingContext,
  phoneMasked,
  onConfirmBooking,
}) => {
  const [step, setStep] = useState<'consent' | 'select_cdc' | 'slip_preview' | 'completed'>('consent');
  const [hasParentConsent, setHasParentConsent] = useState<boolean>(false);
  const [selectedCity, setSelectedCity] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCdc, setSelectedCdc] = useState<CdcPartnerInfo>(DEMO_CDC_PARTNERS[0]);
  const [consultationMode, setConsultationMode] = useState<'in_clinic' | 'online_video'>('in_clinic');
  const [createdSlip, setCreatedSlip] = useState<CdcReferralSlip | null>(null);

  if (!isOpen) return null;

  const filteredCdcs = searchCdcs(searchQuery, selectedCity);

  const flaggedDomains = report.domainsExplored
    .filter((d) => d.discussionTopics.length > 0)
    .map((d) => ({
      domainId: d.id,
      domainTitle: d.title,
      reason: `${d.discussionTopics.length} observation(s) noted for gentle support or discussion`,
    }));

  const handleGrantConsent = () => {
    if (!hasParentConsent) return;
    setStep('select_cdc');
  };

  const handleSelectCdc = (cdc: CdcPartnerInfo) => {
    setSelectedCdc(cdc);
    setStep('slip_preview');
  };

  const handleGenerateAndConfirm = () => {
    const slip: CdcReferralSlip = {
      referralId: `REF-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`,
      anonymousProfileId: report.profileId,
      childAgeDisplay: report.childAgeDisplay,
      chronologicalAgeMonths: report.chronologicalAgeMonths,
      effectiveAgeMonths: report.effectiveAgeMonths,
      isPrematurityAdjusted: report.isPrematurityAdjusted,
      screeningDate: report.screeningDate,
      targetCdc: selectedCdc,
      parentConsentGranted: true,
      consentTimestamp: new Date().toISOString(),
      parentName: 'Caregiver (Protected)',
      parentPhone: phoneMasked || undefined,
      flaggedDomains,
      hasSafetySkillLoss: report.hasSafetySkillLoss,
      safetyAlertDetails: report.safetyAlertDetails,
      therapistIntakeNotes: report.primaryConcern?.question || 'Parent requested CDC consultation guidance.',
      bookingStatus: 'requested',
    };

    setCreatedSlip(slip);
    if (onConfirmBooking) {
      onConfirmBooking(slip);
    }
    setStep('completed');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-[#f9dec0] overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="bg-[#fff1e5] px-6 py-4 border-b border-[#f9dec0] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#1DB2C7] text-white flex items-center justify-center shrink-0 shadow-sm">
              <span className="material-symbols-outlined text-xl">local_hospital</span>
            </div>
            <div>
              <h2 className="font-display font-bold text-lg text-[#006879] leading-tight">
                Child Development Centre (CDC) Referral
              </h2>
              <p className="text-xs text-[#783d01]">
                {step === 'consent' && 'Step 1 of 4: Confidential Parent Consent'}
                {step === 'select_cdc' && 'Step 2 of 4: Select Sample Centre'}
                {step === 'slip_preview' && 'Step 3 of 4: Review Referral Summary'}
                {step === 'completed' && 'Demo Referral Slip Generated — No Booking Made'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            type="button"
            aria-label="Close modal"
            className="ms-btn-icon w-8 h-8 rounded-full hover:bg-black/5 flex items-center justify-center text-[#3d494c] cursor-pointer"
          >
            <span className="material-symbols-outlined text-xl">close</span>
          </button>
        </div>

        {/* Modal Content Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-5">
          {/* STEP 1: CONSENT (Reuses Verified Onboarding Identity — No Duplicate Phone Input) */}
          {step === 'consent' && (
            <div className="space-y-4">
              <div className="bg-[#abedff]/20 rounded-2xl p-4 border border-[#1DB2C7]/30 flex items-start gap-3">
                <span className="material-symbols-outlined text-2xl text-[#006879] shrink-0 mt-0.5">verified_user</span>
                <div className="text-xs sm:text-sm text-[#003741] leading-relaxed">
                  <p className="font-bold text-[#006879] mb-1">Confidential &amp; Consent-Driven Care</p>
                  <p>
                    This prototype uses sample centre records for demonstration only. Live CDC discovery is connected separately. No screening details are shared without your explicit consent.
                  </p>
                </div>
              </div>

              {/* Reused Onboarding Identity & Screening Context Summary (Read-Only) */}
              <div
                data-testid="cdc-preserved-screening-context"
                className="rounded-2xl bg-[#fffaf5] border border-[#f2dfd0] px-4 py-3 text-xs text-[#3d494c] space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-[#6d797d]">Screening Reference ID: </span>
                    <strong className="font-mono text-[#006879]">
                      {bookingContext?.screeningId || report.profileId}
                    </strong>
                  </div>
                  {phoneMasked && (
                    <div className="flex items-center gap-1.5 text-[#003927] font-semibold">
                      <span className="material-symbols-outlined text-sm text-[#2d6952]">verified</span>
                      <span>Verified mobile on file ({phoneMasked})</span>
                    </div>
                  )}
                </div>
                {bookingContext && (
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1.5 border-t border-[#f2dfd0] text-[11px] text-[#556063]">
                    <span>
                      <strong>Areas:</strong> {bookingContext.selectedDomainTitles.join(', ')}
                    </span>
                    <span>
                      <strong>Age:</strong> {bookingContext.childAgeDisplay}
                    </span>
                    {bookingContext.summaryScore !== null && (
                      <span>
                        <strong>Summary Indicator:</strong> {bookingContext.summaryScore} / 100
                      </span>
                    )}
                  </div>
                )}
              </div>

              <div className="space-y-3 bg-[#fff8f4] p-4 rounded-2xl border border-[#f9dec0]/80">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hasParentConsent}
                    onChange={(e) => setHasParentConsent(e.target.checked)}
                    className="mt-1 w-5 h-5 rounded border-[#bcc9cc] text-[#006879] focus:ring-[#006879]"
                  />
                  <span className="text-xs sm:text-sm text-[#1b1c1c] font-medium leading-relaxed">
                    I consent to ManoSetu preparing a confidential screening summary under my Anonymous ID (<strong className="text-[#006879]">{report.profileId}</strong>) for the Child Development Centre I choose to explore.
                  </span>
                </label>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  disabled={!hasParentConsent}
                  onClick={handleGrantConsent}
                  className={`px-6 py-2.5 rounded-full text-sm font-bold flex items-center gap-2 ${
                    hasParentConsent
                      ? 'ms-btn-primary bg-[#006879] text-white hover:bg-[#004e5c] shadow-md cursor-pointer'
                      : 'bg-gray-200 text-gray-400 cursor-not-allowed transition-colors'
                  }`}
                >
                  <span>Continue to CDC Discovery</span>
                  <span className="material-symbols-outlined text-base">arrow_forward</span>
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: SELECT CDC */}
          {step === 'select_cdc' && (
            <div className="space-y-4">
              <p className="rounded-xl border border-[#ffab69]/50 bg-[#fff8f4] p-3 text-xs text-[#783d01]">
                Sample CDC records for demonstration only. These are not verified centres, and selecting one does not create a real appointment.
              </p>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by area, specialty, or centre name..."
                  className="flex-1 px-3.5 py-2 rounded-xl border border-[#bcc9cc] text-xs sm:text-sm focus:outline-none focus:border-[#006879]"
                />
                <select
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-[#bcc9cc] text-xs sm:text-sm bg-white font-medium focus:outline-none focus:border-[#006879]"
                >
                  <option value="all">All Cities</option>
                  <option value="Bengaluru">Bengaluru</option>
                  <option value="New Delhi">New Delhi</option>
                  <option value="Gurugram">Gurugram</option>
                  <option value="Mumbai">Mumbai</option>
                  <option value="Hyderabad">Hyderabad</option>
                  <option value="Chennai">Chennai</option>
                  <option value="Kolkata">Kolkata</option>
                </select>
              </div>

              <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                {filteredCdcs.map((cdc) => (
                  <div
                    key={cdc.id}
                    onClick={() => handleSelectCdc(cdc)}
                    className="p-4 rounded-2xl border border-[#bcc9cc]/70 hover:border-[#20a7c1] hover:bg-[#fff8f4] transition-all cursor-pointer bg-white group space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-[#006879] text-sm group-hover:text-[#20a7c1]">
                            {cdc.name}
                          </span>
                          <span className="text-[10px] uppercase font-bold text-[#8e4e14] bg-[#ffdcc4] px-2 py-0.5 rounded-full">
                            Demo Partner
                          </span>
                        </div>
                        <p className="text-xs text-[#3d494c] mt-0.5">{cdc.address}</p>
                      </div>
                      <span className="text-xs font-semibold text-[#006879] bg-[#abedff]/30 px-2 py-1 rounded-lg shrink-0">
                        {cdc.estimatedDistanceKm} km away
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {cdc.specialties.slice(0, 3).map((spec, i) => (
                        <span key={i} className="text-[11px] bg-[#f0f4f5] text-[#3d494c] px-2 py-0.5 rounded-md">
                          {spec}
                        </span>
                      ))}
                    </div>

                    <div className="text-[11px] text-[#70797b] flex items-center justify-between pt-1 border-t border-gray-100">
                      <span>Team: {cdc.teamMembers[0]}</span>
                      <span className="font-bold text-[#006879] group-hover:underline flex items-center gap-1">
                        Select CDC <span className="material-symbols-outlined text-sm">chevron_right</span>
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STEP 3: SLIP PREVIEW */}
          {step === 'slip_preview' && (
            <div className="space-y-4">
              <div className="border-2 border-dashed border-[#20a7c1] bg-[#fff8f4] rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-[#f9dec0] pb-3">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-[#8e4e14] tracking-wider">
                      ManoSetu Clinical Surveillance Intake
                    </span>
                    <h3 className="font-display font-bold text-base text-[#006879]">
                      Confidential Developmental Referral Slip (Draft)
                    </h3>
                  </div>
                  <span className="text-xs font-mono font-bold text-[#003741] bg-[#abedff] px-2 py-1 rounded-md">
                    ID: {bookingContext?.screeningId || report.profileId}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                  <div>
                    <span className="text-gray-500 block">Child Age:</span>
                    <span className="font-bold text-gray-800">{report.childAgeDisplay}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 block">Screening Date:</span>
                    <span className="font-bold text-gray-800">{report.screeningDate}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 block">Target CDC:</span>
                    <span className="font-bold text-gray-800">{selectedCdc.city} Centre</span>
                  </div>
                </div>

                {report.hasSafetySkillLoss && (
                  <div className="bg-amber-50 border border-amber-300 rounded-xl p-3 text-xs text-amber-900">
                    <strong>Priority Clinical Alert:</strong> Caregiver reported milestone regression/skill loss. Early developmental review recommended.
                  </div>
                )}

                <div>
                  <span className="text-xs font-bold text-[#006879] block mb-1.5">
                    Flagged Developmental Domains for Assessment:
                  </span>
                  {flaggedDomains.length > 0 ? (
                    <ul className="text-xs space-y-1 text-gray-700 list-disc list-inside">
                      {flaggedDomains.map((fd, i) => (
                        <li key={i}>
                          <strong>{fd.domainTitle}:</strong> {fd.reason}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-gray-600">
                      Routine developmental surveillance — age-expected milestones verified across core anchors.
                    </p>
                  )}
                </div>

                <div className="pt-2 border-t border-[#f9dec0]">
                  <label className="text-xs font-bold text-gray-700 block mb-2">Preferred Consultation Mode:</label>
                  <div className="flex gap-3">
                    <label className="flex items-center gap-2 text-xs cursor-pointer">
                      <input
                        type="radio"
                        name="consultationMode"
                        checked={consultationMode === 'in_clinic'}
                        onChange={() => setConsultationMode('in_clinic')}
                        className="text-[#006879]"
                      />
                      <span>In-Clinic Comprehensive Assessment</span>
                    </label>
                    <label className="flex items-center gap-2 text-xs cursor-pointer">
                      <input
                        type="radio"
                        name="consultationMode"
                        checked={consultationMode === 'online_video'}
                        onChange={() => setConsultationMode('online_video')}
                        className="text-[#006879]"
                      />
                      <span>Online Video Pre-Consultation</span>
                    </label>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setStep('select_cdc')}
                  className="text-xs font-bold text-[#70797b] hover:text-[#1b1c1c]"
                >
                  Change Centre
                </button>
                <button
                  type="button"
                  onClick={handleGenerateAndConfirm}
                  className="ms-btn-primary px-6 py-2.5 bg-[#006879] hover:bg-[#004e5c] text-white rounded-full text-sm font-bold shadow-md cursor-pointer flex items-center gap-2"
                >
                  <span className="material-symbols-outlined text-base">check_circle</span>
                  <span>Generate Sample Referral Slip</span>
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: CONFIRMED */}
          {step === 'completed' && createdSlip && (
            <div className="text-center py-6 space-y-4 animate-fadeIn">
              <div className="w-16 h-16 rounded-full bg-[#b1f0d2] text-[#003927] mx-auto flex items-center justify-center shadow-sm">
                <span className="material-symbols-outlined text-3xl">task_alt</span>
              </div>
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#003927] bg-[#b1f0d2] px-3 py-1 rounded-full">
                  Referral Slip Generated
                </span>
                <h3 className="font-display font-bold text-xl text-[#006879] mt-2">
                  Sample Referral Slip Created
                </h3>
                <p className="text-xs sm:text-sm text-gray-600 max-w-md mx-auto mt-1">
                  Your sample referral slip (<strong>{createdSlip.referralId}</strong>) has been formatted for demonstration with <strong>{createdSlip.targetCdc.name}</strong>.
                </p>
              </div>

              <div className="bg-[#fff8f4] border border-[#f9dec0] rounded-2xl p-4 max-w-md mx-auto text-left text-xs space-y-2">
                <div><strong>Centre:</strong> {createdSlip.targetCdc.name}</div>
                <div><strong>Address:</strong> {createdSlip.targetCdc.address}</div>
                <div><strong>Contact:</strong> {createdSlip.targetCdc.contactPhone}</div>
                <div><strong>Hours:</strong> {createdSlip.targetCdc.operatingHours}</div>
                <div><strong>Anonymous Patient ID:</strong> {createdSlip.anonymousProfileId}</div>
              </div>

              <div className="pt-2 flex justify-center gap-3">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="ms-btn-secondary px-4 py-2 border border-[#006879] text-[#006879] hover:bg-[#abedff]/20 rounded-full text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-base">print</span>
                  <span>Print Referral Slip</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="ms-btn-primary px-6 py-2 bg-[#006879] text-white hover:bg-[#004e5c] rounded-full text-xs font-bold cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
