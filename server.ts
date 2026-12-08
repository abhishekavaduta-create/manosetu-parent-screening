import express from 'express';
import dotenv from 'dotenv';
import crypto from 'node:crypto';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const app = express();
const PORT = 3000;

// Allow up to 10MB JSON payload for short base64 voice recordings (processed strictly in-memory)
app.use(express.json({ limit: '10mb' }));

// ============================================================================
// Secure Server-Side Phone OTP Verification & Parent Account Deduplication
// ============================================================================
const OTP_PEPPER =
  (process.env.OTP_HASH_PEPPER && process.env.OTP_HASH_PEPPER.trim().length >= 16
    ? process.env.OTP_HASH_PEPPER.trim()
    : crypto.randomBytes(32).toString('hex'));

const OTP_TTL_MS = 5 * 60 * 1000; // 5 minutes
const OTP_COOLDOWN_MS = 45 * 1000; // 45-second resend cooldown
const OTP_MAX_VERIFY_ATTEMPTS = 5;
const OTP_RATE_WINDOW_MS = 15 * 60 * 1000;
const OTP_MAX_SENDS_PER_WINDOW = 5;
const VERIFICATION_TOKEN_TTL_MS = 4 * 60 * 60 * 1000; // 4 hours

const ALLOWED_COUNTRY_CODES = new Set([
  '+91',
  '+1',
  '+44',
  '+971',
  '+65',
  '+61',
  '+60',
  '+966',
  '+974',
]);

const VALID_DOMAIN_IDS = new Set([
  'communication',
  'understanding',
  'social',
  'play',
  'movement',
  'fine_motor',
  'sensory',
  'feeding',
  'behaviour',
  'routines',
]);

interface ServerOtpChallenge {
  challengeId: string;
  phoneHash: string;
  countryCode: string;
  maskedPhone: string;
  otpHashHex: string;
  otpSalt: string;
  expiresAt: number;
  attemptsRemaining: number;
  deliveryMode: 'live_sms' | 'preview_not_configured';
}

interface LinkedScreeningSummary {
  screeningId: string;
  childDisplayName: string;
  isAnonymousChild: boolean;
  dob: string;
  selectedDomainIds: string[];
  linkedAt: string;
}

interface ParentAccountRecord {
  parentId: string;
  anonymousId: string;
  phoneHash: string;
  countryCode: string;
  maskedPhone: string;
  parentName: string;
  parentEmail?: string;
  createdAt: string;
  lastVerifiedAt: string;
  linkedScreenings: LinkedScreeningSummary[];
}

interface VerificationTokenPayload {
  parentId: string;
  anonymousId: string;
  phoneHash: string;
  iat: number;
  exp: number;
}

const otpChallenges = new Map<string, ServerOtpChallenge>();
const otpSendTimestamps = new Map<string, number[]>();
const parentAccounts = new Map<string, ParentAccountRecord>();

function normalizeCountryCodeServer(raw: unknown): string | null {
  if (raw === undefined || raw === null || raw === '') return '+91';
  if (typeof raw !== 'string') return null;
  const cleaned = raw.trim();
  return ALLOWED_COUNTRY_CODES.has(cleaned) ? cleaned : null;
}

function normalizeMobileForCountryServer(raw: unknown, countryCode: string): string | null {
  if (typeof raw !== 'string') return null;
  const digits = raw.replace(/\D/g, '');
  const ccDigits = countryCode.replace(/\D/g, '');

  if (countryCode === '+91') {
    const local =
      digits.length === 12 && digits.startsWith('91')
        ? digits.slice(2)
        : digits.length === 11 && digits.startsWith('0')
          ? digits.slice(1)
          : digits;
    return /^[6-9]\d{9}$/.test(local) ? local : null;
  }

  let local = digits;
  if (local.startsWith(ccDigits) && local.length > ccDigits.length + 6) {
    local = local.slice(ccDigits.length);
  }
  if (local.startsWith('0') && local.length > 7) {
    local = local.slice(1);
  }
  return /^\d{7,15}$/.test(local) ? local : null;
}

function sanitizeOptionalEmailServer(raw: unknown): { valid: boolean; value?: string } {
  if (raw === undefined || raw === null) return { valid: true };
  if (typeof raw !== 'string') return { valid: false };
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed) return { valid: true };
  if (trimmed.length > 254) return { valid: false };
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  return emailRegex.test(trimmed) ? { valid: true, value: trimmed } : { valid: false };
}

function sanitizeParentNameServer(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw.replace(/\s+/g, ' ').trim().slice(0, 120);
}

function hashPhoneNumber(countryCode: string, localDigits: string): string {
  return crypto
    .createHmac('sha256', OTP_PEPPER)
    .update(`${countryCode}${localDigits}`)
    .digest('hex');
}

