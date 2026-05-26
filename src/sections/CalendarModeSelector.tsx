import { motion } from 'framer-motion';
import type { CalendarMode } from '@/lib/calendars';

interface CalendarModeSelectorProps {
  mode: CalendarMode;
  onChange: (mode: CalendarMode) => void;
}

const MODES: { key: CalendarMode; label: string; color: string; activeBg: string }[] = [
  { key: 'gregorian', label: 'Gregorian', color: 'text-[#3b82f6]', activeBg: 'bg-[#3b82f6]' },
  { key: 'ethiopian', label: 'Ethiopian', color: 'text-[#10b981]', activeBg: 'bg-[#10b981]' },
];

export default function CalendarModeSelector({ mode, onChange }: CalendarModeSelectorProps) {
  return (
    <div className="flex items-center justify-center gap-1 p-1 bg-[#f1f5f9] rounded-xl w-fit mx-auto mb-4">
      {MODES.map((m) => {
        const active = mode === m.key;
        return (
          <button
            key={m.key}
            onClick={() => onChange(m.key)}
            className={`
              relative px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300
              ${active ? 'text-white' : 'text-[#64748b] hover:text-[#0f172a]'}
            `}
          >
            {active && (
              <motion.div
                layoutId="calendar-mode-pill"
                className={`absolute inset-0 ${m.activeBg} rounded-lg shadow-sm`}
                transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              />
            )}
            <span className="relative z-10">{m.label}</span>
          </button>
        );
      })}
    </div>
  );
}
