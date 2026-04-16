import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  Brain,
  Mail,
  MessageSquare,
  ListTodo,
  HardDrive,
  Check,
  Minus,
  X,
  Sparkles,
  ChevronDown,
} from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { useData } from '../context/DataContext';
import { getLocalDateString } from '../lib/api';
import { HabitStatus } from '../types';

export default function CheckIn() {
  const { landmen, addEntry, entries } = useData();
  const [selectedLandmanId, setSelectedLandmanId] = useState(() => landmen[0]?.id ?? '');
  const [saving, setSaving] = useState(false);

  // Today's date is the only valid check-in date — not user-selectable.
  const today = getLocalDateString();

  const [selections, setSelections] = useState<Record<string, HabitStatus>>({
    btaps: 'none',
    email: 'none',
    gchat: 'none',
    asana: 'none',
    drive: 'none'
  });

  // Sync selectedLandmanId once landmen are loaded from the API
  useEffect(() => {
    if (landmen.length > 0 && !selectedLandmanId) {
      setSelectedLandmanId(landmen[0].id);
    }
  }, [landmen, selectedLandmanId]);

  // Load existing today's entry when the selected landman changes or entries refresh
  useEffect(() => {
    const existing = entries.find(e => e.landmanId === selectedLandmanId && e.date === today);
    if (existing) {
      setSelections(existing.habits);
    } else {
      setSelections({
        btaps: 'none',
        email: 'none',
        gchat: 'none',
        asana: 'none',
        drive: 'none'
      });
    }
  }, [selectedLandmanId, entries]);

  const handleSelect = (habit: string, status: HabitStatus) => {
    setSelections(prev => ({ ...prev, [habit]: status }));
  };

  const handleSave = async () => {
    if (saving) return;
    setSaving(true);
    try {
      await addEntry({
        landmanId: selectedLandmanId,
        date: today,
        habits: selections as any
      });
      alert('Check-in saved successfully!');
    } catch {
      alert('Failed to save check-in. Please check your connection and try again.');
    } finally {
      setSaving(false);
    }
  };

  const selectedLandman = landmen.find(l => l.id === selectedLandmanId) || landmen[0];
  const displayDate = new Date(today + 'T00:00:00');
  const dayName = displayDate.toLocaleDateString('en-US', { weekday: 'long' });
  const fullDate = displayDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

  return (
    <div className="max-w-5xl mx-auto space-y-12 pb-20">
      {/* Header Section */}
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-6">
          <div className="flex flex-wrap gap-4">
            <div className="relative inline-block">
              <select
                value={selectedLandmanId}
                onChange={(e) => setSelectedLandmanId(e.target.value)}
                className="appearance-none bg-surface-container-low border-none rounded-lg pl-4 pr-10 py-2 text-sm font-bold text-on-surface focus:ring-2 focus:ring-primary/20 cursor-pointer"
              >
                {landmen.map(l => (
                  <option key={l.id} value={l.id}>{l.name}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-on-surface-variant pointer-events-none" />
            </div>

          </div>

          <div>
            <h1 className="text-5xl font-extrabold tracking-tight text-on-surface mb-2 font-headline">
              {(selectedLandman?.name.split(' ')[0] ?? 'Your')}'s Check-in
            </h1>
            <div className="flex items-center gap-3">
              <span className="bg-accent-blue/20 text-on-surface px-4 py-1 rounded-full text-[10px] font-bold tracking-widest uppercase tracking-tighter">{dayName}</span>
              <span className="text-on-surface-variant font-medium text-lg">{fullDate}</span>
            </div>
          </div>
        </div>
        <div className="hidden md:block text-right">
        </div>
      </header>

      {/* Habit Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        <HabitRow
          title="Btaps"
          icon={Brain}
          selection={selections.btaps}
          onSelect={(s: HabitStatus) => handleSelect('btaps', s)}
        />

        <HabitRow
          title="Email"
          icon={Mail}
          selection={selections.email}
          onSelect={(s: HabitStatus) => handleSelect('email', s)}
        />

        <HabitRow
          title="Gchat"
          icon={MessageSquare}
          selection={selections.gchat}
          onSelect={(s: HabitStatus) => handleSelect('gchat', s)}
        />

        <HabitRow
          title="Asana"
          icon={ListTodo}
          selection={selections.asana}
          onSelect={(s: HabitStatus) => handleSelect('asana', s)}
        />

        <HabitRow
          title="Drive"
          icon={HardDrive}
          selection={selections.drive}
          onSelect={(s: HabitStatus) => handleSelect('drive', s)}
        />
      </div>

      {/* Action Area */}
      <footer className="mt-20 flex flex-col md:flex-row items-center justify-between gap-8 pt-10 border-t border-surface-container-low">
        <div className="text-center md:text-left">
          <h4 className="text-xl font-extrabold text-on-surface uppercase tracking-tight font-headline">Summary Reflection</h4>
          <p className="text-on-surface-variant text-sm mt-2 max-w-md font-medium leading-relaxed">
            Consistency is the bridge between goals and accomplishment. Review your input carefully before finalizing today's entry.
          </p>
        </div>
        <div className="flex items-center gap-4 w-full md:w-auto">
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex-1 md:flex-none px-14 py-4 bg-primary text-white font-bold text-xs uppercase tracking-widest rounded shadow-lg hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? 'Saving...' : 'Save Check-in'}
          </button>
        </div>
      </footer>

      {/* Architectural Note Overlay */}
      <div className="fixed bottom-8 right-8 hidden xl:block">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          className="bg-surface-container-lowest p-6 rounded-lg shadow-xl border border-surface-container-low w-72"
        >
          <h5 className="text-[10px] font-black tracking-[0.2em] uppercase text-on-surface-variant mb-4">Architectural Note</h5>
          <p className="text-sm leading-relaxed text-on-surface font-medium italic">"The secret of your future is hidden in your daily routine."</p>
          <div className="mt-6 flex items-center justify-between border-t border-surface-container-low pt-4">
            <span className="text-[10px] font-bold text-secondary uppercase tracking-widest">Streak: 12 Days</span>
            <Sparkles className="text-secondary w-5 h-5" />
          </div>
        </motion.div>
      </div>
    </div>
  );
}

function HabitRow({ title, icon: Icon, selection, onSelect, className }: any) {
  return (
    <section className={cn("bg-surface-container-lowest rounded-lg p-8 border border-surface-container-low shadow-sm", className)}>
      <div className="flex items-center gap-4 mb-8">
        <div className="p-3 bg-surface-container-low rounded-lg text-on-surface">
          <Icon className="w-5 h-5" />
        </div>
        <h3 className="text-2xl font-extrabold text-on-surface font-headline">{title}</h3>
      </div>
      <div className="flex items-center gap-3">
        <HabitOption
          label="Done"
          icon={Check}
          active={selection === 'done'}
          onClick={() => onSelect('done')}
          activeBg="bg-status-done"
        />
        <HabitOption
          label="Partial"
          icon={Minus}
          active={selection === 'partial'}
          onClick={() => onSelect('partial')}
          activeBg="bg-status-partial"
        />
        <HabitOption
          label="None"
          icon={X}
          active={selection === 'none'}
          onClick={() => onSelect('none')}
          activeBg="bg-status-none"
        />
      </div>
    </section>
  );
}

function HabitOption({ label, icon: Icon, active, onClick, activeBg }: any) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex-1 py-4 rounded-lg border transition-all text-center flex flex-col items-center gap-1",
        active
          ? cn(activeBg, "text-white border-transparent")
          : "border-surface-container-low hover:bg-surface-container-low"
      )}
    >
      <Icon className={cn("w-5 h-5", active ? "text-white" : "text-on-surface-variant")} />
      <span className={cn("text-[10px] font-bold uppercase tracking-widest", active ? "text-white" : "text-on-surface-variant")}>
        {label}
      </span>
    </button>
  );
}
