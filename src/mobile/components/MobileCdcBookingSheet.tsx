import React, { useState } from 'react';
import { Building2, CheckCircle2, MapPin, Search, ShieldCheck, X } from 'lucide-react';
import { CdcPartnerInfo, CdcReferralSlip } from '../../types';
import { DEMO_CDC_PARTNERS, searchCdcs } from '../../data/demonstrationCDCs';
import { ParentOutcomeReport } from '../../utils/observationInterpreter';
import { AssessmentBookingContext } from '../../services/assessmentBookingIntegration';

interface MobileCdcBookingSheetProps {
  isOpen: boolean;
  onClose: () => void;
  report: ParentOutcomeReport;
  bookingContext?: AssessmentBookingContext;
  phoneMasked?: string;
  onConfirmBooking?: (referralSlip: CdcReferralSlip) => void;
}

/**
 * Mobile bottom-sheet drawer for CDC Discovery & Demo Assessment Referral.
 * Preserves the exact honest demonstration-only flow (never fakes a live clinical booking)
 * using inline SVG icons and thumb-friendly mobile controls.
 */
export const MobileCdcBookingSheet: React.FC<MobileCdcBookingSheetProps> = ({
  isOpen,
  onClose,
  report,
  bookingContext,
  phoneMasked,
  onConfirmBooking,
}) => {
  const [step, setStep] = useState<'consent' | 'select_cdc' | 'slip_preview' | 'completed'>('consent');
  const [hasConsent, setHasConsent] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState('all');
  const [selectedCdc, setSelectedCdc] = useState<CdcPartnerInfo>(DEMO_CDC_PARTNERS[0]);
  const [consultationMode, setConsultationMode] = useState<'in_clinic' | 'online_video'>('in_clinic');
  const [createdSlip, setCreatedSlip] = useState<CdcReferralSlip | null>(null);

  if (!isOpen) return null;

  const filteredCdcs = searchCdcs(searchQuery, selectedCity);
  const cities = ['all', 'Hyderabad', 'Bengaluru', 'Chennai', 'Mumbai', 'Pune'];

  const flaggedDomains = report.domainsExplored
    .filter((d) => d.discussionTopics.length > 0)
    .map((d) => ({
      domainId: d.id,
      domainTitle: d.title,
      reason: `${d.discussionTopics.length} observation(s) noted for gentle support or discussion`,
    }));

  const handleConfirm = () => {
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
      therapistIntakeNotes:
        report.primaryConcern?.question || 'Parent requested CDC consultation guidance.',
      bookingStatus: 'requested',
    };
    setCreatedSlip(slip);
    onConfirmBooking?.(slip);
    setStep('completed');
  };

  return (
    <div
      data-testid="mobile-cdc-booking-sheet"
      role="dialog"
      aria-modal="true"
      aria-label="Book a Developmental Assessment"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 backdrop-blur-xs"
    >
      <div className="w-full max-w-[430px] bg-white rounded-t-3xl shadow-2xl border-t border-[#EFE2D3] flex flex-col max-h-[88dvh] mobile-enter">
        {/* Grab Handle */}
        <div className="pt-2.5 pb-1 flex justify-center">
          <div className="w-10 h-1 rounded-full bg-[#d8cfc5]" />
        </div>

        {/* Sheet Header */}
        <div className="px-4 pb-3 border-b border-[#EFE2D3] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-8 h-8 rounded-xl bg-[#1DB2C7]/15 text-[#006879] flex items-center justify-center shrink-0">
              <Building2 className="w-4 h-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h2 className="font-display font-bold text-sm text-[#006879] truncate">
                Child Development Centre Referral
              </h2>
              <p className="text-[11px] text-[#556063] truncate">
                {step === 'consent' && 'Step 1 of 3 · Privacy Consent'}
                {step === 'select_cdc' && 'Step 2 of 3 · Sample Centre Directory'}
                {step === 'slip_preview' && 'Step 3 of 3 · Review Referral Summary'}
                {step === 'completed' && 'Prototype Referral Slip Ready'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking dialog"
            className="mobile-tap w-9 h-9 rounded-full bg-[#fff8f4] text-[#4e5b5e] flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-4 py-3.5 space-y-3.5 text-xs text-[#261907]">
          {/* Honest Prototype Disclosure */}
          <div className="rounded-xl bg-[#fffaf5] border border-[#FCCD9C] px-3 py-2.5 text-[11.5px] text-[#783d01] leading-relaxed">
            <strong>Prototype Notice:</strong> This standalone preview uses sample centre records
            for demonstration only. Live appointment booking requires backend integration.
          </div>

          {/* Preserved Screening Context */}
          {bookingContext && (
            <div
              data-testid="cdc-preserved-screening-context"
              className="rounded-xl bg-[#f4fbfd] border border-[#1DB2C7]/35 px-3 py-2.5 flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <span className="text-[10.5px] font-semibold text-[#556063] block">
                  Screening Context
                </span>
                <span className="font-mono font-bold text-xs text-[#006879] block truncate">
                  {bookingContext.screeningId}
                </span>
              </div>
              {bookingContext.summaryScore !== null && (
                <span className="font-display font-extrabold text-sm text-[#006879] whitespace-nowrap tabular-nums">
                  {bookingContext.summaryScore} / 100
                </span>
              )}
            </div>
          )}

          {step === 'consent' && (
            <div className="space-y-3">
              <div className="flex items-start gap-2.5 p-3 rounded-xl bg-[#f5fbf8] border border-[#7DC7AB]/50">
                <ShieldCheck className="w-5 h-5 text-[#2d6952] shrink-0 mt-0.5" aria-hidden="true" />
                <p className="text-xs text-[#1b1c1c] leading-relaxed">
                  Only your anonymous developmental profile ({report.profileId}), age group, and
                  selected observations are prepared for the centre intake team. Your mobile number
                  remains private.
                </p>
              </div>

              <label className="flex items-start gap-2.5 p-3 rounded-xl bg-white border border-[#EFE2D3] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={hasConsent}
                  onChange={(e) => setHasConsent(e.target.checked)}
                  className="mt-0.5 w-4 h-4 accent-[#006879] shrink-0 cursor-pointer"
                />
                <span className="text-xs text-[#261907] leading-snug">
                  I agree to prepare a privacy-safe developmental referral summary for a Child
                  Development Centre specialist.
                </span>
              </label>
            </div>
          )}

          {step === 'select_cdc' && (
            <div className="space-y-3">
              <div className="relative">
                <Search className="w-4 h-4 text-[#6d797d] absolute left-3 top-3" aria-hidden="true" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search centre or specialty..."
                  className="w-full min-h-[42px] rounded-xl border border-[#bcc9cc] bg-[#fffaf5] pl-9 pr-3 py-2 text-base text-[#1b1c1c] outline-none focus:border-[#006879] focus:bg-white"
                />
              </div>

              <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                {cities.map((city) => (
                  <button
                    key={city}
                    type="button"
                    onClick={() => setSelectedCity(city)}
                    className={`min-h-[34px] px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap cursor-pointer border ${
                      selectedCity === city
                        ? 'bg-[#006879] text-white border-[#006879]'
                        : 'bg-white text-[#4e5b5e] border-[#EFE2D3]'
                    }`}
                  >
                    {city === 'all' ? 'All Cities' : city}
                  </button>
                ))}
              </div>

              <div className="space-y-2">
                {filteredCdcs.map((cdc) => (
                  <button
                    key={cdc.id}
                    type="button"
                    onClick={() => {
                      setSelectedCdc(cdc);
                      setStep('slip_preview');
                    }}
                    className="mobile-tap w-full text-left p-3 rounded-xl bg-white border border-[#EFE2D3] hover:border-[#1DB2C7] space-y-1 cursor-pointer"
                  >
                    <p className="font-display font-bold text-sm text-[#1b1c1c]">{cdc.name}</p>
                    <p className="text-[11px] text-[#556063] flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#1DB2C7] shrink-0" aria-hidden="true" />
                      <span>
                        {cdc.city}, {cdc.state}
                      </span>
                    </p>
                    <p className="text-[11px] text-[#006879] font-medium">
                      {cdc.specialties.slice(0, 3).join(' · ')}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 'slip_preview' && (
            <div className="space-y-3">
              <div className="p-3 rounded-xl bg-[#fffaf5] border border-[#EFE2D3] space-y-1">
                <p className="text-[11px] font-semibold text-[#556063]">Selected Sample Centre</p>
                <p className="font-display font-bold text-sm text-[#006879]">{selectedCdc.name}</p>
                <p className="text-xs text-[#4e5b5e]">
                  {selectedCdc.address} · {selectedCdc.city}, {selectedCdc.state}
                </p>
              </div>

              <div className="space-y-1.5">
                <p className="font-display font-bold text-xs text-[#1b1c1c]">Preferred Mode</p>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'in_clinic', label: 'In-Clinic Visit' },
                    { id: 'online_video', label: 'Online Video' },
                  ].map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => setConsultationMode(mode.id as 'in_clinic' | 'online_video')}
                      className={`min-h-[42px] rounded-xl border text-xs font-bold cursor-pointer ${
                        consultationMode === mode.id
                          ? 'border-[#006879] bg-[#eef8fa] text-[#006879]'
                          : 'border-[#EFE2D3] bg-white text-[#4e5b5e]'
                      }`}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 'completed' && createdSlip && (
            <div className="p-4 rounded-2xl bg-[#f5fbf8] border border-[#7DC7AB] text-center space-y-2">
              <CheckCircle2 className="w-9 h-9 text-[#2d6952] mx-auto" aria-hidden="true" />
              <p className="font-display font-extrabold text-base text-[#003927]">
                Demo Referral Slip Prepared
              </p>
              <p className="font-mono font-bold text-xs text-[#006879]">{createdSlip.referralId}</p>
              <p className="text-xs text-[#3d494c] leading-relaxed">
                Sample centre: <strong>{createdSlip.targetCdc.name}</strong> ({consultationMode === 'in_clinic' ? 'In-Clinic' : 'Online Video'}). No live appointment was booked in prototype mode.
              </p>
            </div>
          )}
        </div>

        {/* Sticky Sheet Footer CTA */}
        <div className="px-4 py-3 pb-safe border-t border-[#EFE2D3] bg-white flex items-center gap-2">
          {step === 'consent' && (
            <button
              type="button"
              disabled={!hasConsent}
              onClick={() => setStep('select_cdc')}
              className={`w-full min-h-[46px] rounded-full font-display font-bold text-sm ${
                hasConsent
                  ? 'mobile-tap bg-[#006879] text-white cursor-pointer'
                  : 'bg-[#e4e2e2] text-[#6d797d] cursor-not-allowed'
              }`}
            >
              Continue to Centres
            </button>
          )}
          {step === 'select_cdc' && (
            <button
              type="button"
              onClick={() => setStep('consent')}
              className="mobile-tap w-full min-h-[44px] rounded-full border border-[#bcc9cc] text-[#006879] font-display font-semibold text-sm cursor-pointer"
            >
              Back
            </button>
          )}
          {step === 'slip_preview' && (
            <>
              <button
                type="button"
                onClick={() => setStep('select_cdc')}
                className="mobile-tap min-h-[46px] px-4 rounded-full border border-[#bcc9cc] text-[#006879] font-display font-semibold text-sm cursor-pointer"
              >
                Back
              </button>
              <button
                type="button"
                onClick={handleConfirm}
                className="mobile-tap flex-1 min-h-[46px] rounded-full bg-[#006879] text-white font-display font-bold text-sm cursor-pointer"
              >
                Generate Demo Referral Slip
              </button>
            </>
          )}
          {step === 'completed' && (
            <button
              type="button"
              onClick={onClose}
              className="mobile-tap w-full min-h-[46px] rounded-full bg-[#006879] text-white font-display font-bold text-sm cursor-pointer"
            >
              Done
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
