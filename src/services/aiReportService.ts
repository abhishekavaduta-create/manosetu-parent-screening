/**
 * ManoSetu AI Parent Report Explanation Service
 *
 * Provides supportive, non-diagnostic parent explanations of structured screening outcomes
 * in both English and Telugu (with safe fallback for other languages).
 * Features a seamless, guaranteed deterministic healthcare template fallback.
 *
 * NOTE: The AI layer never calculates scores, modifies screening rules, or invents clinical diagnoses.
 */

import { ParentOutcomeReport } from '../utils/observationInterpreter';
import { LanguageCode } from '../i18n/translations';
import {
  getLearningRecommendationsForDomain,
  pickLocalized,
} from '../data/learningRecommendations';
import { isStandaloneHtmlMode } from '../utils/runtimeEnv';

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
  language?: LanguageCode;
}

const DISCLAIMER_EN =
  'ManoSetu Developmental Screening is an observational parent guidance tool and NOT a medical or clinical diagnosis. Results reflect everyday observations shared by the parent. Only a qualified developmental pediatrician or licensed clinical specialist can provide a formal evaluation or diagnosis.';

const DISCLAIMER_TE =
  'మనోసేతు అభివృద్ధి స్క్రీనింగ్ అనేది తల్లిదండ్రుల రోజువారీ పరిశీలనలపై ఆధారపడిన మార్గదర్శక సాధనం మాత్రమే, ఇది వైద్య నిర్ధారణ కాదు. అధికారిక వైద్య పరీక్ష లేదా నిర్ధారణ కోసం అర్హత కలిగిన పిల్లల అభివృద్ధి నిపుణులు లేదా చైల్డ్ డెవలప్‌మెంట్ సెంటర్ (CDC) నిపుణులను సంప్రదించండి.';

/**
 * Safe deterministic parent-report fallback generator (supports English & Telugu).
 */
