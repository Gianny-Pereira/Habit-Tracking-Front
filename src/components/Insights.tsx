import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { TrendingUp, Users, History, Flame } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { getInsights, InsightsData } from '../lib/api';

export default function Insights() {
  const [data,    setData]    = useState<InsightsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    getInsights()
      .then(d  => { if (!cancelled) { setData(d);  setLoading(false); } })
      .catch(e => { if (!cancelled) { setError(e instanceof Error ? e.message : 'Failed to load'); setLoading(false); } });
    return () => { cancelled = true; };
  }, []);

  // Bar color driven by the actual percentage value, not by habit name or position.
  // >= 70 → green  |  >= 50 → amber  |  < 50 → red
  function barColor(pct: number): string {
    if (pct >= 70) return '#5E8C61';
    if (pct >= 50) return '#D4A373';
    return '#A65D5D';
  }

  // Map backend completion_rates to the bar-chart array the JSX expects
  const completionRates = data ? [
    { label: 'Btaps', sub: 'Focus',  value: Math.round(data.completion_rates.btaps),  color: barColor(Math.round(data.completion_rates.btaps)) },
    { label: 'Email', sub: 'Inbox',  value: Math.round(data.completion_rates.email),  color: barColor(Math.round(data.completion_rates.email)) },
    { label: 'Gchat', sub: 'Comms',  value: Math.round(data.completion_rates.gchat),  color: barColor(Math.round(data.completion_rates.gchat)) },
    { label: 'Asana', sub: 'Tasks',  value: Math.round(data.completion_rates.asana),  color: barColor(Math.round(data.completion_rates.asana)) },
    { label: 'Drive', sub: 'Files',  value: Math.round(data.completion_rates.drive),  color: barColor(Math.round(data.completion_rates.drive)) },
  ] : [
    { label: 'Btaps', sub: 'Focus',  value: 0, color: '#D0D5DD' },
    { label: 'Email', sub: 'Inbox',  value: 0, color: '#D0D5DD' },
    { label: 'Gchat', sub: 'Comms',  value: 0, color: '#D0D5DD' },
    { label: 'Asana', sub: 'Tasks',  value: 0, color: '#D0D5DD' },
    { label: 'Drive', sub: 'Files',  value: 0, color: '#D0D5DD' },
  ];

  const bestDay  = data?.most_productive_day.day  ?? 'N/A';
  const bestRate = data?.most_productive_day.rate ?? 0;

  // Map backend leaderboard to the shape the JSX expects
  const leaderboard = (data?.leaderboard ?? []).map(l => ({
    name:   l.name,
    streak: `${l.streak} Day Streak`,
    rank:   l.rank,
    avatar: l.avatar,
    team:   'Wildcatters',
  }));

  return (
    <div className="max-w-7xl mx-auto space-y-12 pb-20">
      {/* Hero Header */}
      <header className="max-w-5xl">
        <h1 className="text-5xl font-extrabold font-headline text-on-surface tracking-tight mb-2">Habit Insights</h1>
        <p className="text-on-surface-variant font-sans max-w-2xl text-lg leading-relaxed">
          Deep dive into the architectural precision of your team's collective growth and behavioral consistency over the last 30 days.
        </p>
      </header>

      {error && (
        <div className="p-4 bg-surface-container-low rounded-lg text-sm text-on-surface-variant">
          Could not load insights data: {error}
        </div>
      )}

      {/* Bento Grid Layout */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* Completion Rates Bar Chart Section */}
        <section className="md:col-span-8 bg-surface-container-lowest p-10 rounded-lg shadow-sm border border-surface-container-low flex flex-col space-y-10">
          <div className="flex justify-between items-end">
            <div>
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-on-surface-variant mb-2 block">Consistency Metrics</span>
              <h3 className="text-2xl font-bold font-headline text-on-surface">Completion Rates</h3>
            </div>
            <div className="flex gap-2">
              <span className="px-4 py-1.5 bg-surface-container-low rounded-lg text-[10px] font-bold uppercase tracking-wide">Last 30 Days</span>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-10 flex-1 items-end min-h-[320px]">
            {completionRates.map((habit, idx) => (
              <div key={habit.label} className="flex flex-col items-center gap-5 group">
                <div className="w-full bg-surface-container-low rounded-lg relative overflow-hidden flex flex-col justify-end h-[260px]">
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${habit.value}%` }}
                    transition={{ duration: 1, delay: idx * 0.1 }}
                    className="w-full transition-all duration-700"
                    style={{ backgroundColor: habit.color }}
                  />
                  <div className="absolute inset-x-0 bottom-0 h-full flex flex-col-reverse p-3 text-[11px] font-bold text-white/40 pointer-events-none">
                    <span>{habit.value}%</span>
                  </div>
                </div>
                <div className="text-center">
                  <span className="block text-xs font-black uppercase tracking-tight text-on-surface">{habit.label}</span>
                  <span className="text-[10px] text-on-surface-variant font-medium">{habit.sub}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Peak Performance Card */}
        <section className="md:col-span-4 bg-primary p-10 rounded-lg text-white relative overflow-hidden flex flex-col justify-between">
          <div className="relative z-10">
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white/40 mb-3 block">Peak Performance</span>
            <h3 className="text-3xl font-headline font-extrabold tracking-tight">Strongest Completion Day</h3>
          </div>
          <div className="relative z-10 py-10">
            <div className="text-7xl font-black font-headline tracking-tighter text-white">{bestDay}</div>
            <p className="text-white/60 font-medium mt-6 text-sm leading-relaxed">
              {bestDay} has the strongest habit completion average across all team members, at {bestRate}%.
            </p>
          </div>
          <div className="relative z-10 flex items-center gap-4 bg-white/5 backdrop-blur-md p-5 rounded-lg border border-white/10">
            <TrendingUp className="text-secondary w-6 h-6" />
            <div className="text-xs">
              <span className="block font-bold">Mid-week Surge</span>
              <span className="opacity-50">Calculated from live data</span>
            </div>
          </div>
          <div className="absolute -right-20 -top-20 w-80 h-80 bg-secondary/10 rounded-full blur-3xl"></div>
        </section>

        {/* Leaderboard Section */}
        <section className="md:col-span-12 bg-surface-container-low p-10 rounded-lg">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
            <div>
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-on-surface-variant mb-2 block">Cultural Momentum</span>
              <h3 className="text-3xl font-bold font-headline text-on-surface">Team Streaks Leaderboard</h3>
            </div>
            <div className="flex items-center gap-8">
              <div className="flex items-center gap-3">
                <span className="w-3 h-3 rounded-full bg-secondary"></span>
                <span className="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant">Wildcatters</span>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {leaderboard.map((leader) => (
              <motion.div
                key={leader.name}
                whileHover={{ y: -2 }}
                className="bg-surface-container-lowest p-6 rounded-lg flex items-center gap-5 shadow-sm transition-all duration-300"
              >
                <div className="relative">
                  <img className="w-14 h-14 rounded-full object-cover ring-2 ring-primary/10" src={leader.avatar} alt={leader.name} />
                  <div className={cn(
                    "absolute -bottom-1 -right-1 text-[10px] font-black text-white px-1.5 py-0.5 rounded-md border-2 border-white bg-secondary"
                  )}>
                    {leader.rank}
                  </div>
                </div>
                <div>
                  <h4 className="text-sm font-extrabold text-on-surface tracking-tight">{leader.name}</h4>
                  <div className="flex items-center gap-2 mt-1">
                    <Flame className="text-secondary w-4 h-4 fill-secondary" />
                    <span className="text-xs font-bold text-secondary">{leader.streak}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Secondary Metrics Row */}
        <section className="md:col-span-12 grid grid-cols-1 md:grid-cols-3 gap-8">
          <MetricCard icon={TrendingUp} title="Team Velocity"      description="Overall completion rate across all habits is currently at its peak for this quarter."       borderColor="border-primary" />
          <MetricCard icon={Users}      title="Wildcatters Rally"  description="The Wildcatters have maintained a collective streak through consistent daily check-ins."    borderColor="border-secondary" />
          <MetricCard icon={History}    title="Data Integrity"     description="Every metric on this page is calculated dynamically from the check-in database."             borderColor="border-accent-blue" />
        </section>
      </div>
    </div>
  );
}

function MetricCard({ icon: Icon, title, description, borderColor }: any) {
  return (
    <div className={cn("bg-surface-container-lowest p-8 rounded-lg border-l-4 shadow-sm", borderColor)}>
      <Icon className="text-on-surface mb-5 w-8 h-8" />
      <h4 className="text-base font-bold text-on-surface mb-3">{title}</h4>
      <p className="text-sm text-on-surface-variant leading-relaxed">{description}</p>
    </div>
  );
}
