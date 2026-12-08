/**
 * ManoSetu Dynamic Learning & Fun-at-Home Recommendation Engine
 *
 * Tailors ManoAcademy Guides and Fun-at-Home Activities dynamically based on:
 * 1. The developmental area selected by the parent (10 distinct domain catalogs — zero generic cross-domain overlap).
 * 2. The child's age group (strictly age-band matched: Early Years 0–5 vs School Years 6–12).
 * 3. The actual screening outcome (score tier: focused_support < 50, developing 50–74, enrichment 75–99)
 *    plus topic matching against specific discussion areas and unobserved skills from the parent's answers.
 *
 * Content Integrity Rules:
 * - Zero fabricated external video or blog URLs (`videoUrl: null`, `MANOSETU_BLOG_REPOSITORY: []`).
 * - Strictly non-diagnostic, warm, parent-empowering copy in English & Telugu.
 */

import { AgeGroupId } from '../config/ageGroups';
import { DomainId } from '../types';
import { LanguageCode } from '../i18n/translations';
import {
  LocalizedText,
  MANO_ACADEMY_CATALOG,
  ManoAcademyCatalogItem,
  ScreeningResultTier,
} from './manoAcademyGuides';
import { FUN_AT_HOME_ACTIVITIES, FunAtHomeActivity } from './funAtHomeActivities';

export type { LocalizedText, ManoAcademyCatalogItem, ScreeningResultTier, FunAtHomeActivity };
export { MANO_ACADEMY_CATALOG, FUN_AT_HOME_ACTIVITIES };

export interface ManoSetuBlogArticle {
  id: string;
  title: LocalizedText;
  summary: LocalizedText;
  domains: DomainId[];
  url: string;
}

export interface LearningRecommendationContext {
  /** Calculated domain screening score (0–100) */
  score?: number | null;
  /** Specific items marked as emerging / needs support during the screening */
  discussionItems?: Array<{ title: string; parentObservation?: string }>;
  /** Specific items marked as "Not sure" / "Haven't observed yet" */
  unobservedItems?: Array<{ title: string; parentObservation?: string }>;
  /** Number of items marked as clear strengths */
  strengthsCount?: number;
}

export interface DomainLearningBundle {
  resultTier: ScreeningResultTier;
  tierLabel: LocalizedText;
  focusSummary: LocalizedText;
  manoAcademyCourses: ManoAcademyCatalogItem[];
  hasConfiguredVideoUrls: boolean;
  blogs: ManoSetuBlogArticle[];
  hasConfiguredBlogs: boolean;
  funAtHomeActivities: FunAtHomeActivity[];
}

/**
 * Verified blog repository — intentionally empty until ManoSetu editorial blog
 * articles are connected by the platform administrator (no fabricated URLs).
 */
export const MANOSETU_BLOG_REPOSITORY: ManoSetuBlogArticle[] = [];

export function pickLocalized(text: LocalizedText, language: LanguageCode | string): string {
  return language === 'te' ? text.te : text.en;
}

/**
 * Classifies the screening outcome into a clear, non-diagnostic parent guidance tier.
 */
export function resolveScreeningResultTier(
  context?: LearningRecommendationContext
): ScreeningResultTier {
  if (context && typeof context.score === 'number' && !Number.isNaN(context.score)) {
    if (context.score < 50) return 'focused_support';
    if (context.score < 75) return 'developing';
    return 'enrichment';
  }

  const flaggedCount =
    (context?.discussionItems?.length ?? 0) + (context?.unobservedItems?.length ?? 0);
  if (flaggedCount >= 5) return 'focused_support';
  if (flaggedCount >= 2) return 'developing';
  if (context?.discussionItems || context?.unobservedItems) return 'enrichment';

  return 'developing';
}

function buildFlaggedCorpus(context?: LearningRecommendationContext): string {
  if (!context) return '';
  const parts: string[] = [];
  for (const item of context.discussionItems || []) {
    if (item.title) parts.push(item.title);
    if (item.parentObservation) parts.push(item.parentObservation);
  }
  for (const item of context.unobservedItems || []) {
    if (item.title) parts.push(item.title);
    if (item.parentObservation) parts.push(item.parentObservation);
  }
  return parts.join(' ').toLowerCase();
}

function computeKeywordHits(keywords: string[], corpus: string): number {
  if (!corpus || keywords.length === 0) return 0;
  let hits = 0;
  for (const kw of keywords) {
    if (corpus.includes(kw.toLowerCase())) {
      hits += 1;
    }
  }
  return hits;
}

