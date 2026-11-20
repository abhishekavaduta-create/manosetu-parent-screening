import React, { useState } from 'react';

interface WhatsAppDeliveryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onVerified: (phoneNumber: string) => void;
  anonymousId: string;
  initialPhone?: string;
}

export const WhatsAppDeliveryModal: React.FC<WhatsAppDeliveryModalProps> = ({
  isOpen,
  onClose,
  onVerified,
  anonymousId,
  initialPhone = '',
}) => {
  const [step, setStep] = useState<'phone' | 'otp' | 'success'>('phone');
  const [phoneNumber, setPhoneNumber] = useState(initialPhone);
  const [otp, setOtp] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [otpError, setOtpError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handlePhoneSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanNumber = phoneNumber.replace(/\D/g, '');
    if (cleanNumber.length !== 10) {
      setPhoneError('Please enter a valid 10-digit mobile number');
      return;
    }
    setPhoneError('');
    setIsSubmitting(true);

    // Simulate instant sending of OTP
    setTimeout(() => {
      setIsSubmitting(false);
      setStep('otp');
      setOtp('4829'); // Pre-fill demo OTP for effortless review
    }, 400);
  };

  const handleOtpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length < 4) {
      setOtpError('Please enter the 4-digit verification code');
      return;
    }
    setOtpError('');
    setIsSubmitting(true);

    setTimeout(() => {
      setIsSubmitting(false);
      setStep('success');
      onVerified(phoneNumber);
    }, 400);
  };

  const handleClose = () => {
    setStep('phone');
    setOtpError('');
    setPhoneError('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl border border-[#f9dec0] text-center relative overflow-hidden">
        {/* Close Button */}
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 p-2 rounded-full text-[#6d797d] hover:bg-[#fff1e5] transition-colors cursor-pointer"
          aria-label="Close"
        >
          <span className="material-symbols-outlined text-xl">close</span>
        </button>

        {/* STEP 1: Phone Number Entry */}
        {step === 'phone' && (
          <div className="space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-[#b1f0d2] text-[#003927] flex items-center justify-center mx-auto shadow-sm">
              <span className="material-symbols-outlined text-3xl">chat</span>
            </div>

            <div>
              <h3 className="font-display font-bold text-xl sm:text-2xl text-[#1b1c1c]">
                Where should we send your report?
              </h3>
              <p className="text-xs sm:text-sm text-[#3d494c] mt-1.5 leading-relaxed">
                Enter a WhatsApp number where you would like to receive your developmental report.
              </p>
            </div>

            {/* Privacy Reassurance Note */}
            <div className="bg-[#fff1e5] border border-[#ffab69]/60 rounded-2xl p-3 text-left flex items-start gap-2.5">
              <span className="material-symbols-outlined text-[#783d01] text-lg shrink-0 mt-0.5">
                shield
              </span>
              <div className="text-xs text-[#783d01]">
                <p className="font-bold">Your Champion's name is not required.</p>
                <p className="text-[#3d494c] mt-0.5">
                  This number is used strictly for report delivery and clinical communication.
                </p>
              </div>
            </div>

            <form onSubmit={handlePhoneSubmit} className="space-y-4 pt-1">
              <div className="text-left">
                <label className="block text-xs font-semibold text-[#1b1c1c] mb-1.5">
                  WhatsApp Number (India)
                </label>
                <div className="flex">
                  <span className="inline-flex items-center px-3.5 rounded-l-xl border border-r-0 border-[#bcc9cc] bg-[#fff1e5] text-xs font-bold text-[#783d01]">
                    +91
                  </span>
                  <input
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => {
                      setPhoneNumber(e.target.value.replace(/\D/g, '').slice(0, 10));
                      if (phoneError) setPhoneError('');
                    }}
                    placeholder="98765 43210"
                    maxLength={10}
                    autoFocus
                    required
                    className="w-full rounded-r-xl border border-[#bcc9cc] bg-[#fff8f4] px-3.5 py-2.5 text-sm font-medium text-[#1b1c1c] focus:border-[#006879] focus:bg-white outline-none tracking-wider"
                  />
                </div>
                {phoneError && (
                  <p className="text-xs text-[#ba1a1a] mt-1 font-medium">{phoneError}</p>
                )}
                <span className="text-[11px] text-[#6d797d] mt-1 block">
                  Reference Profile ID: <strong>{anonymousId}</strong>
                </span>
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={handleClose}
                  className="w-1/3 bg-[#fff1e5] hover:bg-[#ffe4c6] text-[#783d01] font-display font-semibold py-3 rounded-full transition-all cursor-pointer text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-2/3 bg-[#006879] hover:bg-[#004e5c] text-white font-display font-semibold py-3 rounded-full shadow-md shadow-[#006879]/20 transition-all cursor-pointer text-xs sm:text-sm flex items-center justify-center gap-1.5"
                >
                  {isSubmitting ? (
                    <span className="inline-block animate-spin">⏳</span>
                  ) : (
                    <>
                      <span>Verify Number</span>
                      <span className="material-symbols-outlined text-base">arrow_forward</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* STEP 2: OTP Verification */}
        {step === 'otp' && (
          <div className="space-y-4 animate-fadeIn">
            <div className="w-14 h-14 rounded-2xl bg-[#abedff]/40 text-[#004e5c] flex items-center justify-center mx-auto shadow-sm">
              <span className="material-symbols-outlined text-3xl">sms</span>
            </div>

            <div>
              <h3 className="font-display font-bold text-xl sm:text-2xl text-[#1b1c1c]">
                Verify Your Number
              </h3>
              <p className="text-xs sm:text-sm text-[#3d494c] mt-1 leading-relaxed">
                Enter the 4-digit code sent to <strong>+91 {phoneNumber}</strong>
              </p>
            </div>

            {/* Prototype helper badge */}
            <div className="bg-[#b1f0d2]/40 border border-[#69a58a]/40 rounded-xl p-2.5 text-xs text-[#003927] flex items-center justify-between">
              <span>Demo OTP Code: <strong>4829</strong></span>
              <button
                type="button"
                onClick={() => setOtp('4829')}
                className="text-[11px] font-bold underline cursor-pointer text-[#004e5c]"
              >
                Auto-fill
              </button>
            </div>

            <form onSubmit={handleOtpSubmit} className="space-y-4 pt-1">
              <div>
                <input
                  type="text"
                  value={otp}
                  onChange={(e) => {
                    setOtp(e.target.value.replace(/\D/g, '').slice(0, 4));
                    if (otpError) setOtpError('');
                  }}
                  placeholder="• • • •"
                  maxLength={4}
                  autoFocus
                  required
                  className="w-44 mx-auto text-center tracking-[0.6em] font-mono text-2xl font-bold rounded-2xl border-2 border-[#006879] bg-[#fff8f4] py-3 text-[#1b1c1c] focus:bg-white outline-none"
                />
                {otpError && (
                  <p className="text-xs text-[#ba1a1a] mt-1 font-medium">{otpError}</p>
                )}
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setStep('phone')}
                  className="w-1/3 bg-[#fff1e5] hover:bg-[#ffe4c6] text-[#783d01] font-display font-semibold py-3 rounded-full transition-all cursor-pointer text-xs"
                >
                  Change No.
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-2/3 bg-[#2d6952] hover:bg-[#003927] text-white font-display font-semibold py-3 rounded-full shadow-md shadow-[#2d6952]/20 transition-all cursor-pointer text-xs sm:text-sm flex items-center justify-center gap-1.5"
                >
                  {isSubmitting ? (
                    <span className="inline-block animate-spin">⏳</span>
                  ) : (
                    <>
                      <span>Confirm &amp; Verify</span>
                      <span className="material-symbols-outlined text-base">check</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* STEP 3: Verified Success Confirmation */}
        {step === 'success' && (
          <div className="space-y-4 animate-fadeIn">
            <div className="w-16 h-16 rounded-full bg-[#b1f0d2] text-[#003927] flex items-center justify-center mx-auto shadow-md">
              <span className="material-symbols-outlined text-4xl font-bold">verified</span>
            </div>

            <div>
              <h3 className="font-display font-bold text-xl sm:text-2xl text-[#1b1c1c]">
                WhatsApp Number Verified!
              </h3>
              <p className="text-xs sm:text-sm text-[#3d494c] mt-2 leading-relaxed">
                Your WhatsApp number has been verified. Your report will be sent to{' '}
                <strong className="text-[#006879]">+91 {phoneNumber}</strong> after professional review.
              </p>
            </div>

            <div className="bg-[#fff8f4] border border-[#f9dec0] rounded-2xl p-3.5 text-xs text-[#3d494c]">
              <div className="flex justify-between items-center mb-1">
                <span className="text-[#6d797d]">Profile Reference ID:</span>
                <span className="font-mono font-bold text-[#006879]">{anonymousId}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[#6d797d]">Expected Delivery:</span>
                <span className="font-bold text-[#2d6952]">Within 24–48 Hours</span>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={handleClose}
                className="w-full bg-[#006879] hover:bg-[#004e5c] text-white font-display font-semibold py-3.5 rounded-full shadow-md shadow-[#006879]/20 transition-all cursor-pointer text-sm"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
