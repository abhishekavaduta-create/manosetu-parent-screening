/**
 * Screening Service Interface & Placeholder Implementation
 *
 * Backend integration boundary for submitting observations, fetching saved
 * observation sessions, and synchronizing with ManoSetu's backend database.
 */

import { ObservationState, ChampionDetails } from '../types';
import { API_CONFIG } from '../config/constants';
import { DEMO_OBSERVATION } from '../data/domains';

const STORAGE_KEY = 'manosetu_screenings_v2';

export interface SubmitObservationResponse {
  success: boolean;
  anonymousId: string;
  submittedAt: string;
  status: 'received' | 'under_review' | 'completed';
  message?: string;
}

export interface ObservationSummary {
  anonymousId: string;
  championDetails: ChampionDetails;
  domainCount: number;
  submittedAt?: string;
  status: 'draft' | 'submitted' | 'reviewed';
}

function getStoredObservations(): ObservationState[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      // Seed with DEMO_OBSERVATION as an initial completed screening
      const initial = [{ ...DEMO_OBSERVATION, isSubmitted: true, submittedAt: '2026-10-20T10:30:00.000Z' }];
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    return JSON.parse(raw);
  } catch (e) {
    console.error('Error reading saved screenings from localStorage', e);
    return [];
  }
}

function saveStoredObservations(items: ObservationState[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch (e) {
    console.error('Error saving screenings to localStorage', e);
  }
}

/**
 * Service to manage screening lifecycle operations
 */
export const screeningService = {
  /**
   * Submits a completed parent observation to the ManoSetu backend.
   * Persists to local storage for instant multi-session and Previous Assessments access.
   */
  async submitObservation(
    state: ObservationState
  ): Promise<SubmitObservationResponse> {
    const submittedState: ObservationState = {
      ...state,
      isSubmitted: true,
      submittedAt: new Date().toISOString(),
      questionBankVersion: state.questionBankVersion || '2.1.0-age-aware',
    };

    console.info(
      `[screeningService.submitObservation] Submitting profile ${submittedState.championDetails.anonymousId}`
    );

    // Save to local persistence
    const currentList = getStoredObservations();
    const existingIndex = currentList.findIndex(
      (item) => item.championDetails.anonymousId === submittedState.championDetails.anonymousId
    );

    if (existingIndex >= 0) {
      currentList[existingIndex] = submittedState;
    } else {
      currentList.unshift(submittedState);
    }
    saveStoredObservations(currentList);

    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          success: true,
          anonymousId: submittedState.championDetails.anonymousId,
          submittedAt: submittedState.submittedAt || new Date().toISOString(),
          status: 'received',
          message: 'Observations securely received for professional review.',
        });
      }, 400);
    });
  },

  /**
   * Retrieves an existing observation by its Developmental Profile ID.
   */
  async getObservationById(
    anonymousId: string
  ): Promise<ObservationState | null> {
    console.info(`[screeningService.getObservationById] Fetching ${anonymousId}`);
    const items = getStoredObservations();
    const found = items.find(
      (item) =>
        item.championDetails.anonymousId.trim().toUpperCase() ===
        anonymousId.trim().toUpperCase()
    );
    return found || null;
  },

  /**
   * Returns all stored observation sessions (drafts and submitted).
   */
  getSavedObservations(): ObservationState[] {
    return getStoredObservations();
  },

  /**
   * Deletes an observation from local storage.
   */
  deleteObservation(anonymousId: string): void {
    const items = getStoredObservations().filter(
      (item) => item.championDetails.anonymousId !== anonymousId
    );
    saveStoredObservations(items);
  },

  /**
   * Generates a unique Developmental Profile ID in ManoSetu standard format.
   * Format: MS-CH-XXXXX
   */
  generateProfileId(): string {
    const randomDigits = Math.floor(10000 + Math.random() * 90000);
    return `MS-CH-${randomDigits}`;
  },
};