function maskPhoneNumber(countryCode: string, localDigits: string): string {
  const visibleLast4 = localDigits.slice(-4);
  const maskedLen = Math.max(4, localDigits.length - 4);
  return `${countryCode} ${'•'.repeat(maskedLen)}${visibleLast4}`;
}

function deriveAnonymousIdentifiers(phoneHash: string): { anonymousId: string; parentId: string } {
  const token = crypto
    .createHmac('sha256', OTP_PEPPER)
    .update(`manosetu-anon-v1:${phoneHash}`)
    .digest('hex')
    .slice(0, 6)
    .toUpperCase();
  return {
    anonymousId: `MS-AN-${token}`,
    parentId: `MS-PAR-${token}`,
  };
}

function hashOtpCode(otpCode: string, salt: string): string {
  return crypto.scryptSync(otpCode, salt, 32).toString('hex');
}

function signVerificationToken(payload: VerificationTokenPayload): string {
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = crypto
    .createHmac('sha256', OTP_PEPPER)
    .update(`manosetu-verify-v1:${encodedPayload}`)
    .digest('base64url');
  return `${encodedPayload}.${signature}`;
}

function verifyVerificationToken(token: string): VerificationTokenPayload | null {
  if (typeof token !== 'string' || !token.includes('.')) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encodedPayload, incomingSig] = parts;
  if (!encodedPayload || !incomingSig) return null;

  const expectedSig = crypto
    .createHmac('sha256', OTP_PEPPER)
    .update(`manosetu-verify-v1:${encodedPayload}`)
    .digest('base64url');

  const incomingBuf = Buffer.from(incomingSig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (incomingBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(incomingBuf, expectedBuf)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(encodedPayload, 'base64url').toString('utf8')
    ) as VerificationTokenPayload;
    if (
      !parsed ||
      typeof parsed.parentId !== 'string' ||
      typeof parsed.anonymousId !== 'string' ||
      typeof parsed.phoneHash !== 'string' ||
      typeof parsed.exp !== 'number'
    ) {
      return null;
    }
    if (Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

function cleanupExpiredOtpChallenges(): void {
  const now = Date.now();
  for (const [id, entry] of otpChallenges.entries()) {
    if (now > entry.expiresAt) {
      otpChallenges.delete(id);
    }
  }
}

async function dispatchLiveSmsOtp(
  countryCode: string,
  localDigits: string,
  otpCode: string
): Promise<{
  configured: boolean;
  sent: boolean;
  provider?: 'twilio' | 'msg91';
  error?: string;
}> {
  const e164Phone = `${countryCode}${localDigits}`;
  const digitsOnlyPhone = `${countryCode.replace(/\D/g, '')}${localDigits}`;

  const twilioSid = process.env.TWILIO_ACCOUNT_SID?.trim();
  const twilioToken = process.env.TWILIO_AUTH_TOKEN?.trim();
  const twilioFrom = process.env.TWILIO_FROM_NUMBER?.trim();

  if (twilioSid && twilioToken && twilioFrom) {
    try {
      const url = `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(twilioSid)}/Messages.json`;
      const body = new URLSearchParams({
        To: e164Phone,
        From: twilioFrom,
        Body: `Your ManoSetu screening verification code is ${otpCode}. It expires in 5 minutes. Do not share this code.`,
      });
      const auth = Buffer.from(`${twilioSid}:${twilioToken}`).toString('base64');
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          Authorization: `Basic ${auth}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: body.toString(),
      });
      if (!response.ok) {
        return { configured: true, sent: false, provider: 'twilio', error: 'SMS provider rejected request.' };
      }
      return { configured: true, sent: true, provider: 'twilio' };
    } catch {
      return { configured: true, sent: false, provider: 'twilio', error: 'Unable to reach SMS provider.' };
    }
  }

  const msg91Key = process.env.MSG91_AUTH_KEY?.trim();
  const msg91Template = process.env.MSG91_TEMPLATE_ID?.trim();
  if (msg91Key && msg91Template) {
    try {
      const response = await fetch('https://control.msg91.com/api/v5/otp', {
        method: 'POST',
        headers: {
          authkey: msg91Key,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          template_id: msg91Template,
          mobile: digitsOnlyPhone,
          otp: otpCode,
        }),
      });
      if (!response.ok) {
        return { configured: true, sent: false, provider: 'msg91', error: 'SMS provider rejected request.' };
      }
      return { configured: true, sent: true, provider: 'msg91' };
    } catch {
      return { configured: true, sent: false, provider: 'msg91', error: 'Unable to reach SMS provider.' };
    }
  }

  return { configured: false, sent: false };
}

/**
 * POST /api/otp/send
 * Requires valid mobile number (with allowlisted country code, default +91) + consent.
 * Sends live SMS only if Twilio/MSG91 is configured; otherwise returns explicit preview_not_configured mode.
 */
app.post('/api/otp/send', async (req, res) => {
  cleanupExpiredOtpChallenges();

  const { phoneNumber, countryCode: rawCountryCode, consentGranted, parentEmail } = req.body || {};
  const countryCode = normalizeCountryCodeServer(rawCountryCode);
  if (!countryCode) {
    return res.status(400).json({ ok: false, error: 'invalid_country_code' });
  }

  const normalizedPhone = normalizeMobileForCountryServer(phoneNumber, countryCode);
  if (!normalizedPhone) {
    return res.status(400).json({ ok: false, error: 'invalid_phone' });
  }

  const emailCheck = sanitizeOptionalEmailServer(parentEmail);
  if (!emailCheck.valid) {
    return res.status(400).json({ ok: false, error: 'invalid_email' });
  }

  if (consentGranted !== true) {
    return res.status(400).json({ ok: false, error: 'consent_required' });
  }

  const phoneHash = hashPhoneNumber(countryCode, normalizedPhone);
  const now = Date.now();
  const recentSends = (otpSendTimestamps.get(phoneHash) || []).filter(
    (ts) => now - ts < OTP_RATE_WINDOW_MS
  );

  if (recentSends.length > 0) {
    const msSinceLast = now - recentSends[recentSends.length - 1];
    if (msSinceLast < OTP_COOLDOWN_MS) {
      const retryAfterSeconds = Math.ceil((OTP_COOLDOWN_MS - msSinceLast) / 1000);
      return res.status(429).json({
        ok: false,
        error: 'cooldown_active',
        retryAfterSeconds,
        cooldownSeconds: retryAfterSeconds,
      });
    }
  }

  if (recentSends.length >= OTP_MAX_SENDS_PER_WINDOW) {
    return res.status(429).json({
      ok: false,
      error: 'too_many_requests',
      retryAfterSeconds: 60,
      cooldownSeconds: 60,
    });
  }

  const otpCode = String(crypto.randomInt(100000, 1000000));
  const otpSalt = crypto.randomBytes(16).toString('hex');
  const otpHashHex = hashOtpCode(otpCode, otpSalt);
  const challengeId = crypto.randomUUID();
  const maskedPhone = maskPhoneNumber(countryCode, normalizedPhone);

  const smsResult = await dispatchLiveSmsOtp(countryCode, normalizedPhone, otpCode);
  if (smsResult.configured && !smsResult.sent) {
    return res.status(502).json({
      ok: false,
      smsConfigured: true,
      deliveryMode: 'live_sms',
      error: 'sms_delivery_failed',
    });
  }

  const isProductionStrict =
    process.env.NODE_ENV === 'production' && process.env.ALLOW_PREVIEW_OTP !== 'true';

  if (!smsResult.configured && isProductionStrict) {
    return res.status(503).json({
      ok: false,
      smsConfigured: false,
      deliveryMode: 'preview_not_configured',
      error: 'sms_not_configured',
    });
  }

  const deliveryMode: 'live_sms' | 'preview_not_configured' = smsResult.configured
    ? 'live_sms'
    : 'preview_not_configured';

  otpChallenges.set(challengeId, {
    challengeId,
    phoneHash,
    countryCode,
    maskedPhone,
    otpHashHex,
    otpSalt,
    expiresAt: now + OTP_TTL_MS,
    attemptsRemaining: OTP_MAX_VERIFY_ATTEMPTS,
    deliveryMode,
  });

  recentSends.push(now);
  otpSendTimestamps.set(phoneHash, recentSends);

  const responsePayload: Record<string, unknown> = {
    ok: true,
    smsConfigured: smsResult.configured,
    deliveryMode,
    challengeId,
    countryCode,
    maskedPhone,
    cooldownSeconds: Math.round(OTP_COOLDOWN_MS / 1000),
    expiresInSeconds: Math.round(OTP_TTL_MS / 1000),
  };

  // Never expose OTP codes in live SMS mode or strict production mode
  if (!smsResult.configured && !isProductionStrict) {
    responsePayload.previewVerificationCode = otpCode;
  }

  return res.json(responsePayload);
});

/**
 * POST /api/otp/verify
 * Verifies 6-digit OTP via scrypt + timingSafeEqual, deduplicates/reuses existing parent
 * account by normalized phoneHash, and issues a server-signed verification token.
 */
app.post('/api/otp/verify', (req, res) => {
  cleanupExpiredOtpChallenges();

  const {
    challengeId,
    phoneNumber,
    countryCode: rawCountryCode,
    otpCode,
    parentName: rawParentName,
    parentEmail: rawParentEmail,
    screeningId: rawScreeningId,
  } = req.body || {};

  const countryCode = normalizeCountryCodeServer(rawCountryCode);
  if (!countryCode) {
    return res.status(400).json({ ok: false, verified: false, error: 'invalid_country_code' });
  }

  const normalizedPhone = normalizeMobileForCountryServer(phoneNumber, countryCode);
  const cleanOtp = typeof otpCode === 'string' ? otpCode.replace(/\D/g, '').trim() : '';

  if (typeof challengeId !== 'string' || !challengeId || !normalizedPhone) {
    return res.status(400).json({ ok: false, verified: false, error: 'invalid_session' });
  }

  if (!/^\d{6}$/.test(cleanOtp)) {
    return res.status(400).json({ ok: false, verified: false, error: 'invalid_otp_format' });
  }

  const emailCheck = sanitizeOptionalEmailServer(rawParentEmail);
  if (!emailCheck.valid) {
    return res.status(400).json({ ok: false, verified: false, error: 'invalid_email' });
  }

  const challenge = otpChallenges.get(challengeId);
  if (!challenge) {
    return res.status(404).json({ ok: false, verified: false, error: 'challenge_not_found' });
  }

  if (Date.now() > challenge.expiresAt) {
    otpChallenges.delete(challengeId);
    return res.status(410).json({ ok: false, verified: false, error: 'otp_expired' });
  }

  const incomingPhoneHash = hashPhoneNumber(countryCode, normalizedPhone);
  const phoneMatches = crypto.timingSafeEqual(
    Buffer.from(incomingPhoneHash, 'hex'),
    Buffer.from(challenge.phoneHash, 'hex')
  );
  if (!phoneMatches) {
    return res.status(400).json({ ok: false, verified: false, error: 'invalid_session' });
  }

  if (challenge.attemptsRemaining <= 0) {
    otpChallenges.delete(challengeId);
    return res.status(429).json({ ok: false, verified: false, error: 'too_many_attempts' });
  }

  const candidateHashHex = hashOtpCode(cleanOtp, challenge.otpSalt);
  const otpMatches = crypto.timingSafeEqual(
    Buffer.from(candidateHashHex, 'hex'),
    Buffer.from(challenge.otpHashHex, 'hex')
  );

  if (!otpMatches) {
    challenge.attemptsRemaining -= 1;
    if (challenge.attemptsRemaining <= 0) {
      otpChallenges.delete(challengeId);
      return res.status(429).json({
        ok: false,
        verified: false,
        attemptsRemaining: 0,
        error: 'too_many_attempts',
      });
    }
    return res.status(400).json({
      ok: false,
      verified: false,
      attemptsRemaining: challenge.attemptsRemaining,
      error: 'incorrect_otp',
    });
  }

  otpChallenges.delete(challengeId);

  const nowIso = new Date().toISOString();
  const cleanParentName = sanitizeParentNameServer(rawParentName);
  const existingAccount = parentAccounts.get(challenge.phoneHash);
  let accountRecord: ParentAccountRecord;
  let isExistingAccount = false;

  if (existingAccount) {
    isExistingAccount = true;
    existingAccount.lastVerifiedAt = nowIso;
    if (cleanParentName) {
      existingAccount.parentName = cleanParentName;
    }
    if (emailCheck.value) {
      existingAccount.parentEmail = emailCheck.value;
    }
    accountRecord = existingAccount;
  } else {
    const { anonymousId, parentId } = deriveAnonymousIdentifiers(challenge.phoneHash);
    accountRecord = {
      parentId,
      anonymousId,
      phoneHash: challenge.phoneHash,
      countryCode: challenge.countryCode,
      maskedPhone: challenge.maskedPhone,
      parentName: cleanParentName,
      parentEmail: emailCheck.value,
      createdAt: nowIso,
      lastVerifiedAt: nowIso,
      linkedScreenings: [],
    };
    parentAccounts.set(challenge.phoneHash, accountRecord);
  }

  // Immediately associate the verified mobile account with screeningId if provided
  let linkedScreeningId: string | undefined;
  if (
    typeof rawScreeningId === 'string' &&
    /^MS-SCR-[A-Z0-9]{4,16}$/i.test(rawScreeningId.trim())
  ) {
    linkedScreeningId = rawScreeningId.trim().toUpperCase();
    const alreadyLinked = accountRecord.linkedScreenings.some(
      (item) => item.screeningId === linkedScreeningId
    );
    if (!alreadyLinked) {
      accountRecord.linkedScreenings.unshift({
        screeningId: linkedScreeningId,
        childDisplayName: 'Champion (Anonymous)',
        isAnonymousChild: true,
        dob: '',
        selectedDomainIds: [],
        linkedAt: nowIso,
      });
    }
  }

  const nowMs = Date.now();
  const verificationToken = signVerificationToken({
    parentId: accountRecord.parentId,
    anonymousId: accountRecord.anonymousId,
    phoneHash: accountRecord.phoneHash,
    iat: nowMs,
    exp: nowMs + VERIFICATION_TOKEN_TTL_MS,
  });

  return res.json({
    ok: true,
    verified: true,
    anonymousId: accountRecord.anonymousId,
    parentId: accountRecord.parentId,
    linkedScreeningId,
    isExistingAccount,
    accountStatus: isExistingAccount ? 'existing' : 'created',
    parentName: accountRecord.parentName || undefined,
    parentEmail: accountRecord.parentEmail || undefined,
    phoneHash: accountRecord.phoneHash,
    countryCode: accountRecord.countryCode,
    maskedPhone: accountRecord.maskedPhone,
    verificationMode: challenge.deliveryMode,
    verifiedAt: nowIso,
    verificationToken,
  });
});

/**
 * POST /api/screenings/link
 * Server-verified linkage between a verified parent account (via Bearer HMAC token),
 * Step 1 child details, and Step 2 selected developmental areas.
 */
app.post('/api/screenings/link', (req, res) => {
  const authHeader = req.headers.authorization;
  if (typeof authHeader !== 'string' || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ ok: false, error: 'missing_verification_token' });
  }

  const rawToken = authHeader.slice('Bearer '.length).trim();
  const tokenPayload = verifyVerificationToken(rawToken);
  if (!tokenPayload) {
    return res.status(401).json({ ok: false, error: 'invalid_verification_token' });
  }

  const account = parentAccounts.get(tokenPayload.phoneHash);
  if (!account || account.parentId !== tokenPayload.parentId) {
    return res.status(401).json({ ok: false, error: 'account_session_not_found' });
  }

  const { screeningId, selectedDomainIds, childProfile } = req.body || {};
  if (typeof screeningId !== 'string' || !/^MS-SCR-[A-Z0-9]{4,16}$/i.test(screeningId.trim())) {
    return res.status(400).json({ ok: false, error: 'invalid_screening_id' });
  }

  if (
    !Array.isArray(selectedDomainIds) ||
    selectedDomainIds.length === 0 ||
    !selectedDomainIds.every((id) => typeof id === 'string' && VALID_DOMAIN_IDS.has(id))
  ) {
    return res.status(400).json({ ok: false, error: 'invalid_selected_domains' });
  }

  const dob =
    childProfile && typeof childProfile.dob === 'string' ? childProfile.dob.trim() : '';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dob)) {
    return res.status(400).json({ ok: false, error: 'invalid_child_dob' });
  }

  const rawChildName =
    childProfile && typeof childProfile.childName === 'string'
      ? childProfile.childName.replace(/\s+/g, ' ').trim().slice(0, 80)
      : '';
  const isAnonymousChild = !rawChildName || Boolean(childProfile?.isAnonymousChild);
  const childDisplayName = isAnonymousChild ? 'Champion (Anonymous)' : rawChildName;

  const linkedAt = new Date().toISOString();
  const cleanScreeningId = screeningId.trim().toUpperCase();
  const existingIdx = account.linkedScreenings.findIndex(
    (item) => item.screeningId === cleanScreeningId
  );
  const entry: LinkedScreeningSummary = {
    screeningId: cleanScreeningId,
    childDisplayName,
    isAnonymousChild,
    dob,
    selectedDomainIds: Array.from(new Set(selectedDomainIds)),
    linkedAt,
  };

  if (existingIdx >= 0) {
    account.linkedScreenings[existingIdx] = entry;
  } else {
    account.linkedScreenings.unshift(entry);
  }

  return res.json({
    ok: true,
    serverVerified: true,
    parentId: account.parentId,
    anonymousId: account.anonymousId,
    screeningId: cleanScreeningId,
    linkedAt,
    linkedCount: account.linkedScreenings.length,
  });
});

// Initialize GoogleGenAI SDK strictly on server-side (never expose API key to browser)
const apiKey = process.env.GEMINI_API_KEY;
let aiClient: GoogleGenAI | null = null;

if (apiKey) {
  aiClient = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const TEXT_MODEL_FALLBACK_ORDER = ['gemini-4-hydrogen', 'gemini-3.1-flash-lite'] as const;
const modelQuotaCooldownUntil = new Map<string, number>();

class QuotaExhaustedError extends Error {
  retryAfterSeconds: number;
  constructor(message: string, retryAfterSeconds = 60) {
    super(message);
    this.name = 'QuotaExhaustedError';
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

function isQuotaExhaustedError(err: unknown): boolean {
  if (!err) return false;
  const status = (err as { status?: unknown; code?: unknown }).status ?? (err as { code?: unknown }).code;
  if (status === 429 || status === 'RESOURCE_EXHAUSTED') return true;
  const msg = err instanceof Error ? err.message : String(err);
  return msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED') || msg.toLowerCase().includes('quota');
}

function extractRetryAfterSeconds(err: unknown): number {
  const msg = err instanceof Error ? err.message : String(err);
  const match = msg.match(/"retryDelay"\s*:\s*"(\d+)s"/i) || msg.match(/retry in\s+(\d+)s/i);
  if (match) {
    const parsed = Number.parseInt(match[1], 10);
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
  }
  return 300;
}

async function generateTextWithModelFallback(
  client: GoogleGenAI,
  params: {
    contents: string;
    config?: Record<string, unknown>;
  }
): Promise<{ response: { text?: string }; modelUsed: string }> {
  const now = Date.now();
  let lastQuotaRetrySeconds = 300;
  let lastError: unknown = null;

  for (const model of TEXT_MODEL_FALLBACK_ORDER) {
    const cooldownUntil = modelQuotaCooldownUntil.get(model) ?? 0;
    if (now < cooldownUntil) {
      lastQuotaRetrySeconds = Math.max(1, Math.ceil((cooldownUntil - now) / 1000));
      continue;
    }

    try {
      const response = await client.models.generateContent({
        model,
        contents: params.contents,
        config: params.config,
      });
      return { response, modelUsed: model };
    } catch (err) {
      lastError = err;
      if (isQuotaExhaustedError(err)) {
        const retrySec = extractRetryAfterSeconds(err);
        // Remember cooldown (capped at 30 minutes per process check) so we route directly to fallback model
        const cooldownMs = Math.min(retrySec, 1800) * 1000;
        modelQuotaCooldownUntil.set(model, Date.now() + cooldownMs);
        lastQuotaRetrySeconds = retrySec;
        console.warn(`[Gemini] ${model} reached quota limit; switching to fallback model.`);
        continue;
      }
      throw err;
    }
  }

  if (lastError && !isQuotaExhaustedError(lastError)) {
    throw lastError;
  }

  throw new QuotaExhaustedError(
    'Gemini API free-tier quota limit reached. Select a billing-enabled API key in Settings > Secrets or retry later.',
    lastQuotaRetrySeconds
  );
}

const LANGUAGE_LABELS: Record<string, string> = {
  en: 'English',
  te: 'Telugu (తెలుగు)',
  hi: 'Hindi (हिंदी)',
  ur: 'Urdu (اردو)',
};

const MAX_OBSERVATION_TEXT_LENGTH = 4000;

/**
 * POST /api/report/generate
 * Server-side explanation endpoint transforming structured screening outcomes AND optional
 * Question 11 parent observations into a unified, non-diagnostic parent-friendly summary.
 *
 * Strictly enforces:
 * - Structured answers & numerical scores are NEVER altered or overwritten by Question 11.
 * - Combined Screening Interpretation = Structured Screening Evidence + Parent Observation Evidence.
 * - Cases A (skipped), B (relevant observations), C (contradiction/discrepancy), and D (unclear/irrelevant).
 * - Single primary domain mapping per observation (no double-counting across domains).
 * - Zero diagnoses or alarming/stigmatizing labels.
 */
app.post('/api/report/generate', async (req, res) => {
  const { reportData } = req.body || {};

  if (!reportData) {
    return res.status(400).json({ error: 'Missing reportData payload.' });
  }

  if (!aiClient) {
    return res.status(503).json({
      error: 'Gemini API key not configured on server.',
      useFallback: true,
    });
  }

  const langCode =
    typeof reportData.language === 'string' && LANGUAGE_LABELS[reportData.language]
      ? reportData.language
      : 'en';
  const targetLanguage = LANGUAGE_LABELS[langCode];
  const rawParentNote =
    typeof reportData.parentAdditionalNote === 'string'
      ? reportData.parentAdditionalNote.trim().slice(0, MAX_OBSERVATION_TEXT_LENGTH)
      : '';
  const hasParentNote = rawParentNote.length > 0;

  try {
    const prompt = `
You are a warm, supportive, pediatric-informed parent developmental communication specialist for ManoSetu.
You are generating an empathetic, clear, reassuring combined screening summary for a parent.

OUTPUT LANGUAGE: Write ALL parent-facing prose fields strictly in natural, parent-friendly ${targetLanguage}.

CRITICAL CLINICAL, SCORING & SAFETY GUARDRAILS:
1. NEVER diagnose developmental disorders (never say "Your child has Autism/ADHD/GDD/Apraxia/Speech Delay").
2. NEVER calculate, alter, add to, or subtract from structured numerical screening scores. Structured answers keep their exact existing numerical scores.
3. NEVER overwrite structured answers based on Question 11, and NEVER invent clinical cutoffs or alarming labels (no "high risk", "abnormal", "severe", "delayed").
4. Keep the tone warm, calm, supportive, strength-focused, and accessible.
5. Provide actionable, everyday home activities suited for Indian household routines.
6. Always recommend consulting a developmental pediatrician or Child Development Centre (CDC) specialist when helpful.

QUESTION 11 (PARENT ADDITIONAL OBSERVATION) ANALYSIS RULES:
Analyze together: (1) all structured developmental screening answers, (2) their exact numerical domain scores, (3) conditional follow-up answers and safety gate status, and (4) the parent's Question 11 text below.
Use the canonical ManoSetu domain IDs ONLY: ["communication", "understanding", "social", "play", "movement", "fine_motor", "sensory", "feeding", "behaviour", "routines"].

- CASE A (No Question 11 response provided):
  Set parentObservationAnalysis.status = "skipped", relationshipToStructured = "none", empty arrays, needsProfessionalClarification = false, and generate the normal structured screening report with zero penalty.
- CASE B (Parent shares relevant developmental observations — concerns, milestones, behaviours, or strengths):
  Set status = "analyzed". Extract developmental concerns, positive strengths, direct everyday observations vs. general worries/assumptions, and uncaptured concerns outside the structured questions. Map each distinct observation to AT MOST ONE primary ManoSetu domain (never double-count a single observation across multiple domains). Reflect the Combined Screening Interpretation (Structured Screening Evidence + Parent Observation Evidence) inside executiveSummary and parentObservationAnalysis.
- CASE C (Parent observation contradicts structured answers/scores — e.g., structured domain scored high >=75 or showed strengths, yet parent reports a clear concern in that domain, OR structured domain scored low <=50 yet parent describes only strong performance):
  Set status = "analyzed", relationshipToStructured = "contradicts", needsProfessionalClarification = true, and add a structured entry to parentObservationAnalysis.discrepancies[]. Explain calmly that structured scores were NOT changed, neither source is assumed wrong, and recommend clarifying this difference during a professional assessment.
- CASE D (Irrelevant, gibberish, or unclear text without developmental detail):
  Set status = "unclear_or_irrelevant", relationshipToStructured = "needs_clarification", relevantDomainIds = [], discrepancies = [], needsProfessionalClarification = true. Do NOT force the text into any developmental domain and do NOT assign artificial scores. Treat it gently as contextual information needing clarification if necessary.

CHILD STRUCTURED SCREENING EVIDENCE:
- Age: ${String(reportData.childAgeDisplay || `${reportData.effectiveAgeMonths} months`).slice(0, 80)}
- Prematurity Adjusted: ${Boolean(reportData.isPrematurityAdjusted)}
- Screening Date: ${String(reportData.screeningDate || '').slice(0, 40)}
- Overall Primary Summary Score (read-only): ${reportData.calculatedScore ?? 'not calculated'}
- Safety Gate Skill Loss Flagged: ${Boolean(reportData.hasSafetySkillLoss)}
- Screened Domains & Exact Numerical Scores: ${JSON.stringify((reportData.domainsExplored || []).slice(0, 10))}
- Structured Strengths (${Number(reportData.strengthsCount) || 0}): ${JSON.stringify((reportData.strengthsSample || []).slice(0, 12))}
- Structured Areas for Gentle Exploration (${Number(reportData.discussionCount) || 0}): ${JSON.stringify((reportData.discussionSample || []).slice(0, 12))}
- Unobserved Skills (${Number(reportData.unobservedCount) || 0}): ${JSON.stringify((reportData.unobservedSample || []).slice(0, 8))}
- Conditional Follow-Up Responses: ${JSON.stringify(reportData.conditionalAnswers || {})}

PARENT'S QUESTION 11 RESPONSE ("Anything else you'd like to share?"):
${hasParentNote ? rawParentNote : '[SKIPPED — NO RESPONSE PROVIDED]'}

${
  hasParentNote && reportData.precomputedObservationSignals
    ? `DETERMINISTIC PRE-CHECK SIGNALS (verify carefully, never miss a real score contradiction):
${JSON.stringify(reportData.precomputedObservationSignals)}`
    : ''
}

Generate a structured response adhering strictly to the provided JSON schema.
`;

    const { response, modelUsed } = await generateTextWithModelFallback(aiClient, {
      contents: prompt,
      config: {
        systemInstruction:
          'You are ManoSetu’s empathetic pediatric parent communication specialist. You synthesize structured developmental screening answers (with read-only numerical scores) alongside a parent’s optional Question 11 observations without ever diagnosing, altering numerical scores, or double-counting observations.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            executiveSummary: {
              type: Type.STRING,
              description:
                'Warm, reassuring 2-4 sentence combined screening interpretation reflecting Structured Screening Evidence + Parent Observation Evidence (when Question 11 is provided).',
            },
            celebratedStrengths: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  domainTitle: { type: Type.STRING },
                  title: { type: Type.STRING },
                  observation: { type: Type.STRING },
                  everydayStrength: { type: Type.STRING },
                },
                required: ['domainTitle', 'title', 'observation', 'everydayStrength'],
              },
            },
            areasToExploreGently: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  domainTitle: { type: Type.STRING },
                  title: { type: Type.STRING },
                  supportiveContext: { type: Type.STRING },
                  whatParentsCanNotice: { type: Type.STRING },
                },
                required: ['domainTitle', 'title', 'supportiveContext', 'whatParentsCanNotice'],
              },
            },
            practicalHomeActivities: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  targetDomain: { type: Type.STRING },
                  ageAppropriateActivity: { type: Type.STRING },
                  whyItHelps: { type: Type.STRING },
                  householdItemsNeeded: { type: Type.STRING },
                },
                required: ['title', 'targetDomain', 'ageAppropriateActivity', 'whyItHelps', 'householdItemsNeeded'],
              },
            },
            questionsForSpecialist: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            whenToSeekProfessionalReview: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            parentObservationAnalysis: {
              type: Type.OBJECT,
              properties: {
                status: {
                  type: Type.STRING,
                  description: 'One of: skipped, analyzed, unclear_or_irrelevant',
                },
                relationshipToStructured: {
                  type: Type.STRING,
                  description: 'One of: none, supports, adds_context, contradicts, needs_clarification',
                },
                relevantDomainIds: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description:
                    'Deduplicated list of canonical ManoSetu domain IDs mapped from Question 11 (empty if skipped or unclear_or_irrelevant).',
                },
                identifiedConcerns: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                identifiedStrengths: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                directObservations: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                assumptionsOrGeneralConcerns: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                additionalUncapturedConcerns: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                discrepancies: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      domainId: { type: Type.STRING },
                      domainTitle: { type: Type.STRING },
                      structuredSummary: { type: Type.STRING },
                      parentNoteSummary: { type: Type.STRING },
                      clarificationNote: { type: Type.STRING },
                    },
                    required: ['structuredSummary', 'parentNoteSummary', 'clarificationNote'],
                  },
                },
                interpretationSummary: {
                  type: Type.STRING,
                  description:
                    'Concise, warm, non-diagnostic interpretation of Question 11 (empty string if skipped).',
                },
                combinedInterpretationNote: {
                  type: Type.STRING,
                  description:
                    '1-2 sentences explicitly connecting Structured Screening Evidence + Parent Observation Evidence (empty string if skipped).',
                },
                needsProfessionalClarification: {
                  type: Type.BOOLEAN,
                },
              },
              required: [
                'status',
                'relationshipToStructured',
                'relevantDomainIds',
                'identifiedConcerns',
                'identifiedStrengths',
                'directObservations',
                'assumptionsOrGeneralConcerns',
                'additionalUncapturedConcerns',
                'discrepancies',
                'interpretationSummary',
                'combinedInterpretationNote',
                'needsProfessionalClarification',
              ],
            },
          },
          required: [
            'executiveSummary',
            'celebratedStrengths',
            'areasToExploreGently',
            'practicalHomeActivities',
            'questionsForSpecialist',
            'whenToSeekProfessionalReview',
            'parentObservationAnalysis',
          ],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json({ aiReport: parsed, provider: modelUsed });
  } catch (err) {
    if (err instanceof QuotaExhaustedError || isQuotaExhaustedError(err)) {
      const retryAfterSeconds =
        err instanceof QuotaExhaustedError ? err.retryAfterSeconds : extractRetryAfterSeconds(err);
      console.warn('[Gemini] /api/report/generate quota limit reached; using structured parent report.');
      return res.status(429).json({
        error: 'AI report quota limit reached. Select a billing-enabled API key in Settings > Secrets or retry later.',
        code: 'quota_exceeded',
        retryAfterSeconds,
        useFallback: true,
      });
    }
    console.error('Error in /api/report/generate:', err instanceof Error ? err.message : 'Report generation failure');
    return res.status(500).json({ error: 'Failed to generate AI report', useFallback: true });
  }
});

// Direct route to download/open the complete standalone HTML export
app.get('/ManoSetu-Developmental-Screening-Complete.html', (req, res) => {
  const filePath = path.resolve(process.cwd(), 'ManoSetu-Developmental-Screening-Complete.html');
  if (!fs.existsSync(filePath)) {
    return res.status(404).send('Standalone HTML export not generated yet.');
  }
  if (req.query.download === '1') {
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="ManoSetu-Developmental-Screening-Complete.html"'
    );
  }
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  return res.sendFile(filePath);
});

// Mount Vite middleware in development mode
async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static('dist'));
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ManoSetu Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
