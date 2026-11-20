/**
 * WhatsApp Report Delivery Service Interface & Placeholder Implementation
 *
 * Integration boundary for phone verification, OTP generation, and scheduling
 * report delivery via WhatsApp for anonymous parents.
 */

export interface RequestOtpResponse {
  success: boolean;
  message: string;
  demoOtp?: string; // Only present in mock/prototype mode for testing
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

/**
 * Service to manage WhatsApp report delivery and OTP verification
 */
export const whatsappService = {
  /**
   * Requests a one-time verification password for a WhatsApp number.
   *
   * PROTOTYPE BEHAVIOUR:
   * Generates a deterministic mock OTP (e.g., '1234' or random 4-digit code)
   * without calling external SMS/WhatsApp gateways.
   *
   * PRODUCTION BACKEND DEPENDENCY:
   * POST /api/v1/auth/whatsapp/request-otp
   * Payload: { phoneNumber: string, anonymousId: string }
   * Provider: Twilio WhatsApp / Meta Cloud API / Gupshup / Karix
   */
  async requestOtp(
    phoneNumber: string,
    anonymousId: string
  ): Promise<RequestOtpResponse> {
    console.info(
      `[whatsappService.requestOtp] Requesting OTP for ${phoneNumber}, ID: ${anonymousId}`
    );

    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          message: 'OTP sent to your WhatsApp number.',
          demoOtp: '1234',
          expiresInSeconds: 300,
        });
      }, 500);
    });
  },

  /**
   * Verifies the OTP entered by the parent.
   *
   * PROTOTYPE BEHAVIOUR:
   * Validates against length == 4 (accepting demo OTP '1234').
   *
   * PRODUCTION BACKEND DEPENDENCY:
   * POST /api/v1/auth/whatsapp/verify-otp
   * Payload: { phoneNumber: string, otp: string, anonymousId: string }
   */
  async verifyOtp(
    phoneNumber: string,
    otp: string,
    anonymousId: string
  ): Promise<VerifyOtpResponse> {
    console.info(
      `[whatsappService.verifyOtp] Verifying OTP for ${phoneNumber}, ID: ${anonymousId}`
    );

    return new Promise((resolve) => {
      setTimeout(() => {
        const isValid = otp.trim().length === 4;
        resolve({
          success: isValid,
          verified: isValid,
          message: isValid
            ? 'WhatsApp number successfully verified.'
            : 'Invalid verification code. Please check and try again.',
        });
      }, 400);
    });
  },

  /**
   * Schedules WhatsApp report delivery for a verified anonymous observation.
   *
   * PRODUCTION BACKEND DEPENDENCY:
   * POST /api/v1/reports/schedule-delivery
   * Payload: { anonymousId: string, whatsAppNumber: string }
   */
  async scheduleDelivery(
    anonymousId: string,
    whatsAppNumber: string
  ): Promise<ScheduleWhatsAppDeliveryResponse> {
    console.info(
      `[whatsappService.scheduleDelivery] Delivery scheduled for ${anonymousId} -> ${whatsAppNumber}`
    );

    return {
      success: true,
      anonymousId,
      whatsAppNumber,
      scheduledAt: new Date().toISOString(),
      status: 'pending_review',
    };
  },
};