function buildTierMetadata(
  tier: ScreeningResultTier,
  context?: LearningRecommendationContext
): { tierLabel: LocalizedText; focusSummary: LocalizedText } {
  const score =
    context && typeof context.score === 'number' && !Number.isNaN(context.score)
      ? Math.round(context.score)
      : null;
  const unobservedCount = context?.unobservedItems?.length ?? 0;

  if (tier === 'focused_support') {
    return {
      tierLabel: {
        en: 'Foundational Support Focus',
        te: 'ప్రాథమిక సహాయంపై దృష్టి',
      },
      focusSummary: {
        en:
          score !== null
            ? `Matched to your ${score}/100 screening result${
                unobservedCount > 0 ? ` (${unobservedCount} not yet observed)` : ''
              }: gentle, step-by-step foundational parent guides and calm home practice.`
            : 'Gentle, step-by-step foundational parent guides and calm everyday home practice.',
        te:
          score !== null
            ? `మీ ${score}/100 పరిశీలన ఫలితానికి అనుగుణంగా${
                unobservedCount > 0 ? ` (${unobservedCount} ఇంకా గమనించనివి)` : ''
              }: సులభమైన దశలవారీ ప్రాథమిక మార్గదర్శకాలు మరియు ప్రశాంతమైన ఇంటి ఆటలు.`
            : 'సులభమైన దశలవారీ ప్రాథమిక మార్గదర్శకాలు మరియు ప్రశాంతమైన ఇంటి ఆటలు.',
      },
    };
  }

  if (tier === 'developing') {
    return {
      tierLabel: {
        en: 'Everyday Skill-Building Focus',
        te: 'రోజువారీ నైపుణ్య అభివృద్ధిపై దృష్టి',
      },
      focusSummary: {
        en:
          score !== null
            ? `Matched to your ${score}/100 screening result${
                unobservedCount > 0 ? ` (${unobservedCount} not yet observed)` : ''
              }: practical routine strategies to strengthen emerging everyday skills.`
            : 'Practical everyday strategies and playful home ideas to strengthen emerging skills.',
        te:
          score !== null
            ? `మీ ${score}/100 పరిశీలన ఫలితానికి అనుగుణంగా${
                unobservedCount > 0 ? ` (${unobservedCount} ఇంకా గమనించనివి)` : ''
              }: ఎదుగుతున్న రోజువారీ నైపుణ్యాలను బలపరచే ఆచరణాత్మక మార్గదర్శకాలు మరియు ఇంటి ఆటలు.`
            : 'ఎదుగుతున్న నైపుణ్యాలను బలపరచే రోజువారీ మార్గదర్శకాలు మరియు సరదా ఇంటి ఆటలు.',
      },
    };
  }

  return {
    tierLabel: {
      en: 'Strengths & Next-Step Enrichment',
      te: 'బలాల పెంపు & తదుపరి దశ అభ్యాసం',
    },
    focusSummary: {
      en:
        score !== null
          ? `Matched to your ${score}/100 screening result${
              unobservedCount > 0 ? ` (${unobservedCount} skill${unobservedCount === 1 ? '' : 's'} to notice at home)` : ''
            }: playful next-step enrichment ideas to build on your child's strong progress.`
          : "Playful next-step enrichment guides and home ideas to build on your child's progress.",
      te:
        score !== null
          ? `మీ ${score}/100 పరిశీలన ఫలితానికి అనుగుణంగా${
              unobservedCount > 0 ? ` (ఇంట్లో గమనించాల్సినవి ${unobservedCount})` : ''
            }: మీ బిడ్డ మంచి ప్రగతిని మరింత ముందుకు తీసుకెళ్లే తదుపరి దశ ఆలోచనలు.`
          : 'మీ బిడ్డ మంచి ప్రగతిని మరింత ముందుకు తీసుకెళ్లే తదుపరి దశ మార్గదర్శకాలు మరియు ఆటలు.',
    },
  };
}

/**
 * Selects the 2 best-matching ManoAcademy guides strictly for the selected developmental area,
 * adapted to both the screening result tier and specific flagged discussion/unobserved topics.
 */
