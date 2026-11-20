/**
 * WhatsApp report delivery service — prototype boundary.
 *
 * This repository does not include a live OTP gateway. The methods below
 * deliberately refuse to represent a local/demo interaction as verification.
 * Production verification must be performed server-side by a configured
 * WhatsApp/SMS provider, with expiry, rate limiting and attempt controls.
 */
export interface RequestOtpResponse {
  success: boolean;
  message: string;
  demoOtp?: string;
  expiresInSeconds: number;
}

export interface VerifyOtpResponse {
  success: boolean;
  verified: boolean;
  message: string;
}

export interface ScheduleWhatsAppDeliveryResponse {
  success: boolean;
  anonymousId: string;
  whatsAppNumber: string;
  scheduledAt: string;
  status: 'pending_review' | 'queued' | 'delivered';
}

export const whatsappService = {
  async requestOtp(
    _phoneNumber: string,
    _anonymousId: string
  ): Promise<RequestOtpResponse> {
    return {
      success: false,
      message: 'Phone verification is not configured in this prototype. No OTP was sent.',
      expiresInSeconds: 0,
    };
  },

  async verifyOtp(
    _phoneNumber: string,
    _otp: string,
    _anonymousId: string
  ): Promise<VerifyOtpResponse> {
    return {
      success: false,
      verified: false,
      message: 'Phone number ownership cannot be verified in this prototype.',
    };
  },

  async scheduleDelivery(
    anonymousId: string,
    whatsAppNumber: string
  ): Promise<ScheduleWhatsAppDeliveryResponse> {
    return {
      success: false,
      anonymousId,
      whatsAppNumber,
      scheduledAt: new Date().toISOString(),
      status: 'pending_review',
    };
  },
};
