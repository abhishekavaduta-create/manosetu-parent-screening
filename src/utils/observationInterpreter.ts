import { DomainId, ObservationState, QuestionDefinition } from '../types';
import { DOMAINS, getDomainById, getEligibleQuestionsForDomain, UNIVERSAL_SAFETY_QUESTION } from '../data/domains';
import { calculateDevelopmentalAge, isQuestionEligibleForAge } from './formatters';
import { AGE_GROUP_CONFIGS } from '../config/ageGroups';
import { stripOptionLetterPrefix } from './answerOrdering';
import { scoreAnswerOption } from './scoringEngine';

export interface DomainExplorationSummary {
  id: DomainId;
  title: string;
  icon: string;
  color: string;
  subtitle: string;
  eligibleCount: number;
  answeredCount: number;
  unobservedCount: number;
  strengths: string[];
  discussionTopics: string[];
  courseMappings: string[];
}

export interface ParentOutcomeInsight {
  type: 'strength' | 'discussion' | 'unobserved' | 'safety';
  domainTitle: string;
  domainId: DomainId | 'safety';
  icon: string;
  title: string;
  parentObservation: string;
  practicalHomeTip: string;
  therapistContext: string;
  courseCode?: string;
}

export interface ParentOutcomeReport {
  profileId: string;
  questionBankVersion: string;
  screeningDate: string;
  childAgeDisplay: string;
  chronologicalAgeMonths: number;
  effectiveAgeMonths: number;
  isPrematurityAdjusted: boolean;
  prematurityNote?: string;
  genderDisplay: string;
  languagesDisplay: string;
  completedByDisplay: string;
  domainsExplored: DomainExplorationSummary[];
  totalEligibleQuestions: number;
  totalAnsweredQuestions: number;
  totalUnobservedQuestions: number;
  strengths: ParentOutcomeInsight[];
  discussionAreas: ParentOutcomeInsight[];
  unobservedSkills: ParentOutcomeInsight[];
  primaryConcern: {
    question: string;
    isEmpty: boolean;
    therapistPerspective: string;
  };
  hasSafetySkillLoss: boolean;
  safetyAlertDetails?: {
    lossReported: string;
    affectedAreas: string[];
  };
  recommendedCourses: Array<{
    code: string;
    name: string;
    focus: string;
    relevance: string;
  }>;
  reviewStatusTimeline: Array<{
    step: string;
    description: string;
    status: 'completed' | 'in_progress' | 'upcoming';
  }>;
}

export const COURSE_CATALOG: Record<string, { name: string; focus: string }> = {
  C01: {
    name: 'Child Development Basics',
    focus: 'Foundational developmental milestones, responsive interaction & growth tracking.',
  },
  C02: {
    name: 'Understanding Autism & Neurodiversity',
    focus: 'Joint attention, social reciprocity, communicative joy & sensory profiles.',
  },
  C03: {
    name: 'ADHD & Focus Parent Training',
    focus: 'Executive functioning, impulse regulation, patience routines & movement needs.',
  },
  C04: {
    name: 'Speech & Language Everyday Strategies',
    focus: 'Expanding expressive vocabulary, home language routines & reciprocal talk.',
  },
  C05: {
    name: 'Occupational Therapy at Home',
    focus: 'Sensory calming, gross/fine motor fun, posture, self-feeding & everyday independence.',
  },
  C06: {
    name: 'Managing Challenging Behaviors Gently',
    focus: 'Co-regulation, peaceful transition cues, emotional vocabulary & bedtime calm.',
  },
  C07: {
    name: 'Early Learning & Readiness',
    focus: 'Pre-writing dexterity, symbolic pretend play, problem-solving & auditory following.',
  },
  C08: {
    name: 'Inclusive Play & Peer Connection',
    focus: 'Parallel to cooperative play, peer interactions & preschool adaptation.',
  },
};

/**
 * Builds a comprehensive, parent-empowering, non-diagnostic outcome summary
 * based on the child's age-filtered responses.
 */
