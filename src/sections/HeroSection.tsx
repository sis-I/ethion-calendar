import { motion } from 'framer-motion';
import { getAllDateParts, ETHIOPIAN_MONTH_NAMES_NATIVE } from '@/lib/calendars';

interface HeroSectionProps {
  year: number;
  month: number;
  day: number;
}

export default function HeroSection({ year, month, day }: HeroSectionProps) {
  const info = getAllDateParts(new Date(year, month - 1, day));

  return (
    <section className="pt-20 pb-6 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6">
          {/* Ethiopian Date */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="flex-1 max-w-xs flex items-center gap-3 px-5 py-3 rounded-2xl bg-white/70 backdrop-blur-sm border border-[rgba(203,213,225,0.5)] shadow-soft"
          >
            <div className="w-2.5 h-2.5 rounded-full bg-[#10b981] flex-shrink-0" />
            <div className="text-center flex-1 min-w-0">
              <p className="text-[10px] font-medium uppercase tracking-wider text-[#94a3b8] mb-0.5">
                Ethiopian
              </p>
              <p className="text-base font-semibold text-[#0f172a] truncate" dir="auto">
                {ETHIOPIAN_MONTH_NAMES_NATIVE[info.ethiopian.month - 1]} {info.ethiopian.day}
              </p>
              <p className="text-[11px] text-[#94a3b8]">
                {info.ethiopian.monthName} {info.ethiopian.day}, {info.ethiopian.year}
              </p>
            </div>
          </motion.div>

          {/* Gregorian Date — Primary */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="flex-1 max-w-xs flex items-center gap-3 px-5 py-4 rounded-2xl bg-white border border-[rgba(203,213,225,0.6)] shadow-card"
          >
            <div className="w-3 h-3 rounded-full bg-[#3b82f6] ring-4 ring-[rgba(59,130,246,0.15)] flex-shrink-0" />
            <div className="text-center flex-1 min-w-0">
              <p className="text-[10px] font-medium uppercase tracking-wider text-[#94a3b8] mb-0.5">
                Gregorian
              </p>
              <p
                className="text-xl font-bold text-[#0f172a]"
                style={{ letterSpacing: '-0.02em' }}
              >
                {info.gregorian.monthName} {info.gregorian.day}
              </p>
              <p className="text-[11px] text-[#94a3b8]">
                {info.gregorian.year}
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
