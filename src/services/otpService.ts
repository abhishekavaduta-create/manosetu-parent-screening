/**
 * ManoSetu Phone OTP Verification Client Service
 *
 * - Validates 10-digit Indian mobile numbers (+91)
 * - Calls server-side /api/otp/send and /api/otp/verify endpoints
 * - Never claims SMS delivery succeeded unless a real SMS provider is configured
 * - Associates verified sessions with a privacy-preserving Anonymous Screening ID
 *   without exposing phone numbers in reports or public links
 */

import { isStandaloneHtmlMode } from '../utils/runtimeEnv';

export type OtpDeliveryMode = 'live_sms' | 'preview_not_configured';

export interface SendOtpResponse {
  ok: boolean;
  smsConfigured: boolean;
  deliveryMode: OtpDeliveryMode;
  challengeId?: string;
  maskedPhone?: string;
  cooldownSeconds: number;
  expiresInSeconds?: number;
  /** Only populated when NO real SMS gateway is configured so preview reviewers can test OTP verification honestly */
  previewVerificationCode?: string;
  message?: string;
  error?: string;
  retryAfterSeconds?: number;
}

export interface VerifyOtpResponse {
  ok: boolean;
  verified: boolean;
  anonymousId?: string;
  parentId?: string;
  phoneHash?: string;
  maskedPhone?: string;
  verificationMode?: OtpDeliveryMode;
  verifiedAt?: string;
  attemptsRemaining?: number;
  error?: string;
}

/**
 * Normalizes a user-entered mobile string into 10 local Indian digits (stripping +91, spaces, hyphens).
 */
export function normalizeIndianMobile(input: string): string {
  const digits = input.replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith('0')) {
    return digits.slice(1);
  }
  return digits.slice(0, 10);
}

/**
 * Validates an Indian 10-digit mobile number (starts with 6, 7, 8, or 9).
 */
export function isValidIndianMobile(input: string): boolean {
  const normalized = normalizeIndianMobile(input);
  return /^[6-9]\d{9}$/.test(normalized);
}

/**
 * Masks a 10-digit mobile number for safe UI display (e.g., "+91 ••••••3210").
 */
export function maskIndianMobile(input: string): string {
  const digits = normalizeIndianMobile(input);
  if (digits.length < 4) return '+91 ••••••••••';
  return `+91 ••••••${digits.slice(-4)}`;
}

// Standalone offline preview challenge store (used ONLY when opened as standalone file:// HTML)
interface StandaloneChallenge {
  challengeId: string;
  normalizedPhone: string;
  otp: string;
  expiresAt: number;
  attemptsRemaining: number;
}
const standaloneChallenges = new Map<string, StandaloneChallenge>();
const standaloneCooldowns = new Map<string, number>();

