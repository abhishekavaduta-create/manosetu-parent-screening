import React, { useState } from 'react';
import { WhatsAppDeliveryModal } from './WhatsAppDeliveryModal';
import { PlayStoreButton } from './PlayStoreButton';

interface FinalConfirmationScreenProps {
  onGoHome: () => void;
  onViewTherapistProcess: () => void;
  onViewParentSummary?: () => void;
  onViewTherapistBrief?: () => void;
  anonymousId?: string;
  isVerified?: boolean;
  whatsAppPhone?: string;
  isWhatsAppVerified?: boolean;
  onVerifyWhatsApp: (phoneNumber: string) => void;
}

export const FinalConfirmationScreen: React.FC<FinalConfirmationScreenProps> = ({
  onGoHome,
  onViewTherapistProcess,
  onViewParentSummary,
  onViewTherapistBrief,
  anonymousId = 'MS-CH-78429',
  isVerified = false,
  whatsAppPhone = '',
  isWhatsAppVerified = false,
  onVerifyWhatsApp,
}) => {
  const [showWhatsAppModal, setShowWhatsAppModal] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopyId = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(anonymousId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <main className="flex-grow flex items-center justify-center px-4 sm:px-6 py-8 sm:py-12 relative z-20 min-h-[75vh] animate-fadeIn">
      {/* Decorative Subtle Background Ambient Glows */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0 opacity-30">
        <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-[#abedff]/40 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-72 h-72 bg-[#ffab69]/20 rounded-full blur-3xl" />
      </div>

      <div className="max-w-xl w-full mx-auto space-y-6 text-center relative z-20">
        {/* Neutral Submission Icon */}
        <div className="flex justify-center mb-2 relative">
          <div className="w-20 h-20 sm:w-24 sm:h-24 bg-[#fff8f4] rounded-full shadow-[0px_6px_24px_rgba(0,104,121,0.12)] flex items-center justify-center relative z-10 border-2 border-[#006879]/30 text-[#006879]">
            <span className="material-symbols-outlined text-[44px] sm:text-[52px]">
              task_alt
            </span>
          </div>
        </div>

        {/* Headline & Sub-headline (Strictly Neutral Language) */}
        <div className="space-y-2 px-2">
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#1b1c1c] tracking-tight">
            Your observations have been saved
          </h1>
          <p className="font-sans font-normal text-sm sm:text-base text-[#3d494c] leading-relaxed max-w-lg mx-auto">
            Your observations have been saved in this browser prototype for demonstration. They have not been sent to a secure ManoSetu server or clinical review queue.
          </p>
        </div>

        {/* Developmental Profile ID Card */}
        <div className="bg-[#fff1e5] border-2 border-[#ffab69] rounded-3xl p-4 sm:p-5 flex items-center justify-between gap-3 text-left shadow-xs">
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#783d01]">
                Developmental Profile ID
              </span>
              {isVerified ? (
                <span className="text-[10px] font-bold text-[#003927] bg-[#b1f0d2] px-2 py-0.5 rounded-full">
                  Verified
                </span>
              ) : (
                <span className="text-[10px] font-bold text-[#783d01] bg-[#ffab69]/30 px-2 py-0.5 rounded-full">
                  Anonymous
                </span>
              )}
            </div>
            <p className="font-display font-black text-xl sm:text-2xl text-[#006879] tracking-wider">
              {anonymousId}
            </p>
            <p className="text-xs text-[#3d494c]">
              Use this unique ID to reference this observation with your specialist.
            </p>
          </div>

          <button
            type="button"
            onClick={handleCopyId}
            className="bg-white hover:bg-[#fff8f4] text-[#006879] border border-[#ffab69] rounded-2xl px-3.5 py-2 text-xs font-bold font-display flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer shrink-0 shadow-xs"
          >
            <span className="material-symbols-outlined text-base">
              {copied ? 'check' : 'content_copy'}
            </span>
            <span>{copied ? 'Copied!' : 'Copy ID'}</span>
          </button>
        </div>

        {/* Primary Outcome Action: View Developmental Summary Card */}
        {onViewParentSummary && (
          <div className="bg-gradient-to-r from-[#006879] to-[#20a7c1] rounded-3xl p-5 text-white text-left shadow-md flex items-center justify-between gap-3">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded-full text-white inline-block mb-1">
                Immediate Parent Insights
              </span>
              <h2 className="font-display font-bold text-base sm:text-lg">
                View Parent Developmental Summary
              </h2>
              <p className="text-xs text-[#abedff] mt-0.5">
                Explore observed strengths, discussion areas, and home activities.
              </p>
            </div>
            <button
              type="button"
              onClick={onViewParentSummary}
              className="bg-white hover:bg-[#fff8f4] text-[#006879] px-4 py-2.5 rounded-2xl font-display font-bold text-xs shrink-0 cursor-pointer shadow-sm active:scale-95 transition-all"
            >
              View Summary
            </button>
          </div>
        )}

        {/* What happens next? Explanation Card */}
        <div className="bg-white rounded-3xl p-5 sm:p-6 shadow-[0px_4px_20px_rgba(32,167,193,0.08)] border border-[#f9dec0] text-left relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-[#61d5f1]/10 rounded-bl-full pointer-events-none" />
          <div className="flex items-start gap-4 relative z-10">
            <div className="w-11 h-11 bg-[#20a7c1]/15 rounded-2xl flex items-center justify-center text-[#006879] shrink-0">
              <span className="material-symbols-outlined text-2xl">
                clinical_notes
              </span>
            </div>
            <div className="flex-1">
              <h2 className="font-display font-bold text-base sm:text-lg text-[#1b1c1c] mb-1">
                What happens next?
              </h2>
              <p className="text-xs sm:text-sm text-[#3d494c] leading-relaxed">
                A child-development professional will review the information you shared and use it to understand your Champion's developmental profile.
              </p>

              {/* Embedded Secondary CTAs */}
              <div className="mt-3.5 pt-3 border-t border-[#f9dec0]/70 flex items-center justify-between flex-wrap gap-2">
                <button
                  type="button"
                  onClick={onViewTherapistProcess}
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#006879] hover:text-[#004e5c] bg-[#fff1e5] hover:bg-[#ffe4c6] px-3.5 py-1.5 rounded-full border border-[#ffab69]/50 transition-all cursor-pointer active:scale-95"
                >
                  <span>What Will Your Therapist Do?</span>
                  <span className="material-symbols-outlined text-sm">arrow_forward</span>
                </button>

                {onViewTherapistBrief && (
                  <button
                    type="button"
                    onClick={onViewTherapistBrief}
                    className="inline-flex items-center gap-1 text-xs text-[#6d797d] hover:text-[#006879] cursor-pointer"
                  >
                    <span>Specialist Workspace</span>
                    <span className="material-symbols-outlined text-sm">open_in_new</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* WhatsApp Delivery Status if already verified */}
        {isWhatsAppVerified && whatsAppPhone && (
          <div className="bg-[#b1f0d2]/30 border border-[#69a58a]/40 rounded-2xl p-3.5 text-left flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-xs text-[#003927]">
              <span className="material-symbols-outlined text-lg text-[#2d6952]">chat</span>
              <div>
                <p className="font-bold">Report Scheduled for WhatsApp Delivery</p>
                <p className="text-[#3d494c]">Sending to: <strong>+91 {whatsAppPhone}</strong></p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowWhatsAppModal(true)}
              className="text-[11px] font-bold text-[#006879] underline cursor-pointer hover:text-[#004e5c]"
            >
              Change
            </button>
          </div>
        )}

        {/* Action CTAs */}
        <div className="pt-2 space-y-3.5">
          {/* Primary CTA for Anonymous Parents: Get Your Report via WhatsApp */}
          {!isVerified && !isWhatsAppVerified && (
            <button
              type="button"
              onClick={() => setShowWhatsAppModal(true)}
              className="w-full bg-[#2d6952] hover:bg-[#003927] text-white font-display font-semibold text-base py-4 px-6 rounded-full shadow-lg shadow-[#2d6952]/25 transition-all active:scale-[0.98] cursor-pointer flex items-center justify-center gap-2"
            >
              <span className="material-symbols-outlined text-xl">chat</span>
              <span>Get Your Report via WhatsApp</span>
              <span className="material-symbols-outlined text-lg">arrow_forward</span>
            </button>
          )}

          {/* Download ManoSetu App on Play Store CTA */}
          <div className="pt-2">
            <PlayStoreButton variant="card" />
          </div>

          {/* Return to Home action */}
          <div className="pt-2">
            <button
              type="button"
              onClick={onGoHome}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#006879] hover:text-[#004e5c] transition-colors cursor-pointer"
            >
              <span className="material-symbols-outlined text-base">home</span>
              <span>Return to Home</span>
            </button>
          </div>
        </div>
      </div>

      {/* WhatsApp Modal Dialog */}
      <WhatsAppDeliveryModal
        isOpen={showWhatsAppModal}
        onClose={() => setShowWhatsAppModal(false)}
        onVerified={(phone) => {
          onVerifyWhatsApp(phone);
        }}
        anonymousId={anonymousId}
        initialPhone={whatsAppPhone}
      />
    </main>
  );
};
