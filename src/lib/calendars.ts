// ============================================================
// Aethon Calendar Engine — ICU-Based (Gregorian + Ethiopian)
// ============================================================
// Principles:
// 1. Store and compute in Gregorian/UTC (Date objects)
// 2. Display and generate grids via ICU (Intl.DateTimeFormat)
// 3. Never write custom lunar or leap-month logic
// ============================================================

export type CalendarMode = 'gregorian' | 'ethiopian';

export interface DateParts {
  year: number;
  month: number;      // 1-based
  day: number;        // 1-based
  monthName: string;  // ICU-formatted month name (English)
  dayName: string;    // ICU-formatted weekday name (English)
  dayNameShort: string;
}

export interface CalendarDay {
  /** Date to display in the current calendar mode */
  displayDate: number;
  /** Whether this cell belongs to the current display month */
  currentMonth: boolean;
  /** Whether this is "today" in the current display calendar */
  isToday: boolean;
  /** Underlying Gregorian Date (canonical) */
  gregorianDate: Date;
  /** Pre-computed ICU parts */
  gregorian: DateParts;
  ethiopian: DateParts;
  /** Day of week: 0 = Sunday */
  dayOfWeek: number;
}

// ============================================================
// ICU Calendar Codes (Unicode extension keywords)
// ============================================================
const ICU_CODE: Record<CalendarMode, string> = {
  gregorian: 'gregory',
  ethiopian: 'ethiopic', // Incarnation era — what Ethiopians use daily
};

// ============================================================
// Native Script Month Names
// ============================================================
export const ETHIOPIAN_MONTH_NAMES_NATIVE = [
  'መስከረም','ጥቅምት','ኅዳር','ታኅሣሥ','ጥር','የካቲት',
  'መጋቢት','ሚያዝያ','ግንቦት','ሰኔ','ሐምሌ','ነሐሴ','ጳጉሜን',
] as const;

export const DAY_NAMES_SHORT = ['SUN','MON','TUE','WED','THU','FRI','SAT'] as const;

// ============================================================
// Low-level: parse Intl.DateTimeFormat formatToParts output
// ============================================================
function parseParts(parts: Intl.DateTimeFormatPart[]) {
  let year = 0, month = 0, day = 0;
  for (const p of parts) {
    if (p.type === 'year') year = parseInt(p.value.replace(/,/g, ''), 10);
    else if (p.type === 'month') month = parseInt(p.value, 10);
    else if (p.type === 'day') day = parseInt(p.value, 10);
  }
  return { year, month, day };
}

// ============================================================
// ICU Conversion: Gregorian Date → Any Calendar
// ============================================================
export function getDateParts(date: Date, mode: CalendarMode): DateParts {
  const code = ICU_CODE[mode];

  const numeric = new Intl.DateTimeFormat('en', {
    calendar: code, year: 'numeric', month: 'numeric', day: 'numeric',
  });
  const { year, month, day } = parseParts(numeric.formatToParts(date));

  const monthName = new Intl.DateTimeFormat('en', {
    calendar: code, month: 'long',
  }).format(date);

  const dayName = new Intl.DateTimeFormat('en', {
    calendar: code, weekday: 'long',
  }).format(date);

  const dayNameShort = new Intl.DateTimeFormat('en', {
    calendar: code, weekday: 'short',
  }).format(date);

  return { year, month, day, monthName, dayName, dayNameShort };
}

/** Get ICU parts for both calendars at once */
export function getAllDateParts(date: Date) {
  return {
    gregorian: getDateParts(date, 'gregorian'),
    ethiopian: getDateParts(date, 'ethiopian'),
    dayOfWeek: date.getDay(),
  };
}

// ============================================================
// Calendar structural facts (ICU-verified, not computed)
// ============================================================

