/**
 * ManoSetu AI Parent Report Explanation Service
 *
 * Provides supportive, non-diagnostic parent explanations of structured screening outcomes.
 * Features a seamless, guaranteed deterministic healthcare template fallback.
 *
 * NOTE: The AI layer never calculates scores, modifies screening rules, or invents clinical diagnoses.
 */

import { ParentOutcomeReport, ParentOutcomeInsight } from '../utils/observationInterpreter';

export interface AiCelebratedStrength {
  domainTitle: string;
  title: string;
  observation: string;
  everydayStrength: string;
}

export interface AiAreaToExplore {
  domainTitle: string;
  title: string;
  supportiveContext: string;
  whatParentsCanNotice: string;
}

export interface AiHomeActivity {
  title: string;
  targetDomain: string;
  ageAppropriateActivity: string;
  whyItHelps: string;
  householdItemsNeeded: string;
}

export interface AiParentReport {
  executiveSummary: string;
  celebratedStrengths: AiCelebratedStrength[];
  areasToExploreGently: AiAreaToExplore[];
  practicalHomeActivities: AiHomeActivity[];
  questionsForSpecialist: string[];
  whenToSeekProfessionalReview: string[];
  screeningDisclaimer: string;
  isAiGenerated: boolean;
  generatedAt: string;
}

/**
 * Safe deterministic parent-report fallback generator.
 * Converts structured ParentOutcomeReport into warm, parent-friendly guidance.
 */
export function generateSafeDeterministicReport(report: ParentOutcomeReport): AiParentReport {
  const childAge = report.childAgeDisplay || `${report.effectiveAgeMonths} months`;
  const hasStrengths = report.strengths && report.strengths.length > 0;
  const hasDiscussion = report.discussionAreas && report.discussionAreas.length > 0;

  let summary = `Your champion (${childAge}) participated in the ManoSetu Developmental Screening on ${report.screeningDate}. `;
  if (hasStrengths && !hasDiscussion) {
    summary += `The answers recorded in the explored areas were mapped to strengths by the current demonstration rules. This is not a clinical clearance and does not rule out a developmental concern.`;
  } else if (hasDiscussion) {
    summary += `Your observations highlight several wonderful strengths alongside specific areas where your child would benefit from gentle home observation or a friendly review with a developmental pediatrician or specialist.`;
  } else {
    summary += `This screening captures your daily observations across key milestones, providing a clear foundation for future development and responsive parenting.`;
  }

  const celebratedStrengths: AiCelebratedStrength[] = (report.strengths || []).slice(0, 4).map((s) => ({
    domainTitle: s.domainTitle,
    title: s.title,
    observation: s.parentObservation,
    everydayStrength: s.therapistContext || 'Shows healthy foundation in this developmental domain.',
  }));

  const areasToExploreGently: AiAreaToExplore[] = (report.discussionAreas || []).slice(0, 4).map((d) => ({
    domainTitle: d.domainTitle,
    title: d.title,
    supportiveContext: d.therapistContext || 'An emerging skill that may benefit from extra daily opportunities.',
    whatParentsCanNotice: d.practicalHomeTip || 'Notice how your child responds in unhurried moments at home.',
  }));

  // Curate practical home activities based on domains explored
  const practicalHomeActivities: AiHomeActivity[] = [];

  // Communication / Social activities
  if (report.domainsExplored.some((d) => d.id === 'communication' || d.id === 'social')) {
    practicalHomeActivities.push({
      title: 'Turn-Taking Mirror & Song Games',
      targetDomain: 'Talking & Social Connection',
      ageAppropriateActivity:
        'Sit face-to-face during bath or mealtime. Make a sound or facial expression and pause for 5 seconds to give your child time to respond. Sing familiar home rhymes with playful hand gestures.',
      whyItHelps: 'Builds reciprocal conversational rhythm, eye-gaze sharing, and communicative joy.',
      householdItemsNeeded: 'Mirror, familiar family songs, unhurried time',
    });
  }

  // Sensory / Movement activities
  if (report.domainsExplored.some((d) => d.id === 'sensory' || d.id === 'movement')) {
    practicalHomeActivities.push({
      title: 'Calming Texture & Obstacle Play',
      targetDomain: 'Sensory Comfort & Gross Motor',
      ageAppropriateActivity:
        'Create a soft floor path with pillows, cushions, and rolled blankets. Encourage bear crawling or stepping across textures. For touch sensitivity, try gentle oil massage or exploring dry grains (dal/chawal) with spoons.',
      whyItHelps: 'Provides organizing deep proprioceptive input and desensitizes tactile defenses safely.',
      householdItemsNeeded: 'Pillows, bedsheets, bowl of dry rice or pulses',
    });
  }

  // Fine motor / Play activities
  if (report.domainsExplored.some((d) => d.id === 'fine_motor' || d.id === 'play' || d.id === 'feeding')) {
    practicalHomeActivities.push({
      title: 'Finger Foods & Container Posting',
      targetDomain: 'Hand Skills & Functional Play',
      ageAppropriateActivity:
        'Provide small cut fruits or roasted murmura to encourage pincer grasp. Cut a slit into an empty plastic container lid and encourage dropping bottle caps or cardboard coins inside.',
      whyItHelps: 'Refines isolated finger control, wrist stability, and cause-and-effect problem solving.',
      householdItemsNeeded: 'Empty container with lid, cardboard discs, finger foods',
    });
  }

  // Behavior / Routines activities
  if (practicalHomeActivities.length < 3) {
    practicalHomeActivities.push({
      title: 'Visual Bedtime & Transition Routine',
      targetDomain: 'Routines & Self-Regulation',
      ageAppropriateActivity:
        'Use simple 3-step predictable sequences before bed or transitions (e.g., Dinner -> Wash hands -> Storybook). Announce changes 2 minutes ahead with gentle countdown cues.',
      whyItHelps: 'Lowers transition anxiety by creating predictability in daily family rhythms.',
      householdItemsNeeded: 'Favorite bedtime storybook, night lamp',
    });
  }

  const questionsForSpecialist: string[] = [
    'How do my child’s everyday milestones compare with typical age benchmarks for this stage?',
    'What specific home routines or activities will most effectively support the areas we flagged?',
    'Would a formal multidisciplinary assessment at a Child Development Centre (CDC) provide valuable baseline insights?',
    'When would you recommend a follow-up screening to track milestone progression?',
  ];

  const whenToSeekProfessionalReview: string[] = [];
  if (report.hasSafetySkillLoss) {
    whenToSeekProfessionalReview.push(
      'PRIORITY ALERT: Any loss of previously mastered words, eye contact, or motor skills warrants timely pediatric evaluation.'
    );
  }
  if (hasDiscussion) {
    whenToSeekProfessionalReview.push(
      'When an area of developmental concern persists for more than 2–3 months despite supportive home activities.'
    );
    whenToSeekProfessionalReview.push(
      'If everyday sensory overwhelm or communication frustration interferes with feeding, sleep, or family routines.'
    );
  } else {
    whenToSeekProfessionalReview.push(
      'Schedule routine developmental checkups at 9, 18, 24, and 36 months alongside scheduled pediatric wellness visits.'
    );
  }

  return {
    executiveSummary: summary,
    celebratedStrengths,
    areasToExploreGently,
    practicalHomeActivities,
    questionsForSpecialist,
    whenToSeekProfessionalReview,
    screeningDisclaimer:
      'ManoSetu Developmental Screening is an observational surveillance tool and NOT a diagnostic medical evaluation. Scores and observations reflect parent reports of everyday home routines. Clinical diagnoses can only be made by certified developmental pediatricians and licensed clinical multidisciplinary teams.',
    isAiGenerated: false,
    generatedAt: new Date().toISOString(),
  };
}

