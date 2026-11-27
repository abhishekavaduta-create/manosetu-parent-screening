import { QuestionDefinition } from '../types';
import { AgeGroupConfig, AgeGroupId, getAgeGroupForMonths, isAgeInPrimaryScreeningRange } from '../config/ageGroups';

/**
 * Formatting and helper utilities for ManoSetu screening
 */

export interface DevelopmentalAgeResult {
  isValid: boolean;
  isFuture: boolean;
  errorMessage?: string;
  chronologicalAgeMonths: number;
  correctedAgeMonths: number;
  effectiveAgeMonths: number;
  isPrematurityAdjusted: boolean;
  years: number;
  remainingMonths: number;
  chronologicalDisplay: string;
  effectiveDisplay: string;
  ageGroup: AgeGroupConfig | null;
  ageGroupId: AgeGroupId | null;
  isEligibleForPrimaryScreening: boolean;
}

/**
 * Calculates completed calendar months between two dates with robust leap-year,
 * month-end, and birthday handling.
 */
export function getCompletedMonths(dobDate: Date, refDate: Date): number {
  let months = (refDate.getFullYear() - dobDate.getFullYear()) * 12 + (refDate.getMonth() - dobDate.getMonth());
  const dobDay = dobDate.getDate();
  const refDay = refDate.getDate();

  // Check if refDate is the last day of its month
  const isRefMonthEnd = new Date(refDate.getFullYear(), refDate.getMonth() + 1, 0).getDate() === refDay;

  if (refDay < dobDay) {
    // If refDate is the last day of the month and dob day >= ref day
    // (e.g. Born Jan 31, evaluated Feb 28 in non-leap year or Aug 31 evaluated Sept 30)
    // a full calendar month has elapsed.
    if (isRefMonthEnd && dobDay >= refDay) {
      // Completed full month
    } else {
      months -= 1;
    }
  }

  return Math.max(0, months);
}

/**
 * Calculates child chronological and corrected age based on Date of Birth,
 * automatically captured screening date, and prematurity status according to AAP/CDC clinical rules.
 */
export function calculateDevelopmentalAge(
  dobString: string,
  prematurity: 'yes' | 'no' | 'notsure' = 'no',
  weeksEarly: number = 4,
  screeningDateString?: string
): DevelopmentalAgeResult {
  if (!dobString) {
    return {
      isValid: false,
      isFuture: false,
      errorMessage: 'Please enter child date of birth.',
      chronologicalAgeMonths: 0,
      correctedAgeMonths: 0,
      effectiveAgeMonths: 0,
      isPrematurityAdjusted: false,
      years: 0,
      remainingMonths: 0,
      chronologicalDisplay: 'Not specified',
      effectiveDisplay: 'Not specified',
      ageGroup: null,
      ageGroupId: null,
      isEligibleForPrimaryScreening: false,
    };
  }

  // Parse YYYY-MM-DD components directly to avoid UTC timezone off-by-one shifts
  const [dYear, dMonth, dDay] = dobString.split('-').map(Number);
  const dob = new Date(dYear, dMonth - 1, dDay, 0, 0, 0, 0);

  let refDate: Date;
  if (screeningDateString) {
    const [rYear, rMonth, rDay] = screeningDateString.split('-').map(Number);
    refDate = new Date(rYear, rMonth - 1, rDay, 23, 59, 59, 999);
  } else {
    refDate = new Date();
  }

  if (isNaN(dob.getTime()) || isNaN(refDate.getTime())) {
    return {
      isValid: false,
      isFuture: false,
      errorMessage: 'Invalid date format provided.',
      chronologicalAgeMonths: 0,
      correctedAgeMonths: 0,
      effectiveAgeMonths: 0,
      isPrematurityAdjusted: false,
      years: 0,
      remainingMonths: 0,
      chronologicalDisplay: 'Invalid Date',
      effectiveDisplay: 'Invalid Date',
      ageGroup: null,
      ageGroupId: null,
      isEligibleForPrimaryScreening: false,
    };
  }

  // Compare calendar days
  const dobMid = new Date(dob.getFullYear(), dob.getMonth(), dob.getDate()).getTime();
  const refMid = new Date(refDate.getFullYear(), refDate.getMonth(), refDate.getDate()).getTime();

  if (dobMid > refMid) {
    return {
      isValid: false,
      isFuture: true,
      errorMessage: 'Date of birth cannot be in the future.',
      chronologicalAgeMonths: 0,
      correctedAgeMonths: 0,
      effectiveAgeMonths: 0,
      isPrematurityAdjusted: false,
      years: 0,
      remainingMonths: 0,
      chronologicalDisplay: 'Future date not allowed',
      effectiveDisplay: 'Future date not allowed',
      ageGroup: null,
      ageGroupId: null,
      isEligibleForPrimaryScreening: false,
    };
  }

  const chronoMonths = getCompletedMonths(dob, refDate);
  const years = Math.floor(chronoMonths / 12);
  const remainingMonths = chronoMonths % 12;

  // Prematurity adjustment rule:
  // For children under 24 months born premature (<37 weeks), calculate corrected age
  // (chronological age minus weeks premature).
  // At >= 24 months, standard clinical guidelines (AAP/CDC) indicate milestone catch-up,
  // so chronological age is used for developmental screening.
  let correctedMonths = chronoMonths;
  let isPrematurityAdjusted = false;

  if (prematurity === 'yes' && chronoMonths < 24) {
    const validWeeksEarly = Math.max(1, Math.min(18, Number(weeksEarly) || 4));
    const monthsAdjustment = Math.round(validWeeksEarly / 4.33);
    correctedMonths = Math.max(0, chronoMonths - monthsAdjustment);
    isPrematurityAdjusted = true;
  }

  const effectiveMonths = isPrematurityAdjusted ? correctedMonths : chronoMonths;
  const ageGroup = getAgeGroupForMonths(effectiveMonths);
  const isEligible = isAgeInPrimaryScreeningRange(effectiveMonths);

  return {
    isValid: true,
    isFuture: false,
    chronologicalAgeMonths: chronoMonths,
    correctedAgeMonths: correctedMonths,
    effectiveAgeMonths: effectiveMonths,
    isPrematurityAdjusted,
    years,
    remainingMonths,
    chronologicalDisplay: formatAgeDisplay(chronoMonths),
    effectiveDisplay: formatAgeDisplay(effectiveMonths),
    ageGroup,
    ageGroupId: ageGroup ? ageGroup.id : null,
    isEligibleForPrimaryScreening: isEligible,
  };
}