export function generateParentOutcomeReport(state: ObservationState): ParentOutcomeReport {
  const { championDetails, selectedDomainIds, domainAnswers, conditionalAnswers, oneImportantQuestion } =
    state;

  const ageData = calculateDevelopmentalAge(
    championDetails.dob,
    championDetails.prematurity,
    championDetails.weeksEarly ?? 4,
    championDetails.screeningDate
  );

  const effectiveAge = ageData.effectiveAgeMonths;

  // 1. Safety Gate Evaluation
  const safetyAnswer = domainAnswers['safety_skill_loss'] as string | undefined;
  const hasSafetySkillLoss = safetyAnswer === 'yes';
  const safetyAffectedAreas = (conditionalAnswers['safety_skill_loss_detail'] as string[]) || [];

  const domainSummaries: DomainExplorationSummary[] = [];
  const strengths: ParentOutcomeInsight[] = [];
  const discussionAreas: ParentOutcomeInsight[] = [];
  const unobservedSkills: ParentOutcomeInsight[] = [];
  const activeCourseSet = new Set<string>();

  let totalEligibleCount = 0;
  let totalAnsweredCount = 0;
  let totalUnobservedCount = 0;

  selectedDomainIds.forEach((domainId) => {
    const domain = getDomainById(domainId);
    if (!domain) return;

    // Filter questions strictly by developmental age group
    const eligibleQuestions = getEligibleQuestionsForDomain(
      domainId,
      effectiveAge,
      state.ageGroupId
    );

    totalEligibleCount += eligibleQuestions.length;

    let domainAnswered = 0;
    let domainUnobserved = 0;
    const domainStrengths: string[] = [];
    const domainDiscussions: string[] = [];

    eligibleQuestions.forEach((q) => {
      const answerVal = domainAnswers[q.id];
      if (!answerVal) return;

      domainAnswered++;

      // Find selected option & explicit score record
      const optionVal = String(Array.isArray(answerVal) ? answerVal[0] : answerVal);
      const selectedOption = q.options.find((opt) => opt.value === optionVal);
      const scoreRecord = scoreAnswerOption(q.id, optionVal, domain.id);
      const cleanObservationText = stripOptionLetterPrefix(
        selectedOption?.label || optionVal
      );

      // Determine categorization: unobserved vs strength (D / 100) vs support/discussion (A=0, B=25, C=50)
      const isUnobservedOption =
        selectedOption?.choiceLetter === 'E' ||
        scoreRecord?.isUnobserved === true ||
        selectedOption?.interpretation === 'unobserved' ||
        optionVal === 'unobserved' ||
        optionVal.includes('unobserved') ||
        optionVal.includes('not_observed') ||
        optionVal.includes('havent_observed');

      if (isUnobservedOption) {
        domainUnobserved++;
        totalUnobservedCount++;
        unobservedSkills.push({
          type: 'unobserved',
          domainTitle: domain.title,
          domainId: domain.id,
          icon: 'visibility_off',
          title: q.categoryTag || q.title,
          parentObservation:
            cleanObservationText || 'Not yet observed regularly in daily routines',
          practicalHomeTip:
            'Look for natural daily moments (during play, meals, or outings) to gently try this activity without pressure.',
          therapistContext: q.professionalUtility || 'Not yet observed in everyday routines.',
        });
        return;
      }

      const resolvedScore =
        typeof scoreRecord?.score === 'number'
          ? scoreRecord.score
          : typeof selectedOption?.scoreValue === 'number'
            ? selectedOption.scoreValue
            : selectedOption?.interpretation === 'strength'
              ? 100
              : 0;

      const isStrengthOption =
        resolvedScore === 100 || selectedOption?.choiceLetter === 'D';

      if (isStrengthOption) {
        domainStrengths.push(cleanObservationText);
        strengths.push({
          type: 'strength',
          domainTitle: domain.title,
          domainId: domain.id,
          icon: selectedOption?.icon || domain.icon,
          title: q.categoryTag || q.title,
          parentObservation: cleanObservationText,
          practicalHomeTip:
            'Celebrate this everyday strength and build playful moments around it.',
          therapistContext: q.professionalUtility || 'Steady everyday developmental skill.',
          courseCode: q.courseMappings?.[0],
        });
        if (q.courseMappings?.[0]) activeCourseSet.add(q.courseMappings[0]);
      } else {
        // Any lower-scored substantive answer (A=0, B=25, C=50) is surfaced gently as a skill that may benefit from support
        domainDiscussions.push(cleanObservationText);
        discussionAreas.push({
          type: 'discussion',
          domainTitle: domain.title,
          domainId: domain.id,
          icon: 'lightbulb',
          title: q.categoryTag || q.title,
          parentObservation: cleanObservationText,
          practicalHomeTip:
            'Offer calm, unhurried practice during everyday routines and note what helps your child feel comfortable.',
          therapistContext: q.professionalUtility || 'Skill that may benefit from everyday practice or professional guidance.',
          courseCode: q.courseMappings?.[0],
        });
        if (q.courseMappings?.[0]) activeCourseSet.add(q.courseMappings[0]);
      }
    });

    totalAnsweredCount += domainAnswered;

    domainSummaries.push({
      id: domain.id,
      title: domain.title,
      icon: domain.icon,
      color: domain.color,
      subtitle: domain.subtitle,
      eligibleCount: eligibleQuestions.length,
      answeredCount: domainAnswered,
      unobservedCount: domainUnobserved,
      strengths: domainStrengths,
      discussionTopics: domainDiscussions,
      courseMappings: domain.courseMappings || ['C01'],
    });

    domain.courseMappings?.forEach((c) => activeCourseSet.add(c));
  });

  // Recommended courses list
  const recommendedCourses = Array.from(activeCourseSet)
    .slice(0, 4)
    .map((code) => ({
      code,
      name: COURSE_CATALOG[code]?.name || 'Child Development Enrichment',
      focus: COURSE_CATALOG[code]?.focus || 'Guidance on everyday parent-child interactions.',
      relevance: 'Matched to your selected developmental focus areas.',
    }));

  // Format gender display
  const genderMap: Record<string, string> = {
    boy: 'Boy',
    girl: 'Girl',
    other: 'Other',
    prefer_not_to_say: 'Not specified',
  };

  const prematurityNote =
    championDetails.prematurity === 'yes'
      ? ageData.isPrematurityAdjusted
        ? `Born ${championDetails.weeksEarly ?? 4} weeks early. Corrected age (${ageData.correctedAgeMonths} months) is utilized for developmental milestone matching during the first 2 years.`
        : 'Born prematurely. At 24+ months, chronological age is used for developmental screening per AAP guidelines.'
      : championDetails.prematurity === 'notsure'
        ? 'Prematurity status not confirmed.'
        : undefined;

  return {
    profileId: championDetails.anonymousId || 'MS-CH-84920',
    questionBankVersion:
      state.questionBankVersion ||
      (state.ageGroupId ? AGE_GROUP_CONFIGS[state.ageGroupId]?.questionBankVersion : undefined) ||
      (ageData.ageGroupId ? AGE_GROUP_CONFIGS[ageData.ageGroupId]?.questionBankVersion : '2.1.0-age-aware'),
    screeningDate: state.screeningDate || championDetails.screeningDate || new Date().toISOString().split('T')[0],
    childAgeDisplay: ageData.effectiveDisplay,
    chronologicalAgeMonths: ageData.chronologicalAgeMonths,
    effectiveAgeMonths: ageData.effectiveAgeMonths,
    isPrematurityAdjusted: ageData.isPrematurityAdjusted,
    prematurityNote,
    genderDisplay: championDetails.gender ? genderMap[championDetails.gender] || 'Not specified' : 'Not specified',
    languagesDisplay: championDetails.languages?.join(', ') || 'English',
    completedByDisplay:
      championDetails.completedBy === 'parent'
        ? 'Parent / Guardian'
        : championDetails.completedBy === 'grandparent'
          ? 'Grandparent'
          : 'Caregiver',
    domainsExplored: domainSummaries,
    totalEligibleQuestions: totalEligibleCount,
    totalAnsweredQuestions: totalAnsweredCount,
    totalUnobservedQuestions: totalUnobservedCount,
    strengths,
    discussionAreas,
    unobservedSkills,
    primaryConcern: {
      question: oneImportantQuestion || '',
      isEmpty: !oneImportantQuestion.trim(),
      therapistPerspective:
        'Our child development specialist will dedicate specific review time to this observation, providing contextual guidance and practical home steps.',
    },
    hasSafetySkillLoss,
    safetyAlertDetails: hasSafetySkillLoss
      ? {
          lossReported:
            safetyAnswer === 'yes'
              ? 'Parent reported noticeable change or loss of a previously established developmental skill.'
              : 'Parent indicated possible pause or uncertainty in previously established skill.',
          affectedAreas: safetyAffectedAreas,
        }
      : undefined,
    recommendedCourses,
    reviewStatusTimeline: [
      {
        step: 'Intake Completed',
        description: 'Structured observations securely recorded and verified.',
        status: 'completed',
      },
      {
        step: 'Clinical Triaging',
        description: 'Observations matched to qualified child-development specialists.',
        status: 'in_progress',
      },
      {
        step: 'Specialist Review',
        description: 'Licensed developmental pediatrician or therapist analyzes patterns.',
        status: 'upcoming',
      },
      {
        step: 'Parent Guidance Report',
        description: 'Personalized educational summary and next-step recommendations delivered.',
        status: 'upcoming',
      },
    ],
  };
}