function selectGuidesForOutcome(
  domainId: DomainId,
  resultTier: ScreeningResultTier,
  ageGroupId: AgeGroupId | undefined,
  corpus: string
): ManoAcademyCatalogItem[] {
  const domainGuides = MANO_ACADEMY_CATALOG.filter((g) => g.domainId === domainId);
  const foundational = domainGuides.filter((g) => g.tier === 'focused_support');
  const developing = domainGuides.filter((g) => g.tier === 'developing');
  const enrichment = domainGuides.filter((g) => g.tier === 'enrichment');

  const rankByRelevance = (items: ManoAcademyCatalogItem[]) =>
    [...items].sort((a, b) => {
      const kwA = computeKeywordHits(a.keywords, corpus);
      const kwB = computeKeywordHits(b.keywords, corpus);
      const ageA = ageGroupId && a.preferredAgeGroups?.includes(ageGroupId) ? 1 : 0;
      const ageB = ageGroupId && b.preferredAgeGroups?.includes(ageGroupId) ? 1 : 0;
      return kwB * 3 + ageB * 2 - (kwA * 3 + ageA * 2);
    });

  const rankedFoundational = rankByRelevance(foundational);

  if (resultTier === 'focused_support') {
    // Lead with the two domain-specific foundational guides ordered by topic + age relevance
    return [...rankedFoundational, ...developing].slice(0, 2);
  }

  if (resultTier === 'developing') {
    // Lead with the everyday skill-building guide, paired with the most relevant foundational guide
    const primary = developing[0];
    const companion = rankedFoundational[0] || enrichment[0];
    return [primary, companion].filter((x): x is ManoAcademyCatalogItem => Boolean(x)).slice(0, 2);
  }

  // Enrichment (75–99): Lead with next-step enrichment guide, paired with everyday skill-building guide
  const primary = enrichment[0];
  const companion = developing[0] || rankedFoundational[0];
  return [primary, companion].filter((x): x is ManoAcademyCatalogItem => Boolean(x)).slice(0, 2);
}

/**
 * Selects the 2 best-matching Fun-at-Home activities strictly matched to:
 * - the selected developmental area
 * - the child's age band (Early Years 0–5 vs School Years 6–12)
 * - the screening result tier & flagged topics
 */
function selectActivitiesForOutcome(
  domainId: DomainId,
  resultTier: ScreeningResultTier,
  ageGroupId: AgeGroupId | undefined,
  corpus: string,
  score: number | null
): FunAtHomeActivity[] {
  const domainActivities = FUN_AT_HOME_ACTIVITIES.filter((a) => a.domainId === domainId);
  const ageMatched = ageGroupId
    ? domainActivities.filter((a) => a.ageGroups.includes(ageGroupId))
    : domainActivities;
  const pool = ageMatched.length >= 2 ? ageMatched : domainActivities;

  const byTier = (tier: ScreeningResultTier) =>
    pool
      .filter((a) => a.tier === tier)
      .sort((a, b) => computeKeywordHits(b.keywords, corpus) - computeKeywordHits(a.keywords, corpus));

  const fList = byTier('focused_support');
  const dList = byTier('developing');
  const eList = byTier('enrichment');

  let ordered: FunAtHomeActivity[] = [];

  if (resultTier === 'focused_support') {
    ordered = [...fList, ...dList, ...eList];
  } else if (resultTier === 'developing') {
    // Lower half of developing (50–62) pairs with foundational; upper half (63–74) pairs with enrichment
    const secondary =
      score !== null && score >= 63 ? [...eList, ...fList] : [...fList, ...eList];
    ordered = [...dList, ...secondary];
  } else {
    ordered = [...eList, ...dList, ...fList];
  }

  const seen = new Set<string>();
  const unique: FunAtHomeActivity[] = [];
  for (const act of ordered) {
    if (!seen.has(act.id)) {
      seen.add(act.id);
      unique.push(act);
    }
    if (unique.length >= 2) break;
  }
  return unique;
}

/**
 * Resolves ManoAcademy guides, Blog repository status, and Fun-at-Home activities
 * dynamically for the selected developmental area, child's age group, and screening result.
 */
export function getLearningRecommendationsForDomain(
  domainId: DomainId,
  ageGroupId?: AgeGroupId,
  resultContext?: LearningRecommendationContext
): DomainLearningBundle {
  const resultTier = resolveScreeningResultTier(resultContext);
  const corpus = buildFlaggedCorpus(resultContext);
  const numericScore =
    resultContext && typeof resultContext.score === 'number' && !Number.isNaN(resultContext.score)
      ? resultContext.score
      : null;

  const matchedCourses = selectGuidesForOutcome(domainId, resultTier, ageGroupId, corpus);
  const matchedBlogs = MANOSETU_BLOG_REPOSITORY.filter((b) => b.domains.includes(domainId));
  const matchedActivities = selectActivitiesForOutcome(
    domainId,
    resultTier,
    ageGroupId,
    corpus,
    numericScore
  );
  const { tierLabel, focusSummary } = buildTierMetadata(resultTier, resultContext);

  return {
    resultTier,
    tierLabel,
    focusSummary,
    manoAcademyCourses: matchedCourses,
    hasConfiguredVideoUrls: matchedCourses.some((c) => Boolean(c.videoUrl)),
    blogs: matchedBlogs,
    hasConfiguredBlogs: matchedBlogs.length > 0,
    funAtHomeActivities: matchedActivities,
  };
}
