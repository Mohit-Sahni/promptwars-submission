import type { Task, ChatMessage, FocusTimerState } from '../types';

const TASKS_KEY = 'novamind_tasks_v1';
const CHAT_KEY = 'novamind_chat_v1';
const FOCUS_KEY = 'novamind_focus_v1';

export function getTodayDateString(): string {
  const d = new Date();
  return `${d.getFullYear()}-${(d.getMonth() + 1).toString().padStart(2, '0')}-${d.getDate().toString().padStart(2, '0')}`;
}

export function getTomorrowDateString(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return `${d.getFullYear()}-${(d.getMonth() + 1).toString().padStart(2, '0')}-${d.getDate().toString().padStart(2, '0')}`;
}

export const SAMPLE_TASKS: Task[] = [
  {
    id: 'task-1',
    title: 'Submit Hackathon Pitch Deck & Demo Video',
    description: 'Finalize presentation slides with architecture diagrams and record a 2-minute walkthrough video.',
    completed: false,
    priority: 'urgent',
    category: 'Work',
    dueDate: getTodayDateString(),
    dueTime: '17:00',
    estimatedMinutes: 45,
    isTopFocus: true,
    subtasks: [
      { id: 'st-1', title: 'Export high-res UI screenshots', completed: true },
      { id: 'st-2', title: 'Record audio voiceover for demo video', completed: true },
      { id: 'st-3', title: 'Upload submission link to Devpost', completed: false }
    ],
    createdAt: new Date(Date.now() - 3600000 * 4).toISOString()
  },
  {
    id: 'task-2',
    title: 'Prepare Quarterly AI Roadmap & PRD',
    description: 'Synthesize user feedback and draft specs for natural language voice actions in Q3.',
    completed: false,
    priority: 'high',
    category: 'Work',
    dueDate: getTodayDateString(),
    dueTime: '19:30',
    estimatedMinutes: 50,
    isTopFocus: true,
    subtasks: [
      { id: 'st-4', title: 'Review feature request backlog', completed: true },
      { id: 'st-5', title: 'Draft technical requirements document', completed: false },
      { id: 'st-6', title: 'Schedule review sync with engineering team', completed: false }
    ],
    createdAt: new Date(Date.now() - 3600000 * 6).toISOString()
  },
  {
    id: 'task-3',
    title: '45-Min High-Intensity Gym Workout',
    description: 'Cardio interval training and core strength routine.',
    completed: true,
    completedAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    priority: 'medium',
    category: 'Health',
    dueDate: getTodayDateString(),
    dueTime: '08:00',
    estimatedMinutes: 45,
    subtasks: [
      { id: 'st-7', title: '10 min warmup stretch', completed: true },
      { id: 'st-8', title: 'Main circuit sets', completed: true },
      { id: 'st-9', title: 'Post-workout hydration', completed: true }
    ],
    createdAt: new Date(Date.now() - 3600000 * 12).toISOString()
  },
  {
    id: 'task-4',
    title: 'Review Machine Learning Transformers Paper',
    description: 'Annotate key sections on attention mechanisms and inference optimization.',
    completed: false,
    priority: 'medium',
    category: 'Study',
    dueDate: getTomorrowDateString(),
    dueTime: '14:00',
    estimatedMinutes: 40,
    subtasks: [
      { id: 'st-10', title: 'Read section 3 on Flash Attention', completed: false },
      { id: 'st-11', title: 'Summarize 3 takeaways in Notion', completed: false }
    ],
    createdAt: new Date(Date.now() - 3600000 * 8).toISOString()
  },
  {
    id: 'task-5',
    title: 'Pay Cloud Server & Domain Invoices',
    description: 'Review monthly AWS billing and renew production domain certificate.',
    completed: true,
    completedAt: new Date(Date.now() - 3600000 * 1).toISOString(),
    priority: 'low',
    category: 'Finance',
    dueDate: getTodayDateString(),
    dueTime: '12:00',
    estimatedMinutes: 15,
    subtasks: [],
    createdAt: new Date(Date.now() - 3600000 * 10).toISOString()
  },
  {
    id: 'task-6',
    title: 'Buy Groceries & Organic Produce',
    description: 'Pick up fresh vegetables, oat milk, and coffee beans.',
    completed: false,
    priority: 'low',
    category: 'Personal',
    dueDate: getTomorrowDateString(),
    dueTime: '20:00',
    estimatedMinutes: 30,
    subtasks: [],
    createdAt: new Date(Date.now() - 3600000 * 24).toISOString()
  }
];

export const INITIAL_CHAT_MESSAGES: ChatMessage[] = [
  {
    id: 'msg-welcome',
    sender: 'assistant',
    text: `👋 **Welcome to NovaMind AI!** I am your intelligent productivity copilot.\n\nYou can chat with me in natural language to create tasks with dates, times, and priorities, e.g.:\n- *"Remind me to submit report tomorrow at 5pm #work high priority"*\n- *"Workout tonight at 8pm"*\n- *"Buy groceries on Friday urgent"*\n\nTry typing a task or clicking one of the quick suggestions below!`,
    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    suggestedActions: [
      { label: '⚡ Plan tomorrow at 9am', action: 'send_prompt', payload: 'Plan sprint review meeting tomorrow at 9:00 am #work high priority' },
      { label: '🎯 Focus on pitch deck', action: 'send_prompt', payload: 'Deep work on hackathon submission today for 45 mins' },
      { label: '📊 Summarize today', action: 'send_prompt', payload: 'Summarize my workload and priority focus' }
    ]
  }
];

export function loadTasks(): Task[] {
  try {
    const data = localStorage.getItem(TASKS_KEY);
    if (data) {
      return JSON.parse(data);
    }
  } catch (e) {
    console.error('Error loading tasks from localStorage:', e);
  }
  return SAMPLE_TASKS;
}

export function saveTasks(tasks: Task[]): void {
  try {
    localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
  } catch (e) {
    console.error('Error saving tasks to localStorage:', e);
  }
}

export function loadChatMessages(): ChatMessage[] {
  try {
    const data = localStorage.getItem(CHAT_KEY);
    if (data) {
      return JSON.parse(data);
    }
  } catch (e) {
    console.error('Error loading chat messages from localStorage:', e);
  }
  return INITIAL_CHAT_MESSAGES;
}

export function saveChatMessages(messages: ChatMessage[]): void {
  try {
    localStorage.setItem(CHAT_KEY, JSON.stringify(messages));
  } catch (e) {
    console.error('Error saving chat messages to localStorage:', e);
  }
}

export function loadFocusTimerState(): Partial<FocusTimerState> {
  try {
    const data = localStorage.getItem(FOCUS_KEY);
    if (data) {
      return JSON.parse(data);
    }
  } catch (e) {
    console.error('Error loading focus state:', e);
  }
  return {
    totalSessionsCompleted: 3,
    totalFocusMinutesToday: 75
  };
}

export function saveFocusTimerState(state: Partial<FocusTimerState>): void {
  try {
    localStorage.setItem(FOCUS_KEY, JSON.stringify(state));
  } catch (e) {
    console.error('Error saving focus state:', e);
  }
}

export function resetToDemoData(): { tasks: Task[]; messages: ChatMessage[] } {
  localStorage.removeItem(TASKS_KEY);
  localStorage.removeItem(CHAT_KEY);
  localStorage.removeItem(FOCUS_KEY);
  return {
    tasks: SAMPLE_TASKS,
    messages: INITIAL_CHAT_MESSAGES
  };
}
