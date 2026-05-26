import { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  getCalendarGrid,
  getGridHeaderLabel,
  DAY_NAMES_SHORT,
  ETHIOPIAN_MONTH_NAMES_NATIVE,
} from '@/lib/calendars';
import type { CalendarMode, CalendarDay } from '@/lib/calendars';

interface CalendarGridProps {
  mode: CalendarMode;
  year: number;
  month: number;
  selectedDay: CalendarDay | null;
  onSelectDay: (day: CalendarDay) => void;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onResetToday: () => void;
}

export default function CalendarGrid({
  mode,
  year,
  month,
  selectedDay,
  onSelectDay,
  onPrevMonth,
  onNextMonth,
  onResetToday,
}: CalendarGridProps) {
  const days = useMemo(() => getCalendarGrid(mode, year, month), [mode, year, month]);
  const headerLabel = useMemo(() => getGridHeaderLabel(mode, year, month), [mode, year, month]);

  return (
    <div className="w-full max-w-4xl mx-auto bg-white rounded-2xl shadow-soft border border-[rgba(203,213,225,0.4)] overflow-hidden">
      {/* Calendar Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[rgba(203,213,225,0.3)]">
        <button
          onClick={onPrevMonth}
          className="p-1.5 rounded-lg text-[#94a3b8] hover:text-[#0f172a] hover:bg-[#f1f5f9] transition-all duration-300"
          aria-label="Previous month"
        >
          <ChevronLeft size={18} strokeWidth={1.5} />
        </button>

        <button
          onClick={onResetToday}
          className="text-base font-medium text-[#0f172a] hover:text-[#3b82f6] transition-colors duration-300 cursor-pointer"
          style={{ letterSpacing: '-0.01em' }}
        >
          <AnimatePresence mode="wait">
            <motion.span
              key={`${headerLabel}`}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.2 }}
            >
              {headerLabel}
            </motion.span>
          </AnimatePresence>
        </button>

        <button
          onClick={onNextMonth}
          className="p-1.5 rounded-lg text-[#94a3b8] hover:text-[#0f172a] hover:bg-[#f1f5f9] transition-all duration-300"
          aria-label="Next month"
        >
          <ChevronRight size={18} strokeWidth={1.5} />
        </button>
      </div>

      {/* Day Names */}
      <div className="grid grid-cols-7 px-3 pt-3 pb-1">
        {DAY_NAMES_SHORT.map((day) => (
          <div
            key={day}
            className="text-center text-[10px] font-medium uppercase tracking-widest text-[#94a3b8] py-1.5"
            style={{ letterSpacing: '0.05em' }}
          >
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Days */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`${mode}-${year}-${month}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="grid grid-cols-7 px-3 pb-3"
        >
          {days.map((day, index) => {
            const isSelected = selectedDay?.gregorianDate.getTime() === day.gregorianDate.getTime()
              && day.currentMonth;
            const nativeName = mode === 'ethiopian'
              ? ETHIOPIAN_MONTH_NAMES_NATIVE[day.ethiopian.month - 1]
              : null;

            return (
              <motion.button
                key={`${day.gregorianDate.toISOString()}-${index}`}
                onClick={() => day.currentMonth && onSelectDay(day)}
                whileHover={day.currentMonth ? { scale: 1.05 } : {}}
                className={`
                  relative flex flex-col items-center justify-center h-11 m-0.5 rounded-xl text-sm
                  transition-all duration-300 cursor-pointer gap-0.5
                  ${day.currentMonth ? 'text-[#0f172a] font-medium' : 'text-[#cbd5e1] font-normal'}
                  ${day.isToday && !isSelected ? 'bg-[#f1f5f9] font-bold' : ''}
                  ${isSelected ? 'bg-[#3b82f6] text-white font-bold shadow-lg shadow-[rgba(59,130,246,0.3)]' : ''}
                  ${day.currentMonth && !isSelected && !day.isToday ? 'hover:bg-[#f1f5f9]' : ''}
                `}
              >
                <span>{day.displayDate}</span>
                {/* Show native script month name for Ethiopian cells */}
                {nativeName && day.currentMonth && (
                  <span className={`text-[8px] leading-none ${isSelected ? 'text-white/70' : 'text-[#94a3b8]'}`}>
                    {nativeName.slice(0, 4)}
                  </span>
                )}
                {day.isToday && !isSelected && (
                  <span className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-[#3b82f6]" />
                )}
              </motion.button>
            );
          })}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