/**
 * Attempts to generate an empathetic AI-assisted explanation via the server-side API proxy.
 * If the server call fails, times out, or has no API key, seamlessly returns the safe deterministic fallback.
 */
export async function generateAiParentReport(report: ParentOutcomeReport): Promise<AiParentReport> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 6000);

    const response = await fetch('/api/report/generate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        reportData: {
          profileId: report.profileId,
          childAgeDisplay: report.childAgeDisplay,
          effectiveAgeMonths: report.effectiveAgeMonths,
          isPrematurityAdjusted: report.isPrematurityAdjusted,
          screeningDate: report.screeningDate,
          domainsExplored: report.domainsExplored.map((d) => ({
            id: d.id,
            title: d.title,
            answeredCount: d.answeredCount,
            strengthsCount: d.strengths.length,
            discussionCount: d.discussionTopics.length,
          })),
          strengthsCount: report.strengths.length,
          strengthsSample: report.strengths.slice(0, 4).map((s) => ({
            domainTitle: s.domainTitle,
            title: s.title,
            parentObservation: s.parentObservation,
          })),
          discussionCount: report.discussionAreas.length,
          discussionSample: report.discussionAreas.slice(0, 4).map((d) => ({
            domainTitle: d.domainTitle,
            title: d.title,
            parentObservation: d.parentObservation,
          })),
          hasSafetySkillLoss: report.hasSafetySkillLoss,
        },
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (response.ok) {
      const data = await response.json();
      if (data && data.aiReport && data.aiReport.executiveSummary) {
        return {
          ...data.aiReport,
          isAiGenerated: true,
          generatedAt: new Date().toISOString(),
          // Always ensure the non-diagnostic disclaimer is preserved exactly
          screeningDisclaimer:
            'ManoSetu Developmental Screening is an observational surveillance tool and NOT a diagnostic medical evaluation. Scores and observations reflect parent reports of everyday home routines. Clinical diagnoses can only be made by certified developmental pediatricians and licensed clinical multidisciplinary teams.',
        };
      }
    }
  } catch (err) {
    console.info('[aiReportService] Server AI proxy unavailable or timed out. Falling back to deterministic report.', err);
  }

  // Safe deterministic fallback
  return generateSafeDeterministicReport(report);
}
