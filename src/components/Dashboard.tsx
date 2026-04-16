import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Star, MousePointer2, Mail, MessageSquare, ListTodo, HardDrive } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { useData } from '../context/DataContext';
import { getDashboardSummary, DashboardSummary } from '../lib/api';

// Derive the display-label from a percentage — frontend-only presentation logic.
function getHabitStatus(pct: number): string {
  if (pct >= 90) return 'NEAR PERFECT';
  if (pct >= 70) return 'ON TRACK';
  return 'NEEDS ATTENTION';
}

// Bar color driven by the actual percentage value.
// Matches the same threshold logic used in the Insights completion bars.
// >= 70 → green  |  >= 50 → amber  |  < 50 → red
function barColor(pct: number): string {
  if (pct >= 70) return '#5E8C61';
  if (pct >= 50) return '#D4A373';
  return '#A65D5D';
}

export default function Dashboard() {
  const { landmen } = useData();

  const [data,    setData]    = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    getDashboardSummary()
      .then(d  => { if (!cancelled) { setData(d);  setLoading(false); } })
      .catch(e => { if (!cancelled) { setError(e instanceof Error ? e.message : 'Failed to load'); setLoading(false); } });
    return () => { cancelled = true; };
  }, []);

  // Map backend mix to the shape the PieChart expects
  const completionData = data ? [
    { name: 'All Habits Done',    value: data.completion_mix.done,    color: '#5E8C61' },
    { name: 'Partial Completion', value: data.completion_mix.partial, color: '#D4A373' },
    { name: 'None / Missed',      value: data.completion_mix.none,    color: '#A65D5D' },
  ] : [
    { name: 'All Habits Done',    value: 0, color: '#5E8C61' },
    { name: 'Partial Completion', value: 0, color: '#D4A373' },
    { name: 'None / Missed',      value: 0, color: '#A65D5D' },
  ];

  const streak         = data?.team_streak   ?? 0;
  const completionRate = data ? Math.round(data.completion_rate) : 0;
  const trends         = data?.habit_trends;

  const btapsStats = { percentage: trends?.btaps  ?? 0, status: getHabitStatus(trends?.btaps  ?? 0) };
  const emailStats = { percentage: trends?.email  ?? 0, status: getHabitStatus(trends?.email  ?? 0) };
  const gchatStats = { percentage: trends?.gchat  ?? 0, status: getHabitStatus(trends?.gchat  ?? 0) };
  const asanaStats = { percentage: trends?.asana  ?? 0, status: getHabitStatus(trends?.asana  ?? 0) };
  const driveStats = { percentage: trends?.drive  ?? 0, status: getHabitStatus(trends?.drive  ?? 0) };

  return (
    <div className="max-w-7xl mx-auto space-y-8 lg:space-y-12">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-end gap-4">
        <div>
          <span className="text-secondary font-bold tracking-[0.2em] text-[10px] uppercase block mb-2">Team Overview</span>
          <h1 className="text-5xl font-extrabold tracking-tight text-on-surface font-headline">Weekly Progress</h1>
        </div>
        <div className="flex gap-3">
          <span className="px-5 py-2 bg-surface-container-low text-on-surface rounded font-bold text-xs">Current View</span>
          <span className="px-5 py-2 bg-surface-container-low text-on-surface rounded font-bold text-xs">Last 7 Days</span>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-surface-container-low rounded-lg text-sm text-on-surface-variant">
          Could not load dashboard data: {error}
        </div>
      )}

      {/* Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6 lg:gap-8">
        {/* Streak Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="md:col-span-8 bg-surface-container-lowest border border-surface-container-low rounded-lg p-6 lg:p-10 relative overflow-hidden flex flex-col justify-between"
        >
          <div className="absolute top-0 right-0 p-6 opacity-10">
            <Star className="text-on-surface-variant w-[180px] h-[180px] absolute -top-10 -right-10" />
          </div>
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-8">
              <span className="w-2 h-2 rounded-full bg-secondary"></span>
              <span className="text-[10px] font-bold text-on-surface-variant tracking-widest uppercase">Active Streak</span>
            </div>
            <h2 className="text-4xl md:text-6xl lg:text-[80px] leading-tight font-black text-on-surface mb-4 font-headline">Team Streak: {streak} Days</h2>
            <p className="text-on-surface-variant max-w-lg text-lg font-medium leading-relaxed">
              The team has maintained consistent output for {streak} consecutive days. Keep the momentum building.
            </p>
          </div>
          <div className="mt-12 flex items-center gap-6">
            <div className="flex -space-x-3">
              {landmen.map((l) => (
                <img
                  key={l.id}
                  className="w-12 h-12 rounded-full border-4 border-surface-container-lowest object-cover"
                  src={l.avatar}
                  alt={l.name}
                />
              ))}
            </div>
            <span className="text-xs font-bold text-on-surface">{landmen.length} Members Active</span>
          </div>
        </motion.div>

        {/* Completion Mix Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="md:col-span-4 bg-surface-container-lowest border border-surface-container-low rounded-lg p-6 lg:p-10 flex flex-col"
        >
          <h3 className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant mb-12">Completion Mix</h3>
          <div className="flex-1 flex flex-col justify-center">
            <div className="relative h-56 w-56 mx-auto mb-10">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={completionData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={0}
                    dataKey="value"
                    startAngle={90}
                    endAngle={-270}
                  >
                    {completionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-4xl font-black text-on-surface font-headline">{completionRate}%</span>
                <span className="text-[10px] font-bold uppercase text-on-surface-variant tracking-widest">Overall</span>
              </div>
            </div>
            <div className="space-y-4">
              {completionData.map((item) => (
                <div key={item.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="w-3 h-3 rounded" style={{ backgroundColor: item.color }}></span>
                    <span className="text-sm font-medium">{item.name}</span>
                  </div>
                  <span className="text-sm font-bold">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Habit Specific Progress */}
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <h3 className="text-2xl font-extrabold text-on-surface font-headline">Habit Specific Progress</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 lg:gap-8">
          <HabitCard title="Btaps" subtitle="Digital Touchpoint Ritual" percentage={btapsStats.percentage} status={btapsStats.status} icon={MousePointer2} />
          <HabitCard title="Email" subtitle="Inbox Zero Protocol"       percentage={emailStats.percentage} status={emailStats.status} icon={Mail}          />
          <HabitCard title="Gchat" subtitle="Synchronous Comms"         percentage={gchatStats.percentage} status={gchatStats.status} icon={MessageSquare}  />
          <HabitCard title="Asana" subtitle="Task Flow Management"      percentage={asanaStats.percentage} status={asanaStats.status} icon={ListTodo}       />
          <HabitCard title="Drive" subtitle="Cloud Asset Storage"       percentage={driveStats.percentage} status={driveStats.status} icon={HardDrive}      />
        </div>
      </div>
    </div>
  );
}

function HabitCard({ title, subtitle, percentage, status, icon: Icon }: any) {
  const color = barColor(percentage);
  return (
    <motion.div
      whileHover={{ scale: 1.01 }}
      className="p-8 bg-surface-container-lowest border border-surface-container-low rounded-lg group hover:border-secondary transition-all"
    >
      <div className="flex justify-between items-start mb-6">
        <div className="flex items-center gap-5">
          <div className="p-4 bg-surface-container-low rounded-lg text-on-surface group-hover:bg-primary group-hover:text-white transition-all">
            <Icon className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-bold text-xl text-on-surface">{title}</h4>
            <p className="text-[10px] text-on-surface-variant uppercase tracking-widest font-bold">{subtitle}</p>
          </div>
        </div>
        <div className="text-right">
          <span className="text-3xl font-black text-on-surface font-headline">{percentage}%</span>
          <span
            className="text-[10px] block font-bold tracking-widest mt-1"
            style={{ color }}
          >
            {status}
          </span>
        </div>
      </div>
      <div className="h-1.5 w-full bg-surface-container-low rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 1, ease: 'easeOut' }}
          className="h-full"
          style={{ backgroundColor: color }}
        />
      </div>
    </motion.div>
  );
}
