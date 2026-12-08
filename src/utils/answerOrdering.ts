/**
 * ManoSetu Standardized Ascending Answer Ordering & Explicit Score Mapping
 *
 * Explicit Scoring Specification (NOT inferred from option count):
 * - A (least ideal / most support-relevant observation): 0
 * - B (significant emerging / support-relevant observation): 25
 * - C (emerging / developing observation): 50
 * - D (most ideal / expected everyday strength): 100
 * - E (Not observed / Not sure): 0
 *
 * Clinical Governance Note:
 * This scoring mapping has NOT been clinically validated. Questions with bimodal
 * sensory profiles, assistive mobility aids, environmental lack-of-opportunity
 * options, co-sleeping cultural variations, missing E options, duplicate unobserved
 * choices, or embedded safety notes are explicitly catalogued in
 * THERAPIST_VALIDATION_FLAGGED_QUESTIONS for qualified therapist validation.
 */

import { AnswerChoiceLetter, DomainId, QuestionDefinition, QuestionOption } from '../types';

export const EXPLICIT_ANSWER_SCORES: Record<AnswerChoiceLetter, number> = {
  A: 0,
  B: 25,
  C: 50,
  D: 100,
  E: 0,
};

/**
 * Strips legacy raw authoring letter prefixes ("A. ", "B. ", etc.) and leaked
 * draft editorial suffixes ("Review status: Newly drafted supplemental item...")
 * while strictly preserving clinical/safety notes ([Safety Note: ...]).
 */