/**
 * Calculates child age in months based on Date of Birth (backwards-compatible)
 */
export function calculateAgeInMonths(dobString: string, screeningDateString?: string): number {
  return calculateDevelopmentalAge(dobString, 'no', 0, screeningDateString).chronologicalAgeMonths;
}

/**
 * Formats months into a human-readable string:
 * - Completed months for children under 3 years (< 36 months)
 * - Completed years and months for older children (never rounded to nearest year)
 */
export function formatAgeDisplay(months: number): string {
  if (months <= 0) return 'Under 1 month';
  const years = Math.floor(months / 12);
  const rem = months % 12;

  if (months < 36) {
    // Under 3 years: emphasize completed months
    if (years === 0) return `${months} ${months === 1 ? 'month' : 'months'}`;
    if (rem === 0) return `${months} months (${years} ${years === 1 ? 'year' : 'years'})`;
    return `${months} months (${years}y ${rem}m)`;
  }

  // 3 years and above: display completed years and remaining months
  if (rem === 0) {
    return `${years} ${years === 1 ? 'year' : 'years'} (${months} months)`;
  }
  return `${years} ${years === 1 ? 'year' : 'years'}, ${rem} ${rem === 1 ? 'month' : 'months'} (${months} months)`;
}

/**
 * Clean, concise parent-facing child age display without redundant parenthetical month totals.
 * Examples (en): "8 months", "3 years", "3 years 4 months"
 * Examples (te): "8 నెలలు", "3 సంవత్సరాలు", "3 సంవత్సరాలు 4 నెలలు"
 */
export function formatCompactChildAge(months: number, language: string = 'en'): string {
  const safeMonths = Math.max(0, Math.floor(months));
  const years = Math.floor(safeMonths / 12);
  const rem = safeMonths % 12;

  if (language === 'te') {
    if (safeMonths === 0) return '1 నెల లోపు';
    if (years === 0) return `${safeMonths} ${safeMonths === 1 ? 'నెల' : 'నెలలు'}`;
    const yStr = `${years} ${years === 1 ? 'సంవత్సరం' : 'సంవత్సరాలు'}`;
    if (rem === 0) return yStr;
    return `${yStr} ${rem} ${rem === 1 ? 'నెల' : 'నెలలు'}`;
  }

  if (language === 'hi') {
    if (safeMonths === 0) return '1 माह से कम';
    if (years === 0) return `${safeMonths} माह`;
    if (rem === 0) return `${years} वर्ष`;
    return `${years} वर्ष ${rem} माह`;
  }

  if (language === 'ur') {
    if (safeMonths === 0) return '1 ماہ سے کم';
    if (years === 0) return `${safeMonths} ماہ`;
    if (rem === 0) return `${years} سال`;
    return `${years} سال ${rem} ماہ`;
  }

  if (safeMonths === 0) return 'Under 1 month';
  if (years === 0) return `${safeMonths} ${safeMonths === 1 ? 'month' : 'months'}`;
  const yStr = `${years} ${years === 1 ? 'year' : 'years'}`;
  if (rem === 0) return yStr;
  return `${yStr} ${rem} ${rem === 1 ? 'month' : 'months'}`;
}

/**
 * Checks if a question is eligible for a child of a given developmental age (in months).
 */
export function isQuestionEligibleForAge(
  question: QuestionDefinition,
  ageInMonths: number
): boolean {
  if (question.isSafetyGate) return true;
  const min = question.minAgeMonths ?? 0;
  const max = question.maxAgeMonths ?? 120;
  return ageInMonths >= min && ageInMonths <= max;
}

/**
 * Returns age-specific question wording if configured for the child's age band,
 * otherwise returns the default question title.
 */
export function getEffectiveQuestionTitle(
  question: QuestionDefinition,
  ageInMonths: number
): string {
  if (!question.ageSpecificWording) {
    return question.title;
  }
  // Check for specific age bands if defined
  for (const [key, wording] of Object.entries(question.ageSpecificWording)) {
    const [minStr, maxStr] = key.split('-');
    const min = parseInt(minStr, 10);
    const max = maxStr ? parseInt(maxStr, 10) : 120;
    if (ageInMonths >= min && ageInMonths <= max) {
      return wording;
    }
  }
  return question.title;
}

/**
 * Formats a phone number for display (+91 XXXXX XXXXX)
 */
export function formatIndianPhoneNumber(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 10) {
    return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
  }
  return phone;
}

