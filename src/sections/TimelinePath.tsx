import { useRef, useEffect, useState, useCallback } from 'react';
import { motion, animate, useMotionValue, useMotionValueEvent } from 'framer-motion';
import type { CalendarDay } from '@/lib/calendars';

interface TimelinePathProps {
  selectedDay: CalendarDay | null;
  currentMonthDay: number;
  totalDaysInMonth: number;
}

export default function TimelinePath({
  selectedDay,
  currentMonthDay,
  totalDaysInMonth,
}: TimelinePathProps) {
  const pathRef = useRef<SVGPathElement>(null);
  const dotX = useMotionValue(0);
  const [pathLength, setPathLength] = useState(0);
  const [hoveredDay, setHoveredDay] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const effectiveDay = selectedDay?.displayDate ?? currentMonthDay;

  useEffect(() => {
    if (!pathRef.current) return;
    const updatePath = () => {
      setPathLength(pathRef.current!.getTotalLength());
    };
    updatePath();
    window.addEventListener('resize', updatePath);
    return () => window.removeEventListener('resize', updatePath);
  }, []);

  useEffect(() => {
    if (pathLength > 0) {
      const targetX = (effectiveDay / totalDaysInMonth) * 1000;
      animate(dotX, targetX, {
        type: 'spring',
        stiffness: 150,
        damping: 15,
        mass: 0.5,
      });
    }
  }, [effectiveDay, totalDaysInMonth, pathLength, dotX]);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<SVGSVGElement>) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const pct = Math.max(0, Math.min(1, x / rect.width));
      const day = Math.round(pct * totalDaysInMonth);
      setHoveredDay(Math.max(1, Math.min(day, totalDaysInMonth)));
    },
    [totalDaysInMonth]
  );

  const handleMouseLeave = useCallback(() => setHoveredDay(null), []);

  const [strokeOffset, setStrokeOffset] = useState(0);

  useMotionValueEvent(dotX, 'change', (latest) => {
    if (pathLength > 0) {
      setStrokeOffset(pathLength * (1 - latest / 1000));
    }
  });

  return (
    <div ref={containerRef} className="w-full max-w-4xl mx-auto py-6 px-4 relative">
      <svg
        viewBox="0 0 1000 40"
        preserveAspectRatio="none"
        className="w-full h-10 overflow-visible"
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        <path d="M 0 20 Q 500 20 1000 20" stroke="#e2e8f0" strokeWidth="2" fill="none" />
        <path
          ref={pathRef}
          d="M 0 20 Q 500 20 1000 20"
          stroke="#3b82f6"
          strokeWidth="2"
          fill="none"
          strokeDasharray={pathLength}
          strokeDashoffset={strokeOffset}
          strokeLinecap="round"
        />
        <path d="M 0 20 Q 500 20 1000 20" stroke="transparent" strokeWidth="40" fill="none" className="cursor-crosshair" />
        <motion.circle
          r="8"
          fill="#ffffff"
          stroke="#3b82f6"
          strokeWidth="3"
          style={{ x: dotX, y: 20, filter: 'drop-shadow(0 2px 8px rgba(59, 130, 246, 0.4))' }}
        />
      </svg>

      {hoveredDay !== null && (
        <div
          className="absolute -top-1 transform -translate-x-1/2 px-2.5 py-1 bg-[#0f172a] text-white text-xs font-medium rounded-lg pointer-events-none z-10"
          style={{ left: `${(hoveredDay / totalDaysInMonth) * 100}%`, transition: 'left 0.1s ease-out' }}
        >
          {hoveredDay}
          <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-[#0f172a] rotate-45" />
        </div>
      )}

      <div className="flex justify-between px-1 mt-1">
        <span className="text-[10px] text-[#94a3b8] font-medium">1</span>
        <span className="text-[10px] text-[#94a3b8] font-medium">{Math.ceil(totalDaysInMonth / 2)}</span>
        <span className="text-[10px] text-[#94a3b8] font-medium">{totalDaysInMonth}</span>
      </div>
    </div>
  );
}
