/**
 * ManoSetu Phone OTP Verification & Parent Account Client Service
 *
 * - Supports country code selector (defaults to +91 with strict 10-digit Indian validation)
 * - Calls server-side /api/otp/send, /api/otp/verify, and /api/screenings/link endpoints
 * - Keeps server-issued HMAC verification token strictly in JS memory (never localStorage)
 * - Deduplicates returning parent accounts cleanly via normalized phoneHash
 * - Never claims live SMS delivery succeeded unless a real SMS provider is configured
 */

import { isStandaloneHtmlMode } from '../utils/runtimeEnv';
import { DomainId } from '../types';

export type OtpDeliveryMode = 'live_sms' | 'preview_not_configured';

export interface CountryCodeOption {
  code: string;
  label: string;
  shortLabel: string;
  maxLength: number;
}

export const SUPPORTED_COUNTRY_CODES: CountryCodeOption[] = [
  { code: '+91', label: 'India (+91)', shortLabel: 'IN +91', maxLength: 10 },
  { code: '+1', label: 'US / Canada (+1)', shortLabel: 'US +1', maxLength: 10 },
  { code: '+44', label: 'United Kingdom (+44)', shortLabel: 'UK +44', maxLength: 11 },
  { code: '+971', label: 'UAE (+971)', shortLabel: 'AE +971', maxLength: 10 },
  { code: '+65', label: 'Singapore (+65)', shortLabel: 'SG +65', maxLength: 8 },
  { code: '+61', label: 'Australia (+61)', shortLabel: 'AU +61', maxLength: 10 },
  { code: '+60', label: 'Malaysia (+60)', shortLabel: 'MY +60', maxLength: 11 },
  { code: '+966', label: 'Saudi Arabia (+966)', shortLabel: 'SA +966', maxLength: 10 },
  { code: '+974', label: 'Qatar (+974)', shortLabel: 'QA +974', maxLength: 8 },
];

export interface SendOtpOptions {
  countryCode?: string;
  parentName?: string;
  parentEmail?: string;
  screeningId?: string;
}

export interface SendOtpResponse {
  ok: boolean;
  smsConfigured: boolean;
  deliveryMode: OtpDeliveryMode;
  challengeId?: string;
  countryCode?: string;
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
  linkedScreeningId?: string;
  isExistingAccount?: boolean;
  accountStatus?: 'existing' | 'created';
  parentName?: string;
  parentEmail?: string;
  phoneHash?: string;
  countryCode?: string;
  maskedPhone?: string;
  verificationMode?: OtpDeliveryMode;
  verifiedAt?: string;
  verificationToken?: string;
  attemptsRemaining?: number;
  error?: string;
}

export interface LinkScreeningResponse {
  ok: boolean;
  serverVerified: boolean;
  parentId?: string;
  anonymousId?: string;
  screeningId?: string;
  linkedAt?: string;
  error?: string;
}

// In-memory server-signed verification token (NEVER stored in localStorage/sessionStorage)
let activeVerificationToken: string | null = null;

export function getActiveVerificationToken(): string | null {
  return activeVerificationToken;
}

