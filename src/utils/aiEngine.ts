import type { Task, AIInsight, SubTask } from '../types';

export function generateProductivityInsights(tasks: Task[]): AIInsight[] {
  const insights: AIInsight[] = [];
  const todayStr = new Date().toISOString().split('T')[0];
  
  const pendingTasks = tasks.filter(t => !t.completed);
  const totalTasks = tasks.length;
  
  const todayTasks = tasks.filter(t => !t.dueDate || t.dueDate === todayStr);
  const todayCompleted = todayTasks.filter(t => t.completed).length;
  const todayTotal = todayTasks.length;
  const completionRate = todayTotal > 0 ? Math.round((todayCompleted / todayTotal) * 100) : 0;

  const urgentTasks = pendingTasks.filter(t => t.priority === 'urgent' || t.priority === 'high');
  const overdueTasks = pendingTasks.filter(t => t.dueDate && t.dueDate < todayStr);

  // 1. High Cognitive Load / Task Volume Insight
  if (pendingTasks.length >= 6) {
    insights.push({
      id: 'high-load',
      type: 'warning',
      title: 'Cognitive Load Alert',
      description: `You have ${pendingTasks.length} pending tasks. High task volume can cause decision fatigue. Try the "2-Minute Rule" or break complex tasks into smaller subtasks.`,
      actionLabel: 'Auto-Prioritize Tasks',
      actionType: 'auto_prioritize',
      icon: 'Zap',
      badgeText: `${pendingTasks.length} Pending`
    });
  } else if (pendingTasks.length >= 4) {
    insights.push({
      id: 'medium-load',
      type: 'tip',
      title: 'Break Tasks into Subtasks',
      description: 'You have several active tasks. Deconstruct your largest task into 3 quick 15-minute milestones to maintain steady momentum.',
      actionLabel: 'Select Top 3 Focus',
      actionType: 'daily_top3',
      icon: 'Layers',
      badgeText: 'Smart Tip'
    });
  }

  // 2. Overdue Alert
  if (overdueTasks.length > 0) {
    insights.push({
      id: 'overdue-alert',
      type: 'warning',
      title: `${overdueTasks.length} Overdue Task${overdueTasks.length > 1 ? 's' : ''}`,
      description: `You have ${overdueTasks.length} task${overdueTasks.length > 1 ? 's' : ''} past their due date. Clean up your schedule by rescheduling them to today.`,
      actionLabel: 'Reschedule to Today',
      actionType: 'reschedule_overdue',
      icon: 'Clock',
      badgeText: 'Overdue'
    });
  }

  // 3. Priority Focus (Eat The Frog)
  if (urgentTasks.length > 0) {
    const topTask = urgentTasks[0];
    insights.push({
      id: 'urgent-frog',
      type: 'recommendation',
      title: 'Eat That Frog Strategy',
      description: `Prioritize "${topTask.title.length > 30 ? topTask.title.slice(0, 30) + '...' : topTask.title}" as your primary deep-work focus right now.`,
      actionLabel: 'Start Focus Timer',
      actionType: 'start_pomodoro',
      icon: 'Flame',
      badgeText: 'High Impact'
    });
  }

  // 4. Celebration or Momentum
  if (completionRate >= 75 && todayTotal > 0) {
    insights.push({
      id: 'high-momentum',
      type: 'celebration',
      title: 'Outstanding Momentum!',
      description: `You've completed ${completionRate}% of today's workload (${todayCompleted}/${todayTotal}). You are in the top productivity tier today!`,
      icon: 'Sparkles',
      badgeText: `${completionRate}% Done`
    });
  } else if (pendingTasks.length === 0 && totalTasks > 0) {
    insights.push({
      id: 'all-clear',
      type: 'celebration',
      title: 'Inbox Zero Achieved!',
      description: 'All tasks are marked as complete. Take a well-deserved break or plan strategic goals for tomorrow.',
      icon: 'CheckCircle2',
      badgeText: 'Complete'
    });
  } else if (totalTasks === 0) {
    insights.push({
      id: 'empty-slate',
      type: 'tip',
      title: 'Fresh Slate Ready',
      description: 'Type a task in the AI Chat (e.g., "Submit quarterly report tomorrow at 5pm #work") to get started.',
      icon: 'Lightbulb',
      badgeText: 'Get Started'
    });
  }

  // 5. Strategic Productivity Tip
  if (insights.length < 3) {
    insights.push({
      id: 'pomodoro-tip',
      type: 'strategy',
      title: 'Pomodoro Focus Protocol',
      description: 'Work in 25-minute deep focus sprints followed by 5-minute cognitive rest periods to maximize mental stamina.',
      actionLabel: 'Open Timer',
      actionType: 'start_pomodoro',
      icon: 'Target',
      badgeText: 'Methodology'
    });
  }

  return insights;
}

