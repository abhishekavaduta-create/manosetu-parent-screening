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
// Secure Server-Side Phone OTP Verification for Anonymous Screening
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

interface ServerOtpChallenge {
  challengeId: string;
  phoneHash: string;
  otpHashHex: string;
  otpSalt: string;
  expiresAt: number;
  attemptsRemaining: number;
  deliveryMode: 'live_sms' | 'preview_not_configured';
}

const otpChallenges = new Map<string, ServerOtpChallenge>();
const otpSendTimestamps = new Map<string, number[]>();

function normalizeIndianMobileServer(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const digits = raw.replace(/\D/g, '');
  const local =
    digits.length === 12 && digits.startsWith('91')
      ? digits.slice(2)
      : digits.length === 11 && digits.startsWith('0')
        ? digits.slice(1)
        : digits;
  return /^[6-9]\d{9}$/.test(local) ? local : null;
}

function hashPhoneNumber(local10Digits: string): string {
  return crypto
    .createHmac('sha256', OTP_PEPPER)
    .update(`+91${local10Digits}`)
    .digest('hex');
}

function maskPhoneNumber(local10Digits: string): string {
  return `+91 ••••••${local10Digits.slice(-4)}`;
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

function cleanupExpiredOtpChallenges(): void {
  const now = Date.now();
  for (const [id, entry] of otpChallenges.entries()) {
    if (now > entry.expiresAt) {
      otpChallenges.delete(id);
    }
  }
}

async function dispatchLiveSmsOtp(local10Digits: string, otpCode: string): Promise<{
  configured: boolean;
  sent: boolean;
  provider?: 'twilio' | 'msg91';
  error?: string;
}> {
  const twilioSid = process.env.TWILIO_ACCOUNT_SID?.trim();
  const twilioToken = process.env.TWILIO_AUTH_TOKEN?.trim();
  const twilioFrom = process.env.TWILIO_FROM_NUMBER?.trim();

  if (twilioSid && twilioToken && twilioFrom) {
    try {
      const url = `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(twilioSid)}/Messages.json`;
      const body = new URLSearchParams({
        To: `+91${local10Digits}`,
        From: twilioFrom,
        Body: `Your ManoSetu anonymous screening verification code is ${otpCode}. It expires in 5 minutes. Do not share this code.`,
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
          mobile: `91${local10Digits}`,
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
 * Requires valid 10-digit Indian mobile number + explicit parent consent.
 * Sends live SMS only if Twilio/MSG91 is configured; otherwise returns explicit preview_not_configured mode.
 */
app.post('/api/otp/send', async (req, res) => {
  cleanupExpiredOtpChallenges();

  const { phoneNumber, consentGranted } = req.body || {};
  const normalizedPhone = normalizeIndianMobileServer(phoneNumber);

  if (!normalizedPhone) {
    return res.status(400).json({ ok: false, error: 'invalid_phone' });
  }

  if (consentGranted !== true) {
    return res.status(400).json({ ok: false, error: 'consent_required' });
  }

  const phoneHash = hashPhoneNumber(normalizedPhone);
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

  const smsResult = await dispatchLiveSmsOtp(normalizedPhone, otpCode);
  if (smsResult.configured && !smsResult.sent) {
    return res.status(502).json({
      ok: false,
      smsConfigured: true,
      deliveryMode: 'live_sms',
      error: 'sms_delivery_failed',
    });
  }

  const deliveryMode: 'live_sms' | 'preview_not_configured' = smsResult.configured
    ? 'live_sms'
    : 'preview_not_configured';

  otpChallenges.set(challengeId, {
    challengeId,
    phoneHash,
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
    maskedPhone: maskPhoneNumber(normalizedPhone),
    cooldownSeconds: Math.round(OTP_COOLDOWN_MS / 1000),
    expiresInSeconds: Math.round(OTP_TTL_MS / 1000),
  };

  // Never include the OTP code in live SMS responses; only expose in unconfigured preview mode
  if (!smsResult.configured) {
    responsePayload.previewVerificationCode = otpCode;
  }

  return res.json(responsePayload);
});

/**
 * POST /api/otp/verify
 * Verifies 6-digit OTP via scrypt + timingSafeEqual and returns a stable anonymous screening identity.
 * Raw phone numbers are never stored or returned in public identifiers.
 */
app.post('/api/otp/verify', (req, res) => {
  cleanupExpiredOtpChallenges();

  const { challengeId, phoneNumber, otpCode } = req.body || {};
  const normalizedPhone = normalizeIndianMobileServer(phoneNumber);
  const cleanOtp = typeof otpCode === 'string' ? otpCode.replace(/\D/g, '').trim() : '';

  if (typeof challengeId !== 'string' || !challengeId || !normalizedPhone) {
    return res.status(400).json({ ok: false, verified: false, error: 'invalid_session' });
  }

  if (!/^\d{6}$/.test(cleanOtp)) {
    return res.status(400).json({ ok: false, verified: false, error: 'invalid_otp_format' });
  }

  const challenge = otpChallenges.get(challengeId);
  if (!challenge) {
    return res.status(404).json({ ok: false, verified: false, error: 'challenge_not_found' });
  }

  if (Date.now() > challenge.expiresAt) {
    otpChallenges.delete(challengeId);
    return res.status(410).json({ ok: false, verified: false, error: 'otp_expired' });
  }

  const incomingPhoneHash = hashPhoneNumber(normalizedPhone);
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
  const { anonymousId, parentId } = deriveAnonymousIdentifiers(challenge.phoneHash);

  return res.json({
    ok: true,
    verified: true,
    anonymousId,
    parentId,
    phoneHash: challenge.phoneHash,
    maskedPhone: maskPhoneNumber(normalizedPhone),
    verificationMode: challenge.deliveryMode,
    verifiedAt: new Date().toISOString(),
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

const ALLOWED_AUDIO_MIME_TYPES = new Set([
  'audio/webm',
  'audio/webm;codecs=opus',
  'audio/mp4',
  'audio/ogg',
  'audio/ogg;codecs=opus',
  'audio/wav',
  'audio/mpeg',
  'audio/x-m4a',
]);

const LANGUAGE_LABELS: Record<string, string> = {
  en: 'English',
  te: 'Telugu (తెలుగు)',
  hi: 'Hindi (हिंदी)',
  ur: 'Urdu (اردو)',
};

/**
 * POST /api/transcribe-audio
 * Transcribes optional parent voice input for Question 11 in English or Telugu (and Hindi/Urdu).
 * Privacy rule: Audio is processed strictly in memory and NEVER persisted to disk or database.
 */
app.post('/api/transcribe-audio', async (req, res) => {
  const { audioBase64, mimeType, language = 'en' } = req.body || {};

  if (typeof audioBase64 !== 'string' || audioBase64.trim().length < 32) {
    return res.status(400).json({ error: 'Missing or invalid audio payload.' });
  }

  // Enforce bounded audio size (~5.5MB raw / ~7.5MB base64)
  if (audioBase64.length > 7_500_000) {
    return res.status(413).json({ error: 'Audio recording is too large. Please keep recordings under 2 minutes.' });
  }

  const normalizedMime = typeof mimeType === 'string' ? mimeType.toLowerCase().trim() : 'audio/webm';
  const baseMime = normalizedMime.split(';')[0];
  if (!ALLOWED_AUDIO_MIME_TYPES.has(normalizedMime) && !ALLOWED_AUDIO_MIME_TYPES.has(baseMime)) {
    return res.status(400).json({ error: 'Unsupported audio format.' });
  }

  const langCode = typeof language === 'string' && LANGUAGE_LABELS[language] ? language : 'en';
  const langName = LANGUAGE_LABELS[langCode];

  if (!aiClient) {
    return res.status(503).json({
      error: 'Server transcription service is not configured.',
      useClientFallback: true,
    });
  }

  try {
    const response = await aiClient.models.generateContent({
      model: 'gemini-3.5-transcribe',
      contents: [
        {
          role: 'user',
          parts: [
            {
              inlineData: {
                mimeType: baseMime,
                data: audioBase64,
              },
            },
            {
              text: `Transcribe the parent's spoken message accurately in ${langName}. Return ONLY the clean, natural transcript text without extra commentary, labels, or timestamps. If the speaker mixes English and Telugu, preserve the natural words faithfully.`,
            },
          ],
        },
      ],
    });

    const transcript = (response.text || '').trim();
    return res.json({
      transcript,
      language: langCode,
    });
  } catch (err) {
    console.error('Error in /api/transcribe-audio:', err);
    return res.status(500).json({
      error: 'Unable to transcribe audio right now.',
      useClientFallback: true,
    });
  }
});

/**
 * POST /api/report/generate
 * Server-side explanation endpoint transforming structured screening outcomes into parent-friendly summaries.
 * Strict non-diagnostic guardrails enforced.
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

  try {
    const prompt = `
You are a warm, supportive, and pediatric-informed parent developmental communication specialist for ManoSetu.
You are generating an empathetic, clear, reassuring explanation of a child's single-area developmental screening for the parent.

OUTPUT LANGUAGE: Write ALL fields strictly in natural, parent-friendly ${targetLanguage}.

CRITICAL CLINICAL & SAFETY GUARDRAILS:
1. NEVER diagnose developmental disorders (do NOT say "Your child has Autism/ADHD/GDD/Apraxia").
2. NEVER calculate or modify scores, and NEVER invent clinical cutoffs or severity labels (no "high risk", "abnormal", "severe").
3. Keep the tone warm, reassuring, strength-focused, and accessible (no cold clinical jargon).
4. Frame emerging skills gently as "everyday moments to explore" or "skills still developing".
5. Provide actionable, everyday home activities suited for Indian household routines.
6. Always recommend consulting a developmental pediatrician or visiting a Child Development Centre (CDC) if the parent wants professional guidance.

CHILD SCREENING DATA:
- Age: ${String(reportData.childAgeDisplay || `${reportData.effectiveAgeMonths} months`).slice(0, 80)}
- Screening Date: ${String(reportData.screeningDate || '').slice(0, 40)}
- Selected Developmental Area: ${JSON.stringify((reportData.domainsExplored || []).slice(0, 2))}
- Strengths Identified: ${Number(reportData.strengthsCount) || 0}
- Strengths Sample: ${JSON.stringify((reportData.strengthsSample || []).slice(0, 4))}
- Areas for Gentle Exploration: ${Number(reportData.discussionCount) || 0}
- Areas Sample: ${JSON.stringify((reportData.discussionSample || []).slice(0, 4))}
- Parent's Additional Note (Question 11): ${String(reportData.parentAdditionalNote || 'None provided').slice(0, 600)}

Generate a structured response adhering strictly to the provided JSON schema.
`;

    const response = await aiClient.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction:
          'You are ManoSetu’s empathetic pediatric parent communication specialist. You explain screening observations gently in the requested language, celebrate child strengths, and suggest practical home play routines without making medical diagnoses or inventing clinical cutoffs.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            executiveSummary: {
              type: Type.STRING,
              description: 'Warm, reassuring 2-3 sentence parent-friendly explanation of the screening summary.',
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
          },
          required: [
            'executiveSummary',
            'celebratedStrengths',
            'areasToExploreGently',
            'practicalHomeActivities',
            'questionsForSpecialist',
            'whenToSeekProfessionalReview',
          ],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json({ aiReport: parsed });
  } catch (err) {
    console.error('Error in /api/report/generate:', err);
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
