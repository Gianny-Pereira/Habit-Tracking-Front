import React, { useState } from 'react';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import { cn } from '@/src/lib/utils';
import { LayoutDashboard, CalendarCheck, BarChart3, Settings } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function Layout({ children, activeTab, setActiveTab }: LayoutProps) {
  const [activeTeam, setActiveTeam] = useState('Wildcatters');
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <div className="min-h-screen bg-surface text-on-surface">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} isCollapsed={isCollapsed} />
      <div className={cn(
        "flex flex-col min-h-screen transition-all duration-300",
        isCollapsed ? "lg:ml-20" : "lg:ml-64"
      )}>
        <TopBar 
          activeTeam={activeTeam} 
          setActiveTeam={setActiveTeam} 
          isCollapsed={isCollapsed} 
          setIsCollapsed={setIsCollapsed} 
        />
        <main className="flex-1 p-8">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Nav */}
      <nav className="lg:hidden fixed bottom-0 left-0 w-full bg-surface-container-lowest border-t border-surface-container-low flex justify-around p-4 z-50">
        <button 
          onClick={() => setActiveTab('dashboard')}
          className={cn("flex flex-col items-center gap-1", activeTab === 'dashboard' ? "text-secondary" : "text-on-surface-variant")}
        >
          <LayoutDashboard className="w-5 h-5" />
          <span className="text-[10px] font-bold">Home</span>
        </button>
        <button 
          onClick={() => setActiveTab('check-in')}
          className={cn("flex flex-col items-center gap-1", activeTab === 'check-in' ? "text-secondary" : "text-on-surface-variant")}
        >
          <CalendarCheck className="w-5 h-5" />
          <span className="text-[10px] font-bold">Quick Check-in</span>
        </button>
        <button 
          onClick={() => setActiveTab('weekly')}
          className={cn("flex flex-col items-center gap-1", activeTab === 'weekly' ? "text-secondary" : "text-on-surface-variant")}
        >
          <BarChart3 className="w-5 h-5" />
          <span className="text-[10px] font-bold">Progress</span>
        </button>
        <button 
          onClick={() => setActiveTab('insights')}
          className={cn("flex flex-col items-center gap-1", activeTab === 'insights' ? "text-secondary" : "text-on-surface-variant")}
        >
          <Settings className="w-5 h-5" />
          <span className="text-[10px] font-bold">Settings</span>
        </button>
      </nav>
    </div>
  );
}
