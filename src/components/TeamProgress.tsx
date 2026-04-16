import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Check, Minus, X, Calendar as CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { getTeamProgress, TeamProgressData } from '../lib/api';
import { getLocalDateString } from '../lib/api';

// ---------------------------------------------------------------------------
// Status cell
// Distinguishes four states:
//   'done'    → green  + check icon
//   'partial' → yellow + minus icon
//   'none'    → red    + X icon    (user explicitly saved None)
//   null      → neutral gray, no icon (no check-in submitted)
// ---------------------------------------------------------------------------
function StatusCell({ status }: { status: string | null }) {
  return (
    <div
      className={cn(
        'aspect-square rounded flex items-center justify-center transition-all',
        status === 'done'    && 'bg-status-done',
        status === 'partial' && 'bg-status-partial',
        status === 'none'    && 'bg-status-none',
        status === null      && 'bg-surface-container',
      )}
    >
      {status === 'done'    && <Check className="w-3 h-3 text-white" />}
      {status === 'partial' && <Minus className="w-3 h-3 text-white" />}
      {status === 'none'    && <X    className="w-3 h-3 text-white" />}
    </div>
  );
}

const HABIT_KEYS = ['btaps', 'email', 'gchat', 'asana', 'drive'] as const;

export default function TeamProgress() {
  const [activeHabitFilter, setActiveHabitFilter] = useState('ALL HABITS');

  // Default start = today - 6 days (same rolling-7-day window as before)
  const [startDate, setStartDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 6);
    return getLocalDateString(d);
  });

  const [data,    setData]    = useState<TeamProgressData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState<string | null>(null);

  // Derive end date from startDate (always a 7-day window)
  const endDate = (() => {
    const d = new Date(startDate + 'T00:00:00');
    d.setDate(d.getDate() + 6);
    return getLocalDateString(d);
  })();

  // Re-fetch whenever the date window changes
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    getTeamProgress({ start_date: startDate, end_date: endDate })
      .then(d  => { if (!cancelled) { setData(d);  setLoading(false); } })
      .catch(e => { if (!cancelled) { setError(e instanceof Error ? e.message : 'Failed to load'); setLoading(false); } });
    return () => { cancelled = true; };
  }, [startDate]);

  const handlePrevWeek = () => {
    const d = new Date(startDate + 'T00:00:00');
    d.setDate(d.getDate() - 7);
    setStartDate(getLocalDateString(d));
  };

  const handleNextWeek = () => {
    const d = new Date(startDate + 'T00:00:00');
    d.setDate(d.getDate() + 7);
    setStartDate(getLocalDateString(d));
  };

  // Column headers — derived from startDate so they render immediately without waiting for API
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(startDate + 'T00:00:00');
    d.setDate(d.getDate() + i);
    return {
      label:    d.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase(),
      date:     d.getDate().toString(),
      fullDate: getLocalDateString(d),
    };
  });

  const teamVelocity = data ? Math.round(data.team_velocity) : 0;

  const habitsToShow: string[] = activeHabitFilter === 'ALL HABITS'
    ? [...HABIT_KEYS]
    : [activeHabitFilter.toLowerCase()];

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-20">
      {/* Filters & Legend */}
      <section className="flex flex-wrap items-end justify-between gap-6">
        <div className="space-y-4">
          <p className="text-[10px] font-bold uppercase tracking-widest text-on-surface">Filter by Active Habit</p>
          <div className="flex flex-wrap gap-2">
            {['ALL HABITS', 'BTAPS', 'EMAIL', 'GCHAT', 'ASANA', 'DRIVE'].map((habit) => (
              <button
                key={habit}
                onClick={() => setActiveHabitFilter(habit)}
                className={cn(
                  'px-5 py-2 text-xs font-bold rounded-full transition-all',
                  activeHabitFilter === habit
                    ? 'bg-primary text-white shadow-sm'
                    : 'bg-surface-container-low text-on-surface hover:bg-surface-container hover:text-on-surface',
                )}
              >
                {habit}
              </button>
            ))}
          </div>
        </div>

        {/* Date navigator */}
        <div className="flex items-center gap-4 bg-surface-container-low p-2 rounded-lg">
          <button onClick={handlePrevWeek} className="p-2 hover:bg-surface-container-lowest rounded transition-colors">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-2 px-2">
            <CalendarIcon className="w-4 h-4 text-on-surface-variant" />
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="bg-transparent border-none text-xs font-bold text-on-surface focus:ring-0 cursor-pointer outline-none"
            />
          </div>
          <button onClick={handleNextWeek} className="p-2 hover:bg-surface-container-lowest rounded transition-colors">
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Legend — includes the neutral "Missing" state */}
        <div className="bg-surface-container-lowest border border-surface-container-low p-4 rounded-lg flex items-center gap-8">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-sm bg-status-done"></div>
            <span className="text-xs font-medium text-on-surface-variant uppercase">Done</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-sm bg-status-partial"></div>
            <span className="text-xs font-medium text-on-surface-variant uppercase">Partial</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-sm bg-status-none"></div>
            <span className="text-xs font-medium text-on-surface-variant uppercase">None</span>
          </div>
        </div>
      </section>

      {error && (
        <div className="p-4 bg-surface-container-low rounded-lg text-sm text-on-surface-variant">
          Could not load team progress: {error}
        </div>
      )}

      {/* Grid Header */}
      <div className="grid grid-cols-[260px_1fr] gap-6 px-4">
        <div></div>
        <div className="grid grid-cols-7 gap-4">
          {days.map((day) => (
            <div key={day.fullDate} className="text-center">
              <p className="text-[10px] font-bold tracking-widest text-on-surface-variant">{day.label}</p>
              <p className="text-lg font-headline font-bold mt-1 text-on-surface">{day.date}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Team Rows — driven by backend grid */}
      <div className="space-y-4">
        {(data?.grid ?? []).map((row, idx) => (
          <motion.div
            key={row.landman.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="grid grid-cols-[260px_1fr] gap-6 items-center bg-surface-container-lowest p-5 rounded-lg border border-surface-container-low shadow-sm hover:border-accent-blue/30 transition-all"
          >
            {/* Landman info */}
            <div className="flex items-center gap-4">
              <img alt={row.landman.name} className="w-12 h-12 rounded-lg object-cover" src={row.landman.avatar} />
              <div>
                <h3 className="font-headline font-bold text-on-surface">{row.landman.name}</h3>
                <p className="text-[10px] uppercase font-bold text-on-surface-variant">
                  {row.landman.id === 'lina' ? 'Team Lead' : 'Data Analyst-Landman Associate'}
                </p>
              </div>
            </div>

            {/* Habit cells for each day */}
            <div className="grid grid-cols-7 gap-4">
              {row.days.map((dayData) => (
                <div
                  key={dayData.date}
                  className={cn(
                    'grid gap-1',
                    habitsToShow.length === 1 ? 'grid-cols-1' : 'grid-cols-3',
                  )}
                >
                  {habitsToShow.map((hKey) => {
                    // habits === null  → no check-in submitted (missing)
                    // habits !== null  → check-in exists; value may still be 'none'
                    const status: string | null = dayData.habits
                      ? dayData.habits[hKey as keyof typeof dayData.habits]
                      : null;
                    return (
                      <React.Fragment key={hKey}>
                        <StatusCell status={status} />
                      </React.Fragment>
                    );
                  })}
                </div>
              ))}
            </div>
          </motion.div>
        ))}

        {/* Skeleton rows while loading (keeps layout stable) */}
        {loading && (data?.grid ?? []).length === 0 && (
          Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="grid grid-cols-[260px_1fr] gap-6 items-center bg-surface-container-lowest p-5 rounded-lg border border-surface-container-low opacity-40 animate-pulse"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-lg bg-surface-container"></div>
                <div className="space-y-2">
                  <div className="h-3 w-24 bg-surface-container rounded"></div>
                  <div className="h-2 w-16 bg-surface-container rounded"></div>
                </div>
              </div>
              <div className="grid grid-cols-7 gap-4">
                {Array.from({ length: 7 }).map((_, d) => (
                  <div key={d} className={cn('grid gap-1', habitsToShow.length === 1 ? 'grid-cols-1' : 'grid-cols-3')}>
                    {habitsToShow.map((k) => (
                      <div key={k} className="aspect-square rounded bg-surface-container"></div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Insights Row */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-8">
        <InsightCard
          title="Team Velocity"
          value={`${teamVelocity}%`}
          description="Average completion across selected habits for this date range."
        />
        <InsightCard
          title="Active Members"
          value={(data?.grid.length ?? 0).toString()}
          description="Total landmen currently tracked in the Wildcatters team."
        />
        <InsightCard
          title="Data Integrity"
          value="Live"
          description="Metrics are calculated in real-time from the check-in database."
        />
      </section>
    </div>
  );
}

function InsightCard({ title, value, description }: { title: string; value: string; description: string }) {
  return (
    <div className="bg-surface-container-lowest border border-surface-container-low p-6 rounded-lg space-y-3">
      <p className="text-[10px] font-bold text-secondary tracking-widest uppercase">{title}</p>
      <p className="text-4xl font-headline font-extrabold text-on-surface">{value}</p>
      <p className="text-xs text-on-surface-variant leading-relaxed">{description}</p>
    </div>
  );
}
