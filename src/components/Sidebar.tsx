import React from 'react';
import { motion } from 'motion/react';
import { cn } from '@/src/lib/utils';
import {
  LayoutDashboard,
  BarChart3,
  TrendingUp,
  HelpCircle,
  Plus,
} from 'lucide-react';
import tractsFullLogo from '../../assets/branding/tracts_full.png';
import tractsIconLogo from '../../assets/branding/tracts_icon.png';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isCollapsed: boolean;
}

export default function Sidebar({ activeTab, setActiveTab, isCollapsed }: SidebarProps) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'weekly', label: 'Weekly Progress', icon: BarChart3 },
    { id: 'insights', label: 'Insights', icon: TrendingUp },
  ];

  return (
    <aside className={cn(
      // bg-primary locks the sidebar to the app's dark navy regardless of browser theme.
      // No dark: variants — color never changes with OS/browser settings.
      "fixed left-0 top-0 h-full flex flex-col pt-8 xl:pt-12 pb-4 bg-primary border-r-0 z-40 hidden lg:flex transition-all duration-300 overflow-hidden",
      isCollapsed ? "w-20" : "w-64"
    )}>
      {/* Branding — tighter top spacing, logo swap on collapse */}
      <div className={cn("mb-6 xl:mb-8", isCollapsed ? "px-2 flex justify-center" : "px-6")}>
        {isCollapsed ? (
          <img
            src={tractsIconLogo}
            alt="Tracts"
            className="w-10 h-10 object-contain"
          />
        ) : (
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <img
              src={tractsFullLogo}
              alt="Tracts"
              className="h-10 w-auto object-contain"
            />
            <p className="text-[10px] font-medium text-white/50 uppercase tracking-widest mt-2">Habit Tracking</p>
          </motion.div>
        )}
      </div>

      <nav className="flex-1 space-y-1">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={cn(
              "w-full flex items-center gap-3 px-6 py-3 transition-all font-sans text-sm font-medium rounded-r-lg",
              activeTab === item.id
                // Active: strong white-tinted background + green inset left accent
                ? "bg-white/[0.12] text-white font-bold shadow-[inset_3px_0_0_#5E8C61]"
                // Inactive: muted white text, subtle fill on hover
                : "text-white/60 hover:text-white hover:bg-white/[0.06]"
            )}
          >
            <item.icon className="w-5 h-5 shrink-0" />
            {!isCollapsed && (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="whitespace-nowrap"
              >
                {item.label}
              </motion.span>
            )}
          </button>
        ))}
      </nav>

      <div className="mt-auto px-6 space-y-1">
        <button
          onClick={() => setActiveTab('check-in')}
          className={cn(
            "w-full bg-secondary text-white rounded font-bold text-sm mb-6 hover:bg-secondary/90 active:opacity-80 transition-all flex items-center justify-center gap-2",
            isCollapsed ? "p-3" : "py-3 px-4"
          )}
        >
          <Plus className="w-4 h-4 shrink-0" />
          {!isCollapsed && <span className="whitespace-nowrap">Quick Check-in</span>}
        </button>
        <button className="w-full flex items-center gap-3 px-4 py-2 text-white/40 hover:text-white font-sans text-sm font-medium transition-colors">
          <HelpCircle className="w-5 h-5 shrink-0" />
          {!isCollapsed && <span className="whitespace-nowrap">Support</span>}
        </button>
      </div>
    </aside>
  );
}