export function generateSubtasksForTask(taskTitle: string, _category: string = 'General'): SubTask[] {
  const lower = taskTitle.toLowerCase();
  let suggestions: string[] = [];

  if (lower.includes('report') || lower.includes('document') || lower.includes('presentation') || lower.includes('slide')) {
    suggestions = [
      'Gather key data points and supporting metrics',
      'Draft outline and executive summary',
      'Design visual charts and review formatting',
      'Final review and export submission'
    ];
  } else if (lower.includes('gym') || lower.includes('workout') || lower.includes('exercise') || lower.includes('run')) {
    suggestions = [
      'Pre-workout hydration and 5-min dynamic warm-up',
      'Perform primary compound sets (3-4 sets)',
      'Accessory exercise drills & core work',
      'Post-workout stretch and recovery drink'
    ];
  } else if (lower.includes('study') || lower.includes('exam') || lower.includes('quiz') || lower.includes('chapter') || lower.includes('learn')) {
    suggestions = [
      'Skim chapter headings & highlight core concepts',
      'Create 5 concise revision flashcards',
      'Solve 3 practice problems or quiz questions',
      'Perform active recall self-test'
    ];
  } else if (lower.includes('groceries') || lower.includes('shop') || lower.includes('buy') || lower.includes('store')) {
    suggestions = [
      'Inventory pantry and compile shopping list',
      'Check deals and organize items by supermarket aisle',
      'Purchase required groceries',
      'Unpack, clean, and store properly'
    ];
  } else if (lower.includes('meeting') || lower.includes('sync') || lower.includes('call') || lower.includes('interview')) {
    suggestions = [
      'Prepare talking points and agenda items',
      'Gather relevant links and background documents',
      'Attend session and document actionable decisions',
      'Distribute follow-up action items'
    ];
  } else if (lower.includes('code') || lower.includes('feature') || lower.includes('bug') || lower.includes('deploy') || lower.includes('app')) {
    suggestions = [
      'Define test cases and edge requirements',
      'Implement core logic and UI components',
      'Run unit tests and verify error boundaries',
      'Create pull request and deploy build'
    ];
  } else if (lower.includes('clean') || lower.includes('organize') || lower.includes('declutter')) {
    suggestions = [
      'Clear surface clutter and trash',
      'Wipe down and sanitize desk/area',
      'File away loose papers and cables',
      'Restock essentials and finalize'
    ];
  } else {
    suggestions = [
      `Outline initial requirements for "${taskTitle.slice(0, 25)}"`,
      `Execute primary deliverable and draft solution`,
      `Perform quality check and finalize completion`
    ];
  }

  return suggestions.map((title, idx) => ({
    id: `subtask-${Date.now()}-${idx}`,
    title,
    completed: false
  }));
}

export function smartPrioritizeTasks(tasks: Task[]): Task[] {
  const priorityWeight: Record<string, number> = {
    urgent: 4,
    high: 3,
    medium: 2,
    low: 1
  };

  return [...tasks].sort((a, b) => {
    // 1. Pending tasks always come before completed tasks
    if (a.completed !== b.completed) {
      return a.completed ? 1 : -1;
    }

    // 2. Priority weight
    const weightDiff = (priorityWeight[b.priority] || 2) - (priorityWeight[a.priority] || 2);
    if (weightDiff !== 0) return weightDiff;

    // 3. Due dates (earlier due date first)
    if (a.dueDate && b.dueDate) {
      const dateDiff = a.dueDate.localeCompare(b.dueDate);
      if (dateDiff !== 0) return dateDiff;
      if (a.dueTime && b.dueTime) {
        return a.dueTime.localeCompare(b.dueTime);
      }
    } else if (a.dueDate) {
      return -1;
    } else if (b.dueDate) {
      return 1;
    }

    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });
}
