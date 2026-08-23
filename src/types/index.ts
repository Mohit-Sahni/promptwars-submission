export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

export type TaskCategory =
  | 'Work'
  | 'Personal'
  | 'Study'
  | 'Health'
  | 'Finance'
  | 'Creative'
  | 'General';

export interface SubTask {
  id: string;
  title: string;
  completed: boolean;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  completedAt?: string;
  priority: TaskPriority;
  category: TaskCategory;
  dueDate?: string; // YYYY-MM-DD
  dueTime?: string; // HH:mm
  estimatedMinutes?: number;
  subtasks: SubTask[];
  createdAt: string;
  isTopFocus?: boolean;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  parsedTask?: Partial<Task>;
  suggestedActions?: {
    label: string;
    action: string;
    payload?: any;
  }[];
}

export interface AIInsight {
  id: string;
  type: 'tip' | 'warning' | 'celebration' | 'recommendation' | 'strategy';
  title: string;
  description: string;
  actionLabel?: string;
  actionType?: 'auto_prioritize' | 'breakdown_task' | 'daily_top3' | 'start_pomodoro' | 'reschedule_overdue';
  icon: string;
  badgeText?: string;
}

export type TimerMode = 'focus' | 'shortBreak' | 'longBreak';

export interface FocusTimerState {
  mode: TimerMode;
  timeLeft: number; // in seconds
  isRunning: boolean;
  totalSessionsCompleted: number;
  activeTaskId?: string;
  totalFocusMinutesToday: number;
}
