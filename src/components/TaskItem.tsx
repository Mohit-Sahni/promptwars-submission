import React, { useState } from 'react';
import { 
  Check, 
  Trash2, 
  Edit3, 
  Calendar, 
  Clock, 
  Tag, 
  ChevronDown, 
  ChevronUp, 
  Plus, 
  Sparkles, 
  Play, 
  Star,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import type { Task, SubTask } from '../types';
import { getTodayDateString } from '../utils/storage';
import { generateSubtasksForTask } from '../utils/aiEngine';

interface TaskItemProps {
  task: Task;
  onToggleComplete: (taskId: string) => void;
  onDelete: (taskId: string) => void;
  onEdit: (task: Task) => void;
  onToggleSubtask: (taskId: string, subtaskId: string) => void;
  onAddSubtask: (taskId: string, title: string) => void;
  onApplyAISubtasks: (taskId: string, subtasks: SubTask[]) => void;
  onStartFocus: (task: Task) => void;
  onToggleTopFocus: (taskId: string) => void;
}

export const TaskItem: React.FC<TaskItemProps> = ({
  task,
  onToggleComplete,
  onDelete,
  onEdit,
  onToggleSubtask,
  onAddSubtask,
  onApplyAISubtasks,
  onStartFocus,
  onToggleTopFocus,
}) => {
  const [expanded, setExpanded] = useState(false);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');
  const [isGeneratingSubtasks, setIsGeneratingSubtasks] = useState(false);

  const todayStr = getTodayDateString();
  const isOverdue = !task.completed && task.dueDate && task.dueDate < todayStr;
  const isDueToday = task.dueDate === todayStr;

  const totalSubtasks = task.subtasks?.length || 0;
  const completedSubtasks = task.subtasks?.filter(st => st.completed).length || 0;
  const subtaskProgress = totalSubtasks > 0 ? Math.round((completedSubtasks / totalSubtasks) * 100) : 0;

  const getPriorityStyle = (priority: string) => {
    switch (priority) {
      case 'urgent':
        return 'bg-rose-500/15 text-rose-300 border-rose-500/30 shadow-[0_0_10px_rgba(244,63,94,0.2)]';
      case 'high':
        return 'bg-amber-500/15 text-amber-300 border-amber-500/30 shadow-[0_0_10px_rgba(245,158,11,0.2)]';
      case 'medium':
        return 'bg-purple-500/15 text-purple-300 border-purple-500/30 shadow-[0_0_10px_rgba(168,85,247,0.2)]';
      case 'low':
        return 'bg-teal-500/15 text-teal-300 border-teal-500/30';
      default:
        return 'bg-slate-500/15 text-slate-300 border-slate-500/30';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'Work':
        return 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20';
      case 'Study':
        return 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20';
      case 'Health':
        return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
      case 'Finance':
        return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
      case 'Creative':
        return 'text-fuchsia-400 bg-fuchsia-500/10 border-fuchsia-500/20';
      case 'Personal':
        return 'text-teal-400 bg-teal-500/10 border-teal-500/20';
      default:
        return 'text-slate-400 bg-slate-500/10 border-slate-500/20';
    }
  };

  const handleCreateSubtask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubtaskTitle.trim()) return;
    onAddSubtask(task.id, newSubtaskTitle.trim());
    setNewSubtaskTitle('');
  };

  const handleAIBreakdown = () => {
    setIsGeneratingSubtasks(true);
    setTimeout(() => {
      const generated = generateSubtasksForTask(task.title, task.category);
      onApplyAISubtasks(task.id, generated);
      setIsGeneratingSubtasks(false);
      setExpanded(true);
    }, 450);
  };

  return (
    <div
      className={`glass-card rounded-2xl transition-all duration-300 border overflow-hidden ${
        task.completed
          ? 'opacity-60 bg-slate-900/40 border-slate-800'
          : task.isTopFocus
          ? 'border-purple-500/50 shadow-[0_0_20px_rgba(168,85,247,0.2)] bg-gradient-to-r from-purple-950/20 via-slate-900/80 to-slate-900/80'
          : 'border-slate-800/80 hover:border-purple-500/30 hover:shadow-lg'
      }`}
    >
      {/* Main Task Header Card */}
      <div className="p-4 sm:p-5 flex items-start gap-3 sm:gap-4">
        {/* Completion Checkbox */}
        <button
          onClick={() => onToggleComplete(task.id)}
          className={`mt-0.5 w-6 h-6 rounded-lg flex items-center justify-center transition-all duration-200 shrink-0 cursor-pointer ${
            task.completed
              ? 'bg-gradient-to-r from-teal-500 to-teal-400 text-slate-950 shadow-[0_0_12px_rgba(20,184,166,0.5)]'
              : 'border-2 border-slate-600 hover:border-teal-400 bg-slate-900/50'
          }`}
          title={task.completed ? 'Mark as pending' : 'Mark as completed'}
        >
          {task.completed && <Check className="w-4 h-4 stroke-[3]" />}
        </button>

        {/* Content Area */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            {/* Priority Badge */}
            <span
              className={`px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider rounded-md border ${getPriorityStyle(
                task.priority
              )}`}
            >
              {task.priority}
            </span>

            {/* Category Badge */}
            <span
              className={`px-2.5 py-0.5 text-[11px] font-medium rounded-md border flex items-center gap-1 ${getCategoryColor(
                task.category
              )}`}
            >
              <Tag className="w-2.5 h-2.5" />
              {task.category}
            </span>

            {/* Top Focus Star */}
            {task.isTopFocus && (
              <span className="px-2 py-0.5 text-[11px] font-semibold rounded-md bg-purple-500/20 text-purple-300 border border-purple-500/40 flex items-center gap-1">
                <Star className="w-2.5 h-2.5 fill-purple-400 text-purple-400" />
                Top Focus
              </span>
            )}
          </div>

          {/* Title */}
          <h3
            className={`text-base sm:text-lg font-semibold tracking-tight transition-colors ${
              task.completed ? 'line-through text-slate-500' : 'text-slate-100'
            }`}
          >
            {task.title}
          </h3>

          {/* Description */}
          {task.description && (
            <p
              className={`text-xs sm:text-sm mt-1 line-clamp-2 ${
                task.completed ? 'text-slate-600' : 'text-slate-400'
              }`}
            >
              {task.description}
            </p>
          )}

          {/* Metadata Row: Due Date, Time, Duration, Subtasks */}
          <div className="flex flex-wrap items-center gap-3 sm:gap-4 mt-3 text-xs">
            {/* Due Date */}
            {task.dueDate && (
              <div
                className={`flex items-center gap-1 font-medium px-2 py-0.5 rounded-md ${
                  isOverdue
                    ? 'text-rose-400 bg-rose-500/10 border border-rose-500/20'
                    : isDueToday
                    ? 'text-teal-300 bg-teal-500/10 border border-teal-500/20'
                    : 'text-slate-400 bg-slate-800/60 border border-slate-700/50'
                }`}
              >
                {isOverdue ? (
                  <AlertCircle className="w-3.5 h-3.5 text-rose-400" />
                ) : (
                  <Calendar className="w-3.5 h-3.5" />
                )}
                <span>
                  {isDueToday ? 'Today' : isOverdue ? `Overdue (${task.dueDate})` : task.dueDate}
                </span>
              </div>
            )}

            {/* Due Time */}
            {task.dueTime && (
              <div className="flex items-center gap-1 text-slate-400 font-medium">
                <Clock className="w-3.5 h-3.5 text-purple-400" />
                <span>{task.dueTime}</span>
              </div>
            )}

            {/* Estimated Minutes */}
            {task.estimatedMinutes && (
              <span className="text-slate-500">⏱️ {task.estimatedMinutes}m est.</span>
            )}

            {/* Subtask Counter Pill */}
            {totalSubtasks > 0 && (
              <button
                onClick={() => setExpanded(!expanded)}
                className="flex items-center gap-1 text-slate-300 hover:text-purple-300 transition-colors bg-purple-950/40 px-2 py-0.5 rounded-md border border-purple-500/20 cursor-pointer"
              >
                <CheckCircle2 className="w-3 h-3 text-purple-400" />
                <span>
                  {completedSubtasks}/{totalSubtasks} subtasks ({subtaskProgress}%)
                </span>
                {expanded ? (
                  <ChevronUp className="w-3 h-3" />
                ) : (
                  <ChevronDown className="w-3 h-3" />
                )}
              </button>
            )}
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          {/* Top Focus Toggle */}
          <button
            onClick={() => onToggleTopFocus(task.id)}
            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
              task.isTopFocus
                ? 'text-yellow-400 bg-yellow-400/10 hover:bg-yellow-400/20'
                : 'text-slate-500 hover:text-yellow-400 hover:bg-slate-800'
            }`}
            title={task.isTopFocus ? 'Remove from top focus' : 'Pin to top focus'}
          >
            <Star className={`w-4 h-4 ${task.isTopFocus ? 'fill-yellow-400' : ''}`} />
          </button>

          {/* Quick Focus Pomodoro */}
          {!task.completed && (
            <button
              onClick={() => onStartFocus(task)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-teal-300 hover:bg-teal-500/10 transition-colors cursor-pointer"
              title="Start Pomodoro Focus on this task"
            >
              <Play className="w-4 h-4" />
            </button>
          )}

          {/* AI Subtasks Breakdown Generator */}
          {!task.completed && totalSubtasks === 0 && (
            <button
              onClick={handleAIBreakdown}
              disabled={isGeneratingSubtasks}
              className="hidden sm:flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold bg-gradient-to-r from-purple-600/20 to-teal-600/20 text-purple-300 border border-purple-500/30 hover:border-purple-400 hover:bg-purple-500/20 transition-all cursor-pointer"
              title="AI auto-breakdown into subtasks"
            >
              <Sparkles className={`w-3 h-3 text-teal-400 ${isGeneratingSubtasks ? 'animate-spin' : ''}`} />
              <span>{isGeneratingSubtasks ? 'Thinking...' : 'AI Breakdown'}</span>
            </button>
          )}

          {/* Edit Button */}
          <button
            onClick={() => onEdit(task)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-purple-300 hover:bg-purple-500/10 transition-colors cursor-pointer"
            title="Edit task"
          >
            <Edit3 className="w-4 h-4" />
          </button>

          {/* Delete Button */}
          <button
            onClick={() => onDelete(task.id)}
            className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
            title="Delete task"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Subtasks Accordion Section */}
      {(expanded || (totalSubtasks > 0 && !task.completed)) && (
        <div className="px-4 sm:px-5 pb-4 pt-1 bg-slate-950/40 border-t border-slate-800/60">
          {/* Subtask Progress Bar */}
          {totalSubtasks > 0 && (
            <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden mb-3">
              <div
                className="bg-gradient-to-r from-purple-500 to-teal-400 h-full rounded-full transition-all duration-300"
                style={{ width: `${subtaskProgress}%` }}
              />
            </div>
          )}

          {/* Subtasks list */}
          <div className="space-y-1.5 mb-3">
            {task.subtasks?.map(st => (
              <div
                key={st.id}
                onClick={() => onToggleSubtask(task.id, st.id)}
                className="flex items-center gap-2.5 p-1.5 rounded-lg hover:bg-slate-800/50 cursor-pointer transition-colors group"
              >
                <div
                  className={`w-4 h-4 rounded flex items-center justify-center transition-all ${
                    st.completed
                      ? 'bg-teal-500 text-slate-950'
                      : 'border border-slate-600 group-hover:border-teal-400'
                  }`}
                >
                  {st.completed && <Check className="w-3 h-3 stroke-[3]" />}
                </div>
                <span
                  className={`text-xs sm:text-sm ${
                    st.completed ? 'line-through text-slate-500' : 'text-slate-300'
                  }`}
                >
                  {st.title}
                </span>
              </div>
            ))}
          </div>

          {/* Add Subtask Input Form */}
          <form onSubmit={handleCreateSubtask} className="flex items-center gap-2">
            <input
              type="text"
              placeholder="Add a step..."
              value={newSubtaskTitle}
              onChange={e => setNewSubtaskTitle(e.target.value)}
              className="flex-1 bg-slate-900/80 border border-slate-700/80 rounded-lg px-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-purple-500"
            />
            <button
              type="submit"
              disabled={!newSubtaskTitle.trim()}
              className="p-1.5 rounded-lg bg-purple-600/30 text-purple-300 hover:bg-purple-600/50 disabled:opacity-40 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>

            {/* Inline AI Breakdown Trigger */}
            <button
              type="button"
              onClick={handleAIBreakdown}
              disabled={isGeneratingSubtasks}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-teal-500/10 text-teal-300 border border-teal-500/20 hover:bg-teal-500/20 transition-all cursor-pointer"
            >
              <Sparkles className={`w-3 h-3 text-teal-400 ${isGeneratingSubtasks ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">AI Breakdown</span>
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