export function generateSafeDeterministicReport(
  report: ParentOutcomeReport,
  language: LanguageCode = 'en',
  localizedDomainName?: string
): AiParentReport {
  const childAge = report.childAgeDisplay || `${report.effectiveAgeMonths} months`;
  const primaryDomain =
    localizedDomainName ||
    report.domainsExplored[0]?.title ||
    (language === 'te' ? 'ఎంచుకున్న అభివృద్ధి విభాగం' : 'the selected developmental area');
  const hasStrengths = report.strengths && report.strengths.length > 0;
  const hasDiscussion = report.discussionAreas && report.discussionAreas.length > 0;

  let summary: string;
  if (language === 'te') {
    summary = `మీ చిన్నారి (${childAge}) కోసం "${primaryDomain}" విభాగంలో 10 ప్రశ్నల స్క్రీనింగ్ పూర్తయింది. `;
    if (hasStrengths && !hasDiscussion) {
      summary += `మీరు పంచుకున్న రోజువారీ పరిశీలనలు ఈ విభాగంలో మంచి పునాదిని చూపిస్తున్నాయి. కింద ఇచ్చిన సరదా ఇంటి ఆటలను కొనసాగిస్తూ, మీ బిడ్డ ఎదుగుదలను సంతోషంగా గమనిస్తూ ఉండండి.`;
    } else if (hasDiscussion) {
      summary += `మీ పరిశీలనలు కొన్ని చక్కటి బలాలను చూపిస్తూనే, రోజువారీ ఆటలు మరియు సున్నితమైన మార్గదర్శనంతో మరింత మద్దతు ఇవ్వగల అంశాలను గుర్తించాయి. అదనపు స్పష్టత కోసం మీరు ఎప్పుడైనా నిపుణులను సంప్రదించవచ్చు.`;
    } else {
      summary += `ఈ స్క్రీనింగ్ మీ బిడ్డ రోజువారీ అలవాట్లను స్పష్టంగా నమోదు చేస్తుంది. కింద సూచించిన ఇంటి కార్యకలాపాలు మరియు అభ్యాస వనరులు మీకు ఉపయోగకరంగా ఉంటాయి.`;
    }
  } else {
    summary = `Thank you for completing the 10-question screening in ${primaryDomain} for your child (${childAge}). `;
    if (hasStrengths && !hasDiscussion) {
      summary += `Your everyday observations highlight a steady foundation in this area. Continue nurturing these skills through playful home routines and check in again as your child grows.`;
    } else if (hasDiscussion) {
      summary += `Your responses reflect meaningful strengths alongside a few everyday skills that may benefit from playful practice at home or a supportive conversation with a child development specialist.`;
    } else {
      summary += `This summary brings together your everyday observations to offer practical home play ideas and helpful guidance for your child's ongoing development.`;
    }
  }

  const celebratedStrengths: AiCelebratedStrength[] = (report.strengths || []).slice(0, 4).map((s) => ({
    domainTitle: s.domainTitle,
    title: s.title,
    observation: s.parentObservation,
    everydayStrength:
      s.therapistContext ||
      (language === 'te'
        ? 'ఈ విభాగంలో ఆరోగ్యకరమైన అభివృద్ధి పునాదిని చూపిస్తుంది.'
        : 'Shows a healthy foundation in everyday home routines.'),
  }));

  const areasToExploreGently: AiAreaToExplore[] = (report.discussionAreas || []).slice(0, 4).map((d) => ({
    domainTitle: d.domainTitle,
    title: d.title,
    supportiveContext:
      d.therapistContext ||
      (language === 'te'
        ? 'రోజువారీ ఆటల ద్వారా ప్రోత్సహించగల ఎదుగుతున్న నైపుణ్యం.'
        : 'An emerging skill that may benefit from gentle daily play opportunities.'),
    whatParentsCanNotice:
      d.practicalHomeTip ||
      (language === 'te'
        ? 'ఇంట్లో ప్రశాంతమైన సమయాల్లో మీ బిడ్డ ఎలా స్పందిస్తుందో గమనించండి.'
        : 'Notice how your child responds during calm, unhurried moments at home.'),
  }));

  const primaryDomainId = report.domainsExplored[0]?.id || 'communication';
  const learningBundle = getLearningRecommendationsForDomain(primaryDomainId);
  const practicalHomeActivities: AiHomeActivity[] = learningBundle.funAtHomeActivities.map((act) => ({
    title: pickLocalized(act.title, language),
    targetDomain: primaryDomain,
    ageAppropriateActivity: pickLocalized(act.howToDoIt, language),
    whyItHelps: pickLocalized(act.developmentalPurpose, language),
    householdItemsNeeded: pickLocalized(act.whatYouNeed, language),
  }));
  const questionsForSpecialist: string[] =
    language === 'te'
      ? [
          'మా బిడ్డ వయసుకు తగినట్లుగా ఈ విభాగంలో రోజువారీ నైపుణ్యాలు ఎలా ఉన్నాయి?',
          'ఇంట్లో ఏ సరదా కార్యకలాపాలు మా బిడ్డకు ఎక్కువగా సహాయపడతాయి?',
          'చైల్డ్ డెవలప్‌మెంట్ సెంటర్ (CDC) లో నిపుణుల సలహా తీసుకోవడం ఉపయోగకరంగా ఉంటుందా?',
        ]
      : [
          'How do my child’s everyday milestones compare with typical expectations for this age?',
          'Which playful home routines can best support this developmental area?',
          'Would an in-person or online consultation with a Child Development Centre specialist be helpful?',
        ];

  const whenToSeekProfessionalReview: string[] = [];
  if (report.hasSafetySkillLoss) {
    whenToSeekProfessionalReview.push(
      language === 'te'
        ? 'PRIORITY ALERT: గతంలో నేర్చుకున్న మాటలు, కంటి చూపు లేదా నైపుణ్యాలు తగ్గినట్లయితే వెంటనే పిల్లల వైద్యులను సంప్రదించండి.'
        : 'PRIORITY ALERT: Any loss of previously mastered words, eye contact, or motor skills warrants timely pediatric evaluation.'
    );
  }
  whenToSeekProfessionalReview.push(
    language === 'te'
      ? 'ఏదైనా నైపుణ్యం గురించి మీకు నిరంతర సందేహం లేదా ఆందోళన ఉన్నప్పుడు నిపుణులను సంప్రదించండి.'
      : 'Consider speaking with a pediatrician or Child Development Centre specialist whenever you have ongoing questions about your child’s everyday progress.'
  );

  return {
    executiveSummary: summary,
    celebratedStrengths,
    areasToExploreGently,
    practicalHomeActivities,
    questionsForSpecialist,
    whenToSeekProfessionalReview,
    screeningDisclaimer: language === 'te' ? DISCLAIMER_TE : DISCLAIMER_EN,
    isAiGenerated: false,
    generatedAt: new Date().toISOString(),
    language,
  };
}

/**
 * Attempts to generate an empathetic AI-assisted explanation via the server-side API proxy.
 * If the server call fails, times out, or has no API key, seamlessly returns the safe deterministic fallback.
 */
export async function generateAiParentReport(
  report: ParentOutcomeReport,
  language: LanguageCode = 'en',
  localizedDomainName?: string
): Promise<AiParentReport> {
  if (isStandaloneHtmlMode()) {
    return generateSafeDeterministicReport(report, language, localizedDomainName);
  }

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);

    const response = await fetch('/api/report/generate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        reportData: {
          language,
          profileId: report.profileId,
          childAgeDisplay: report.childAgeDisplay,
          effectiveAgeMonths: report.effectiveAgeMonths,
          isPrematurityAdjusted: report.isPrematurityAdjusted,
          screeningDate: report.screeningDate,
          domainsExplored: report.domainsExplored.map((d) => ({
            id: d.id,
            title: localizedDomainName || d.title,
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
          parentAdditionalNote: report.primaryConcern?.question || '',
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
          language,
          screeningDisclaimer: language === 'te' ? DISCLAIMER_TE : DISCLAIMER_EN,
        };
      }
    }
  } catch (err) {
    console.info('[aiReportService] Server AI proxy unavailable or timed out. Falling back to deterministic report.', err);
  }

  return generateSafeDeterministicReport(report, language, localizedDomainName);
}
