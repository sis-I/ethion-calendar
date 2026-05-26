import { motion } from 'framer-motion';
import { CalendarDays } from 'lucide-react';
import {
  getAllDateParts,
  ETHIOPIAN_MONTH_NAMES_NATIVE,
} from '@/lib/calendars';
import type { CalendarDay } from '@/lib/calendars';

interface FlipCardProps {
  isFlipped: boolean;
  selectedDay: CalendarDay | null;
}

export default function FlipCard({ isFlipped, selectedDay }: FlipCardProps) {
  const info = selectedDay
    ? { ...selectedDay, dayOfWeek: selectedDay.dayOfWeek }
    : getAllDateParts(new Date());

  return (
    <div className="w-full max-w-4xl mx-auto px-4" style={{ perspective: '1000px' }}>
      <motion.div
        className="relative w-full"
        style={{ transformStyle: 'preserve-3d', height: '180px' }}
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{ duration: 0.6, type: 'spring', stiffness: 260, damping: 20 }}
      >
        {/* Front Face */}
        <div
          className="absolute inset-0 flex flex-col items-center justify-center bg-white rounded-2xl border border-[rgba(203,213,225,0.4)] shadow-soft"
          style={{ backfaceVisibility: 'hidden' }}
        >
          <CalendarDays size={32} className="text-[#cbd5e1] mb-3" strokeWidth={1.5} />
          <p className="text-[#94a3b8] text-sm font-medium">Select a date to view details</p>
        </div>

        {/* Back Face */}
        <div
          className="absolute inset-0 bg-white rounded-2xl border border-[rgba(203,213,225,0.4)] shadow-soft p-5 overflow-auto"
          style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}
        >
          <div className="h-full flex flex-col justify-center">
            {/* Gregorian */}
            <div className="mb-3 pb-3 border-b border-[rgba(203,213,225,0.3)]">
              <p className="text-[10px] font-medium uppercase tracking-wider text-[#94a3b8] mb-1">
                Selected Date — Gregorian
              </p>
              <p className="text-base font-semibold text-[#0f172a]">
                {info.gregorian.dayName}, {info.gregorian.monthName} {info.gregorian.day}, {info.gregorian.year}
              </p>
            </div>

            {/* Ethiopian */}
            <div className="flex items-start gap-3">
              <div className="w-2 h-2 mt-1.5 rounded-full bg-[#10b981] flex-shrink-0" />
              <div>
                <p className="text-[10px] font-medium uppercase tracking-wider text-[#94a3b8] mb-0.5">Ethiopian</p>
                <p className="text-sm font-semibold text-[#0f172a]" dir="auto">
                  {ETHIOPIAN_MONTH_NAMES_NATIVE[info.ethiopian.month - 1]} {info.ethiopian.day}, {info.ethiopian.year}
                </p>
                <p className="text-xs text-[#94a3b8]">
                  {info.ethiopian.monthName} {info.ethiopian.day}, {info.ethiopian.year}
                </p>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
