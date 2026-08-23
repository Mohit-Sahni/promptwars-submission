import React, { useState, useEffect } from 'react';
import { X, Sparkles, Trash2, Calendar, Clock, Star } from 'lucide-react';
import type { Task, TaskPriority, TaskCategory, SubTask } from '../types';
import { getTodayDateString, getTomorrowDateString } from '../utils/storage';
import { parseNaturalLanguageTask } from '../utils/nlpParser';
import { generateSubtasksForTask } from '../utils/aiEngine';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (taskData: Partial<Task>) => void;
  initialTask?: Task | null;
}

const CATEGORIES: TaskCategory[] = ['Work', 'Personal', 'Study', 'Health', 'Finance', 'Creative', 'General'];
const PRIORITIES: { value: TaskPriority; label: string; color: string }[] = [
  { value: 'low', label: 'Low', color: 'border-teal-500/30 text-teal-300 bg-teal-500/10' },
  { value: 'medium', label: 'Medium', color: 'border-purple-500/30 text-purple-300 bg-purple-500/10' },
  { value: 'high', label: 'High', color: 'border-amber-500/30 text-amber-300 bg-amber-500/10' },
  { value: 'urgent', label: 'Urgent', color: 'border-rose-500/30 text-rose-300 bg-rose-500/10' },
];

