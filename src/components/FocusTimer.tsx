import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, 
  Pause, 
  RotateCcw, 
  Flame, 
  CheckCircle, 
  Volume2, 
  VolumeX,
  Target
} from 'lucide-react';
import confetti from 'canvas-confetti';
import type { Task, TimerMode } from '../types';

interface FocusTimerProps {
  activeTask?: Task | null;
  onClearActiveTask?: () => void;
  onSessionComplete: (durationMinutes: number) => void;
}

const TIMER_DURATIONS: Record<TimerMode, number> = {
  focus: 25 * 60,
  shortBreak: 5 * 60,
  longBreak: 15 * 60,
};

export const FocusTimer: React.FC<FocusTimerProps> = ({
  activeTask,
  onClearActiveTask,
  onSessionComplete,
}) => {
  const [mode, setMode] = useState<TimerMode>('focus');
  const [timeLeft, setTimeLeft] = useState<number>(TIMER_DURATIONS.focus);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [completedSessions, setCompletedSessions] = useState<number>(3);

  const timerRef = useRef<any>(null);

  // Play audio chime using Web Audio API
  const playChime = () => {
    if (!soundEnabled) return;
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      
      const playTone = (freq: number, start: number, duration: number) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime + start);
        gain.gain.setValueAtTime(0.15, audioCtx.currentTime + start);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + start + duration);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(audioCtx.currentTime + start);
        osc.stop(audioCtx.currentTime + start + duration);
      };

      // Play joyful major chord chime
      playTone(523.25, 0, 0.4); // C5
      playTone(659.25, 0.15, 0.4); // E5
      playTone(783.99, 0.3, 0.6); // G5
      playTone(1046.50, 0.45, 0.8); // C6
    } catch (e) {
      console.log('Audio chime error:', e);
    }
  };

  useEffect(() => {
    if (isRunning) {
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(timerRef.current!);
            setIsRunning(false);
            playChime();

            if (mode === 'focus') {
              setCompletedSessions(s => s + 1);
              onSessionComplete(25);
              confetti({
                particleCount: 50,
                spread: 70,
                origin: { y: 0.7 },
                colors: ['#a855f7', '#06b6d4', '#14b8a6']
              });
            }

            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning, mode]);

  const handleSwitchMode = (newMode: TimerMode) => {
    setIsRunning(false);
    setMode(newMode);
    setTimeLeft(TIMER_DURATIONS[newMode]);
  };

  const handleReset = () => {
    setIsRunning(false);
    setTimeLeft(TIMER_DURATIONS[mode]);
  };

  const toggleTimer = () => {
    setIsRunning(!isRunning);
  };

  const totalTime = TIMER_DURATIONS[mode];
  const progress = ((totalTime - timeLeft) / totalTime) * 100;
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const formattedTime = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

  const radius = 90;
  const circumference = radius * 2 * Math.PI;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div className="glass-card rounded-3xl p-5 sm:p-6 border border-purple-500/25 shadow-xl shadow-purple-950/25 flex flex-col items-center relative overflow-hidden">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-48 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header controls */}
      <div className="w-full flex items-center justify-between mb-4 z-10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-teal-500/20 border border-teal-500/30 flex items-center justify-center text-teal-300">
            <Flame className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white">Pomodoro Focus Timer</h3>
            <p className="text-[10px] text-slate-400">Deep work sprint protocol</p>
          </div>
        </div>

        <button
          onClick={() => setSoundEnabled(!soundEnabled)}
          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          title={soundEnabled ? 'Mute sound' : 'Enable sound'}
        >
          {soundEnabled ? <Volume2 className="w-4 h-4 text-teal-400" /> : <VolumeX className="w-4 h-4" />}
        </button>
      </div>

      {/* Mode Switcher Tabs */}
      <div className="p-1 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center gap-1 mb-5 z-10">
        <button
          onClick={() => handleSwitchMode('focus')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
            mode === 'focus'
              ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Focus (25m)
        </button>
        <button
          onClick={() => handleSwitchMode('shortBreak')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
            mode === 'shortBreak'
              ? 'bg-teal-600 text-white shadow-md shadow-teal-600/30'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Short (5m)
        </button>
        <button
          onClick={() => handleSwitchMode('longBreak')}
          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
            mode === 'longBreak'
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          Long (15m)
        </button>
      </div>

      {/* Active Task Link Banner */}
      {activeTask && (
        <div className="w-full mb-4 px-3 py-2 rounded-xl bg-purple-950/40 border border-purple-500/30 flex items-center justify-between text-xs z-10">
          <div className="flex items-center gap-2 truncate">
            <Target className="w-3.5 h-3.5 text-purple-400 shrink-0" />
            <span className="text-slate-400 shrink-0">Focusing:</span>
            <span className="font-semibold text-white truncate">{activeTask.title}</span>
          </div>
          {onClearActiveTask && (
            <button
              onClick={onClearActiveTask}
              className="text-[10px] text-slate-500 hover:text-rose-400 ml-2 cursor-pointer shrink-0"
            >
              Clear
            </button>
          )}
        </div>
      )}

      {/* Circular Timer Visual */}
      <div className="relative my-2 z-10 flex items-center justify-center">
        <svg width="220" height="220" viewBox="0 0 220 220" className="transform -rotate-90">
          <defs>
            <linearGradient id="timer-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#a855f7" />
              <stop offset="50%" stopColor="#06b6d4" />
              <stop offset="100%" stopColor="#14b8a6" />
            </linearGradient>
          </defs>

          {/* Background Track */}
          <circle
            cx="110"
            cy="110"
            r={radius}
            stroke="rgba(255, 255, 255, 0.06)"
            strokeWidth="10"
            fill="transparent"
          />

          {/* Glowing Animated Arc */}
          <circle
            cx="110"
            cy="110"
            r={radius}
            stroke="url(#timer-gradient)"
            strokeWidth="10"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="transparent"
            className="transition-all duration-1000 ease-linear filter drop-shadow-[0_0_15px_rgba(168,85,247,0.5)]"
          />
        </svg>

        {/* Center Countdown Display */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-4xl font-black tracking-tight text-white font-mono drop-shadow-md">
            {formattedTime}
          </span>
          <span className="text-[11px] font-bold uppercase tracking-widest text-teal-300 mt-1">
            {mode === 'focus' ? 'Deep Work' : 'Break Time'}
          </span>
        </div>
      </div>

      {/* Action Controls: Start/Pause, Reset */}
      <div className="flex items-center gap-3 mt-4 z-10">
        <button
          onClick={toggleTimer}
          className={`px-6 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 shadow-lg transition-all cursor-pointer ${
            isRunning
              ? 'bg-amber-600 hover:bg-amber-500 text-white shadow-amber-600/30'
              : 'bg-gradient-to-r from-purple-600 to-teal-500 hover:opacity-90 text-white shadow-purple-600/30'
          }`}
        >
          {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-white" />}
          <span>{isRunning ? 'Pause' : 'Start Focus'}</span>
        </button>

        <button
          onClick={handleReset}
          className="p-2.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-700 text-slate-300 transition-colors cursor-pointer"
          title="Reset timer"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* Footer session counter */}
      <div className="mt-5 text-xs text-slate-400 flex items-center gap-1.5 z-10">
        <CheckCircle className="w-3.5 h-3.5 text-teal-400" />
        <span>
          <strong className="text-slate-200">{completedSessions}</strong> Pomodoro sprints completed today
        </span>
      </div>
    </div>
  );
};
