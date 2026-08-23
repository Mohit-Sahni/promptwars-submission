import React from 'react';
import { 
  Sparkles, 
  Zap, 
  Layers, 
  Clock, 
  Flame, 
  Target, 
  CheckCircle2, 
  Lightbulb, 
  ArrowRight,
  TrendingUp,
  BrainCircuit
} from 'lucide-react';
import type { Task } from '../types';
import { generateProductivityInsights } from '../utils/aiEngine';
import { getTodayDateString } from '../utils/storage';

interface AISuggestionPanelProps {
  tasks: Task[];
  onAutoPrioritize: () => void;
  onSelectTop3: () => void;
  onStartFocus: (task?: Task) => void;
  onRescheduleOverdue: () => void;
}

export const AISuggestionPanel: React.FC<AISuggestionPanelProps> = ({
  tasks,
  onAutoPrioritize,
  onSelectTop3,
  onStartFocus,
  onRescheduleOverdue,
}) => {
  const insights = generateProductivityInsights(tasks);
  const todayStr = getTodayDateString();

  const pendingTasks = tasks.filter(t => !t.completed);
  const completedTasks = tasks.filter(t => t.completed);
  const todayTasks = tasks.filter(t => !t.dueDate || t.dueDate === todayStr);
  const todayCompleted = todayTasks.filter(t => t.completed).length;

  // Calculate dynamic productivity score (0 - 100)
  let score = 50;
  if (todayTasks.length > 0) {
    const ratio = todayCompleted / todayTasks.length;
    score = Math.round(ratio * 70) + (completedTasks.length > 2 ? 30 : 15);
  }
  score = Math.min(100, Math.max(10, score));

  const handleAction = (actionType?: string) => {
    switch (actionType) {
      case 'auto_prioritize':
        onAutoPrioritize();
        break;
      case 'daily_top3':
        onSelectTop3();
        break;
      case 'start_pomodoro':
        const topTask = pendingTasks.find(t => t.priority === 'urgent' || t.priority === 'high') || pendingTasks[0];
        onStartFocus(topTask);
        break;
      case 'reschedule_overdue':
        onRescheduleOverdue();
        break;
      default:
        break;
    }
  };

  const renderIcon = (iconName: string) => {
    switch (iconName) {
      case 'Zap':
        return <Zap className="w-4 h-4 text-purple-400" />;
      case 'Layers':
        return <Layers className="w-4 h-4 text-cyan-400" />;
      case 'Clock':
        return <Clock className="w-4 h-4 text-rose-400" />;
      case 'Flame':
        return <Flame className="w-4 h-4 text-amber-400" />;
      case 'Sparkles':
        return <Sparkles className="w-4 h-4 text-teal-300" />;
      case 'CheckCircle2':
        return <CheckCircle2 className="w-4 h-4 text-emerald-400" />;
      case 'Target':
        return <Target className="w-4 h-4 text-purple-400" />;
      default:
        return <Lightbulb className="w-4 h-4 text-teal-400" />;
    }
  };

  return (
    <div className="space-y-4">
      {/* Productivity Score Header Card */}
      <div className="glass-card rounded-3xl p-5 border border-purple-500/25 shadow-xl shadow-purple-950/25 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-purple-600/20 to-teal-500/20 rounded-full blur-2xl pointer-events-none" />
        
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-purple-300">
              <BrainCircuit className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">AI Productivity Score</h3>
              <p className="text-[11px] text-slate-400">Real-time performance index</p>
            </div>
          </div>
          <div className="text-right">
            <span className="text-2xl font-black bg-gradient-to-r from-purple-400 via-teal-300 to-teal-400 bg-clip-text text-transparent">
              {score}
            </span>
            <span className="text-xs text-slate-400 font-medium">/100</span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-slate-900/90 h-2 rounded-full overflow-hidden p-[1px] border border-slate-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-purple-600 via-teal-400 to-teal-300 transition-all duration-700 shadow-[0_0_10px_rgba(20,184,166,0.5)]"
            style={{ width: `${score}%` }}
          />
        </div>

        <div className="flex items-center justify-between mt-2 text-[11px] text-slate-400">
          <span className="flex items-center gap-1">
            <TrendingUp className="w-3 h-3 text-teal-400" />
            {score >= 80 ? 'Optimal Flow State' : score >= 50 ? 'Steady Execution' : 'Needs Focus Warmup'}
          </span>
          <span>{pendingTasks.length} pending items</span>
        </div>
      </div>

      {/* Dynamic AI Insights Cards */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-teal-400" /> Live AI Insights & Tips
          </h4>
          <span className="text-[10px] text-teal-400 font-semibold px-2 py-0.5 rounded-full bg-teal-500/10 border border-teal-500/20">
            Auto-Updated
          </span>
        </div>

        {insights.map(insight => (
          <div
            key={insight.id}
            className={`glass-card rounded-2xl p-4 border transition-all duration-200 hover:border-purple-500/40 hover:shadow-lg ${
              insight.type === 'warning'
                ? 'border-rose-500/30 bg-rose-950/10'
                : insight.type === 'celebration'
                ? 'border-teal-500/30 bg-teal-950/10'
                : 'border-slate-800 bg-slate-900/60'
            }`}
          >
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-xl bg-slate-800/80 border border-slate-700/60 flex items-center justify-center shrink-0 mt-0.5">
                {renderIcon(insight.icon)}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <h5 className="text-xs sm:text-sm font-bold text-white truncate">
                    {insight.title}
                  </h5>
                  {insight.badgeText && (
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-md border shrink-0 ${
                        insight.type === 'warning'
                          ? 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                          : insight.type === 'celebration'
                          ? 'bg-teal-500/20 text-teal-300 border-teal-500/30'
                          : 'bg-purple-500/20 text-purple-300 border-purple-500/30'
                      }`}
                    >
                      {insight.badgeText}
                    </span>
                  )}
                </div>

                <p className="text-xs text-slate-300 leading-relaxed mb-2.5">
                  {insight.description}
                </p>

                {insight.actionLabel && (
                  <button
                    onClick={() => handleAction(insight.actionType)}
                    className="inline-flex items-center gap-1 text-xs font-bold text-teal-300 hover:text-white bg-teal-500/15 hover:bg-teal-500/30 border border-teal-500/30 px-3 py-1.5 rounded-xl transition-all cursor-pointer shadow-sm"
                  >
                    <span>{insight.actionLabel}</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 1-Click AI Boost Actions */}
      <div className="glass-card rounded-2xl p-4 border border-slate-800 space-y-2.5">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
          <Zap className="w-3.5 h-3.5 text-purple-400" /> One-Click AI Boosters
        </h4>

        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={onAutoPrioritize}
            className="p-2.5 rounded-xl bg-slate-900/80 hover:bg-purple-950/40 border border-slate-800 hover:border-purple-500/40 text-left transition-all group cursor-pointer"
          >
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-200 group-hover:text-purple-300">
              <Zap className="w-3.5 h-3.5 text-purple-400" />
              <span>Auto-Prioritize</span>
            </div>
            <p className="text-[10px] text-slate-400 mt-0.5">Sort by urgency & due dates</p>
          </button>

          <button
            onClick={onSelectTop3}
            className="p-2.5 rounded-xl bg-slate-900/80 hover:bg-amber-950/40 border border-slate-800 hover:border-amber-500/40 text-left transition-all group cursor-pointer"
          >
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-200 group-hover:text-amber-300">
              <Target className="w-3.5 h-3.5 text-amber-400" />
              <span>Daily Top 3</span>
            </div>
            <p className="text-[10px] text-slate-400 mt-0.5">Focus on 3 highest impact</p>
          </button>
        </div>
      </div>
    </div>
  );
};
