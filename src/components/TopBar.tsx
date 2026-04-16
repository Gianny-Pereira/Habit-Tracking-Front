import React from 'react';
import { Menu, X } from 'lucide-react';
import { cn } from '@/src/lib/utils';

interface TopBarProps {
  activeTeam: string;
  setActiveTeam: (team: string) => void;
  isCollapsed: boolean;
  setIsCollapsed: (collapsed: boolean) => void;
}

export default function TopBar({ activeTeam, setActiveTeam, isCollapsed, setIsCollapsed }: TopBarProps) {
  return (
    <header className="bg-primary sticky top-0 z-50 flex justify-between items-center w-full px-8 py-4 border-b border-white/[0.08]">
      <div className="flex items-center gap-6">
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="p-2 text-white/70 hover:text-white hover:bg-white/[0.06] transition-colors rounded-lg lg:flex hidden"
        >
          {isCollapsed ? <Menu className="w-5 h-5" /> : <X className="w-5 h-5" />}
        </button>
        <span className="text-xl font-bold text-white font-headline tracking-tight">Executive Flow</span>
        <nav className="hidden md:flex gap-8">
          <button
            onClick={() => setActiveTeam('Wildcatters')}
            className={cn(
              "pb-1 font-semibold font-headline transition-all",
              activeTeam === 'Wildcatters'
                ? "text-white border-b-4 border-secondary"
                : "text-white/50 hover:text-white"
            )}
          >
            Wildcatters
          </button>
        </nav>
      </div>

      <div className="flex items-center gap-4">
        {/* Simplified TopBar: Removed search, calendar, bell, and profile as requested */}
      </div>
    </header>
  );
}