export function stripOptionLetterPrefix(rawLabel: string): string {
  if (!rawLabel) return '';
  let cleaned = rawLabel.replace(/^[A-Ea-e]\.\s*/, '').trim();
  // Remove leaked internal draft editorial headings/markers while keeping parent-visible safety notes clean
  cleaned = cleaned
    .replace(/\s*Review status:\s*Newly drafted supplemental item;\s*requires clinical review\.?(?:\s*##[^\n]*)?/gi, '')
    .replace(/\s*\(added for consistency;\s*confirm during clinical review\)/gi, '')
    .replace(/\s*Review\s*\/\s*Safety note:\s*\[([^\]]+)\]/gi, ' ($1)')
    .replace(/\s*-\s*`\[([^\]]+)\]`/g, ' ($1)')
    .replace(/`\[([^\]]+)\]`/g, '($1)')
    .trim();
  return cleaned;
}

/**
 * Formats an option label cleanly with its standardized ascending letter prefix (A. .. E.).
 */
export function formatStandardizedOptionLabel(
  letter: AnswerChoiceLetter,
  rawLabel: string
): string {
  const cleanBody = stripOptionLetterPrefix(rawLabel);
  return `${letter}. ${cleanBody}`;
}

/**
 * Explicit per-question audited ordering of substantive option suffixes (['a'|'b'|'c'|'d'])
 * from LEAST ideal (Choice A = 0) -> 2nd (Choice B = 25) -> 3rd (Choice C = 50) -> MOST ideal (Choice D = 100).
 *
 * Questions NOT listed here were individually audited and confirmed to follow the standard
 * raw descending authoring order ('a' = most ideal, 'b' = emerging, 'c' = concern, 'd' = least ideal),
 * which maps cleanly to ascending substantive order ['d', 'c', 'b', 'a'].
 */
export const AUDITED_SUBSTANTIVE_ORDER_BY_QUESTION_ID: Record<string, string[]> = {
  // ---- 0–3 Years (bank_0_3.ts) ----
  'INF-FEED-009': ['c', 'd', 'b', 'a'], // c = force-feeding/pinching nose (safety hazard) < d = grazing
  'INF-REG-002': ['c', 'd', 'b', 'a'], // c = intense screaming meltdowns every transition < d = distress unless visual cues
  'INF-DR-003': ['c', 'd', 'b', 'a'], // c = loud snoring/gasping every night (A=0) < d = soft snoring/mouth-breathing most nights (B=25) < b = cold mouth-breathing (C=50) < a = quiet nasal breathing (D=100)

  // ---- 4–5 Years (bank_4_5.ts) ----
  'LKG-COM-002': ['d', 'b', 'a', 'c'], // d = difficulty < b = single word < a = 2-3 details < c = detailed sequence (flagged for therapist validation)
  'LKG-COM-005': ['c', 'b', 'd', 'a'], // c = echolalia < b = single response/changes topic < d = answers direct Q < a = 3+ turns
  'LKG-COM-007': ['d', 'b', 'c', 'a'], // d = difficulty in any language < b = one language < c = switches by listener < a = mixes comfortably
  'LKG-COM-008': ['d', 'b', 'a', 'c'], // d = no verbal < b = names single objects < a = short sentences < c = multi-picture story (flagged)
  'LKG-UL-010': ['d', 'b', 'c', 'a'], // d = difficulty even in primary < b = copies others < c = clear in primary < a = understands 2nd language
  'LKG-GM-002': ['c', 'd', 'b', 'a'], // c = awkward/falls < d = limited safe spaces < b = trips on sharp turns < a = runs smoothly
  'LKG-GM-004': ['c', 'd', 'b', 'a'], // c = needs physical assistance < d = rarely encounters stairs < b = both feet/step < a = alternating feet
  'LKG-GM-005': ['c', 'd', 'b', 'a'], // c = drops/random < d = limited opportunity < b = two-hand toss < a = overhand
  'LKG-GM-006': ['c', 'd', 'b', 'a'], // c = misses/turns away < d = limited opportunity < b = bounces off chest < a = catches
  'LKG-GM-007': ['c', 'd', 'b', 'a'], // c = avoids climbing < d = limited access < b = climbs slowly < a = climbs coordinated
  'LKG-GM-008': ['c', 'd', 'b', 'a'], // c = frequently trips < d = uses mobility support safely (flagged) < b = occasional bumps < a = smooth
  'LKG-GM-009': ['c', 'd', 'b', 'a'], // c = difficulty steering while pedaling < d = no ride-on access < b = foot push < a = pedals/steers
  'LKG-FM-001': ['d', 'b', 'c', 'a'], // d = avoids drawing tools < b = full fist grip < c = switches fist/finger < a = mature tripod
  'LKG-FM-002': ['c', 'd', 'b', 'a'], // c = tears paper < d = no scissors access/permission < b = single snips < a = cuts line
  'LKG-FM-003': ['d', 'b', 'c', 'a'], // d = little interest < b = continuous scribbles < c = traces when guided < a = copies shapes
  'LKG-FM-004': ['c', 'd', 'b', 'a'], // c = avoids small pegs < d = limited opportunity < b = drops frequently < a = threads accurately
  'LKG-FM-006': ['d', 'b', 'c', 'a'], // d = unclear preference < b = switches mid-activity < c = cross-dominant comfortably < a = consistent hand
  'LKG-FM-007': ['c', 'd', 'b', 'a'], // c = crumples/tears < d = not practiced < b = bends without crease < a = folds roughly in half
  'LKG-FM-008': ['c', 'd', 'b', 'a'], // c = pulls clothing < d = wears elastic clothes < b = tries/needs align help < a = unbuttons/zips
  'LKG-SEN-001': ['c', 'b', 'd', 'a'], // c = does not notice loud sounds < b = covers ears < d = notices & asks calmly < a = looks & resumes
  'LKG-SEN-002': ['b', 'c', 'd', 'a'], // b = frequently demands change < c = initial discomfort settles < d = prefers soft/no distress < a = comfortable
  'LKG-SEN-003': ['c', 'b', 'd', 'a'], // c = seeks messy rubbing < b = avoids/wipes immediately < d = hesitates then plays < a = touches comfortably
  'LKG-SEN-004': ['c', 'b', 'd', 'a'], // c = no visual adjustment < b = squints/hurts < d = asks for shade/cap < a = adjusts smoothly
  'LKG-SEN-005': ['c', 'b', 'd', 'a'], // c = seeks fast spinning < b = dizzy distress < d = tolerates low swinging < a = enjoys typical speed
  'LKG-SEN-006': ['c', 'b', 'd', 'a'], // c = seeks firm crashing < b = pulls away/flinches < d = accepts familiar touch < a = accepts hugs comfortably
  'LKG-SEN-007': ['c', 'b', 'd', 'a'], // c = unbothered by hot/cold < b = complains warm feels extreme < d = tests cautiously < a = washes comfortably
  'LKG-SEN-008': ['c', 'b', 'd', 'a'], // c = frequently mouths non-food all day < b = chews collars when nervous < d = occasional/stops when reminded < a = rarely/never
  'LKG-SEN-009': ['c', 'b', 'd', 'a'], // c = overwhelmed by crowds < b = covers ears < d = holds hand & calms < a = remains calm
  'LKG-SEN-010': ['b', 'c', 'd', 'a'], // b = intense distress/fights hair wash < c = unbothered by water streaming < d = cooperates with towel < a = cooperates
  'LKG-FEED-001': ['c', 'd', 'b', 'a'], // c = adult feeds entirely < d = finger foods only < b = few bites then adult < a = independent
  'LKG-FEED-002': ['c', 'd', 'b', 'a'], // c = bottle/sipper only < d = not practiced open cup < b = spills frequently < a = drinks cleanly
  'LKG-FEED-003': ['c', 'd', 'b', 'a'], // c = strongly avoids texture groups < d = mashed/cut tiny < b = prefers specific textures < a = varied diet
  'LKG-FEED-004': ['c', 'b', 'd', 'a'], // c = pocketing < b = stuffs large mouthfuls < d = chews well slowly < a = manageable bites
  'LKG-FEED-005': ['c', 'b', 'd', 'a'], // c = eats only with TV/walking < b = sits 3-5 min < d = finishes quickly & leaves calmly < a = sits 10-15 min
  'LKG-FEED-006': ['c', 'b', 'd', 'a'], // c = pushes plate away < b = tries if family eats < d = accepts mixed in familiar foods < a = tries willingly
  'LKG-FEED-007': ['c', 'b', 'd', 'a'], // c = avoids hand contact/tearing < b = adult tears < d = eats dipped smoothly < a = tears independently
  'LKG-FEED-010': ['c', 'd', 'b', 'a'], // c = frequent gagging/coughing < d = cut tiny/liquidized < b = occasional fast-eating cough < a = smooth
  'LKG-REG-001': ['c', 'b', 'd', 'a'], // c = intensely upset every time < b = mild protest < d = transitions easily with cue/chart < a = verbal reminder
  'LKG-REG-002': ['c', 'b', 'd', 'a'], // c = upset >20-30 min < b = prolonged support < d = calms on own < a = calms 5-10 min with comfort
  'LKG-REG-004': ['c', 'b', 'd', 'a'], // c = immediate crying < b = tugs/calms when acknowledged < d = waits calmly with toy < a = waits patiently
  'LKG-REG-005': ['c', 'b', 'd', 'a'], // c = severe distress/anxiety < b = initial disappointment < d = adapts when matching interest < a = accepts easily
  'LKG-REG-006': ['c', 'b', 'd', 'a'], // c = runs toward danger < b = acts impulsively sometimes < d = stays close outdoors < a = shows safety awareness
  'LKG-REG-007': ['c', 'b', 'd', 'a'], // c = struggles despite reminders < b = tests boundaries alone < d = follows consistently with visual cues < a = follows daily rules
  'LKG-REG-008': ['c', 'b', 'd', 'a'], // c = angry/tears paper < b = gives up easily < d = works quietly without asking < a = tries again/asks help
  'LKG-REG-009': ['c', 'b', 'd', 'a'], // c = constantly on the go < b = restless extra time < d = prefers quiet activities < a = settles in minutes
  'LKG-DR-001': ['c', 'd', 'b', 'a'], // c = full adult dressing < d = takes off independently < b = helps push arms/legs < a = puts on independently
  'LKG-DR-002': ['c', 'd', 'b', 'a'], // c = holds feet out completely < d = fastens velcro if placed < b = independent wrong feet < a = correct feet + velcro
  'LKG-DR-005': ['c', 'd', 'b', 'a'], // c = resists toothbrushing < d = cooperates calmly while adult brushes < b = brushes front briefly < a = brushes independently first
  'LKG-DR-006': ['c', 'b', 'd', 'a'], // c = refuses to tidy < b = helps briefly < d = tidies automatically with chart < a = puts away when reminded
  'LKG-DR-008': ['c', 'b', 'd', 'a'], // c = wakes multiple times crying < b = wakes 1-2 times < d = sleeps continuously co-sleeping (flagged) < a = sleeps 8-10h
  'LKG-DR-009': ['c', 'b', 'd', 'a'], // c = extremely tired/distressed < b = groggy 15-20 min < d = wakes early & plays < a = wakes refreshed
  'LKG-DR-010': ['c', 'b', 'd', 'a'], // c = insists adult carries all < b = asks adult after short distance < d = wheeled bag/adapted carrier (flagged) < a = carries independently

  // ---- 6–8 Years (bank_6_8.ts) ----
  'SCH-GM-005': ['c', 'd', 'b', 'a'], // c = cannot pedal/steer < d = no access/opportunity < b = training wheels < a = rides smoothly
  'SCH-GM-010': ['c', 'd', 'b', 'a'], // c = cannot participate even adapted < d = prefers to watch contentedly < b = joins with encouragement < a = joins comfortably
  'SCH-FM-003': ['c', 'd', 'b', 'a'], // c = hacks/tears paper < d = no opportunity/permission < b = straight lines only < a = cuts curves smoothly
  'SCH-FM-010': ['c', 'd', 'b', 'a'], // c = difficulty controlling items < d = no suitable opportunity < b = extra time/help < a = reasonable ease
  'SCH-FEED-001': ['c', 'd', 'b', 'a'], // c = adult feeds entire meal < d = finger foods only < b = half meal then coaxing < a = independent
  'SCH-FEED-005': ['c', 'd', 'b', 'a'], // c = frequent coughing/gagging < d = cut tiny/liquidized < b = occasional fast cough < a = smooth
  'SCH-FEED-008': ['c', 'd', 'b', 'a'], // c = shared mealtime difficult < d = prefers separate & comfortable < b = partial meal < a = participates comfortably
  'SCH-DR-002': ['c', 'd', 'b', 'a'], // c = adult dresses daily < d = independent with elastic < b = needs help buttons/laces < a = independent uniform
  'SCH-DR-008': ['c', 'd', 'b', 'a'], // c = struggles even with support < d = not given opportunity < b = reminded/broken steps < a = remembers & completes

  // ---- 9–12 Years (bank_9_12.ts) ----
  'MS-COM-010': ['c', 'd', 'b', 'a'], // c = impulsive/inappropriate messages < d = does not use digital messaging < b = misinterprets tone sometimes < a = clear messages
  'MS-GM-005': ['c', 'd', 'b', 'a'], // c = exhausted/breathless in 2-3 min < d = uses mobility support devices (flagged) < b = leg fatigue at 10 min < a = 20-30 min active
  'MS-GM-006': ['c', 'd', 'b', 'a'], // c = panic/inability to climb < d = limited access to climbing < b = low structures only < a = climbs confidently
  'MS-GM-009': ['c', 'd', 'b', 'a'], // c = cannot carry light bag < d = uses trolley bag/mobility support (flagged) < b = sways/back pain < a = balanced posture
  'MS-GM-010': ['c', 'd', 'b', 'a'], // c = cannot pedal/balance < d = no access to bicycle < b = training wheels < a = rides smoothly
  'MS-FM-003': ['c', 'd', 'b', 'a'], // c = hacks/tears paper < d = no permission/opportunity < b = straight lines only < a = intricate curves
  'MS-FM-006': ['c', 'd', 'b', 'a'], // c = presses keys forcefully/randomly < d = no computer access < b = touchscreen well/slow typing < a = mouse/keyboard accurately
  'MS-FEED-001': ['c', 'd', 'b', 'a'], // c = adult feeds meals < d = dry snacks/finger foods only < b = spills frequently < a = independent & neat
  'MS-FEED-002': ['c', 'd', 'b', 'a'], // c = refuses participation < d = not permitted/taught < b = peels fruit/needs help < a = prepares simple snacks
  'MS-FEED-003': ['c', 'd', 'b', 'a'], // c = eats non-food items (pica) < d = does not make choices < b = chooses junk unless monitored < a = balanced nutrition
  'MS-FEED-010': ['c', 'd', 'b', 'a'], // c = frequent coughing/gagging [Safety Note] < d = tiny/liquidized < b = occasional fast cough < a = smooth
  'MS-REG-005': ['c', 'b', 'd', 'a'], // c = intense meltdown every time < b = whines then complies < d = transitions easily with visual timer < a = 5-min verbal warning
  'MS-REG-007': ['c', 'd', 'b', 'a'], // c = disregards rules repeatedly < d = follows only with visual chart < b = tests when unmonitored < a = follows consistently
  'MS-DR-002': ['c', 'd', 'b', 'a'], // c = adult dresses every morning < d = independent elastic only < b = needs help buttons/laces < a = independent uniform
  'MS-DR-004': ['c', 'b', 'd', 'a'], // c = refuses to organize < b = distracted before finishing < d = tidies independently with chart < a = cleans desk when asked
  'MS-DR-006': ['c', 'b', 'd', 'a'], // c = late almost every day < b = frequent verbal reminders < d = smooth with visual checklist < a = independent on time
  'MS-DR-008': ['c', 'b', 'd', 'a'], // c = wakes multiple times/nightmares < b = wakes 1x & resettles < d = sleeps continuously co-sleeping (flagged) < a = sleeps 8-10h
  'MS-DR-009': ['c', 'd', 'b', 'a'], // c = loud snoring/gasping every night (A=0) < d = soft snoring/mouth-breathing most nights (B=25) < b = cold mouth-breathing (C=50) < a = quiet nasal breathing (D=100)
};

export interface TherapistValidationFlag {
  questionIds: string[];
  category: string;
  reason: string;
}

export const THERAPIST_VALIDATION_FLAGGED_QUESTIONS: TherapistValidationFlag[] = [
  {
    category: 'Standardized Supplemental Choices & Clinical Safety Gate',
    questionIds: ['MS-REG-010', 'INF-DR-003', 'MS-DR-009', 'safety_skill_loss'],
    reason:
      'MS-REG-010 had E (Not sure / Haven’t observed) added for A–E consistency; INF-DR-003 and MS-DR-009 had duplicate unobserved options consolidated and an intermediate B sleep-breathing option added for clinical therapist sign-off; safety_skill_loss is a 3-choice clinical safety gate.',
  },
  {
    category: 'Authoring Inversion Where Choice C Exceeded Choice A in Original Draft',
    questionIds: ['LKG-COM-002', 'LKG-COM-008'],
    reason:
      'Original option C described a more advanced narrative skill than original option A despite being tagged needs_discussion. Reordered ascending by semantic complexity; therapist sign-off recommended on interpretation tags.',
  },
  {
    category: 'Bimodal Sensory Profiles (Over-Responsive vs Under-Responsive / Seeking)',
    questionIds: [
      'INF-SEN-006',
      'INF-SEN-007',
      'LKG-SEN-001',
      'LKG-SEN-003',
      'LKG-SEN-004',
      'LKG-SEN-005',
      'LKG-SEN-006',
      'LKG-SEN-009',
      'SCH-SEN-005',
      'SCH-SEN-006',
      'SCH-SEN-008',
      'SCH-SEN-010',
      'MS-SEN-004',
      'MS-SEN-010',
    ],
    reason:
      'Sensory avoidance and sensory seeking represent two distinct clinical profiles rather than a strict linear severity scale; therapist review needed to confirm whether both should carry equal weight or distinct clinical flags.',
  },
  {
    category: 'Assistive Devices & Adaptive Supports',
    questionIds: ['LKG-GM-008', 'LKG-DR-010', 'MS-GM-005', 'MS-GM-009', 'LKG-REG-001', 'LKG-REG-007', 'LKG-DR-006', 'MS-REG-005', 'MS-DR-004', 'MS-DR-006'],
    reason:
      'Options describing mobility aids, wheeled bags, or visual routine charts should be reviewed by therapists so assistive adaptations are not mis-scored as developmental deficits.',
  },
  {
    category: 'Environmental / Socioeconomic Lack-of-Opportunity Options',
    questionIds: [
      'LKG-GM-002', 'LKG-GM-004', 'LKG-GM-005', 'LKG-GM-006', 'LKG-GM-007', 'LKG-GM-009',
      'LKG-FM-002', 'LKG-FM-004', 'LKG-FM-007', 'LKG-FM-008', 'LKG-FEED-002',
      'SCH-GM-005', 'SCH-FM-003', 'SCH-FM-010', 'SCH-DR-008',
      'MS-COM-010', 'MS-GM-006', 'MS-GM-010', 'MS-FM-003', 'MS-FM-006', 'MS-FEED-002',
    ],
    reason:
      'Options stating the child has not had access/permission (e.g., bicycle, computer, scissors, stairs) reflect environmental opportunity rather than skill deficit; confirm whether these should score as E (Not observed) in future clinical revisions.',
  },
  {
    category: 'Cultural Context (Co-Sleeping / Quiet Preference / Multilingual Equivalence)',
    questionIds: ['LKG-COM-007', 'LKG-REG-002', 'LKG-REG-009', 'LKG-DR-008', 'SCH-GM-010', 'SCH-FEED-008', 'MS-DR-008'],
    reason:
      'Family co-sleeping in Indian households, calm solitary preference, and multilingual code-switching are often culturally normative; therapist validation recommended on assigned weights.',
  },
  {
    category: 'Embedded Clinical Safety & Red-Flag Notes',
    questionIds: ['INF-GM-002', 'INF-GM-004', 'INF-FM-001', 'INF-FM-003', 'INF-FEED-009', 'INF-REG-003', 'INF-REG-004', 'INF-DR-003', 'MS-FEED-003', 'MS-FEED-010', 'MS-REG-010', 'MS-DR-009'],
    reason:
      'Contains early motor asymmetry, force-feeding/physical-punishment safety notes, swallowing safety flags, pica, sleep apnea red flags, or mental-health safety notes that require clinical escalation review independent of numeric average.',
  },
];

function getOptionSuffix(value: string): string {
  const parts = value.split('_');
  return (parts[parts.length - 1] || '').toLowerCase();
}

/**
 * Standardizes a single age-bank question's options into ascending A -> B -> C -> D -> E order
 * with explicit choiceLetter and explicit scoreValue (A=0, B=25, C=50, D=100, E=0).
 *
 * Preserves all canonical option.value IDs and clinical metadata without deleting choices.
 */
export function standardizeQuestionOptions(question: QuestionDefinition): QuestionDefinition {
  // Never alter the Universal Safety Gate ('safety_skill_loss') option ordering or values
  if (question.id === 'safety_skill_loss' || question.isSafetyGate) {
    return question;
  }

  const rawOptions = question.options || [];
  if (rawOptions.length === 0) return question;

  const unobservedOptions: QuestionOption[] = [];
  const substantiveBySuffix = new Map<string, QuestionOption>();
  const substantiveFallback: QuestionOption[] = [];

  for (const opt of rawOptions) {
    if (opt.interpretation === 'unobserved') {
      unobservedOptions.push(opt);
    } else {
      const suffix = getOptionSuffix(opt.value);
      if (suffix && !substantiveBySuffix.has(suffix)) {
        substantiveBySuffix.set(suffix, opt);
      }
      substantiveFallback.push(opt);
    }
  }

  // Determine exact audited ascending order of substantive options
  const customOrder = AUDITED_SUBSTANTIVE_ORDER_BY_QUESTION_ID[question.id];
  let orderedSubstantive: QuestionOption[] = [];

  if (customOrder) {
    for (const suffix of customOrder) {
      const found = substantiveBySuffix.get(suffix);
      if (found) orderedSubstantive.push(found);
    }
    // Append any remaining substantive options defensively (never drop choices)
    for (const opt of substantiveFallback) {
      if (!orderedSubstantive.some((o) => o.value === opt.value)) {
        orderedSubstantive.push(opt);
      }
    }
  } else {
    // Standard audited descending authored order [a, b, c, d] -> ascending [d, c, b, a]
    const defaultAscendingSuffixes = ['d', 'c', 'b', 'a'];
    for (const suffix of defaultAscendingSuffixes) {
      const found = substantiveBySuffix.get(suffix);
      if (found) orderedSubstantive.push(found);
    }
    for (const opt of substantiveFallback) {
      if (!orderedSubstantive.some((o) => o.value === opt.value)) {
        orderedSubstantive.push(opt);
      }
    }
  }

  // Assign explicit letters & explicit scores (never inferred silently from option count)
  const standardizedOptions: QuestionOption[] = [];

  if (orderedSubstantive.length === 4) {
    const letters: AnswerChoiceLetter[] = ['A', 'B', 'C', 'D'];
    orderedSubstantive.forEach((opt, idx) => {
      const letter = letters[idx];
      standardizedOptions.push({
        ...opt,
        choiceLetter: letter,
        scoreValue: EXPLICIT_ANSWER_SCORES[letter],
        label: formatStandardizedOptionLabel(letter, opt.label),
      });
    });
  } else if (orderedSubstantive.length === 3) {
    // Special 3-substantive-choice sleep-apnea items (INF-DR-003, MS-DR-009):
    // Least ideal (severe snoring/gasping) -> A (0), Moderate (cold mouth breathing) -> C (50), Most ideal (quiet nasal breathing) -> D (100)
    const letters: AnswerChoiceLetter[] = ['A', 'C', 'D'];
    orderedSubstantive.forEach((opt, idx) => {
      const letter = letters[idx];
      standardizedOptions.push({
        ...opt,
        choiceLetter: letter,
        scoreValue: EXPLICIT_ANSWER_SCORES[letter],
        label: formatStandardizedOptionLabel(letter, opt.label),
      });
    });
  } else {
    // Defensive fallback if any custom test question has another count
    const letters: AnswerChoiceLetter[] = ['A', 'B', 'C', 'D'];
    orderedSubstantive.forEach((opt, idx) => {
      const letter = letters[Math.min(idx, letters.length - 1)];
      standardizedOptions.push({
        ...opt,
        choiceLetter: letter,
        scoreValue: EXPLICIT_ANSWER_SCORES[letter],
        label: formatStandardizedOptionLabel(letter, opt.label),
      });
    });
  }

  // Append all unobserved options at the bottom as E (Not observed = 0)
  unobservedOptions.forEach((opt) => {
    standardizedOptions.push({
      ...opt,
      choiceLetter: 'E',
      scoreValue: EXPLICIT_ANSWER_SCORES.E,
      label: formatStandardizedOptionLabel('E', opt.label),
    });
  });

  return {
    ...question,
    options: standardizedOptions,
  };
}

/**
 * Standardizes an entire age-group domain question bank cleanly without mutating raw source modules.
 */
export function standardizeDomainQuestionBank(
  rawBank: Record<DomainId, QuestionDefinition[]>
): Record<DomainId, QuestionDefinition[]> {
  const result = {} as Record<DomainId, QuestionDefinition[]>;
  (Object.keys(rawBank) as DomainId[]).forEach((domainId) => {
    result[domainId] = rawBank[domainId].map((q) => standardizeQuestionOptions(q));
  });
  return result;
}
