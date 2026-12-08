/**
 * ManoSetu Question 11 – Parent Additional Observation Analysis Engine
 *
 * Analyses a parent's optional open-ended Question 11 response alongside:
 * 1. All structured developmental screening answers
 * 2. Exact existing numerical domain scores (read-only — never modified)
 * 3. Conditional follow-ups and developmental safety gate responses
 *
 * Design & Clinical Safety Guarantees:
 * - Never modifies, overwrites, or recalculates structured numerical scores.
 * - Never assigns artificial numerical points to free-text responses.
 * - Never diagnoses a developmental condition.
 * - Maps each individual observation clause to at most ONE primary ManoSetu domain
 *   (zero double-counting across domains).
 * - Explicitly flags discrepancies between structured answers and Q11 notes for
 *   professional clarification without assuming either source is wrong.
 * - Handles all 4 required clinical cases:
 *   Case A: Skipped / empty response
 *   Case B: Relevant developmental observations (concerns and/or strengths)
 *   Case C: Contradiction / discrepancy with structured answers
 *   Case D: Irrelevant or unclear text (not forced into any domain or score)
 */

import { DOMAINS } from '../data/domains';
import { LanguageCode } from '../i18n/translations';
import {
  DomainId,
  ParentObservationAiAnalysis,
  ParentObservationDiscrepancy,
  ParentObservationDomainMatch,
  ParentObservationRelationship,
  ScreeningScoringResult,
} from '../types';
import { ParentOutcomeReport } from './observationInterpreter';

export type {
  ParentObservationAiAnalysis,
  ParentObservationDiscrepancy,
  ParentObservationDomainMatch,
  ParentObservationRelationship,
};

interface DomainLexicon {
  domainId: DomainId;
  keywords: RegExp[];
  strongPhrases: RegExp[];
}

