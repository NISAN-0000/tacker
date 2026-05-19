import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Coffee, Minus, Pause, Play, RotateCcw, SkipForward } from 'lucide-react';
import { todayKey } from '../../utils/dateUtils';
import { useRoadmapStore } from '../../store/useRoadmapStore';

const FOCUS = 25 * 60;
const SHORT_BREAK = 5 * 60;
const LONG_BREAK = 15 * 60;

type TimerMode = 'idle' | 'focus' | 'break' | 'paused';
type TimerPhase = 'focus' | 'break';

function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / 60).toString().padStart(2, '0');
  const rest = (seconds % 60).toString().padStart(2, '0');
  return `${minutes}:${rest}`;
}

export function PomodoroTimer() {
  const refreshAll = useRoadmapStore((state) => state.refreshAll);
  const [expanded, setExpanded] = useState(false);
  const [mode, setMode] = useState<TimerMode>('idle');
  const [phase, setPhase] = useState<TimerPhase>('focus');
  const [secondsLeft, setSecondsLeft] = useState(FOCUS);
  const [focusSession, setFocusSession] = useState(1);
  const intervalRef = useRef<number | null>(null);
  const previousMode = useRef<TimerPhase>('focus');

  const isLongBreak = focusSession % 4 === 0;
  const totalSeconds = phase === 'focus' ? FOCUS : isLongBreak ? LONG_BREAK : SHORT_BREAK;
  const progress = 1 - secondsLeft / totalSeconds;
  const circumference = 2 * Math.PI * 44;
  const dashOffset = circumference * (1 - progress);
  const running = mode === 'focus' || mode === 'break';

  const clearTimer = useCallback(() => {
    if (intervalRef.current) window.clearInterval(intervalRef.current);
    intervalRef.current = null;
  }, []);

  const reset = useCallback(() => {
    clearTimer();
    setMode('idle');
    setPhase('focus');
    setSecondsLeft(FOCUS);
    setFocusSession(1);
  }, [clearTimer]);

  const start = useCallback(() => {
    setMode(phase);
  }, [phase]);

  const pause = useCallback(() => {
    if (!running) return;
    previousMode.current = phase;
    setMode('paused');
    clearTimer();
  }, [clearTimer, phase, running]);

  const toggle = useCallback(() => {
    if (running) {
      pause();
      return;
    }
    if (mode === 'paused') setMode(previousMode.current);
    else start();
  }, [mode, pause, running, start]);

  const skipToBreak = useCallback(() => {
    clearTimer();
    setPhase('break');
    setMode('break');
    setSecondsLeft(isLongBreak ? LONG_BREAK : SHORT_BREAK);
  }, [clearTimer, isLongBreak]);

  const completeFocus = useCallback(async () => {
    await window.electronAPI.addStudyMinutes(todayKey(), 25);
    await window.electronAPI.notify('Focus session complete!', 'Take a break.');
    await refreshAll();
    setPhase('break');
    setMode('break');
    setSecondsLeft(isLongBreak ? LONG_BREAK : SHORT_BREAK);
  }, [isLongBreak, refreshAll]);

  const completeBreak = useCallback(async () => {
    await window.electronAPI.notify('Break over.', 'Ready to focus?');
    clearTimer();
    setFocusSession((current) => (current % 4) + 1);
    setPhase('focus');
    setMode('paused');
    setSecondsLeft(FOCUS);
  }, [clearTimer]);

  useEffect(() => {
    clearTimer();
    if (!running) return;

    intervalRef.current = window.setInterval(() => {
      setSecondsLeft((current) => {
        if (current > 1) return current - 1;
        clearTimer();
        if (phase === 'focus') void completeFocus();
        else void completeBreak();
        return 0;
      });
    }, 1000);

    return clearTimer;
  }, [clearTimer, completeBreak, completeFocus, phase, running]);

  useEffect(() => {
    const onToggle = () => toggle();
    window.addEventListener('pomodoro:toggle', onToggle);
    return () => window.removeEventListener('pomodoro:toggle', onToggle);
  }, [toggle]);

  const pillClass = useMemo(() => {
    if (mode === 'focus') return 'pomodoro-pill active-focus';
    if (mode === 'break') return 'pomodoro-pill active-break';
    return 'pomodoro-pill';
  }, [mode]);

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2">
      {expanded && (
        <div className="glass-card w-[280px] p-4">
          <div className="mb-3 flex items-center justify-between">
            <div className={`font-display text-sm ${phase === 'focus' ? 'text-cyber-cyan' : 'text-cyber-amber'}`}>
              {phase === 'focus' ? 'FOCUS SESSION' : isLongBreak ? 'LONG BREAK' : 'SHORT BREAK'}
            </div>
            <button className="rounded p-1 text-cyber-muted hover:bg-white/5 hover:text-cyber-text" onClick={() => setExpanded(false)} aria-label="Minimize timer">
              <Minus size={16} />
            </button>
          </div>

          <div className="relative mx-auto mb-4 h-32 w-32">
            <svg className="-rotate-90" width="128" height="128" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="44" fill="none" stroke="var(--border-subtle)" strokeWidth="6" />
              <circle
                cx="50"
                cy="50"
                r="44"
                fill="none"
                stroke={phase === 'focus' ? 'var(--accent-cyan)' : 'var(--accent-amber)'}
                strokeLinecap="round"
                strokeWidth="6"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center font-display text-[32px] text-cyber-text">{formatTime(secondsLeft)}</div>
          </div>

          <div className="mb-3 text-center text-[11px] uppercase text-cyber-muted">Session {focusSession} of 4</div>
          <div className="grid grid-cols-4 gap-2">
            <button className="rounded border border-white/10 p-2 text-cyber-cyan hover:bg-white/5" onClick={toggle} aria-label={running ? 'Pause' : 'Start'}>
              {running ? <Pause size={16} /> : <Play size={16} />}
            </button>
            <button className="rounded border border-white/10 p-2 text-cyber-muted hover:bg-white/5 hover:text-cyber-text" onClick={pause} aria-label="Pause">
              <Pause size={16} />
            </button>
            <button className="rounded border border-white/10 p-2 text-cyber-muted hover:bg-white/5 hover:text-cyber-text" onClick={reset} aria-label="Reset">
              <RotateCcw size={16} />
            </button>
            <button className="rounded border border-white/10 p-2 text-cyber-amber hover:bg-white/5" onClick={skipToBreak} aria-label="Skip to break">
              <Coffee size={16} />
            </button>
          </div>
          <button className="mt-3 flex w-full items-center justify-center gap-2 rounded border border-white/10 px-3 py-2 text-xs text-cyber-muted hover:bg-white/5 hover:text-cyber-text" onClick={skipToBreak}>
            <SkipForward size={14} /> Skip to Break
          </button>
        </div>
      )}

      <button className={pillClass} onClick={() => setExpanded((value) => !value)}>
        Focus {formatTime(mode === 'idle' ? FOCUS : secondsLeft)}
      </button>
    </div>
  );
}
