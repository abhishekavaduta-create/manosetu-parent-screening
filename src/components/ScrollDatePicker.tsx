import React, { useEffect, useMemo, useRef, useState } from 'react';
import { LanguageCode } from '../i18n/translations';

interface ScrollDatePickerProps {
  id?: string;
  value: string; // YYYY-MM-DD or ''
  maxDate: string; // YYYY-MM-DD
  minYearsBack?: number;
  language?: LanguageCode;
  onChange: (nextDob: string) => void;
}

const ITEM_HEIGHT = 40;
const VISIBLE_HEIGHT = 156;
const SPACER_HEIGHT = (VISIBLE_HEIGHT - ITEM_HEIGHT) / 2; // 58px

const MONTHS_EN = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const MONTHS_TE = [
  'జనవరి',
  'ఫిబ్రవరి',
  'మార్చి',
  'ఏప్రిల్',
  'మే',
  'జూన్',
  'జూలై',
  'ఆగస్టు',
  'సెప్టెం',
  'అక్టో',
  'నవం',
  'డిసెం',
];

export function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

export function parseIsoDateParts(iso: string): { year: number; month: number; day: number } | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const [y, m, d] = iso.split('-').map((n) => Number.parseInt(n, 10));
  if (!y || m < 1 || m > 12 || d < 1 || d > 31) return null;
  const maxD = getDaysInMonth(y, m);
  if (d > maxD) return null;
  return { year: y, month: m, day: d };
}

export function formatIsoDateParts(year: number, month: number, day: number): string {
  return `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function clampDatePartsToMax(
  year: number,
  month: number,
  day: number,
  maxParts: { year: number; month: number; day: number },
  minYear: number
): { year: number; month: number; day: number } {
  const safeYear = Math.min(maxParts.year, Math.max(minYear, year));
  const maxMonth = safeYear === maxParts.year ? maxParts.month : 12;
  const safeMonth = Math.min(maxMonth, Math.max(1, month));
  const daysInMonth = getDaysInMonth(safeYear, safeMonth);
  const maxDay =
    safeYear === maxParts.year && safeMonth === maxParts.month
      ? Math.min(daysInMonth, maxParts.day)
      : daysInMonth;
  const safeDay = Math.min(maxDay, Math.max(1, day));
  return { year: safeYear, month: safeMonth, day: safeDay };
}

interface WheelColumnProps {
  label: string;
  ariaLabel: string;
  testId: string;
  items: Array<{ value: number; label: string }>;
  selectedValue: number;
  isCommitted: boolean;
  onSelect: (value: number) => void;
}

const WheelColumn: React.FC<WheelColumnProps> = ({
  label,
  ariaLabel,
  testId,
  items,
  selectedValue,
  isCommitted,
  onSelect,
}) => {
  const listRef = useRef<HTMLDivElement>(null);
  const scrollTimerRef = useRef<number | null>(null);
  const programmaticScrollRef = useRef<boolean>(false);

  const selectedIndex = Math.max(
    0,
    items.findIndex((item) => item.value === selectedValue)
  );

  // Keep scroll position aligned whenever selectedIndex or available items change
  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    const targetTop = selectedIndex * ITEM_HEIGHT;
    if (Math.abs(el.scrollTop - targetTop) > 1) {
      programmaticScrollRef.current = true;
      el.scrollTop = targetTop;
      window.setTimeout(() => {
        programmaticScrollRef.current = false;
      }, 60);
    }
  }, [selectedIndex, items.length]);

  useEffect(() => {
    return () => {
      if (scrollTimerRef.current !== null) {
        window.clearTimeout(scrollTimerRef.current);
      }
    };
  }, []);

  const handleScroll = () => {
    if (programmaticScrollRef.current) return;
    const el = listRef.current;
    if (!el) return;
    if (scrollTimerRef.current !== null) {
      window.clearTimeout(scrollTimerRef.current);
    }
    scrollTimerRef.current = window.setTimeout(() => {
      const idx = Math.min(
        items.length - 1,
        Math.max(0, Math.round(el.scrollTop / ITEM_HEIGHT))
      );
      const picked = items[idx];
      if (picked) {
        onSelect(picked.value);
      }
    }, 75);
  };

  const handleItemClick = (val: number, idx: number) => {
    const el = listRef.current;
    if (el && typeof el.scrollTo === 'function') {
      programmaticScrollRef.current = true;
      el.scrollTo({ top: idx * ITEM_HEIGHT, behavior: 'smooth' });
      window.setTimeout(() => {
        programmaticScrollRef.current = false;
      }, 180);
    }
    onSelect(val);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const nextIdx = Math.min(items.length - 1, selectedIndex + 1);
      handleItemClick(items[nextIdx].value, nextIdx);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const prevIdx = Math.max(0, selectedIndex - 1);
      handleItemClick(items[prevIdx].value, prevIdx);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelect(items[selectedIndex].value);
    }
  };

  return (
    <div className="flex flex-col items-center min-w-0 flex-1">
      <span className="text-[11px] font-bold uppercase tracking-wider text-[#5f7074] mb-1">
        {label}
      </span>
      <div
        ref={listRef}
        role="listbox"
        tabIndex={0}
        aria-label={ariaLabel}
        data-testid={testId}
        onScroll={handleScroll}
        onKeyDown={handleKeyDown}
        style={{
          height: `${VISIBLE_HEIGHT}px`,
          scrollSnapType: 'y mandatory',
          overscrollBehaviorY: 'contain',
          WebkitOverflowScrolling: 'touch',
        }}
        className="no-scrollbar relative z-10 w-full overflow-y-auto focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1DB2C7] rounded-xl"
      >
        <div style={{ height: `${SPACER_HEIGHT}px` }} aria-hidden="true" />
        {items.map((item, idx) => {
          const isActive = item.value === selectedValue;
          return (
            <button
              key={item.value}
              type="button"
              role="option"
              aria-selected={isActive && isCommitted}
              onClick={() => handleItemClick(item.value, idx)}
              style={{
                height: `${ITEM_HEIGHT}px`,
                scrollSnapAlign: 'center',
              }}
              className={`w-full flex items-center justify-center px-1 text-center transition-all cursor-pointer select-none tabular-nums ${
                isActive
                  ? isCommitted
                    ? 'font-display font-extrabold text-[15px] sm:text-base text-[#004e5c]'
                    : 'font-display font-bold text-[15px] sm:text-base text-[#006879]'
                  : 'font-medium text-xs sm:text-sm text-[#7a888b] hover:text-[#3d494c]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
        <div style={{ height: `${SPACER_HEIGHT}px` }} aria-hidden="true" />
      </div>
    </div>
  );
};

