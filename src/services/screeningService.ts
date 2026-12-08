/**
 * Screening Service Interface & Local Persistence Implementation
 *
 * Stores EVERY single-area developmental screening as its own separate assessment
 * record with unique Screening ID, Parent ID, selected developmental area,
 * age group, language, answers, answer scores, screening date, and generated report.
 */

import { ObservationState, ChampionDetails } from '../types';
import { DEMO_OBSERVATION } from '../data/domains';

const STORAGE_KEY = 'manosetu_screenings_v2';
const PARENT_ID_KEY = 'manosetu_parent_id_v1';
const VERIFIED_IDENTITY_KEY = 'manosetu_verified_identity_v1';
const ONBOARDING_DRAFT_KEY = 'manosetu_onboarding_draft_v1';

export interface VerifiedAnonymousIdentity {
  anonymousId: string;
  parentId: string;
  parentName?: string;
  parentEmail?: string;
  phoneCountryCode?: string;
  phoneMasked: string;
  phoneHash: string;
  phoneVerified: boolean;
  phoneConsentGranted: boolean;
  phoneConsentTimestamp: string;
  phoneVerificationMode: 'live_sms' | 'preview_not_configured';
  parentAccountStatus?: 'existing' | 'created';
  verifiedAt?: string;
}

export interface OnboardingDraftSnapshot {
  currentScreen: 'champion_details' | 'domain_selection';
  championDetails: Omit<ChampionDetails, 'parentPhone' | 'whatsAppNumber'>;
  selectedDomainIds: ObservationState['selectedDomainIds'];
  savedAt: string;
}

export interface SubmitObservationResponse {
  success: boolean;
  screeningId: string;
  anonymousId: string;
  submittedAt: string;
  status: 'received' | 'under_review' | 'completed';
  message?: string;
}

export interface ObservationSummary {
  screeningId: string;
  anonymousId: string;
  championDetails: ChampionDetails;
  domainCount: number;
  submittedAt?: string;
  status: 'draft' | 'submitted' | 'reviewed';
}