const DOMAIN_LEXICONS: DomainLexicon[] = [
  {
    domainId: 'communication',
    strongPhrases: [
      /\b(speech|talking|talk|speak|speaks|speaking|words?|sentences?|phrases?|vocabulary|stutter\w*|stammer\w*|babbl\w*|pronounc\w*|express\w* (needs|wants|feelings)|ask for things|point(s|ing)? (to|at) ask|non-?verbal|echolalia|repeat(s|ing)? words)\b/i,
      /(మాటలు|మాట్లాడ|పదాలు|వాక్యాలు|నత్తి|భాష వ్యక్తీకరణ)/i,
    ],
    keywords: [
      /\b(say|says|saying|sound|sounds|voice|vocal|gesture|gestures|sign|communicate|communication|conversation|chat|whisper|mumble|articulation|clarity|clear speech|lisp)\b/i,
      /(శబ్దాలు|సైగలు|మాట|చెప్పడం)/i,
    ],
  },
  {
    domainId: 'understanding',
    strongPhrases: [
      /\b(understands?|comprehend\w*|follow(s|ing)? (instructions?|directions?|commands?)|respond(s|ing)? to (his |her |their )?name|calls? (his |her |their )?name|receptive|listen(s|ing)? when (called|spoken)|recogniz\w* words|answers? questions?)\b/i,
      /(అర్థం|పేరు పిలిస్తే|సూచనలు పాటించ|వినడం|ప్రశ్నలకు సమాధానం)/i,
    ],
    keywords: [
      /\b(instruction|direction|command|meaning|hearing|hear|ignores? when called|name response|questions?)\b/i,
      /(పిలిస్తే|వింటున్న|అర్థమవు)/i,
    ],
  },
  {
    domainId: 'social',
    strongPhrases: [
      /\b(eye contact|social\w*|friends?|peers?|other (kids|children)|play(s|ing)? with (others|kids|children|peers)|shy|withdraw\w*|joint attention|smiles? back|waves? (bye|hello)|connect\w* with (people|family)|sharing enjoyment|isolat\w*|prefers? (to be )?alone)\b/i,
      /(కంటి చూపు|ఇతర పిల్లలతో|స్నేహితులు|సామాజిక|నవ్వడం|కలిసిపోవడం|ఒంటరిగా)/i,
    ],
    keywords: [
      /\b(eye-?gaze|greet\w*|imitat\w* people|group|party|schoolmates|classmates|interactive|interact\w*|affection\w*|bonding)\b/i,
      /(పిల్లలతో|మనుషులతో|కలవడం)/i,
    ],
  },
  {
    domainId: 'play',
    strongPhrases: [
      /\b(pretend play|imaginative|imagination|plays? with toys?|lines? up toys?|spinning wheels?|functional play|turn-?taking|take turns|board games?|puzzles?|blocks?|role-?play|doll|car toy|repetitive play)\b/i,
      /(ఆటలు|ఆడుకోవడం|బొమ్మలు|ఊహాత్మక ఆట|వంతులు తీసుకోవడం)/i,
    ],
    keywords: [
      /\b(play|plays|playing|playful|toy|toys|game|games|pretend|copying actions|creative)\b/i,
      /(ఆట|బొమ్మ)/i,
    ],
  },
  {
    domainId: 'movement',
    strongPhrases: [
      /\b(gross motor|walk(s|ing)?|run(s|ning)?|jump(s|ing)?|hop(s|ping)?|climb(s|ing)? (stairs?)?|balance|tip-?toe|tiptoe\w*|crawl(s|ing)?|sit(s|ting)? up|stand(s|ing)?|falls? (often|a lot|frequently)|clumsy|coordination|bicycle|tricycle|kick(s|ing)? (a )?ball|throw(s|ing)?|catch(es|ing)?|posture|muscle tone)\b/i,
      /(నడక|నడవడం|పరుగెత్తడం|దూకడం|మెట్లు ఎక్కడం|బ్యాలెన్స్|కదలిక|కండరాలు|పడటం)/i,
    ],
    keywords: [
      /\b(motor|physical|stairs|steps|legs?|body movement|sports|active physically|stumble|trip|tripping|gait)\b/i,
      /(నడుస్త|పరుగు|కాళ్ళు)/i,
    ],
  },
  {
    domainId: 'fine_motor',
    strongPhrases: [
      /\b(fine motor|pencil|crayon|holding a (pen|pencil|crayon|spoon)|handwriting|writ(e|es|ing)|draw(s|ing)?|colour(s|ing)?|color(s|ing)?|scissors?|cutting paper|button(s|ing)?|zip(s|ping)?|shoelaces?|pincer grasp|finger\w* (use|control|coordination)|beads?|stack(s|ing)? blocks?|hand-?eye)\b/i,
      /(పెన్సిల్|రాయడం|బొమ్మలు గీయడం|వేళ్ళు|బటన్లు|చేతి నైపుణ్యం|కత్తెర)/i,
    ],
    keywords: [
      /\b(grasp\w*|grip\w*|scribbl\w*|shapes?|letters?|hand use|both hands|dexterity|manipulat\w*)\b/i,
      /(చేతులు|వేలు|గీయడం)/i,
    ],
  },
  {
    domainId: 'sensory',
    strongPhrases: [
      /\b(sensory|loud (sounds?|noises?)|covers? (his |her |their )?ears?|mixer|blender|vacuum|fireworks?|textures?|clothing tags?|seams?|haircut|nail cutting|bright lights?|crowded places?|touch sensitive|overwhelmed by (noise|sound|crowd|light)|seeks? (spinning|crash\w*|pressure)|hand flapping|rocking back and forth)\b/i,
      /(పెద్ద శబ్దాలు|చెవులు మూసుకోవడం|స్పర్శ|వెలుతురు|సెన్సరీ|రద్దీ|బట్టల ట్యాగ్|జుట్టు కత్తిరించడం)/i,
    ],
    keywords: [
      /\b(noise|noises|sensitive|sensitivity|smell|smells|tactile|rough|sticky|messy hands|sand|grass|grooming|itchy|earplugs?)\b/i,
      /(శబ్దం|స్పర్శకు|అసౌకర్యం)/i,
    ],
  },
  {
    domainId: 'feeding',
    strongPhrases: [
      /\b(picky eat\w*|fussy eat\w*|mealtime|mealtimes|eat(s|ing)?|chew(s|ing)?|swallow(s|ing)?|gag(s|ging)?|chok(e|es|ing)|spit(s|ting)? out food|food textures?|solid foods?|self-?feed\w*|spoon|fork|drinking from (a )?cup|bottle|refuses? (food|vegetables|fruits|solids)|appetite|dietary variety)\b/i,
      /(తినడం|భోజనం|నమలడం|మింగడం|ఆహారం|తిండి|చెంచా|పాలు|కప్పు)/i,
    ],
    keywords: [
      /\b(food|foods|meal|meals|eat|eats|feed|feeding|hungry|mouthing|drool\w*|diet|taste|tastes)\b/i,
      /(ఆహార|భోజన|తింటున్న)/i,
    ],
  },
  {
    domainId: 'behaviour',
    strongPhrases: [
      /\b(tantrum\w*|meltdown\w*|frustrat\w*|anger|angry|aggressi\w*|hits?|hitting|bites?|biting|kicks? people|hyperactiv\w*|restless|cannot sit still|can't sit still|attention span|focus(es|ing)?|concentrat\w*|distract\w*|impulsiv\w*|transitions?|changing activities|stubborn|defiant|anxious|anxiety|fearful|emotional regulation|calming down|sooth\w*|crying spells?)\b/i,
      /(కోపం|మొండితనం|ఏడుపు|దృష్టి|ఏకాగ్రత|ప్రవర్తన|భావోద్వేగాలు|అశాంతి|కొట్టడం|కరవడం|భయం)/i,
    ],
    keywords: [
      /\b(behavio?ur\w*|emotion\w*|mood\w*|upset|calm|fidget\w*|impatient|scream\w*|yell\w*|throw\w* things|temper)\b/i,
      /(ప్రవర్తన|కోప|ఏడుస్త)/i,
    ],
  },
  {
    domainId: 'routines',
    strongPhrases: [
      /\b(sleep\w*|bedtime|wakes? up at night|night waking|nap(s|ping)?|potty|toilet train\w*|diaper|wetting|dressing|gets? dressed|brush(es|ing)? teeth|tooth ?brush\w*|bath(ing|time)?|wash(es|ing)? hands|daily routine\w*|morning routine|self-?care|independent hygiene|screen time)\b/i,
      /(నిద్ర|పడుకోవడం|రాత్రి మేల్కొనడం|టాయిలెట్|బట్టలు వేసుకోవడం|పళ్ళు తోముకోవడం|స్నానం|రోజువారీ అలవాట్లు|స్క్రీన్ టైమ్)/i,
    ],
    keywords: [
      /\b(routine|routines|hygiene|bed|night|asleep|awake|shoes|socks|clothes|chores|schedule)\b/i,
      /(అలవాట్లు|నిద్రపో|రాత్రి)/i,
    ],
  },
];

const CONCERN_PATTERNS: RegExp[] = [
  /\b(not|no|never|rarely|hardly|barely|seldom|doesn't|does not|don't|do not|can't|cannot|won't|will not|unable|struggl\w*|difficult\w*|hard time|trouble|problem\w*|issue\w*|concern\w*|worr\w*|delay\w*|behind|slow\w*|poor|weak|less|few|only (?:(?:uses?|says?|speaks?|has|knows?|about)\s+)?(?:\d+|one|two|three|four|five|a few)|avoid\w*|refus\w*|ignore\w*|unresponsive|absent|lack\w*|missing|lost|stopped|regress\w*|tantrum\w*|meltdown\w*|aggressi\w*|hits?|bites?|picky|fussy|gag\w*|chok\w*|stutter\w*|stammer\w*|clumsy|falls? (often|frequently|a lot)|tip-?toe\w*|covers? (his |her |their )?ears?|overwhelmed|restless|hyperactiv\w*|distract\w*|wakes? up|cannot sleep|can't sleep|scared|afraid|anxious|crying|cries easily|frustrat\w*|shy|alone|isolat\w*|lines? up|flapping)\b/i,
  /(లేదు|లేడు|కష్టం|సమస్య|ఆందోళన|భయం|తక్కువ|ఆలస్యం|చేయడం లేదు|మాట్లాడటం లేదు|చూడటం లేదు|తినడం లేదు|నిద్రపోవడం లేదు|కోపం|మొండి|చెవులు మూసు|వినడం లేదు)/i,
];

const POSITIVE_PATTERNS: RegExp[] = [
  /\b(good at|great at|very good|really good|strong|well|clearly|fluently|easily|independent\w*|loves? (to )?|enjoys?|happy|happily|friendly|affectionate|curious|bright|smart|clever|active|quick learner|understands? everything|understands? well|follows? (all |most )?instructions?|speaks? (clearly|well|fluently|a lot)|talks? (a lot|well|clearly)|full sentences|great eye contact|good eye contact|plays? well|eats? well|sleeps? well|walks? well|runs? well|draws? well|smiles? (often|easily|warmly)|shares? well|helpful|kind|calm|cooperative|social|outgoing)\b/i,
  /(బాగా|చాలా బాగా|స్పష్టంగా|చక్కగా|ఇష్టం|స్వంతంగా|సంతోషంగా|చురుకుగా|బాగుంది|అంతా అర్థం)/i,
];

const ASSUMPTION_OR_WORRY_PATTERNS: RegExp[] = [
  /\b(i think|we think|i feel like|we feel|i wonder|wondering|worried (that|about)|worry (that|about)|concerned (that|about)|might have|could (it|he|she|they) (be|have)|is (this|it) normal|should we|do we need|maybe|probably|autism|asd|adhd|speech delay|sensory processing disorder|disorder|diagnos\w*|seems? behind|compared to other|other (kids|children) (his|her|their) age|want guidance|need advice|would like to know|how (can|do) (i|we))\b/i,
  /(అనుకుంటున్నా|సందేహం|ఆందోళనగా ఉంది|సాధారణమేనా|ఆటిజం|ఏం చేయాలి|సలహా కావాలి|తెలుసుకోవాలనుకుంటున్నా)/i,
];

const DIRECT_OBSERVATION_ACTION_PATTERNS: RegExp[] = [
  /\b(uses?|says?|speaks?|talks?|points?|looks?|avoids?|covers?|walks?|runs?|jumps?|climbs?|eats?|chews?|gags?|refuses?|plays?|lines? up|spins?|draws?|holds?|writes?|sleeps?|wakes?|cries?|hits?|bites?|throws?|smiles?|waves?|responds?|ignores?|follows?|understands?|sits?|stands?|stutters?|repeats?|shares?|copies|imitates?|screams?|calms?)\b/i,
  /(చెబుత|మాట్లాడత|చూపిస్త|చూస్త|మూసుకుంట|నడుస్త|తింట|ఆడుకుంట|నిద్రపోత|ఏడుస్త|నవ్వుత|అర్థం చేసుకుంట|విన)/i,
];

const EXPLICIT_NO_EXTRA_NOTE_PATTERNS: RegExp[] = [
  /^(no|none|nothing|nil|na|n\/a|nope|not really|nothing else|no concerns?|nothing to add|nothing more|all good|ok|okay|fine|thanks|thank you|లేదు|ఏమీ లేదు|ఏం లేదు|సరే)\.?$/i,
];

const DIAGNOSTIC_TERM_SANITIZER = /\b(has autism|is autistic|diagnosed with|diagnosis of|suffers from|has adhd|has asd|autism spectrum disorder)\b/gi;

function getDomainTitle(domainId: DomainId, language: LanguageCode): string {
  const domain = DOMAINS.find((d) => d.id === domainId);
  if (!domain) return domainId;
  if (language === 'te') {
    const teTitles: Record<DomainId, string> = {
      communication: 'మాటలు మరియు కమ్యూనికేషన్',
      understanding: 'భాషను అర్థం చేసుకోవడం',
      social: 'సామాజిక సంబంధాలు',
      play: 'ఆట మరియు ఊహాశక్తి',
      movement: 'కదలికలు మరియు స్థూల మోటార్',
      fine_motor: 'సూక్ష్మ మోటార్ / చేతి నైపుణ్యాలు',
      sensory: 'ఇంద్రియ స్పందనలు',
      feeding: 'ఆహారం మరియు భోజన అలవాట్లు',
      behaviour: 'ప్రవర్తన మరియు భావోద్వేగాలు',
      routines: 'రోజువారీ అలవాట్లు మరియు నిద్ర',
    };
    return teTitles[domainId] || domain.title;
  }
  return domain.title;
}

/**
 * Splits parent free text into clean observation clauses so contrast statements
 * ("Understands everything we say, but only uses 5 words") and multi-area notes
 * are analysed accurately without double-counting any single observation.
 */
function splitIntoObservationClauses(text: string): string[] {
  const normalized = text.replace(/\r\n/g, '\n').replace(/\s+/g, ' ').trim();
  if (!normalized) return [];

  // First split by sentence endings, semicolons, or newlines
  const sentences = normalized
    .split(/(?:[.!?;]+|\n+)+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);

  const splitAndClauses = (segment: string): string[] => {
    const explicitAnd = segment
      .split(/\s*(?:,\s*and\s+|\s+and\s+also\s+|\s+also\s+)/i)
      .map((p) => p.trim())
      .filter((p) => p.length > 0);
    const candidates =
      explicitAnd.length > 1 && explicitAnd.every((p) => p.split(/\s+/).length >= 3)
        ? explicitAnd
        : [segment];

    // Also split bare " and " ONLY when both halves have >= 3 words and map to DIFFERENT domains
    const refined: string[] = [];
    for (const cand of candidates) {
      const bareParts = cand
        .split(/\s+and\s+/i)
        .map((p) => p.trim())
        .filter((p) => p.length > 0);
      if (bareParts.length === 2 && bareParts.every((p) => p.split(/\s+/).length >= 3)) {
        const leftMatch = matchSinglePrimaryDomain(bareParts[0]);
        const rightMatch = matchSinglePrimaryDomain(bareParts[1]);
        if (leftMatch && rightMatch && leftMatch.domainId !== rightMatch.domainId) {
          refined.push(bareParts[0], bareParts[1]);
          continue;
        }
      }
      refined.push(cand);
    }
    return refined;
  };

  const clauses: string[] = [];
  for (const sentence of sentences) {
    // Split on clear contrast/addition boundaries when both sides are substantial
    const contrastParts = sentence
      .split(/\s*(?:,\s*(?:but|however|although|yet|though|also|and also)\b|\b(?:but|however|whereas)\b|,\s*కానీ\s*|\s+కానీ\s+)/i)
      .map((p) => p.replace(/^[,;:\-–—\s]+|[,;:\-–—\s]+$/g, '').trim())
      .filter((p) => p.length > 0);

    if (contrastParts.length > 1 && contrastParts.every((p) => p.split(/\s+/).length >= 2)) {
      for (const part of contrastParts) {
        clauses.push(...splitAndClauses(part));
      }
    } else {
      clauses.push(...splitAndClauses(sentence));
    }
  }

  // Deduplicate identical clauses while preserving order
  const seen = new Set<string>();
  return clauses.filter((c) => {
    const key = c.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/**
 * Matches a single observation clause to AT MOST ONE primary ManoSetu domain.
 * Prevents double-counting one observation across multiple domains.
 */
function matchSinglePrimaryDomain(clause: string): { domainId: DomainId; score: number } | null {
  let best: { domainId: DomainId; score: number } | null = null;

  for (const lex of DOMAIN_LEXICONS) {
    let score = 0;
    for (const rx of lex.strongPhrases) {
      const matches = clause.match(new RegExp(rx.source, 'gi'));
      if (matches) score += matches.length * 3;
    }
    for (const rx of lex.keywords) {
      const matches = clause.match(new RegExp(rx.source, 'gi'));
      if (matches) score += matches.length * 1.5;
    }
    if (score > 0 && (!best || score > best.score)) {
      best = { domainId: lex.domainId, score };
    }
  }

  return best;
}

function classifyClauseSentiment(clause: string): 'concern' | 'strength' | 'neutral' {
  const hasConcern = CONCERN_PATTERNS.some((rx) => rx.test(clause));
  const hasPositive = POSITIVE_PATTERNS.some((rx) => rx.test(clause));

  // If explicit negation/concern phrase exists, prioritize concern unless clearly negated concern ("no trouble", "not worried")
  if (hasConcern) {
    if (/\b(no (trouble|problem|problems|issue|issues|difficulty|concerns?)|not worried|never struggles?|without difficulty|no delay)\b/i.test(clause)) {
      return 'strength';
    }
    return 'concern';
  }
  if (hasPositive) {
    return 'strength';
  }
  return 'neutral';
}

function isAssumptionOrWorryClause(clause: string): boolean {
  if (clause.includes('?')) return true;
  return ASSUMPTION_OR_WORRY_PATTERNS.some((rx) => rx.test(clause));
}

function isDirectObservationClause(clause: string): boolean {
  return DIRECT_OBSERVATION_ACTION_PATTERNS.some((rx) => rx.test(clause));
}

function isGibberishOrUnclear(text: string): boolean {
  const trimmed = text.trim();
  if (trimmed.length < 3) return true;
  if (EXPLICIT_NO_EXTRA_NOTE_PATTERNS.some((rx) => rx.test(trimmed))) return true;
  // Pure numbers/punctuation
  if (/^[\d\s.,!?;:\-_/@#$%^&*()+=]+$/.test(trimmed)) return true;
  // Repeated characters like "aaaaaa" or "asdfasdf"
  if (/^(.)\1{4,}$/i.test(trimmed.replace(/\s+/g, ''))) return true;
  // Test placeholder text
  if (/^(test|testing|hello|hi|hey|asdf|qwerty|abc|xyz|sample|demo)(\s+[\w\d]+){0,2}$/i.test(trimmed)) {
    return true;
  }
  return false;
}

function sanitizeNonDiagnosticText(text: string): string {
  return text.replace(DIAGNOSTIC_TERM_SANITIZER, 'may benefit from developmental evaluation');
}

function buildScoringImpactNote(language: LanguageCode): string {
  return language === 'te'
    ? 'మీ స్క్రీనింగ్ సంఖ్యా స్కోర్లు పూర్తిగా నిర్మాణాత్మక ప్రశ్నల సమాధానాలపై మాత్రమే ఆధారపడి ఉంటాయి. ప్రశ్న 11 లో మీరు రాసిన వివరాలు స్కోర్లను మార్చవు; ఇవి మొత్తం వివరణకు అదనపు సందర్భాన్ని మాత్రమే అందిస్తాయి.'
    : 'Structured screening scores remain strictly based on your structured question answers. Your Question 11 note does not add or subtract numerical points—it adds context to the combined screening interpretation.';
}

/**
 * Deterministic, clinically safe analysis of Question 11 alongside structured
 * screening answers, numerical domain scores, and conditional follow-ups.
 */
export function analyzeParentAdditionalObservation(params: {
  observationText: string;
  report: ParentOutcomeReport;
  scoringResult?: ScreeningScoringResult | null;
  conditionalAnswers?: Record<string, string | string[]>;
  language?: LanguageCode;
}): ParentObservationAiAnalysis {
  const language: LanguageCode = params.language || 'en';
  const rawText = (params.observationText || '').trim();
  const scoringImpactNote = buildScoringImpactNote(language);

  // Case A – No response / skipped
  if (!rawText) {
    return {
      status: 'skipped',
      originalResponse: '',
      relationshipToStructured: 'none',
      relevantDomains: [],
      identifiedConcerns: [],
      identifiedStrengths: [],
      directObservations: [],
      assumptionsOrGeneralConcerns: [],
      additionalUncapturedConcerns: [],
      discrepancies: [],
      interpretationSummary: '',
      combinedInterpretationNote: '',
      needsProfessionalClarification: false,
      scoringImpactNote,
      analysisSource: 'deterministic_clinical_rules',
    };
  }

  // Case D pre-check – clearly gibberish / test / non-developmental placeholder
  const clauses = splitIntoObservationClauses(rawText);

  interface AnalyzedClause {
    text: string;
    domainId: DomainId | null;
    sentiment: 'concern' | 'strength' | 'neutral';
    isAssumption: boolean;
    isDirect: boolean;
  }

  const analyzedClauses: AnalyzedClause[] = clauses.map((clause) => {
    const match = matchSinglePrimaryDomain(clause);
    const sentiment = classifyClauseSentiment(clause);
    const isAssumption = isAssumptionOrWorryClause(clause);
    const isDirect = isDirectObservationClause(clause);
    return {
      text: clause,
      domainId: match ? match.domainId : null,
      sentiment,
      isAssumption,
      isDirect,
    };
  });

  const matchedClauses = analyzedClauses.filter((c) => c.domainId !== null);
  const hasGeneralDevelopmentalSignal =
    matchedClauses.length > 0 ||
    /\b(develop\w*|milestone\w*|therap\w*|pediatric\w*|specialist|assessment|screen\w*|school|teacher|daycare|preschool|regress\w*|skill\w*|అభివృద్ధి|నైపుణ్య|థెరపీ|వైద్య)\b/i.test(
      rawText
    );

  // Case D – Irrelevant or unclear text (no developmental signal or gibberish)
  if (isGibberishOrUnclear(rawText) || !hasGeneralDevelopmentalSignal) {
    const interpretationSummary =
      language === 'te'
        ? 'మీరు పంచుకున్న గమనికలో ఏ నిర్దిష్ట అభివృద్ధి విభాగానికి నేరుగా సరిపోయే స్పష్టమైన అంశాలు గుర్తించబడలేదు. దీనికి ఎటువంటి కృత్రిమ స్కోర్ ఇవ్వబడలేదు మరియు దీనిని ఏ విభాగంలోనూ బలవంతంగా చేర్చలేదు. అవసరమైతే నిపుణులతో మాట్లాడేటప్పుడు మీ సందేహాలను స్పష్టంగా పంచుకోవచ్చు.'
        : 'Your note did not contain enough specific developmental detail to map to a screening domain, so it was not forced into any category and no artificial score was assigned. It has been kept as contextual information that you can clarify directly with a child-development professional if helpful.';

    const combinedInterpretationNote =
      language === 'te'
        ? 'సంయుక్త వివరణ: నిర్మాణాత్మక స్క్రీనింగ్ సమాధానాలు మీ ప్రస్తుత సారాంశానికి ఆధారంగా ఉన్నాయి; ప్రశ్న 11 లోని అదనపు గమనిక నిపుణులతో మరింత స్పష్టత కోసం సందర్భ సమాచారంగా భద్రపరచబడింది.'
        : 'Combined interpretation: Your structured screening answers remain the primary basis of this summary, while your Question 11 note is preserved as contextual information for professional clarification if needed.';

    return {
      status: 'unclear_or_irrelevant',
      originalResponse: rawText,
      relationshipToStructured: 'needs_clarification',
      relevantDomains: [],
      identifiedConcerns: [],
      identifiedStrengths: [],
      directObservations: [],
      assumptionsOrGeneralConcerns: [],
      additionalUncapturedConcerns: [],
      discrepancies: [],
      interpretationSummary,
      combinedInterpretationNote,
      needsProfessionalClarification: true,
      scoringImpactNote,
      analysisSource: 'deterministic_clinical_rules',
    };
  }

  // Build deduplicated relevant domains (each clause mapped to at most ONE primary domain)
  const domainMap = new Map<DomainId, { concerns: string[]; strengths: string[]; neutral: string[] }>();
  const identifiedConcerns: string[] = [];
  const identifiedStrengths: string[] = [];
  const directObservations: string[] = [];
  const assumptionsOrGeneralConcerns: string[] = [];

  for (const item of analyzedClauses) {
    if (item.domainId) {
      if (!domainMap.has(item.domainId)) {
        domainMap.set(item.domainId, { concerns: [], strengths: [], neutral: [] });
      }
      const bucket = domainMap.get(item.domainId)!;
      if (item.sentiment === 'concern') {
        bucket.concerns.push(item.text);
        identifiedConcerns.push(item.text);
      } else if (item.sentiment === 'strength') {
        bucket.strengths.push(item.text);
        identifiedStrengths.push(item.text);
      } else {
        bucket.neutral.push(item.text);
      }
    } else if (item.sentiment === 'concern') {
      identifiedConcerns.push(item.text);
    } else if (item.sentiment === 'strength') {
      identifiedStrengths.push(item.text);
    }

    if (item.isAssumption && !item.isDirect) {
      assumptionsOrGeneralConcerns.push(item.text);
    } else if (item.isDirect) {
      directObservations.push(item.text);
      if (item.isAssumption) {
        assumptionsOrGeneralConcerns.push(item.text);
      }
    } else if (item.isAssumption) {
      assumptionsOrGeneralConcerns.push(item.text);
    }
  }

  const relevantDomains: ParentObservationDomainMatch[] = Array.from(domainMap.keys()).map((domainId) => ({
    domainId,
    domainTitle: getDomainTitle(domainId, language),
  }));

  // Compare Q11 domain signals against structured screening evidence & numerical scores
  const screenedDomainMap = new Map<
    DomainId,
    {
      title: string;
      averageScore: number | null;
      strengthsCount: number;
      discussionCount: number;
      unobservedCount: number;
      answeredCount: number;
    }
  >();

  for (const d of params.report.domainsExplored || []) {
    const scoreSummary = params.scoringResult?.domainSummaries?.find((s) => s.domainId === d.id);
    screenedDomainMap.set(d.id, {
      title: getDomainTitle(d.id, language),
      averageScore: scoreSummary ? scoreSummary.averageScore : null,
      strengthsCount: d.strengths?.length || 0,
      discussionCount: d.discussionTopics?.length || 0,
      unobservedCount: d.unobservedCount ?? 0,
      answeredCount: d.answeredCount || 0,
    });
  }

  const discrepancies: ParentObservationDiscrepancy[] = [];
  const additionalUncapturedConcerns: string[] = [];
  let supportsStructuredCount = 0;
  let addsContextCount = 0;

  for (const [domainId, signals] of domainMap.entries()) {
    const domainTitle = getDomainTitle(domainId, language);
    const structured = screenedDomainMap.get(domainId);

    if (structured) {
      const score = structured.averageScore;
      const structuredLooksStrong =
        (typeof score === 'number' && score >= 75) ||
        (score === null && structured.strengthsCount > 0 && structured.discussionCount === 0);
      const structuredNeedsSupport =
        (typeof score === 'number' && score <= 50) ||
        (score === null && structured.discussionCount >= 2 && structured.strengthsCount === 0);

      // Case C – Contradiction Type 1: High structured score, yet parent explicitly writes a concern in this domain
      if (structuredLooksStrong && signals.concerns.length > 0) {
        const scoreLabel = typeof score === 'number' ? `${score}/100` : `${structured.strengthsCount} strengths`;
        discrepancies.push({
          domainId,
          domainTitle,
          structuredSummary:
            language === 'te'
              ? `"${domainTitle}" నిర్మాణాత్మక ప్రశ్నలలో బలమైన సమాధానాలు వచ్చాయి (${scoreLabel}).`
              : `Structured questions in ${domainTitle} scored strongly (${scoreLabel}).`,
          parentNoteSummary: signals.concerns[0],
          clarificationNote:
            language === 'te'
              ? 'నిర్మాణాత్మక స్కోర్లు మార్చబడలేదు మరియు ఏ సమాధానమూ తప్పని భావించబడలేదు. రోజువారీ పరిస్థితుల్లో కనిపించే ఈ తేడాను పిల్లల అభివృద్ధి నిపుణులతో చర్చించి స్పష్టత పొందడం మంచిది.'
              : 'Your original structured answers and score were not overwritten, and neither observation is assumed wrong. Discussing this difference with a child-development professional can clarify what is happening across everyday settings.',
        });
      }
      // Case C – Contradiction Type 2: Low structured score, yet parent only writes strong/positive performance in this domain
      else if (structuredNeedsSupport && signals.strengths.length > 0 && signals.concerns.length === 0) {
        const scoreLabel = typeof score === 'number' ? `${score}/100` : `${structured.discussionCount} support areas`;
        discrepancies.push({
          domainId,
          domainTitle,
          structuredSummary:
            language === 'te'
              ? `"${domainTitle}" నిర్మాణాత్మక ప్రశ్నలలో అదనపు మద్దతు అవసరమయ్యే అంశాలు కనిపించాయి (${scoreLabel}).`
              : `Structured questions in ${domainTitle} indicated emerging skills or areas for support (${scoreLabel}).`,
          parentNoteSummary: signals.strengths[0],
          clarificationNote:
            language === 'te'
              ? 'మీ నిర్మాణాత్మక స్కోర్లు యథాతథంగా ఉంచబడ్డాయి. కొన్ని సందర్భాల్లో బిడ్డ బలంగా కనిపించి, ఇతర సందర్భాల్లో సహాయం అవసరం కావచ్చు — దీనిని నిపుణులతో పంచుకోవడం ఉపయోగకరంగా ఉంటుంది.'
              : 'Your original structured answers and score remain unchanged. Children often perform differently across familiar vs. challenging routines, so sharing both observations with a specialist is helpful.',
        });
      } else {
        // Supports or enriches the screened domain
        if (
          (structuredNeedsSupport && signals.concerns.length > 0) ||
          (structuredLooksStrong && signals.strengths.length > 0) ||
          (structured.discussionCount > 0 && signals.concerns.length > 0)
        ) {
          supportsStructuredCount += 1;
        } else {
          addsContextCount += 1;
        }
      }
    } else {
      // Domain was NOT part of the structured questions screened in this session
      addsContextCount += 1;
      if (signals.concerns.length > 0) {
        additionalUncapturedConcerns.push(
          language === 'te'
            ? `${domainTitle}: ${signals.concerns[0]}`
            : `${domainTitle}: ${signals.concerns[0]}`
        );
      }
    }
  }

  // Also check if parent mentioned skill regression/loss in Q11 when structured safety gate was 'no'
  const mentionsSkillLossInQ11 = /\b(lost (his |her |their )?(words|speech|skills?)|stopped (talking|speaking|saying|walking|making eye contact)|used to (say|speak|walk) .* (now doesn't|stopped|no longer))\b/i.test(
    rawText
  );
  if (mentionsSkillLossInQ11 && !params.report.hasSafetySkillLoss) {
    discrepancies.push({
      structuredSummary:
        language === 'te'
          ? 'నిర్మాణాత్మక భద్రతా ప్రశ్నలో గతంలో నేర్చుకున్న నైపుణ్యాల నష్టం నమోదు కాలేదు.'
          : 'Structured safety screening did not flag a loss of previously established skills.',
      parentNoteSummary: rawText,
      clarificationNote:
        language === 'te'
          ? 'మీ అదనపు గమనికలో గతంలో ఉన్న నైపుణ్యం తగ్గినట్లు సూచన ఉంది. దీనిపై తక్షణ స్పష్టత కోసం పిల్లల వైద్యులు లేదా నిపుణులతో చర్చించడం ముఖ్యం.'
          : 'Your additional note suggests a possible reduction in a previously seen skill. Please clarify this directly with a pediatrician or developmental specialist promptly.',
    });
  }

  // Determine overall relationship to structured answers
  let relationshipToStructured: ParentObservationRelationship;
  if (discrepancies.length > 0) {
    relationshipToStructured = 'contradicts';
  } else if (additionalUncapturedConcerns.length > 0 || (addsContextCount > 0 && supportsStructuredCount === 0)) {
    relationshipToStructured = 'adds_context';
  } else if (supportsStructuredCount > 0) {
    relationshipToStructured = 'supports';
  } else {
    relationshipToStructured = 'adds_context';
  }

  const needsProfessionalClarification =
    discrepancies.length > 0 ||
    additionalUncapturedConcerns.length > 0 ||
    identifiedConcerns.length > 0 ||
    assumptionsOrGeneralConcerns.length > 0;

  // Check if conditional follow-ups were answered to note their inclusion
  const conditionalCount = Object.keys(params.conditionalAnswers || {}).filter((k) => {
    const v = params.conditionalAnswers?.[k];
    return Array.isArray(v) ? v.length > 0 : Boolean(String(v || '').trim());
  }).length;

  const domainNamesList = relevantDomains.map((d) => d.domainTitle).join(language === 'te' ? ', ' : ', ');

  let interpretationSummary = '';
  let combinedInterpretationNote = '';

  if (language === 'te') {
    const parts: string[] = [];
    if (relevantDomains.length > 0) {
      parts.push(`మీ అదనపు గమనిక ప్రధానంగా ${domainNamesList} విభాగ${relevantDomains.length > 1 ? 'ాలకు' : 'ానికి'} సంబంధించిన అంశాలను ప్రస్తావిస్తోంది.`);
    } else {
      parts.push('మీరు మీ బిడ్డ రోజువారీ అభివృద్ధి గురించి విలువైన అదనపు సందర్భాన్ని పంచుకున్నారు.');
    }

    if (discrepancies.length > 0) {
      parts.push(
        'మీరు రాసిన ఈ అంశం నిర్మాణాత్మక ప్రశ్నల సమాధానాలతో భిన్నంగా కనిపిస్తోంది — ఏ సమాధానమూ తప్పని భావించబడలేదు మరియు మీ స్కోర్లు మార్చబడలేదు; దీనిపై నిపుణులతో స్పష్టత తీసుకోవడం మంచిది.'
      );
    } else if (identifiedConcerns.length > 0 && identifiedStrengths.length > 0) {
      parts.push(
        `మీరు రోజువారీ బలాలను (${identifiedStrengths.length}) మరియు అదనపు శ్రద్ధ కావలసిన అంశాలను (${identifiedConcerns.length}) రెండింటినీ పంచుకున్నారు.`
      );
    } else if (identifiedConcerns.length > 0) {
      parts.push(
        additionalUncapturedConcerns.length > 0
          ? 'ఈ గమనిక ప్రస్తుత స్క్రీనింగ్ విభాగంలో కవర్ కాని అదనపు అభివృద్ధి ఆందోళనను సూచిస్తోంది, దీనిని నిపుణులతో చర్చించడం ఉపయోగకరంగా ఉంటుంది.'
          : 'ఈ గమనిక మీ నిర్మాణాత్మక సమాధానాలకు అదనపు స్పష్టతను మరియు సందర్భాన్ని అందిస్తుంది.'
      );
    } else if (identifiedStrengths.length > 0) {
      parts.push('ఈ గమనిక మీ బిడ్డ యొక్క అదనపు రోజువారీ బలాలు మరియు సానుకూల నైపుణ్యాలను హైలైట్ చేస్తోంది.');
    }

    interpretationSummary = parts.join(' ');
    combinedInterpretationNote =
      discrepancies.length > 0
        ? 'సంయుక్త స్క్రీనింగ్ వివరణ: నిర్మాణాత్మక స్క్రీనింగ్ ఫలితాలు + తల్లిదండ్రుల అదనపు పరిశీలనలను కలిపి చూసినప్పుడు, నిపుణులతో చర్చించవలసిన ఒక ముఖ్యమైన తేడా గుర్తించబడింది.'
        : additionalUncapturedConcerns.length > 0
          ? `సంయుక్త స్క్రీనింగ్ వివరణ: నిర్మాణాత్మక స్క్రీనింగ్ ఫలితాలకు తోడు, మీ అదనపు గమనిక ${additionalUncapturedConcerns.length} అదనపు అంశంపై నిపుణుల మార్గదర్శనం ఉపయోగకరమని చూపిస్తోంది.`
          : `సంయుక్త స్క్రీనింగ్ వివరణ: మీ నిర్మాణాత్మక స్క్రీనింగ్ సమాధానాలు${conditionalCount > 0 ? ' (అనుబంధ ప్రశ్నలతో సహా)' : ''} మరియు ప్రశ్న 11 పరిశీలనలు కలిసి మీ బిడ్డ అభివృద్ధిపై మరింత స్పష్టమైన చిత్రాన్ని అందిస్తున్నాయి.`;
  } else {
    const parts: string[] = [];
    if (relevantDomains.length > 0) {
      parts.push(
        `Your note shares additional developmental context related to ${domainNamesList}.`
      );
    } else {
      parts.push('Your note shares helpful everyday context about your child’s development.');
    }

    if (discrepancies.length > 0) {
      parts.push(
        'This observation appears to differ from the structured screening answers in that area. Neither response is assumed wrong and your numerical score was not altered, making this an important point to clarify with a developmental professional.'
      );
    } else if (identifiedConcerns.length > 0 && identifiedStrengths.length > 0) {
      parts.push(
        `You highlighted both everyday strengths and specific areas you would like guidance on, giving a balanced picture alongside your structured responses.`
      );
    } else if (identifiedConcerns.length > 0) {
      parts.push(
        additionalUncapturedConcerns.length > 0
          ? 'Your note also flags a developmental concern outside the structured area screened today, which is worth exploring with a specialist.'
          : 'This observation aligns with and adds practical everyday detail to your structured screening answers.'
      );
    } else if (identifiedStrengths.length > 0) {
      parts.push(
        'This adds encouraging real-life strengths that complement your structured screening observations.'
      );
    }

    if (assumptionsOrGeneralConcerns.length > 0 && directObservations.length > 0) {
      parts.push(
        'Both concrete everyday behaviours and broader parent questions were noted separately so a clinician can address each clearly.'
      );
    } else if (assumptionsOrGeneralConcerns.length > 0 && directObservations.length === 0) {
      parts.push(
        'Your note reflects a general worry or question rather than a specific observed routine; sharing concrete everyday examples with a specialist can help them guide you further.'
      );
    }

    interpretationSummary = sanitizeNonDiagnosticText(parts.join(' '));
    combinedInterpretationNote =
      discrepancies.length > 0
        ? 'Combined screening interpretation: Combining your structured screening evidence with your Question 11 observation highlights a difference worth clarifying during a professional developmental assessment.'
        : additionalUncapturedConcerns.length > 0
          ? `Combined screening interpretation: Alongside your structured screening results, your Question 11 note brings forward additional developmental context (${domainNamesList}) to discuss with a specialist.`
          : `Combined screening interpretation: Your structured screening answers${conditionalCount > 0 ? ' (including follow-up details)' : ''} and your Question 11 observation work together to give a fuller everyday picture of your child.`;
  }

  return {
    status: 'analyzed',
    originalResponse: rawText,
    relationshipToStructured,
    relevantDomains,
    identifiedConcerns: identifiedConcerns.slice(0, 6),
    identifiedStrengths: identifiedStrengths.slice(0, 6),
    directObservations: directObservations.slice(0, 6),
    assumptionsOrGeneralConcerns: assumptionsOrGeneralConcerns.slice(0, 4),
    additionalUncapturedConcerns: additionalUncapturedConcerns.slice(0, 4),
    discrepancies,
    interpretationSummary,
    combinedInterpretationNote,
    needsProfessionalClarification,
    scoringImpactNote,
    analysisSource: 'deterministic_clinical_rules',
  };
}

/**
 * Safely merges a Gemini server-side `parentObservationAnalysis` payload with
 * deterministic clinical guardrails:
 * - Always preserves verbatim `originalResponse`
 * - Validates all mapped domain IDs against ManoSetu's 10 canonical domains
 * - Preserves deterministic discrepancy flags if Gemini omitted a score conflict
 * - Strips any accidental diagnostic wording
 * - Ensures numerical scores are never altered
 */
export function mergeGeminiQ11Analysis(
  geminiRaw: Record<string, unknown> | undefined | null,
  deterministic: ParentObservationAiAnalysis,
  language: LanguageCode = 'en'
): ParentObservationAiAnalysis {
  if (deterministic.status === 'skipped') {
    return deterministic;
  }
  if (!geminiRaw || typeof geminiRaw !== 'object') {
    return deterministic;
  }

  const validDomainIds = new Set<DomainId>(DOMAINS.map((d) => d.id));

  const rawStatus = String(geminiRaw.status || '');
  const status: ParentObservationAiAnalysis['status'] =
    rawStatus === 'unclear_or_irrelevant' || deterministic.status === 'unclear_or_irrelevant'
      ? rawStatus === 'analyzed' && Array.isArray(geminiRaw.relevantDomainIds) && geminiRaw.relevantDomainIds.length > 0
        ? 'analyzed'
        : 'unclear_or_irrelevant'
      : 'analyzed';

  // If unclear/irrelevant, enforce Case D: never force domains or scores
  if (status === 'unclear_or_irrelevant') {
    const geminiInterp =
      typeof geminiRaw.interpretationSummary === 'string' && geminiRaw.interpretationSummary.trim().length > 15
        ? sanitizeNonDiagnosticText(geminiRaw.interpretationSummary.trim())
        : deterministic.interpretationSummary;
    const geminiCombined =
      typeof geminiRaw.combinedInterpretationNote === 'string' && geminiRaw.combinedInterpretationNote.trim().length > 15
        ? sanitizeNonDiagnosticText(geminiRaw.combinedInterpretationNote.trim())
        : deterministic.combinedInterpretationNote;

    return {
      ...deterministic,
      status: 'unclear_or_irrelevant',
      relationshipToStructured: 'needs_clarification',
      relevantDomains: [],
      identifiedConcerns: [],
      identifiedStrengths: [],
      additionalUncapturedConcerns: [],
      discrepancies: [],
      interpretationSummary: geminiInterp,
      combinedInterpretationNote: geminiCombined,
      needsProfessionalClarification: true,
      analysisSource: 'gemini_ai',
    };
  }

  const rawDomainIds = Array.isArray(geminiRaw.relevantDomainIds) ? geminiRaw.relevantDomainIds : [];
  const dedupedDomainIds: DomainId[] = [];
  for (const id of rawDomainIds) {
    if (typeof id === 'string' && validDomainIds.has(id as DomainId) && !dedupedDomainIds.includes(id as DomainId)) {
      dedupedDomainIds.push(id as DomainId);
    }
  }

  const relevantDomains: ParentObservationDomainMatch[] =
    dedupedDomainIds.length > 0
      ? dedupedDomainIds.map((domainId) => ({
          domainId,
          domainTitle: getDomainTitle(domainId, language),
        }))
      : deterministic.relevantDomains;

  const pickStringArray = (val: unknown, fallback: string[], limit = 6): string[] => {
    if (!Array.isArray(val)) return fallback;
    const cleaned = val
      .map((item) => (typeof item === 'string' ? sanitizeNonDiagnosticText(item.trim()) : ''))
      .filter(Boolean)
      .slice(0, limit);
    return cleaned.length > 0 ? cleaned : fallback;
  };

  // Merge discrepancies: keep Gemini discrepancies + ensure deterministic score contradictions are never dropped
  const geminiDiscrepancies: ParentObservationDiscrepancy[] = Array.isArray(geminiRaw.discrepancies)
    ? geminiRaw.discrepancies
        .filter((d): d is Record<string, unknown> => Boolean(d && typeof d === 'object'))
        .map((d) => {
          const domId =
            typeof d.domainId === 'string' && validDomainIds.has(d.domainId as DomainId)
              ? (d.domainId as DomainId)
              : undefined;
          return {
            domainId: domId,
            domainTitle: domId
              ? getDomainTitle(domId, language)
              : typeof d.domainTitle === 'string'
                ? d.domainTitle.trim()
                : undefined,
            structuredSummary: sanitizeNonDiagnosticText(String(d.structuredSummary || '').trim()),
            parentNoteSummary: sanitizeNonDiagnosticText(String(d.parentNoteSummary || '').trim()),
            clarificationNote: sanitizeNonDiagnosticText(String(d.clarificationNote || '').trim()),
          };
        })
        .filter((d) => d.structuredSummary && d.clarificationNote)
    : [];

  const mergedDiscrepancies: ParentObservationDiscrepancy[] = [...geminiDiscrepancies];
  for (const detDisc of deterministic.discrepancies) {
    const alreadyCovered = mergedDiscrepancies.some(
      (g) => g.domainId && detDisc.domainId && g.domainId === detDisc.domainId
    );
    if (!alreadyCovered) {
      mergedDiscrepancies.push(detDisc);
    }
  }

  const validRelationships = new Set<ParentObservationRelationship>([
    'none',
    'supports',
    'adds_context',
    'contradicts',
    'needs_clarification',
  ]);
  const rawRel = String(geminiRaw.relationshipToStructured || '') as ParentObservationRelationship;
  let relationshipToStructured: ParentObservationRelationship = validRelationships.has(rawRel)
    ? rawRel
    : deterministic.relationshipToStructured;

  if (mergedDiscrepancies.length > 0) {
    relationshipToStructured = 'contradicts';
  }

  const interpretationSummary =
    typeof geminiRaw.interpretationSummary === 'string' && geminiRaw.interpretationSummary.trim().length > 15
      ? sanitizeNonDiagnosticText(geminiRaw.interpretationSummary.trim())
      : deterministic.interpretationSummary;

  const combinedInterpretationNote =
    typeof geminiRaw.combinedInterpretationNote === 'string' && geminiRaw.combinedInterpretationNote.trim().length > 15
      ? sanitizeNonDiagnosticText(geminiRaw.combinedInterpretationNote.trim())
      : deterministic.combinedInterpretationNote;

  return {
    status: 'analyzed',
    originalResponse: deterministic.originalResponse,
    relationshipToStructured,
    relevantDomains,
    identifiedConcerns: pickStringArray(geminiRaw.identifiedConcerns, deterministic.identifiedConcerns),
    identifiedStrengths: pickStringArray(geminiRaw.identifiedStrengths, deterministic.identifiedStrengths),
    directObservations: pickStringArray(geminiRaw.directObservations, deterministic.directObservations),
    assumptionsOrGeneralConcerns: pickStringArray(
      geminiRaw.assumptionsOrGeneralConcerns,
      deterministic.assumptionsOrGeneralConcerns,
      4
    ),
    additionalUncapturedConcerns: pickStringArray(
      geminiRaw.additionalUncapturedConcerns,
      deterministic.additionalUncapturedConcerns,
      4
    ),
    discrepancies: mergedDiscrepancies,
    interpretationSummary,
    combinedInterpretationNote,
    needsProfessionalClarification:
      typeof geminiRaw.needsProfessionalClarification === 'boolean'
        ? geminiRaw.needsProfessionalClarification || mergedDiscrepancies.length > 0
        : deterministic.needsProfessionalClarification,
    scoringImpactNote: buildScoringImpactNote(language),
    analysisSource: 'gemini_ai',
  };
}