/** Days in a month — Gregorian via Date API; Ethiopian via known structure */
export function getDaysInMonth(mode: CalendarMode, year: number, month: number): number {
  if (mode === 'gregorian') {
    return new Date(year, month, 0).getDate();
  }
  // Ethiopian: months 1–12 = 30 days; month 13 = 5 or 6 days
  if (month >= 1 && month <= 12) return 30;
  // Leap-year Pagumen has 6 days. Year 1 was not a leap year → year % 4 === 3 is leap.
  return year % 4 === 3 ? 6 : 5;
}

// ============================================================
// Finding Gregorian anchor for Ethiopian grid
// Uses ONLY ICU — trial-and-error to locate New Year, then offset.
// ============================================================

const newYearCache = new Map<string, Date>();

/** Find the Gregorian date of month 1, day 1 for a given Ethiopian year */
function findNewYearGregorian(targetYear: number): Date {
  const cacheKey = `eth-${targetYear}`;
  if (newYearCache.has(cacheKey)) return new Date(newYearCache.get(cacheKey)!);

  const approxYear = targetYear + 8; // Ethiopian epoch offset

  let date = new Date(approxYear, 7, 20); // August 20
  date.setHours(0, 0, 0, 0);

  // Search forward at most 60 days
  for (let i = 0; i < 60; i++) {
    const parts = parseParts(
      new Intl.DateTimeFormat('en', { calendar: 'ethiopic', year: 'numeric', month: 'numeric', day: 'numeric' })
        .formatToParts(date)
    );
    if (parts.year === targetYear && parts.month === 1 && parts.day === 1) {
      newYearCache.set(cacheKey, new Date(date));
      return date;
    }
    date.setDate(date.getDate() + 1);
  }

  // Try previous Gregorian year
  date = new Date(approxYear - 1, 7, 20);
  date.setHours(0, 0, 0, 0);
  for (let i = 0; i < 60; i++) {
    const parts = parseParts(
      new Intl.DateTimeFormat('en', { calendar: 'ethiopic', year: 'numeric', month: 'numeric', day: 'numeric' })
        .formatToParts(date)
    );
    if (parts.year === targetYear && parts.month === 1 && parts.day === 1) {
      newYearCache.set(cacheKey, new Date(date));
      return date;
    }
    date.setDate(date.getDate() + 1);
  }

  // Ultimate fallback
  return new Date(approxYear, 8, 11);
}

/** Gregorian Date for an Ethiopian Y/M/D — uses ICU New Year + day offset */
function ethiopianDateToGregorian(ethYear: number, ethMonth: number, ethDay: number): Date {
  const newYear = findNewYearGregorian(ethYear);
  const daysOffset = (ethMonth - 1) * 30 + (ethDay - 1);
  const result = new Date(newYear);
  result.setDate(result.getDate() + daysOffset);
  result.setHours(0, 0, 0, 0);
  return result;
}

// ============================================================
// Grid Generation — Gregorian
// ============================================================
export function getGregorianGrid(year: number, month: number): CalendarDay[] {
  const today = stripTime(new Date());

  const firstOfMonth = new Date(year, month - 1, 1);
  const startDow = firstOfMonth.getDay();
  const dim = getDaysInMonth('gregorian', year, month);
  const prevDim = new Date(year, month - 1, 0).getDate();

  const days: CalendarDay[] = [];

  for (let i = startDow - 1; i >= 0; i--) {
    days.push(makeDay(new Date(year, month - 2, prevDim - i), false, today, 'gregorian'));
  }
  for (let d = 1; d <= dim; d++) {
    days.push(makeDay(new Date(year, month - 1, d), true, today, 'gregorian'));
  }
  for (let d = 1; days.length < 42; d++) {
    days.push(makeDay(new Date(year, month - 1, dim + d), false, today, 'gregorian'));
  }
  return days;
}