export const TaskModal: React.FC<TaskModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialTask,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [category, setCategory] = useState<TaskCategory>('General');
  const [dueDate, setDueDate] = useState('');
  const [dueTime, setDueTime] = useState('');
  const [estimatedMinutes, setEstimatedMinutes] = useState<number>(25);
  const [subtasks, setSubtasks] = useState<SubTask[]>([]);
  const [newSubtaskInput, setNewSubtaskInput] = useState('');
  const [isTopFocus, setIsTopFocus] = useState(false);
  const [isAiBreakingDown, setIsAiBreakingDown] = useState(false);

  useEffect(() => {
    if (initialTask) {
      setTitle(initialTask.title);
      setDescription(initialTask.description || '');
      setPriority(initialTask.priority);
      setCategory(initialTask.category);
      setDueDate(initialTask.dueDate || '');
      setDueTime(initialTask.dueTime || '');
      setEstimatedMinutes(initialTask.estimatedMinutes || 25);
      setSubtasks(initialTask.subtasks || []);
      setIsTopFocus(initialTask.isTopFocus || false);
    } else {
      // Default new task
      setTitle('');
      setDescription('');
      setPriority('medium');
      setCategory('Work');
      setDueDate(getTodayDateString());
      setDueTime('17:00');
      setEstimatedMinutes(25);
      setSubtasks([]);
      setIsTopFocus(false);
    }
  }, [initialTask, isOpen]);

  if (!isOpen) return null;

  const handleTitleChange = (val: string) => {
    setTitle(val);
    // If it looks like a natural language prompt, try auto-parsing
    if (!initialTask && (val.includes('tomorrow') || val.includes('today') || val.includes('#') || val.includes('at '))) {
      const parsed = parseNaturalLanguageTask(val);
      if (parsed.priority !== 'medium') setPriority(parsed.priority);
      if (parsed.category !== 'General') setCategory(parsed.category);
      if (parsed.dueDate) setDueDate(parsed.dueDate);
      if (parsed.dueTime) setDueTime(parsed.dueTime);
    }
  };

  const handleAddSubtask = () => {
    if (!newSubtaskInput.trim()) return;
    setSubtasks([
      ...subtasks,
      {
        id: `st-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        title: newSubtaskInput.trim(),
        completed: false,
      },
    ]);
    setNewSubtaskInput('');
  };

  const handleRemoveSubtask = (id: string) => {
    setSubtasks(subtasks.filter(st => st.id !== id));
  };

  const handleAIBreakdown = () => {
    if (!title.trim()) return;
    setIsAiBreakingDown(true);
    setTimeout(() => {
      const generated = generateSubtasksForTask(title, category);
      setSubtasks([...subtasks, ...generated]);
      setIsAiBreakingDown(false);
    }, 400);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    onSave({
      title: title.trim(),
      description: description.trim() || undefined,
      priority,
      category,
      dueDate: dueDate || undefined,
      dueTime: dueTime || undefined,
      estimatedMinutes,
      subtasks,
      isTopFocus,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      <div className="w-full max-w-xl glass-card rounded-3xl border border-purple-500/30 shadow-[0_0_50px_rgba(139,92,246,0.25)] overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-slate-800 flex items-center justify-between bg-slate-900/60">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-purple-400">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">
                {initialTask ? 'Edit Task' : 'Create New Task'}
              </h2>
              <p className="text-xs text-slate-400">Organize your goals with smart AI assistance</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form Body */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 overflow-y-auto space-y-5 flex-1">
          {/* Title */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
              Task Title <span className="text-rose-400">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Finish quarterly presentation by 5pm"
              value={title}
              onChange={e => handleTitleChange(e.target.value)}
              className="w-full bg-slate-900/90 border border-slate-700/80 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
              Description / Notes
            </label>
            <textarea
              rows={2}
              placeholder="Add key context, links, or acceptance criteria..."
              value={description}
              onChange={e => setDescription(e.target.value)}
              className="w-full bg-slate-900/90 border border-slate-700/80 rounded-xl px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all resize-none"
            />
          </div>

          {/* Priority & Category Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Priority Selector */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                Priority
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {PRIORITIES.map(p => (
                  <button
                    type="button"
                    key={p.value}
                    onClick={() => setPriority(p.value)}
                    className={`py-2 px-3 rounded-xl text-xs font-bold uppercase tracking-wider border transition-all cursor-pointer ${
                      priority === p.value
                        ? p.color + ' ring-1 ring-white/20'
                        : 'border-slate-800 text-slate-400 hover:bg-slate-800/60'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Category Selector */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                Category
              </label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value as TaskCategory)}
                className="w-full bg-slate-900/90 border border-slate-700/80 rounded-xl px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-purple-500 transition-all"
              >
                {CATEGORIES.map(cat => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Date & Time Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-purple-400" /> Due Date
                </label>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => setDueDate(getTodayDateString())}
                    className="text-[10px] text-teal-400 hover:underline cursor-pointer"
                  >
                    Today
                  </button>
                  <span className="text-slate-600">|</span>
                  <button
                    type="button"
                    onClick={() => setDueDate(getTomorrowDateString())}
                    className="text-[10px] text-teal-400 hover:underline cursor-pointer"
                  >
                    Tomorrow
                  </button>
                </div>
              </div>
              <input
                type="date"
                value={dueDate}
                onChange={e => setDueDate(e.target.value)}
                className="w-full bg-slate-900/90 border border-slate-700/80 rounded-xl px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-purple-500"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-teal-400" /> Due Time
                </label>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => setDueTime('09:00')}
                    className="text-[10px] text-purple-400 hover:underline cursor-pointer"
                  >
                    9 AM
                  </button>
                  <span className="text-slate-600">|</span>
                  <button
                    type="button"
                    onClick={() => setDueTime('17:00')}
                    className="text-[10px] text-purple-400 hover:underline cursor-pointer"
                  >
                    5 PM
                  </button>
                </div>
              </div>
              <input
                type="time"
                value={dueTime}
                onChange={e => setDueTime(e.target.value)}
                className="w-full bg-slate-900/90 border border-slate-700/80 rounded-xl px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-purple-500"
              />
            </div>
          </div>

          {/* Subtasks Section with AI Breakdown */}
          <div className="border-t border-slate-800 pt-4">
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                Subtasks ({subtasks.length})
              </label>
              <button
                type="button"
                onClick={handleAIBreakdown}
                disabled={isAiBreakingDown || !title.trim()}
                className="flex items-center gap-1 text-xs font-semibold text-teal-400 hover:text-teal-300 disabled:opacity-40 cursor-pointer transition-colors"
              >
                <Sparkles className={`w-3.5 h-3.5 ${isAiBreakingDown ? 'animate-spin' : ''}`} />
                <span>{isAiBreakingDown ? 'Generating...' : 'Auto-Generate with AI'}</span>
              </button>
            </div>

            {/* Subtasks List */}
            {subtasks.length > 0 && (
              <div className="space-y-1.5 mb-3 max-h-32 overflow-y-auto">
                {subtasks.map(st => (
                  <div
                    key={st.id}
                    className="flex items-center justify-between p-2 rounded-lg bg-slate-900/60 border border-slate-800 text-xs text-slate-200"
                  >
                    <span className="truncate flex-1">{st.title}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveSubtask(st.id)}
                      className="text-slate-500 hover:text-rose-400 ml-2 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Add Subtask input */}
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Add subtask..."
                value={newSubtaskInput}
                onChange={e => setNewSubtaskInput(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddSubtask();
                  }
                }}
                className="flex-1 bg-slate-900/80 border border-slate-700/80 rounded-xl px-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-purple-500"
              />
              <button
                type="button"
                onClick={handleAddSubtask}
                className="px-3 py-1.5 rounded-xl bg-purple-600/30 text-purple-300 border border-purple-500/30 hover:bg-purple-600/50 text-xs font-semibold cursor-pointer"
              >
                Add
              </button>
            </div>
          </div>

          {/* Top Focus Toggle */}
          <div className="flex items-center justify-between p-3 rounded-xl bg-purple-950/20 border border-purple-500/20">
            <div className="flex items-center gap-2">
              <Star className={`w-4 h-4 ${isTopFocus ? 'fill-yellow-400 text-yellow-400' : 'text-slate-500'}`} />
              <span className="text-xs font-semibold text-slate-200">
                Mark as Today's Top Focus Priority
              </span>
            </div>
            <input
              type="checkbox"
              checked={isTopFocus}
              onChange={e => setIsTopFocus(e.target.checked)}
              className="w-4 h-4 accent-purple-500 rounded cursor-pointer"
            />
          </div>

          {/* Submit Buttons */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-purple-600 via-indigo-600 to-teal-500 hover:opacity-90 shadow-[0_0_20px_rgba(139,92,246,0.4)] transition-all cursor-pointer"
            >
              {initialTask ? 'Save Changes' : 'Create Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