function getSafeStorage(): Storage | null {
  try {
    if (typeof localStorage !== 'undefined') {
      return localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

function getSafeSessionStorage(): Storage | null {
  try {
    if (typeof sessionStorage !== 'undefined') {
      return sessionStorage;
    }
  } catch {
    return null;
  }
  return null;
}

/**
 * Strips raw phone numbers before saving screening records so phone numbers are
 * never stored in plaintext or exposed in shareable report snapshots.
 */
function sanitizeObservationForStorage(state: ObservationState): ObservationState {
  const { parentPhone: _omitPhone, whatsAppNumber: _omitWa, ...safeChampionDetails } =
    state.championDetails;
  const sanitizedReferral = state.cdcReferral
    ? { ...state.cdcReferral, parentPhone: undefined }
    : undefined;

  return {
    ...state,
    championDetails: {
      ...safeChampionDetails,
      parentPhone: undefined,
      whatsAppNumber: undefined,
    },
    cdcReferral: sanitizedReferral,
  };
}

function getRecordKey(item: ObservationState): string {
  return item.screeningId || item.championDetails.anonymousId;
}

function getStoredObservations(): ObservationState[] {
  const storage = getSafeStorage();
  if (!storage) return [];

  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial: ObservationState[] = [
        {
          ...DEMO_OBSERVATION,
          screeningId: 'MS-SCR-DEMO01',
          parentId: 'MS-PAR-DEMO01',
          selectedDomainId: DEMO_OBSERVATION.selectedDomainIds[0],
          language: 'en',
          isSubmitted: true,
          submittedAt: '2026-10-20T10:30:00.000Z',
        },
      ];
      storage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    return JSON.parse(raw);
  } catch (e) {
    console.error('Error reading saved screenings from localStorage', e);
    return [];
  }
}

function saveStoredObservations(items: ObservationState[]): void {
  const storage = getSafeStorage();
  if (!storage) return;

  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch (e) {
    console.error('Error saving screenings to localStorage', e);
  }
}

export const screeningService = {
  /**
   * Generates a unique Screening ID per screening session.
   * Format: MS-SCR-XXXXX
   */
  generateScreeningId(): string {
    const randomDigits = Math.floor(10000 + Math.random() * 90000);
    return `MS-SCR-${randomDigits}`;
  },

  /**
   * Generates a unique Developmental Profile ID in ManoSetu standard format.
   * Format: MS-CH-XXXXX
   */
  generateProfileId(): string {
    const randomDigits = Math.floor(10000 + Math.random() * 90000);
    return `MS-CH-${randomDigits}`;
  },

  /**
   * Saves non-secret onboarding draft data (Step 1 child details & Step 2 areas)
   * in sessionStorage so refreshes never lose entered progress.
   * Never stores raw phone numbers, OTP codes, or verification tokens.
   */
  saveOnboardingDraft(draft: Omit<OnboardingDraftSnapshot, 'savedAt'>): void {
    const storage = getSafeSessionStorage();
    if (!storage) return;
    try {
      const {
        parentPhone: _omitPhone,
        whatsAppNumber: _omitWa,
        ...safeDetails
      } = draft.championDetails as ChampionDetails;
      const sanitized: OnboardingDraftSnapshot = {
        currentScreen: draft.currentScreen,
        championDetails: safeDetails,
        selectedDomainIds: Array.from(new Set(draft.selectedDomainIds)),
        savedAt: new Date().toISOString(),
      };
      storage.setItem(ONBOARDING_DRAFT_KEY, JSON.stringify(sanitized));
    } catch {
      // Ignore storage quota errors
    }
  },

  /**
   * Loads saved onboarding draft from sessionStorage (if present).
   */
  loadOnboardingDraft(): OnboardingDraftSnapshot | null {
    const storage = getSafeSessionStorage();
    if (!storage) return null;
    try {
      const raw = storage.getItem(ONBOARDING_DRAFT_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as OnboardingDraftSnapshot;
      if (!parsed || !parsed.championDetails || !Array.isArray(parsed.selectedDomainIds)) {
        return null;
      }
      const normalizedScreen: OnboardingDraftSnapshot['currentScreen'] =
        parsed.currentScreen === 'domain_selection' ? 'domain_selection' : 'champion_details';
      return {
        ...parsed,
        currentScreen: normalizedScreen,
      };
    } catch {
      return null;
    }
  },

  /**
   * Clears in-progress onboarding draft after completion or reset.
   */
  clearOnboardingDraft(): void {
    const storage = getSafeSessionStorage();
    if (!storage) return;
    try {
      storage.removeItem(ONBOARDING_DRAFT_KEY);
    } catch {
      // Ignore
    }
  },

  /**
   * Retrieves the currently verified parent identity (masked phone + hash + profile ID)
   * if the parent has already completed OTP verification on this browser.
   */
  getVerifiedAnonymousIdentity(): VerifiedAnonymousIdentity | null {
    const storage = getSafeStorage();
    if (!storage) return null;
    try {
      const raw = storage.getItem(VERIFIED_IDENTITY_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as VerifiedAnonymousIdentity;
      if (parsed && parsed.phoneVerified && parsed.anonymousId && parsed.parentId) {
        return parsed;
      }
      return null;
    } catch {
      return null;
    }
  },

  /**
   * Associates and persists the verified parent identity (never storing raw phone digits).
   */
  saveVerifiedAnonymousIdentity(identity: VerifiedAnonymousIdentity): void {
    const storage = getSafeStorage();
    if (!storage) return;
    try {
      storage.setItem(VERIFIED_IDENTITY_KEY, JSON.stringify(identity));
      storage.setItem(PARENT_ID_KEY, identity.parentId);
    } catch (e) {
      console.error('Error saving verified anonymous identity', e);
    }
  },

  /**
   * Clears saved verified identity if parent explicitly switches mobile number.
   */
  clearVerifiedAnonymousIdentity(): void {
    const storage = getSafeStorage();
    if (!storage) return;
    try {
      storage.removeItem(VERIFIED_IDENTITY_KEY);
    } catch {
      // ignore
    }
  },

  /**
   * Returns a stable Parent ID for this browser/parent so multiple separate
   * developmental-area screenings remain linked to the same parent history.
   */
  getOrCreateParentId(): string {
    const verified = this.getVerifiedAnonymousIdentity();
    if (verified?.parentId) return verified.parentId;

    const storage = getSafeStorage();
    if (!storage) {
      return `MS-PAR-${Math.floor(10000 + Math.random() * 90000)}`;
    }
    const existing = storage.getItem(PARENT_ID_KEY);
    if (existing) return existing;
    const created = `MS-PAR-${Math.floor(10000 + Math.random() * 90000)}`;
    storage.setItem(PARENT_ID_KEY, created);
    return created;
  },

  /**
   * Submits and persists a completed single-area parent screening as its own
   * separate assessment record. Previous assessments are always preserved.
   */
  async submitObservation(
    state: ObservationState
  ): Promise<SubmitObservationResponse> {
    const screeningId = state.screeningId || this.generateScreeningId();
    const parentId = state.parentId || this.getOrCreateParentId();
    const submittedAt = state.submittedAt || new Date().toISOString();

    const submittedState = sanitizeObservationForStorage({
      ...state,
      screeningId,
      parentId,
      selectedDomainId: state.selectedDomainId || state.selectedDomainIds[0],
      isSubmitted: true,
      submittedAt,
      questionBankVersion: state.questionBankVersion || '2.1.0-age-aware',
    });

    console.info(
      `[screeningService.submitObservation] Saving separate screening ${screeningId} (Parent: ${parentId}, Area: ${submittedState.selectedDomainId})`
    );

    const currentList = getStoredObservations();
    const existingIndex = currentList.findIndex(
      (item) => getRecordKey(item) === screeningId
    );

    if (existingIndex >= 0) {
      currentList[existingIndex] = submittedState;
    } else {
      currentList.unshift(submittedState);
    }
    saveStoredObservations(currentList);

    return {
      success: true,
      screeningId,
      anonymousId: submittedState.championDetails.anonymousId,
      submittedAt,
      status: 'completed',
      message: 'Screening saved securely to your Previous Assessments.',
    };
  },

  /**
   * Retrieves an existing screening by Screening ID or Developmental Profile ID.
   */
  async getObservationById(
    lookupId: string
  ): Promise<ObservationState | null> {
    const normalized = lookupId.trim().toUpperCase();
    const items = getStoredObservations();
    const found = items.find(
      (item) =>
        (item.screeningId && item.screeningId.trim().toUpperCase() === normalized) ||
        item.championDetails.anonymousId.trim().toUpperCase() === normalized
    );
    return found || null;
  },

  /**
   * Returns all stored screening assessments (most recent first).
   */
  getSavedObservations(): ObservationState[] {
    return getStoredObservations();
  },

  /**
   * Deletes a specific assessment by its Screening ID (or legacy Profile ID).
   */
  deleteObservation(identifier: string): void {
    const items = getStoredObservations().filter(
      (item) => getRecordKey(item) !== identifier && item.championDetails.anonymousId !== identifier
    );
    saveStoredObservations(items);
  },
};