export function clearActiveVerificationToken(): void {
  activeVerificationToken = null;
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
 * Masks a 10-digit Indian mobile number for safe UI display (e.g., "+91 ••••••3210").
 */
export function maskIndianMobile(input: string): string {
  const digits = normalizeIndianMobile(input);
  if (digits.length < 4) return '+91 ••••••••••';
  return `+91 ••••••${digits.slice(-4)}`;
}

/**
 * Normalizes a mobile number for the selected country code (defaults to +91).
 */
export function normalizeMobileForCountry(input: string, countryCode: string = '+91'): string {
  if (countryCode === '+91') {
    return normalizeIndianMobile(input);
  }
  const digits = input.replace(/\D/g, '');
  const ccDigits = countryCode.replace(/\D/g, '');
  let local = digits;
  if (local.startsWith(ccDigits) && local.length > ccDigits.length + 6) {
    local = local.slice(ccDigits.length);
  }
  if (local.startsWith('0') && local.length > 7) {
    local = local.slice(1);
  }
  return local.slice(0, 15);
}

/**
 * Validates a mobile number for the selected country code.
 */
export function isValidMobileForCountry(input: string, countryCode: string = '+91'): boolean {
  const normalized = normalizeMobileForCountry(input, countryCode);
  if (countryCode === '+91') {
    return /^[6-9]\d{9}$/.test(normalized);
  }
  return /^\d{7,15}$/.test(normalized);
}

/**
 * Masks a mobile number with its country code for safe UI display.
 */
export function maskMobileForCountry(input: string, countryCode: string = '+91'): string {
  if (countryCode === '+91') {
    return maskIndianMobile(input);
  }
  const digits = normalizeMobileForCountry(input, countryCode);
  if (digits.length < 4) return `${countryCode} ••••••••`;
  const maskedLen = Math.max(4, digits.length - 4);
  return `${countryCode} ${'•'.repeat(maskedLen)}${digits.slice(-4)}`;
}

/**
 * Validates an optional email address (empty string is valid since email is optional).
 */
export function isValidOptionalEmail(input: string): boolean {
  const trimmed = input.trim();
  if (!trimmed) return true;
  if (trimmed.length > 254) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
}

// Standalone offline preview challenge & account deduplication stores (file:// HTML only)
interface StandaloneChallenge {
  challengeId: string;
  countryCode: string;
  normalizedPhone: string;
  otp: string;
  expiresAt: number;
  attemptsRemaining: number;
}
const standaloneChallenges = new Map<string, StandaloneChallenge>();
const standaloneCooldowns = new Map<string, number>();
const standaloneKnownAccounts = new Set<string>();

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
  consentGranted: boolean,
  options: SendOtpOptions = {}
): Promise<SendOtpResponse> {
  const countryCode = options.countryCode || '+91';
  const normalized = normalizeMobileForCountry(rawPhone, countryCode);

  if (!isValidMobileForCountry(normalized, countryCode)) {
    return {
      ok: false,
      smsConfigured: false,
      deliveryMode: 'preview_not_configured',
      cooldownSeconds: 0,
      error: 'invalid_phone',
    };
  }

  if (options.parentEmail && !isValidOptionalEmail(options.parentEmail)) {
    return {
      ok: false,
      smsConfigured: false,
      deliveryMode: 'preview_not_configured',
      cooldownSeconds: 0,
      error: 'invalid_email',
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

  const cooldownKey = `${countryCode}${normalized}`;

  if (isStandaloneHtmlMode()) {
    const now = Date.now();
    const cooldownUntil = standaloneCooldowns.get(cooldownKey) || 0;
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
      countryCode,
      normalizedPhone: normalized,
      otp,
      expiresAt: now + 5 * 60 * 1000,
      attemptsRemaining: 5,
    });
    standaloneCooldowns.set(cooldownKey, now + 45 * 1000);

    return {
      ok: true,
      smsConfigured: false,
      deliveryMode: 'preview_not_configured',
      challengeId,
      countryCode,
      maskedPhone: maskMobileForCountry(normalized, countryCode),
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
        countryCode,
        consentGranted: true,
        parentName: options.parentName?.trim() || undefined,
        parentEmail: options.parentEmail?.trim() || undefined,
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
  rawOtp: string,
  options: SendOtpOptions = {}
): Promise<VerifyOtpResponse> {
  const countryCode = options.countryCode || '+91';
  const normalized = normalizeMobileForCountry(rawPhone, countryCode);
  const cleanOtp = rawOtp.replace(/\D/g, '').trim();

  if (!challengeId || !isValidMobileForCountry(normalized, countryCode)) {
    return { ok: false, verified: false, error: 'invalid_session' };
  }

  if (!/^\d{6}$/.test(cleanOtp)) {
    return { ok: false, verified: false, error: 'invalid_otp_format' };
  }

  if (options.parentEmail && !isValidOptionalEmail(options.parentEmail)) {
    return { ok: false, verified: false, error: 'invalid_email' };
  }

  if (isStandaloneHtmlMode()) {
    const record = standaloneChallenges.get(challengeId);
    if (
      !record ||
      record.normalizedPhone !== normalized ||
      record.countryCode !== countryCode
    ) {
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
    const phoneHash = await deriveStandaloneHash(`${countryCode}${normalized}`);
    const isExistingAccount = standaloneKnownAccounts.has(phoneHash);
    standaloneKnownAccounts.add(phoneHash);
    const code6 = phoneHash.slice(0, 6).toUpperCase();
    return {
      ok: true,
      verified: true,
      anonymousId: `MS-AN-${code6}`,
      parentId: `MS-PAR-${code6}`,
      isExistingAccount,
      accountStatus: isExistingAccount ? 'existing' : 'created',
      parentName: options.parentName?.trim() || undefined,
      parentEmail: options.parentEmail?.trim() || undefined,
      phoneHash,
      countryCode,
      maskedPhone: maskMobileForCountry(normalized, countryCode),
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
        countryCode,
        otpCode: cleanOtp,
        parentName: options.parentName?.trim() || undefined,
        parentEmail: options.parentEmail?.trim() || undefined,
        screeningId: options.screeningId?.trim() || undefined,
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

    // Store server-signed verification token strictly in JS memory
    if (data.verificationToken) {
      activeVerificationToken = data.verificationToken;
    }

    return data;
  } catch {
    return { ok: false, verified: false, error: 'network_error' };
  }
}

/**
 * Links Step 1 child details + Step 2 selected areas with the backend-verified parent account
 * using the in-memory Bearer verification token.
 */
export async function linkVerifiedScreeningSession(payload: {
  screeningId: string;
  selectedDomainIds: DomainId[];
  childProfile: {
    childName?: string;
    isAnonymousChild?: boolean;
    dob: string;
  };
}): Promise<LinkScreeningResponse> {
  if (isStandaloneHtmlMode()) {
    return {
      ok: true,
      serverVerified: false,
      screeningId: payload.screeningId,
      linkedAt: new Date().toISOString(),
    };
  }

  if (!activeVerificationToken) {
    return {
      ok: false,
      serverVerified: false,
      error: 'missing_verification_token',
    };
  }

  try {
    const res = await fetch('/api/screenings/link', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${activeVerificationToken}`,
      },
      body: JSON.stringify(payload),
    });

    const data = (await res.json().catch(() => ({}))) as LinkScreeningResponse;
    if (!res.ok) {
      return {
        ok: false,
        serverVerified: false,
        error: data.error || 'link_failed',
      };
    }
    return data;
  } catch {
    return {
      ok: false,
      serverVerified: false,
      error: 'network_error',
    };
  }
}