async function deriveStandaloneHash(value: string): Promise<string> {
  try {
    if (typeof crypto !== 'undefined' && crypto.subtle) {
      const encoded = new TextEncoder().encode(`manosetu-standalone-v1:${value}`);
      const digest = await crypto.subtle.digest('SHA-256', encoded);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
  } catch {
    // Fallback deterministic non-cryptographic digest for restricted file:// contexts
  }
  let h1 = 0x811c9dc5;
  for (let i = 0; i < value.length; i++) {
    h1 ^= value.charCodeAt(i);
    h1 = Math.imul(h1, 0x01000193);
  }
  return (h1 >>> 0).toString(16).padStart(8, '0').repeat(4);
}

export async function sendPhoneOtp(
  rawPhone: string,
  consentGranted: boolean
): Promise<SendOtpResponse> {
  const normalized = normalizeIndianMobile(rawPhone);

  if (!isValidIndianMobile(normalized)) {
    return {
      ok: false,
      smsConfigured: false,
      deliveryMode: 'preview_not_configured',
      cooldownSeconds: 0,
      error: 'invalid_phone',
    };
  }

  if (!consentGranted) {
    return {
      ok: false,
      smsConfigured: false,
      deliveryMode: 'preview_not_configured',
      cooldownSeconds: 0,
      error: 'consent_required',
    };
  }

  if (isStandaloneHtmlMode()) {
    const now = Date.now();
    const cooldownUntil = standaloneCooldowns.get(normalized) || 0;
    if (now < cooldownUntil) {
      const retryAfterSeconds = Math.ceil((cooldownUntil - now) / 1000);
      return {
        ok: false,
        smsConfigured: false,
        deliveryMode: 'preview_not_configured',
        cooldownSeconds: retryAfterSeconds,
        retryAfterSeconds,
        error: 'cooldown_active',
      };
    }

    const otp = String(Math.floor(100000 + Math.random() * 900000));
    const challengeId = `standalone-${now}-${Math.floor(1000 + Math.random() * 9000)}`;
    standaloneChallenges.set(challengeId, {
      challengeId,
      normalizedPhone: normalized,
      otp,
      expiresAt: now + 5 * 60 * 1000,
      attemptsRemaining: 5,
    });
    standaloneCooldowns.set(normalized, now + 45 * 1000);

    return {
      ok: true,
      smsConfigured: false,
      deliveryMode: 'preview_not_configured',
      challengeId,
      maskedPhone: maskIndianMobile(normalized),
      cooldownSeconds: 45,
      expiresInSeconds: 300,
      previewVerificationCode: otp,
    };
  }

  try {
    const res = await fetch('/api/otp/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        phoneNumber: normalized,
        consentGranted: true,
      }),
    });

    const data = (await res.json().catch(() => ({}))) as SendOtpResponse;
    if (!res.ok) {
      return {
        ok: false,
        smsConfigured: Boolean(data.smsConfigured),
        deliveryMode: data.deliveryMode || 'preview_not_configured',
        cooldownSeconds: data.retryAfterSeconds || data.cooldownSeconds || 0,
        retryAfterSeconds: data.retryAfterSeconds,
        error: data.error || 'send_failed',
      };
    }

    return data;
  } catch {
    return {
      ok: false,
      smsConfigured: false,
      deliveryMode: 'preview_not_configured',
      cooldownSeconds: 0,
      error: 'network_error',
    };
  }
}

export async function verifyPhoneOtp(
  challengeId: string,
  rawPhone: string,
  rawOtp: string
): Promise<VerifyOtpResponse> {
  const normalized = normalizeIndianMobile(rawPhone);
  const cleanOtp = rawOtp.replace(/\D/g, '').trim();

  if (!challengeId || !isValidIndianMobile(normalized)) {
    return { ok: false, verified: false, error: 'invalid_session' };
  }

  if (!/^\d{6}$/.test(cleanOtp)) {
    return { ok: false, verified: false, error: 'invalid_otp_format' };
  }

  if (isStandaloneHtmlMode()) {
    const record = standaloneChallenges.get(challengeId);
    if (!record || record.normalizedPhone !== normalized) {
      return { ok: false, verified: false, error: 'challenge_not_found' };
    }
    if (Date.now() > record.expiresAt) {
      standaloneChallenges.delete(challengeId);
      return { ok: false, verified: false, error: 'otp_expired' };
    }
    if (record.attemptsRemaining <= 0) {
      standaloneChallenges.delete(challengeId);
      return { ok: false, verified: false, error: 'too_many_attempts' };
    }
    if (record.otp !== cleanOtp) {
      record.attemptsRemaining -= 1;
      return {
        ok: false,
        verified: false,
        attemptsRemaining: record.attemptsRemaining,
        error: 'incorrect_otp',
      };
    }

    standaloneChallenges.delete(challengeId);
    const phoneHash = await deriveStandaloneHash(normalized);
    const code6 = phoneHash.slice(0, 6).toUpperCase();
    return {
      ok: true,
      verified: true,
      anonymousId: `MS-AN-${code6}`,
      parentId: `MS-PAR-${code6}`,
      phoneHash,
      maskedPhone: maskIndianMobile(normalized),
      verificationMode: 'preview_not_configured',
      verifiedAt: new Date().toISOString(),
    };
  }

  try {
    const res = await fetch('/api/otp/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        challengeId,
        phoneNumber: normalized,
        otpCode: cleanOtp,
      }),
    });

    const data = (await res.json().catch(() => ({}))) as VerifyOtpResponse;
    if (!res.ok) {
      return {
        ok: false,
        verified: false,
        attemptsRemaining: data.attemptsRemaining,
        error: data.error || 'verify_failed',
      };
    }
    return data;
  } catch {
    return { ok: false, verified: false, error: 'network_error' };
  }
}
