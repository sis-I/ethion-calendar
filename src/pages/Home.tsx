import { useState, useCallback, useMemo } from 'react';
import {
  getDaysInMonth,
  getCalendarYearMonth,
  getTodayAll,
} from '@/lib/calendars';
import type { CalendarMode, CalendarDay } from '@/lib/calendars';
import AppHeader from '@/sections/AppHeader';
import HeroSection from '@/sections/HeroSection';
import CalendarModeSelector from '@/sections/CalendarModeSelector';
import CalendarGrid from '@/sections/CalendarGrid';
import TimelinePath from '@/sections/TimelinePath';
import FlipCard from '@/sections/FlipCard';

export default function Home() {
  const today = useMemo(() => new Date(), []);
  const todayYear = today.getFullYear();
  const todayMonth = today.getMonth() + 1;
  const todayDay = today.getDate();
  const todayAll = useMemo(() => getTodayAll(), []);

  // Calendar display mode
  const [calendarMode, setCalendarMode] = useState<CalendarMode>('gregorian');

  // View state: year/month in the CURRENT calendar mode
  const [viewYear, setViewYear] = useState(todayYear);
  const [viewMonth, setViewMonth] = useState(todayMonth);

  // Selected day
  const [selectedDay, setSelectedDay] = useState<CalendarDay | null>(null);
  const [isFlipped, setIsFlipped] = useState(false);

  const totalDaysInMonth = useMemo(
    () => getDaysInMonth(calendarMode, viewYear, viewMonth),
    [calendarMode, viewYear, viewMonth]
  );

  // Handle calendar mode switch
  const handleModeChange = useCallback((mode: CalendarMode) => {
    setIsFlipped(false);
    setSelectedDay(null);

    // Convert today's Gregorian date into the target calendar's year/month
    const { year, month } = getCalendarYearMonth(new Date(), mode);
    setViewYear(year);
    setViewMonth(month);

    setCalendarMode(mode);
  }, []);

  const handlePrevMonth = useCallback(() => {
    setIsFlipped(false);
    setSelectedDay(null);
    setViewMonth((prev) => {
      if (prev === 1) {
        setViewYear((y) => y - 1);
        return calendarMode === 'gregorian' ? 12 : 13;
      }
      return prev - 1;
    });
  }, [calendarMode]);

  const handleNextMonth = useCallback(() => {
    setIsFlipped(false);
    setSelectedDay(null);
    setViewMonth((prev) => {
      const maxMonth = calendarMode === 'gregorian' ? 12 : 13;
      if (prev === maxMonth) {
        setViewYear((y) => y + 1);
        return 1;
      }
      return prev + 1;
    });
  }, [calendarMode]);

  const handleResetToday = useCallback(() => {
    setIsFlipped(false);
    setSelectedDay(null);
    const { year, month } = getCalendarYearMonth(new Date(), calendarMode);
    setViewYear(year);
    setViewMonth(month);
  }, [calendarMode]);

  const handleSelectDay = useCallback((day: CalendarDay) => {
    setSelectedDay(day);
    setIsFlipped(true);
  }, []);

  // Display date for hero/flip card
  const displayYear = selectedDay ? selectedDay.gregorian.year : todayYear;
  const displayMonth = selectedDay ? selectedDay.gregorian.month : todayMonth;
  const displayDay = selectedDay ? selectedDay.gregorian.day : todayDay;

  // Timeline effective day
  const timelineDay = selectedDay?.displayDate ?? (
    calendarMode === 'gregorian' ? todayDay : todayAll.ethiopian.day
  );

  return (
    <div className="min-h-screen bg-[#f8fafc] relative">
      <div className="fixed inset-0 pointer-events-none bg-accent-glow" />

      <AppHeader />

      <main className="relative z-10 pb-12 h-[calc(100vh-56px)]">
        <HeroSection year={displayYear} month={displayMonth} day={displayDay} />

        <CalendarModeSelector mode={calendarMode} onChange={handleModeChange} />

        <CalendarGrid
          mode={calendarMode}
          year={viewYear}
          month={viewMonth}
          selectedDay={selectedDay}
          onSelectDay={handleSelectDay}
          onPrevMonth={handlePrevMonth}
          onNextMonth={handleNextMonth}
          onResetToday={handleResetToday}
        />

        <TimelinePath
          selectedDay={selectedDay}
          currentMonthDay={timelineDay}
          totalDaysInMonth={totalDaysInMonth}
        />

        <FlipCard isFlipped={isFlipped} selectedDay={selectedDay} />
      </main>
    </div>
  );
}
