import React, { useState } from 'react';
import { 
  Plus, 
  Search, 
  Sparkles, 
  ArrowUpDown, 
  ListTodo, 
  Star 
} from 'lucide-react';
import confetti from 'canvas-confetti';
import type { Task, TaskCategory, SubTask } from '../types';
import { TaskItem } from './TaskItem';
import { createTaskFromNLP } from '../utils/nlpParser';

interface TaskDashboardProps {
  tasks: Task[];
  onToggleComplete: (taskId: string) => void;
  onDeleteTask: (taskId: string) => void;
  onEditTask: (task: Task) => void;
  onOpenNewTaskModal: () => void;
  onToggleSubtask: (taskId: string, subtaskId: string) => void;
  onAddSubtask: (taskId: string, title: string) => void;
  onApplyAISubtasks: (taskId: string, subtasks: SubTask[]) => void;
  onStartFocus: (task: Task) => void;
  onToggleTopFocus: (taskId: string) => void;
  onAddTaskDirect: (task: Task) => void;
}

const CATEGORIES: (TaskCategory | 'All')[] = ['All', 'Work', 'Personal', 'Study', 'Health', 'Finance', 'Creative'];

export const TaskDashboard: React.FC<TaskDashboardProps> = ({
  tasks,
  onToggleComplete,
  onDeleteTask,
  onEditTask,
  onOpenNewTaskModal,
  onToggleSubtask,
  onAddSubtask,
  onApplyAISubtasks,
  onStartFocus,
  onToggleTopFocus,
  onAddTaskDirect,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<TaskCategory | 'All'>('All');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'completed' | 'topFocus'>('all');
  const [sortBy, setSortBy] = useState<'priority' | 'dueDate' | 'newest'>('priority');
  const [quickInput, setQuickInput] = useState('');

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickInput.trim()) return;

    const newTask = createTaskFromNLP(quickInput.trim());
    onAddTaskDirect(newTask);
    setQuickInput('');

    // Trigger subtle confetti burst
    confetti({
      particleCount: 35,
      spread: 60,
      origin: { y: 0.8 },
      colors: ['#a855f7', '#06b6d4', '#14b8a6']
    });
  };

  // Filter tasks
  const filteredTasks = tasks.filter(task => {
    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = task.title.toLowerCase().includes(q);
      const matchDesc = task.description?.toLowerCase().includes(q) || false;
      const matchCategory = task.category.toLowerCase().includes(q);
      if (!matchTitle && !matchDesc && !matchCategory) return false;
    }

    // Category filter
    if (selectedCategory !== 'All' && task.category !== selectedCategory) {
      return false;
    }

    // Status filter
    if (statusFilter === 'active' && task.completed) return false;
    if (statusFilter === 'completed' && !task.completed) return false;
    if (statusFilter === 'topFocus' && !task.isTopFocus) return false;

    return true;
  });

  // Sort tasks
  const sortedTasks = [...filteredTasks].sort((a, b) => {
    // Pending always before completed
    if (a.completed !== b.completed) {
      return a.completed ? 1 : -1;
    }

    if (sortBy === 'priority') {
      const weight: Record<string, number> = { urgent: 4, high: 3, medium: 2, low: 1 };
      const diff = (weight[b.priority] || 2) - (weight[a.priority] || 2);
      if (diff !== 0) return diff;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }

    if (sortBy === 'dueDate') {
      if (a.dueDate && b.dueDate) {
        return a.dueDate.localeCompare(b.dueDate);
      }
      return a.dueDate ? -1 : 1;
    }

    // Newest
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  const pendingCount = tasks.filter(t => !t.completed).length;
  const completedCount = tasks.filter(t => t.completed).length;

  return (
    <div className="space-y-5">
      {/* Quick Add Bar & New Task Button */}
      <div className="glass-card rounded-2xl p-3 sm:p-4 border border-purple-500/20 shadow-lg shadow-purple-950/20">
        <form onSubmit={handleQuickAdd} className="flex items-center gap-2">
          <div className="relative flex-1">
            <Sparkles className="w-4 h-4 text-purple-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder='Type anything (e.g. "Draft PRD tomorrow at 3pm #work high priority")...'
              value={quickInput}
              onChange={e => setQuickInput(e.target.value)}
              className="w-full bg-slate-900/90 border border-slate-700/80 rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all"
            />
          </div>

          <button
            type="submit"
            disabled={!quickInput.trim()}
            className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-teal-500 hover:opacity-95 text-white text-xs sm:text-sm font-bold shadow-[0_0_15px_rgba(139,92,246,0.3)] transition-all disabled:opacity-40 cursor-pointer shrink-0"
          >
            <Sparkles className="w-4 h-4" />
            <span>AI Quick Add</span>
          </button>

          <button
            type="button"
            onClick={onOpenNewTaskModal}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs sm:text-sm font-semibold transition-all cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4 text-teal-400" />
            <span>Custom Task</span>
          </button>
        </form>
      </div>

      {/* Filter and Control Bar */}
      <div className="space-y-3">
        {/* Status Pills & Search */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          {/* Status Tabs */}
          <div className="flex items-center p-1 rounded-xl bg-slate-900/80 border border-slate-800 self-start sm:self-auto overflow-x-auto max-w-full">
            <button
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                statusFilter === 'all'
                  ? 'bg-purple-600/30 text-purple-300 border border-purple-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              All ({tasks.length})
            </button>
            <button
              onClick={() => setStatusFilter('active')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                statusFilter === 'active'
                  ? 'bg-purple-600/30 text-purple-300 border border-purple-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Active ({pendingCount})
            </button>
            <button
              onClick={() => setStatusFilter('completed')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                statusFilter === 'completed'
                  ? 'bg-teal-600/30 text-teal-300 border border-teal-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Done ({completedCount})
            </button>
            <button
              onClick={() => setStatusFilter('topFocus')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1 ${
                statusFilter === 'topFocus'
                  ? 'bg-amber-600/30 text-amber-300 border border-amber-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
              <span>Top Focus</span>
            </button>
          </div>

          {/* Search & Sort Controls */}
          <div className="flex items-center gap-2">
            {/* Search Input */}
            <div className="relative flex-1 sm:w-48">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search tasks..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full bg-slate-900/80 border border-slate-800 rounded-xl pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-purple-500"
              />
            </div>

            {/* Sort Selector */}
            <div className="flex items-center bg-slate-900/80 border border-slate-800 rounded-xl px-2 py-1.5">
              <ArrowUpDown className="w-3.5 h-3.5 text-purple-400 mr-1.5" />
              <select
                value={sortBy}
                onChange={e => setSortBy(e.target.value as any)}
                className="bg-transparent text-xs text-slate-300 focus:outline-none cursor-pointer"
              >
                <option value="priority" className="bg-slate-900 text-slate-200">
                  Priority
                </option>
                <option value="dueDate" className="bg-slate-900 text-slate-200">
                  Due Date
                </option>
                <option value="newest" className="bg-slate-900 text-slate-200">
                  Newest
                </option>
              </select>
            </div>
          </div>
        </div>

        {/* Category Filter Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-gradient-to-r from-purple-600/40 to-teal-600/40 text-teal-200 border border-teal-500/40 shadow-sm'
                  : 'bg-slate-900/60 text-slate-400 hover:text-slate-300 border border-slate-800/80 hover:border-slate-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Task List Render */}
      <div className="space-y-3">
        {sortedTasks.length === 0 ? (
          <div className="glass-card rounded-2xl p-10 text-center border border-slate-800/80 space-y-3">
            <div className="w-14 h-14 rounded-2xl bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center mx-auto">
              <ListTodo className="w-7 h-7" />
            </div>
            <h3 className="text-base font-bold text-slate-200">No tasks found</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              {searchQuery || selectedCategory !== 'All' || statusFilter !== 'all'
                ? 'Try adjusting your filters or search query.'
                : 'Your todo list is clean! Use the quick input bar above or chat with NovaMind AI to add your goals.'}
            </p>
            <button
              onClick={onOpenNewTaskModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-600/30 text-purple-300 border border-purple-500/40 text-xs font-semibold hover:bg-purple-600/50 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create First Task</span>
            </button>
          </div>
        ) : (
          sortedTasks.map(task => (
            <TaskItem
              key={task.id}
              task={task}
              onToggleComplete={onToggleComplete}
              onDelete={onDeleteTask}
              onEdit={onEditTask}
              onToggleSubtask={onToggleSubtask}
              onAddSubtask={onAddSubtask}
              onApplyAISubtasks={onApplyAISubtasks}
              onStartFocus={onStartFocus}
              onToggleTopFocus={onToggleTopFocus}
            />
          ))
        )}
      </div>
    </div>
  );
};