// ============================================================
// Grid Generation — Ethiopian
// ============================================================
export function getEthiopianGrid(ethYear: number, ethMonth: number): CalendarDay[] {
  const today = stripTime(new Date());
  const todayParts = getAllDateParts(today);

  const monthStart = ethiopianDateToGregorian(ethYear, ethMonth, 1);
  const startDow = monthStart.getDay();
  const dim = getDaysInMonth('ethiopian', ethYear, ethMonth);

  const prevMonth = ethMonth === 1 ? 13 : ethMonth - 1;
  const prevYear  = ethMonth === 1 ? ethYear - 1 : ethYear;
  const prevDim   = getDaysInMonth('ethiopian', prevYear, prevMonth);

  const days: CalendarDay[] = [];

  for (let i = startDow - 1; i >= 0; i--) {
    const g = ethiopianDateToGregorian(prevYear, prevMonth, prevDim - i);
    days.push(makeDay(g, false, today, 'ethiopian', todayParts));
  }
  for (let d = 1; d <= dim; d++) {
    const g = ethiopianDateToGregorian(ethYear, ethMonth, d);
    days.push(makeDay(g, true, today, 'ethiopian', todayParts));
  }
  const nextMonth = ethMonth === 13 ? 1 : ethMonth + 1;
  const nextYear  = ethMonth === 13 ? ethYear + 1 : ethYear;
  for (let d = 1; days.length < 42; d++) {
    const g = ethiopianDateToGregorian(nextYear, nextMonth, d);
    days.push(makeDay(g, false, today, 'ethiopian', todayParts));
  }
  return days;
}

// ============================================================
// Dispatch
// ============================================================
export function getCalendarGrid(mode: CalendarMode, year: number, month: number): CalendarDay[] {
  if (mode === 'gregorian') return getGregorianGrid(year, month);
  return getEthiopianGrid(year, month);
}

// ============================================================
// Helpers
// ============================================================

function stripTime(d: Date): Date {
  const s = new Date(d);
  s.setHours(0, 0, 0, 0);
  return s;
}

function makeDay(
  gregorianDate: Date,
  currentMonth: boolean,
  today: Date,
  displayMode: CalendarMode,
  todayRef?: ReturnType<typeof getAllDateParts>,
): CalendarDay {
  const all = getAllDateParts(gregorianDate);
  const isToday = gregorianDate.getTime() === today.getTime();

  // For "today" highlighting in Ethiopian mode, also check if the
  // displayed calendar date matches today's displayed calendar date.
  let displayIsToday = isToday;
  if (!isToday && todayRef) {
    const ref = displayMode === 'ethiopian' ? todayRef.ethiopian : todayRef.gregorian;
    const cur = displayMode === 'ethiopian' ? all.ethiopian : all.gregorian;
    displayIsToday = ref.year === cur.year && ref.month === cur.month && ref.day === cur.day;
  }

  const displayDate = displayMode === 'gregorian' ? all.gregorian.day : all.ethiopian.day;

  return {
    displayDate,
    currentMonth,
    isToday: displayIsToday,
    gregorianDate,
    gregorian: all.gregorian,
    ethiopian: all.ethiopian,
    dayOfWeek: all.dayOfWeek,
  };
}

/** Format helpers */
export function formatDate(date: Date, mode: CalendarMode): string {
  const p = getDateParts(date, mode);
  return `${p.monthName} ${p.day}, ${p.year}`;
}

/** Get today's parts in both calendars */
export function getTodayAll() {
  return getAllDateParts(new Date());
}

/** Month name from ICU for a Gregorian date in a specific calendar */
export function getMonthName(date: Date, mode: CalendarMode): string {
  return getDateParts(date, mode).monthName;
}

/** Header label for the current grid view */
export function getGridHeaderLabel(mode: CalendarMode, year: number, month: number): string {
  if (mode === 'gregorian') {
    return `${getDateParts(new Date(year, month - 1, 1), 'gregorian').monthName} ${year}`;
  }
  // Ethiopian: get the month name by creating a representative date
  const anchor = ethiopianDateToGregorian(year, month, 1);
  const parts = getDateParts(anchor, 'ethiopian');
  return `${parts.monthName} ${parts.year}`;
}

/** Given a Gregorian Date, extract the year/month in the target calendar */
export function getCalendarYearMonth(date: Date, mode: CalendarMode): { year: number; month: number } {
  const p = getDateParts(date, mode);
  return { year: p.year, month: p.month };
}
