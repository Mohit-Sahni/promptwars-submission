import React, { useState, useRef, useEffect } from 'react';
import { 
  Send, 
  Sparkles, 
  Bot, 
  User, 
  Calendar, 
  Clock, 
  CheckCircle2
} from 'lucide-react';
import confetti from 'canvas-confetti';
import type { ChatMessage, Task, SubTask } from '../types';
import { createTaskFromNLP } from '../utils/nlpParser';
import { generateSubtasksForTask, smartPrioritizeTasks } from '../utils/aiEngine';
import { getTodayDateString } from '../utils/storage';

interface AIChatAssistantProps {
  messages: ChatMessage[];
  onSendMessage: (msg: ChatMessage) => void;
  onAddTask: (task: Task) => void;
  tasks: Task[];
  onStartFocus: (task: Task) => void;
  onApplyAISubtasks: (taskId: string, subtasks: SubTask[]) => void;
  onClearCompletedTasks: () => void;
  onAutoPrioritize: () => void;
}

export const AIChatAssistant: React.FC<AIChatAssistantProps> = ({
  messages,
  onSendMessage,
  onAddTask,
  tasks,
  onStartFocus,
  onApplyAISubtasks,
  onClearCompletedTasks,
  onAutoPrioritize,
}) => {
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const QUICK_PROMPTS = [
    'Remind me to submit project report tomorrow at 5pm #work high priority',
    'Schedule 45m workout tonight at 8pm #health',
    'What should I focus on next?',
    'Summarize my daily workload',
    'Study ML Transformer attention heads on Friday 3pm'
  ];

  const handleSend = (textToSend?: string) => {
    const query = (textToSend || inputText).trim();
    if (!query) return;

    // 1. Add user message
    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}-u`,
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    onSendMessage(userMsg);
    if (!textToSend) setInputText('');

    setIsTyping(true);

    setTimeout(() => {
      processAIResponse(query);
      setIsTyping(false);
    }, 600);
  };

  const processAIResponse = (query: string) => {
    const lower = query.toLowerCase();

    // Check for conversational commands
    if (lower.includes('summarize') || lower.includes('workload') || lower.includes('overview')) {
      const todayStr = getTodayDateString();
      const todayTasks = tasks.filter(t => !t.dueDate || t.dueDate === todayStr);
      const pendingToday = todayTasks.filter(t => !t.completed);
      const doneToday = todayTasks.filter(t => t.completed);
      const urgent = pendingToday.filter(t => t.priority === 'urgent' || t.priority === 'high');

      const summaryText = `📊 **Daily Workload Summary:**\n\n- **Today's Tasks:** ${todayTasks.length} total (${doneToday.length} completed, ${pendingToday.length} pending)\n- **High Priority Items:** ${urgent.length > 0 ? `${urgent.length} critical tasks requiring focus` : 'No urgent bottlenecks'}\n\n💡 **AI Recommendation:** ${urgent.length > 0 ? `Tackle "${urgent[0].title}" first using a 25-minute Pomodoro block.` : 'Great job! Keep pacing yourself.'}`;

      const aiMsg: ChatMessage = {
        id: `msg-${Date.now()}-a`,
        sender: 'assistant',
        text: summaryText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestedActions: [
          { label: '⚡ Auto-Prioritize All', action: 'auto_prioritize' },
          { label: '🎯 Start Pomodoro', action: 'start_pomodoro' }
        ]
      };
      onSendMessage(aiMsg);
      return;
    }

    if (lower.includes('what should i focus on') || lower.includes('what next') || lower.includes('next task')) {
      const pending = tasks.filter(t => !t.completed);
      if (pending.length === 0) {
        onSendMessage({
          id: `msg-${Date.now()}-a`,
          sender: 'assistant',
          text: '🎉 **All caught up!** You have zero pending tasks. Take a break or add a new goal.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        });
        return;
      }

      const prioritized = smartPrioritizeTasks(tasks).filter(t => !t.completed);
      const top = prioritized[0];

      onSendMessage({
        id: `msg-${Date.now()}-a`,
        sender: 'assistant',
        text: `🎯 **Top Recommended Focus:**\n\n**"${top.title}"**\n- **Priority:** ${top.priority.toUpperCase()}\n- **Category:** ${top.category}\n- **Due:** ${top.dueDate || 'Today'} ${top.dueTime ? `at ${top.dueTime}` : ''}\n\n*Rationale: This has the highest urgency and deadline impact on your current schedule.*`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        suggestedActions: [
          { label: `🚀 Focus on "${top.title.slice(0, 15)}..."`, action: 'focus_task', payload: top },
          { label: '⚡ Generate Subtasks', action: 'breakdown_task', payload: top }
        ]
      });
      return;
    }

    if (lower.includes('clear completed') || lower.includes('clean done')) {
      onClearCompletedTasks();
      onSendMessage({
        id: `msg-${Date.now()}-a`,
        sender: 'assistant',
        text: '🧹 **Cleaned up!** All completed tasks have been removed from your active dashboard.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      });
      return;
    }

    // Default: Natural Language Task Creation
    const newTask = createTaskFromNLP(query);
    onAddTask(newTask);

    confetti({
      particleCount: 40,
      spread: 60,
      origin: { y: 0.85 },
      colors: ['#a855f7', '#06b6d4', '#14b8a6']
    });

    const aiMsg: ChatMessage = {
      id: `msg-${Date.now()}-a`,
      sender: 'assistant',
      text: `✨ I've parsed your request and created **"${newTask.title}"**!`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      parsedTask: newTask,
      suggestedActions: [
        { label: '⚡ Break into Subtasks', action: 'breakdown_task', payload: newTask },
        { label: '🎯 Start Focus Timer', action: 'focus_task', payload: newTask }
      ]
    };
    onSendMessage(aiMsg);
  };

  const handleActionClick = (action: string, payload?: any) => {
    if (action === 'breakdown_task' && payload) {
      const generated = generateSubtasksForTask(payload.title, payload.category);
      onApplyAISubtasks(payload.id, generated);
      onSendMessage({
        id: `msg-${Date.now()}-a`,
        sender: 'assistant',
        text: `🧩 **Added ${generated.length} actionable subtasks** to "${payload.title}":\n` +
          generated.map((st, i) => `${i + 1}. ${st.title}`).join('\n'),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      });
    } else if (action === 'focus_task' && payload) {
      onStartFocus(payload);
    } else if (action === 'auto_prioritize') {
      onAutoPrioritize();
      onSendMessage({
        id: `msg-${Date.now()}-a`,
        sender: 'assistant',
        text: '⚡ **Tasks auto-prioritized!** Reordered based on deadlines, urgency weights, and active status.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      });
    } else if (action === 'start_pomodoro') {
      const pending = tasks.filter(t => !t.completed);
      if (pending.length > 0) onStartFocus(pending[0]);
    } else if (action === 'send_prompt' && payload) {
      handleSend(payload);
    }
  };

  return (
    <div className="glass-card rounded-3xl border border-purple-500/20 shadow-xl shadow-purple-950/30 flex flex-col h-[580px] overflow-hidden">
      {/* Header */}
      <div className="p-4 sm:p-5 border-b border-slate-800 bg-slate-900/60 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-purple-600 to-teal-400 p-[1px] shadow-[0_0_15px_rgba(168,85,247,0.3)]">
            <div className="w-full h-full bg-slate-950 rounded-[15px] flex items-center justify-center">
              <Bot className="w-5 h-5 text-teal-300" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h2 className="text-sm sm:text-base font-bold text-white">NovaMind Assistant</h2>
              <span className="w-2 h-2 rounded-full bg-teal-400 animate-ping"></span>
            </div>
            <p className="text-xs text-slate-400">Natural language task creation & guidance</p>
          </div>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 p-4 sm:p-5 overflow-y-auto space-y-4">
        {messages.map(msg => (
          <div
            key={msg.id}
            className={`flex items-start gap-2.5 sm:gap-3 ${
              msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'
            }`}
          >
            {/* Avatar */}
            <div
              className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 ${
                msg.sender === 'user'
                  ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30'
                  : 'bg-slate-800 text-teal-400 border border-teal-500/30 shadow-md shadow-teal-900/20'
              }`}
            >
              {msg.sender === 'user' ? <User className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
            </div>

            {/* Message Body */}
            <div
              className={`max-w-[85%] sm:max-w-[78%] space-y-2 ${
                msg.sender === 'user' ? 'items-end text-right' : 'items-start'
              }`}
            >
              {/* Text Bubble */}
              <div
                className={`p-3 sm:p-3.5 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg shadow-purple-900/20 rounded-tr-none'
                    : 'glass-panel text-slate-200 border border-slate-700/60 rounded-tl-none whitespace-pre-wrap'
                }`}
              >
                {msg.text}
              </div>

              {/* Parsed Task Card if present */}
              {msg.parsedTask && (
                <div className="glass-card rounded-xl p-3 border border-teal-500/30 bg-slate-900/90 shadow-md space-y-2 text-left">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-teal-300 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-teal-400" /> Task Parsed & Added
                    </span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 font-bold uppercase">
                      {msg.parsedTask.priority}
                    </span>
                  </div>

                  <div className="font-semibold text-xs sm:text-sm text-white">
                    {msg.parsedTask.title}
                  </div>

                  <div className="flex flex-wrap gap-2 text-[11px] text-slate-400">
                    {msg.parsedTask.dueDate && (
                      <span className="flex items-center gap-1 bg-slate-800/80 px-2 py-0.5 rounded">
                        <Calendar className="w-3 h-3 text-teal-400" /> {msg.parsedTask.dueDate}
                      </span>
                    )}
                    {msg.parsedTask.dueTime && (
                      <span className="flex items-center gap-1 bg-slate-800/80 px-2 py-0.5 rounded">
                        <Clock className="w-3 h-3 text-purple-400" /> {msg.parsedTask.dueTime}
                      </span>
                    )}
                    <span className="bg-slate-800/80 px-2 py-0.5 rounded text-indigo-300">
                      #{msg.parsedTask.category}
                    </span>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              {msg.suggestedActions && msg.suggestedActions.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {msg.suggestedActions.map((act, i) => (
                    <button
                      key={i}
                      onClick={() => handleActionClick(act.action, act.payload)}
                      className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-purple-950/40 text-purple-300 hover:text-white hover:bg-purple-600/40 border border-purple-500/30 transition-all cursor-pointer shadow-sm"
                    >
                      {act.label}
                    </button>
                  ))}
                </div>
              )}

              <span className="text-[10px] text-slate-500 block px-1">{msg.timestamp}</span>
            </div>
          </div>
        ))}

        {/* Typing indicator */}
        {isTyping && (
          <div className="flex items-center gap-2 text-slate-400 text-xs pl-2">
            <div className="w-6 h-6 rounded-lg bg-slate-800 flex items-center justify-center">
              <Sparkles className="w-3.5 h-3.5 text-teal-400 animate-spin" />
            </div>
            <span className="animate-pulse">NovaMind is thinking...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick Prompt Chips */}
      <div className="px-4 py-2 bg-slate-950/60 border-t border-slate-800/60 flex items-center gap-1.5 overflow-x-auto scrollbar-none">
        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider shrink-0 flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-purple-400" /> Try:
        </span>
        {QUICK_PROMPTS.map((prompt, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(prompt)}
            className="text-[11px] bg-slate-900 hover:bg-purple-950/40 text-slate-300 hover:text-purple-200 border border-slate-800 hover:border-purple-500/30 px-2.5 py-1 rounded-lg whitespace-nowrap transition-all cursor-pointer shrink-0"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Input Bar */}
      <div className="p-3 sm:p-4 bg-slate-900/80 border-t border-slate-800">
        <form
          onSubmit={e => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            placeholder="Type a task (e.g. submit report tomorrow at 5pm)..."
            value={inputText}
            onChange={e => setInputText(e.target.value)}
            className="flex-1 bg-slate-950/80 border border-slate-700/80 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all"
          />
          <button
            type="submit"
            disabled={!inputText.trim()}
            className="p-2.5 sm:px-4 rounded-xl bg-gradient-to-r from-purple-600 to-teal-500 text-white hover:opacity-90 disabled:opacity-40 transition-all shadow-[0_0_15px_rgba(139,92,246,0.3)] cursor-pointer shrink-0 flex items-center gap-1.5"
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline text-xs font-bold">Send</span>
          </button>
        </form>
      </div>
    </div>
  );
};
