import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import type { 
  Task, 
  ChatMessage, 
  SubTask 
} from './types';
import { 
  loadTasks, 
  saveTasks, 
  loadChatMessages, 
  saveChatMessages, 
  saveFocusTimerState, 
  resetToDemoData, 
  getTodayDateString 
} from './utils/storage';
import { smartPrioritizeTasks } from './utils/aiEngine';
import { Navbar } from './components/Navbar';
import { StatsOverview } from './components/StatsOverview';
import { TaskDashboard } from './components/TaskDashboard';
import { AIChatAssistant } from './components/AIChatAssistant';
import { AISuggestionPanel } from './components/AISuggestionPanel';
import { FocusTimer } from './components/FocusTimer';
import { TaskModal } from './components/TaskModal';

export const App: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>(() => loadTasks());
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => loadChatMessages());
  const [activeTab, setActiveTab] = useState<'dashboard' | 'chat' | 'focus'>('dashboard');
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [activeFocusTask, setActiveFocusTask] = useState<Task | null>(null);
  const [focusMinutesToday, setFocusMinutesToday] = useState<number>(75);
  const [streakDays, setStreakDays] = useState<number>(4);

  // Sync tasks to localStorage
  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  // Sync chat to localStorage
  useEffect(() => {
    saveChatMessages(chatMessages);
  }, [chatMessages]);

  // Save focus minutes
  useEffect(() => {
    saveFocusTimerState({ totalFocusMinutesToday: focusMinutesToday });
  }, [focusMinutesToday]);

  // Task Completion Handler
  const handleToggleComplete = (taskId: string) => {
    const todayStr = getTodayDateString();

    setTasks(prev => {
      const updated = prev.map(t => {
        if (t.id === taskId) {
          const nextCompleted = !t.completed;
          return {
            ...t,
            completed: nextCompleted,
            completedAt: nextCompleted ? new Date().toISOString() : undefined,
          };
        }
        return t;
      });

      // Check if all today's tasks are completed
      const todayTasks = updated.filter(t => !t.dueDate || t.dueDate === todayStr);
      const allDone = todayTasks.length > 0 && todayTasks.every(t => t.completed);

      if (allDone) {
        confetti({
          particleCount: 100,
          spread: 80,
          origin: { y: 0.6 },
          colors: ['#a855f7', '#06b6d4', '#14b8a6', '#f43f5e', '#f59e0b']
        });
      } else {
        // Subtle burst for single complete
        const target = updated.find(t => t.id === taskId);
        if (target?.completed) {
          confetti({
            particleCount: 30,
            spread: 50,
            origin: { y: 0.8 },
            colors: ['#06b6d4', '#14b8a6']
          });
        }
      }

      return updated;
    });
  };

  // Delete Task
  const handleDeleteTask = (taskId: string) => {
    setTasks(prev => prev.filter(t => t.id !== taskId));
    if (activeFocusTask?.id === taskId) {
      setActiveFocusTask(null);
    }
  };

  // Add / Save Task
  const handleSaveTask = (taskData: Partial<Task>) => {
    if (editingTask) {
      // Update existing
      setTasks(prev =>
        prev.map(t =>
          t.id === editingTask.id
            ? { ...t, ...taskData }
            : t
        )
      );
      setEditingTask(null);
    } else {
      // Create new
      const newTask: Task = {
        id: `task-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        title: taskData.title || 'New Task',
        description: taskData.description,
        completed: false,
        priority: taskData.priority || 'medium',
        category: taskData.category || 'General',
        dueDate: taskData.dueDate,
        dueTime: taskData.dueTime,
        estimatedMinutes: taskData.estimatedMinutes || 25,
        subtasks: taskData.subtasks || [],
        createdAt: new Date().toISOString(),
        isTopFocus: taskData.isTopFocus || false,
      };
      setTasks(prev => [newTask, ...prev]);
    }
  };

  // Add task directly from NLP or Quick input
  const handleAddTaskDirect = (task: Task) => {
    setTasks(prev => [task, ...prev]);
  };

  // Subtask handlers
  const handleToggleSubtask = (taskId: string, subtaskId: string) => {
    setTasks(prev =>
      prev.map(t => {
        if (t.id === taskId) {
          const updatedSubtasks = (t.subtasks || []).map(st =>
            st.id === subtaskId ? { ...st, completed: !st.completed } : st
          );
          return { ...t, subtasks: updatedSubtasks };
        }
        return t;
      })
    );
  };

  const handleAddSubtask = (taskId: string, title: string) => {
    setTasks(prev =>
      prev.map(t => {
        if (t.id === taskId) {
          const newSubtask: SubTask = {
            id: `st-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
            title,
            completed: false,
          };
          return { ...t, subtasks: [...(t.subtasks || []), newSubtask] };
        }
        return t;
      })
    );
  };

  const handleApplyAISubtasks = (taskId: string, subtasks: SubTask[]) => {
    setTasks(prev =>
      prev.map(t => {
        if (t.id === taskId) {
          return { ...t, subtasks: [...(t.subtasks || []), ...subtasks] };
        }
        return t;
      })
    );
  };

  // Top focus toggle
  const handleToggleTopFocus = (taskId: string) => {
    setTasks(prev =>
      prev.map(t => (t.id === taskId ? { ...t, isTopFocus: !t.isTopFocus } : t))
    );
  };

  // Start Focus session
  const handleStartFocus = (task?: Task) => {
    if (task) {
      setActiveFocusTask(task);
    }
    setActiveTab('focus');
  };

  // Auto-prioritize action
  const handleAutoPrioritize = () => {
    setTasks(prev => smartPrioritizeTasks(prev));
    confetti({
      particleCount: 40,
      spread: 60,
      origin: { y: 0.5 },
      colors: ['#a855f7', '#06b6d4']
    });
  };

  // Select Top 3 daily focus
  const handleSelectTop3 = () => {
    setTasks(prev => {
      const sorted = smartPrioritizeTasks(prev);
      let count = 0;
      return sorted.map(t => {
        if (!t.completed && count < 3) {
          count++;
          return { ...t, isTopFocus: true };
        }
        return { ...t, isTopFocus: false };
      });
    });
  };

  // Reschedule overdue tasks to today
  const handleRescheduleOverdue = () => {
    const todayStr = getTodayDateString();
    setTasks(prev =>
      prev.map(t => {
        if (!t.completed && t.dueDate && t.dueDate < todayStr) {
          return { ...t, dueDate: todayStr };
        }
        return t;
      })
    );
  };

  // Clear completed tasks
  const handleClearCompleted = () => {
    setTasks(prev => prev.filter(t => !t.completed));
  };

  // Reset to sample hackathon demo
  const handleResetDemo = () => {
    const fresh = resetToDemoData();
    setTasks(fresh.tasks);
    setChatMessages(fresh.messages);
    setFocusMinutesToday(75);
    setStreakDays(4);
    setActiveFocusTask(null);
    confetti({
      particleCount: 50,
      spread: 70,
      origin: { y: 0.4 },
      colors: ['#a855f7', '#06b6d4', '#14b8a6']
    });
  };

  const handleFocusSessionComplete = (mins: number) => {
    setFocusMinutesToday(prev => prev + mins);
  };

  const todayStr = getTodayDateString();
  const completedTodayCount = tasks.filter(
    t => t.completed && (!t.dueDate || t.dueDate === todayStr)
  ).length;

  return (
    <div className="min-h-screen bg-[#070913] text-slate-100 flex flex-col relative selection:bg-purple-500 selection:text-white pb-16">
      {/* Background Ambient Glow Accents */}
      <div className="fixed top-0 left-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="fixed bottom-10 right-1/4 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl pointer-events-none -z-10" />

      {/* Header Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenNewTaskModal={() => {
          setEditingTask(null);
          setIsTaskModalOpen(true);
        }}
        onResetDemo={handleResetDemo}
        streakDays={streakDays}
        completedTodayCount={completedTodayCount}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        {/* Top Metric Cards (Visible across tabs for consistent context) */}
        <StatsOverview
          tasks={tasks}
          focusMinutesToday={focusMinutesToday}
          streakDays={streakDays}
        />

        {/* Dynamic Tab Views */}
        {activeTab === 'dashboard' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left 7 Columns: Main Task Dashboard */}
            <div className="lg:col-span-7 space-y-6">
              <TaskDashboard
                tasks={tasks}
                onToggleComplete={handleToggleComplete}
                onDeleteTask={handleDeleteTask}
                onEditTask={task => {
                  setEditingTask(task);
                  setIsTaskModalOpen(true);
                }}
                onOpenNewTaskModal={() => {
                  setEditingTask(null);
                  setIsTaskModalOpen(true);
                }}
                onToggleSubtask={handleToggleSubtask}
                onAddSubtask={handleAddSubtask}
                onApplyAISubtasks={handleApplyAISubtasks}
                onStartFocus={handleStartFocus}
                onToggleTopFocus={handleToggleTopFocus}
                onAddTaskDirect={handleAddTaskDirect}
              />
            </div>

            {/* Right 5 Columns: AI Suggestion Panel & Mini Focus Timer */}
            <div className="lg:col-span-5 space-y-6">
              {/* Dynamic AI Productivity Insights Panel */}
              <AISuggestionPanel
                tasks={tasks}
                onAutoPrioritize={handleAutoPrioritize}
                onSelectTop3={handleSelectTop3}
                onStartFocus={handleStartFocus}
                onRescheduleOverdue={handleRescheduleOverdue}
              />

              {/* Integrated Focus Timer Widget */}
              <FocusTimer
                activeTask={activeFocusTask}
                onClearActiveTask={() => setActiveFocusTask(null)}
                onSessionComplete={handleFocusSessionComplete}
              />
            </div>
          </div>
        )}

        {activeTab === 'chat' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left 7 Columns: Full Conversational AI Chat */}
            <div className="lg:col-span-7">
              <AIChatAssistant
                messages={chatMessages}
                onSendMessage={msg => setChatMessages(prev => [...prev, msg])}
                onAddTask={handleAddTaskDirect}
                tasks={tasks}
                onStartFocus={handleStartFocus}
                onApplyAISubtasks={handleApplyAISubtasks}
                onClearCompletedTasks={handleClearCompleted}
                onAutoPrioritize={handleAutoPrioritize}
              />
            </div>

            {/* Right 5 Columns: Live Task Snapshot & Dynamic AI Insights */}
            <div className="lg:col-span-5 space-y-6">
              <AISuggestionPanel
                tasks={tasks}
                onAutoPrioritize={handleAutoPrioritize}
                onSelectTop3={handleSelectTop3}
                onStartFocus={handleStartFocus}
                onRescheduleOverdue={handleRescheduleOverdue}
              />
            </div>
          </div>
        )}

        {activeTab === 'focus' && (
          <div className="max-w-2xl mx-auto space-y-6">
            <FocusTimer
              activeTask={activeFocusTask}
              onClearActiveTask={() => setActiveFocusTask(null)}
              onSessionComplete={handleFocusSessionComplete}
            />

            {/* Active Task Breakdown for Deep Work */}
            {activeFocusTask && (
              <div className="glass-card rounded-3xl p-5 sm:p-6 border border-purple-500/25 shadow-xl space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-purple-300">
                    Active Sprint Deliverable
                  </h3>
                  <span className="text-xs font-bold px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30">
                    {activeFocusTask.priority.toUpperCase()}
                  </span>
                </div>

                <div className="space-y-1">
                  <h4 className="text-lg font-bold text-white">{activeFocusTask.title}</h4>
                  {activeFocusTask.description && (
                    <p className="text-xs text-slate-400">{activeFocusTask.description}</p>
                  )}
                </div>

                {/* Subtask checklist during focus sprint */}
                {activeFocusTask.subtasks && activeFocusTask.subtasks.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-slate-800">
                    <span className="text-xs font-semibold text-slate-300">Sprint Steps:</span>
                    {activeFocusTask.subtasks.map(st => (
                      <div
                        key={st.id}
                        onClick={() => handleToggleSubtask(activeFocusTask.id, st.id)}
                        className="flex items-center gap-2 p-2 rounded-xl bg-slate-900/60 hover:bg-slate-800/80 cursor-pointer transition-colors"
                      >
                        <div
                          className={`w-4 h-4 rounded flex items-center justify-center transition-all ${
                            st.completed
                              ? 'bg-teal-500 text-slate-950 font-bold'
                              : 'border border-slate-600'
                          }`}
                        >
                          {st.completed && '✓'}
                        </div>
                        <span
                          className={`text-xs ${
                            st.completed ? 'line-through text-slate-500' : 'text-slate-200'
                          }`}
                        >
                          {st.title}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Add / Edit Task Modal */}
      <TaskModal
        isOpen={isTaskModalOpen}
        onClose={() => {
          setIsTaskModalOpen(false);
          setEditingTask(null);
        }}
        onSave={handleSaveTask}
        initialTask={editingTask}
      />
    </div>
  );
};

export default App;