/**
 * Mobile-first 3-column scroll-wheel Date of Birth selector (Day | Month | Year).
 * Supports smooth touch scroll-snap, direct tap selection, keyboard arrows,
 * automatic leap-year & month-length clamping, and strict future-date prevention.
 */
export const ScrollDatePicker: React.FC<ScrollDatePickerProps> = ({
  id = 'dob',
  value,
  maxDate,
  minYearsBack = 12,
  language = 'en',
  onChange,
}) => {
  const maxParts = useMemo(() => {
    const parsed = parseIsoDateParts(maxDate);
    if (parsed) return parsed;
    const now = new Date();
    return {
      year: now.getFullYear(),
      month: now.getMonth() + 1,
      day: now.getDate(),
    };
  }, [maxDate]);

  const minYear = maxParts.year - minYearsBack;

  const initialPreviewParts = useMemo(() => {
    const parsed = parseIsoDateParts(value);
    if (parsed) {
      return clampDatePartsToMax(parsed.year, parsed.month, parsed.day, maxParts, minYear);
    }
    // Sensible visual starting point (~3 years old) without auto-committing until user interacts
    return clampDatePartsToMax(maxParts.year - 3, maxParts.month, Math.min(15, maxParts.day), maxParts, minYear);
  }, [value, maxParts, minYear]);

  const [parts, setParts] = useState(initialPreviewParts);

  useEffect(() => {
    const parsed = parseIsoDateParts(value);
    if (parsed) {
      setParts(clampDatePartsToMax(parsed.year, parsed.month, parsed.day, maxParts, minYear));
    }
  }, [value, maxParts, minYear]);

  const isCommitted = Boolean(parseIsoDateParts(value));
  const monthNames = language === 'te' ? MONTHS_TE : MONTHS_EN;

  // Descending years (currentYear -> currentYear - 12) for quick young-child selection
  const yearItems = useMemo(() => {
    const list: Array<{ value: number; label: string }> = [];
    for (let y = maxParts.year; y >= minYear; y--) {
      list.push({ value: y, label: String(y) });
    }
    return list;
  }, [maxParts.year, minYear]);

  const maxMonthForYear = parts.year === maxParts.year ? maxParts.month : 12;
  const monthItems = useMemo(() => {
    const list: Array<{ value: number; label: string }> = [];
    for (let m = 1; m <= maxMonthForYear; m++) {
      list.push({ value: m, label: monthNames[m - 1] });
    }
    return list;
  }, [maxMonthForYear, monthNames]);

  const maxDayForMonth = useMemo(() => {
    const dim = getDaysInMonth(parts.year, parts.month);
    if (parts.year === maxParts.year && parts.month === maxParts.month) {
      return Math.min(dim, maxParts.day);
    }
    return dim;
  }, [parts.year, parts.month, maxParts.year, maxParts.month, maxParts.day]);

  const dayItems = useMemo(() => {
    const list: Array<{ value: number; label: string }> = [];
    for (let d = 1; d <= maxDayForMonth; d++) {
      list.push({ value: d, label: String(d).padStart(2, '0') });
    }
    return list;
  }, [maxDayForMonth]);

  const commitParts = (nextYear: number, nextMonth: number, nextDay: number) => {
    const clamped = clampDatePartsToMax(nextYear, nextMonth, nextDay, maxParts, minYear);
    setParts(clamped);
    onChange(formatIsoDateParts(clamped.year, clamped.month, clamped.day));
  };

  const formattedSelected = `${String(parts.day).padStart(2, '0')} ${monthNames[parts.month - 1]} ${parts.year}`;

  return (
    <div
      id={id}
      data-testid="scroll-dob-picker"
      className="rounded-2xl border border-[#bcc9cc] bg-[#fffaf5] p-3 space-y-2"
    >
      {/* Selected Date Readout / Quick Confirm */}
      <div className="flex items-center justify-between gap-2 px-1">
        <span
          data-testid="scroll-dob-display"
          className={`text-xs sm:text-sm font-display font-bold tabular-nums ${
            isCommitted ? 'text-[#006879]' : 'text-[#556063]'
          }`}
        >
          {isCommitted
            ? formattedSelected
            : language === 'te'
              ? 'రోజు, నెల, సంవత్సరం ఎంచుకోండి'
              : 'Scroll or tap to select date'}
        </span>

        {!isCommitted && (
          <button
            type="button"
            data-testid="scroll-dob-confirm-btn"
            onClick={() => commitParts(parts.year, parts.month, parts.day)}
            className="text-xs font-bold text-[#006879] bg-[#eef8fa] hover:bg-[#d9f1f5] border border-[#1DB2C7]/40 px-2.5 py-1 rounded-full cursor-pointer transition-colors"
          >
            {language === 'te' ? `${formattedSelected} ఎంచుకోండి` : `Use ${formattedSelected}`}
          </button>
        )}
      </div>

      {/* 3 Scrollable Columns with Center Highlight Band */}
      <div className="relative bg-white rounded-xl border border-[#f2dfd0] px-2 pt-2 pb-1 overflow-hidden">
        {/* Centered Selection Highlight Band */}
        <div
          aria-hidden="true"
          style={{ top: `calc(50% + 10px)` }}
          className="pointer-events-none absolute left-2 right-2 -translate-y-1/2 h-[40px] rounded-xl bg-[#1DB2C7]/12 border border-[#1DB2C7]/45 z-0"
        />

        {/* Top & Bottom Fade Masks for Natural Wheel Feel */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-6 h-10 bg-gradient-to-b from-white via-white/80 to-transparent z-20"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-white via-white/80 to-transparent z-20"
        />

        <div className="grid grid-cols-3 gap-1.5 relative">
          <WheelColumn
            label={language === 'te' ? 'రోజు' : 'Day'}
            ariaLabel={language === 'te' ? 'పుట్టిన రోజు' : 'Birth Day'}
            testId="dob-wheel-day"
            items={dayItems}
            selectedValue={parts.day}
            isCommitted={isCommitted}
            onSelect={(d) => commitParts(parts.year, parts.month, d)}
          />
          <WheelColumn
            label={language === 'te' ? 'నెల' : 'Month'}
            ariaLabel={language === 'te' ? 'పుట్టిన నెల' : 'Birth Month'}
            testId="dob-wheel-month"
            items={monthItems}
            selectedValue={parts.month}
            isCommitted={isCommitted}
            onSelect={(m) => commitParts(parts.year, m, parts.day)}
          />
          <WheelColumn
            label={language === 'te' ? 'సంవత్సరం' : 'Year'}
            ariaLabel={language === 'te' ? 'పుట్టిన సంవత్సరం' : 'Birth Year'}
            testId="dob-wheel-year"
            items={yearItems}
            selectedValue={parts.year}
            isCommitted={isCommitted}
            onSelect={(y) => commitParts(y, parts.month, parts.day)}
          />
        </div>
      </div>
    </div>
  );
};
