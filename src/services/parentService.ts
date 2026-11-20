/**
 * Parent & User Identity Service Interface
 *
 * Handles linking observations to ManoSetu parent accounts (for verified users)
 * and managing anonymous sessions.
 */

export interface ParentProfile {
  id: string;
  name?: string;
  phone?: string;
  email?: string;
  isVerified: boolean;
  linkedObservations: string[];
}

export const parentService = {
  /**
   * Links an anonymous observation to an authenticated ManoSetu user account.
   *
   * PRODUCTION BACKEND DEPENDENCY:
   * POST /api/v1/parent/link-observation
   * Payload: { anonymousId: string, parentToken: string }
   */
  async linkObservationToAccount(
    anonymousId: string,
    parentPhone: string
  ): Promise<{ success: boolean; message: string }> {
    console.info(
      `[parentService.linkObservationToAccount] Linking ${anonymousId} to parent ${parentPhone}`
    );
    return {
      success: true,
      message: 'Observation linked to ManoSetu account.',
    };
  },
};
