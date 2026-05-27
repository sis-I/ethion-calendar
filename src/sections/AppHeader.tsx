import { Calendar, Settings } from 'lucide-react';

export default function AppHeader() {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 h-14 flex items-center justify-between px-4 bg-[#f8fafc]/80 backdrop-blur-md border-b border-[rgba(203,213,225,0.5)]">
      <div className="flex items-center gap-2">
        <div className="w-7 h-7 rounded-lg bg-[#3b82f6] flex items-center justify-center">
          <Calendar size={14} className="text-white" strokeWidth={2.5} />
        </div>
        <h1
          className="text-base font-bold tracking-tight text-[#0f172a]"
          style={{ letterSpacing: '-0.02em' }}
        >
          EthiOn
        </h1>
      </div>
      <div className="flex items-center gap-2">
        <button
          className="p-1.5 rounded-lg text-[#94a3b8] hover:text-[#475569] hover:bg-[#f1f5f9] transition-all duration-300"
          aria-label="Settings"
        >
          <Settings size={18} strokeWidth={1.5} />
        </button>
      </div>
    </header>
  );
}
