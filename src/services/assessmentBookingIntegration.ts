/**
 * ManoSetu Assessment Booking & CDC Discovery Integration Point
 *
 * Centralizes the "Book an Assessment" navigation handoff while preserving
 * privacy-safe child screening context (Screening ID, Anonymous Profile ID,
 * child age, selected domains, outcome category, and summary score).
 *
 * Current Behavior (Standalone & Preview App):
 * - Opens ManoSetu's existing in-app CDC Discovery & Consent-Driven Referral Modal
 *   (`CdcReferralModal`) — honest demonstration/discovery flow with ZERO fake booking
 *   confirmations and ZERO fabricated API endpoints.
 *
 * Production Integration Hook:
 * - When connecting to ManoSetu's live CDC discovery or appointment booking route,
 *   host platforms can register `window.__MANOSETU_ASSESSMENT_BOOKING_HANDLER__(context)`
 *   to intercept the CTA with full screening context, without modifying report UI code.
 */

import { DomainId, ObservationState, ScreeningScoringResult } from '../types';
import { ParentOutcomeReport } from '../utils/observationInterpreter';
import { ScreeningOutcomeCategory } from '../utils/outcomeClassifier';

export interface AssessmentBookingContext {
  screeningId: string;
  anonymousProfileId: string;
  childAgeDisplay: string;
  effectiveAgeMonths: number;
  screeningDate: string;
  selectedDomainIds: DomainId[];
  selectedDomainTitles: string[];
  outcomeCategory: ScreeningOutcomeCategory;
  summaryScore: number | null;
  hasSafetySkillLoss: boolean;
  hasParentAdditionalNote: boolean;
  sourceRoute: 'screening_report';
}

declare global {
  interface Window {
    __MANOSETU_ASSESSMENT_BOOKING_HANDLER__?: (context: AssessmentBookingContext) => void;
  }
}

export const ASSESSMENT_BOOKING_ROUTE_INFO = {
  activeRoute: 'in_app_cdc_discovery_modal',
  component: 'CdcReferralModal',
  isLiveBookingConnected: false,
  productionHook: 'window.__MANOSETU_ASSESSMENT_BOOKING_HANDLER__',
} as const;

export function buildAssessmentBookingContext(params: {
  observationState: ObservationState;
  report: ParentOutcomeReport;
  scoringResult: ScreeningScoringResult;
  outcomeCategory: ScreeningOutcomeCategory;
  summaryScore: number | null;
}): AssessmentBookingContext {
  const { observationState, report, outcomeCategory, summaryScore } = params;
  const selectedDomainIds: DomainId[] =
    observationState.selectedDomainIds.length > 0
      ? observationState.selectedDomainIds
      : observationState.selectedDomainId
        ? [observationState.selectedDomainId]
        : report.domainsExplored.map((d) => d.id);

  return {
    screeningId: observationState.screeningId || observationState.championDetails.anonymousId,
    anonymousProfileId: observationState.championDetails.anonymousId || report.profileId,
    childAgeDisplay: report.childAgeDisplay,
    effectiveAgeMonths: report.effectiveAgeMonths,
    screeningDate:
      observationState.screeningDate ||
      observationState.championDetails.screeningDate ||
      report.screeningDate,
    selectedDomainIds,
    selectedDomainTitles: report.domainsExplored.map((d) => d.title),
    outcomeCategory,
    summaryScore,
    hasSafetySkillLoss: Boolean(report.hasSafetySkillLoss),
    hasParentAdditionalNote: Boolean(observationState.oneImportantQuestion?.trim()),
    sourceRoute: 'screening_report',
  };
}

/**
 * Triggers the active assessment booking / CDC discovery journey.
 * Uses a registered host booking handler if connected; otherwise opens the
 * existing in-app CDC discovery & referral workflow (`openInAppCdcDiscovery`).
 */
export function launchAssessmentBookingJourney(
  context: AssessmentBookingContext,
  openInAppCdcDiscovery: () => void
): 'external_host_handler' | 'in_app_cdc_discovery_modal' {
  if (
    typeof window !== 'undefined' &&
    typeof window.__MANOSETU_ASSESSMENT_BOOKING_HANDLER__ === 'function'
  ) {
    window.__MANOSETU_ASSESSMENT_BOOKING_HANDLER__(context);
    return 'external_host_handler';
  }
  openInAppCdcDiscovery();
  return 'in_app_cdc_discovery_modal';
}
