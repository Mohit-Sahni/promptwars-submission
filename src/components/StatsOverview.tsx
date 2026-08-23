import React from 'react';
import { CheckCircle, Clock, Zap, Target, Flame, Sparkles } from 'lucide-react';
import type { Task } from '../types';
import { CircularProgress } from './CircularProgress';
import { getTodayDateString } from '../utils/storage';

interface StatsOverviewProps {
  tasks: Task[];
  focusMinutesToday: number;
  streakDays?: number;
}

export const StatsOverview: React.FC<StatsOverviewProps> = ({
  tasks,
  focusMinutesToday,
  streakDays = 4,
}) => {
  const todayStr = getTodayDateString();
  const todayTasks = tasks.filter(t => !t.dueDate || t.dueDate === todayStr);
  const todayCompleted = todayTasks.filter(t => t.completed).length;
  const todayTotal = todayTasks.length;
  const percentage = todayTotal > 0 ? Math.round((todayCompleted / todayTotal) * 100) : 0;

  const totalPending = tasks.filter(t => !t.completed).length;
  const totalCompleted = tasks.filter(t => t.completed).length;
  const urgentCount = tasks.filter(t => !t.completed && (t.priority === 'urgent' || t.priority === 'high')).length;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* 1. Today's Progress Card with Circular Progress Bar */}
      <div className="glass-card rounded-2xl p-4 sm:p-5 flex items-center justify-between border border-purple-500/20 shadow-lg shadow-purple-950/20 relative overflow-hidden group hover:border-purple-500/40 transition-all">
        <div className="absolute -right-6 -bottom-6 w-28 h-28 bg-purple-500/10 rounded-full blur-2xl group-hover:bg-purple-500/20 transition-all pointer-events-none" />
        <div className="space-y-1 z-10">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-purple-300">
            <Sparkles className="w-3.5 h-3.5 text-purple-400 animate-pulse" />
            Today's Progress
          </div>
          <div className="text-2xl font-black text-white">
            {todayCompleted} <span className="text-sm font-normal text-slate-400">/ {todayTotal} tasks</span>
          </div>
          <p className="text-xs text-slate-400">
            {percentage === 100 ? '🎉 All done today!' : `${todayTotal - todayCompleted} remaining today`}
          </p>
        </div>
        <div className="z-10 shrink-0">
          <CircularProgress percentage={percentage} size={78} strokeWidth={8} showDetails={false} />
        </div>
      </div>

      {/* 2. Pending & Completed Overview */}
      <div className="glass-card rounded-2xl p-4 sm:p-5 flex items-center justify-between border border-teal-500/20 shadow-lg shadow-teal-950/20 relative overflow-hidden group hover:border-teal-500/40 transition-all">
        <div className="absolute -right-6 -bottom-6 w-28 h-28 bg-teal-500/10 rounded-full blur-2xl group-hover:bg-teal-500/20 transition-all pointer-events-none" />
        <div className="space-y-1 z-10">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-teal-300">
            <CheckCircle className="w-3.5 h-3.5 text-teal-400" />
            Total Completed
          </div>
          <div className="text-2xl font-black text-white">
            {totalCompleted} <span className="text-sm font-normal text-slate-400">tasks</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1 text-slate-300 font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-teal-400 inline-block"></span>
              {totalPending} pending
            </span>
          </div>
        </div>
        <div className="w-12 h-12 rounded-xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-400 shadow-[0_0_15px_rgba(20,184,166,0.2)]">
          <Target className="w-6 h-6" />
        </div>
      </div>

      {/* 3. High Impact / Urgent Focus */}
      <div className="glass-card rounded-2xl p-4 sm:p-5 flex items-center justify-between border border-amber-500/20 shadow-lg shadow-amber-950/20 relative overflow-hidden group hover:border-amber-500/40 transition-all">
        <div className="absolute -right-6 -bottom-6 w-28 h-28 bg-amber-500/10 rounded-full blur-2xl group-hover:bg-amber-500/20 transition-all pointer-events-none" />
        <div className="space-y-1 z-10">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-300">
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            High Priority
          </div>
          <div className="text-2xl font-black text-white">
            {urgentCount} <span className="text-sm font-normal text-slate-400">critical</span>
          </div>
          <p className="text-xs text-slate-400">
            {urgentCount > 0 ? 'Requires primary focus' : 'No urgent bottlenecks'}
          </p>
        </div>
        <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.2)]">
          <Flame className="w-6 h-6" />
        </div>
      </div>

      {/* 4. Focus Time & Streak */}
      <div className="glass-card rounded-2xl p-4 sm:p-5 flex items-center justify-between border border-fuchsia-500/20 shadow-lg shadow-fuchsia-950/20 relative overflow-hidden group hover:border-fuchsia-500/40 transition-all">
        <div className="absolute -right-6 -bottom-6 w-28 h-28 bg-fuchsia-500/10 rounded-full blur-2xl group-hover:bg-fuchsia-500/20 transition-all pointer-events-none" />
        <div className="space-y-1 z-10">
          <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-fuchsia-300">
            <Clock className="w-3.5 h-3.5 text-fuchsia-400" />
            Deep Focus
          </div>
          <div className="text-2xl font-black text-white">
            {focusMinutesToday} <span className="text-sm font-normal text-slate-400">mins</span>
          </div>
          <p className="text-xs text-slate-400 flex items-center gap-1">
            <Flame className="w-3.5 h-3.5 text-orange-400 inline" />
            <span className="text-orange-300 font-semibold">{streakDays}-day streak!</span>
          </p>
        </div>
        <div className="w-12 h-12 rounded-xl bg-fuchsia-500/10 border border-fuchsia-500/20 flex items-center justify-center text-fuchsia-400 shadow-[0_0_15px_rgba(217,70,239,0.2)]">
          <Clock className="w-6 h-6" />
        </div>
      </div>
    </div>
  );
};
