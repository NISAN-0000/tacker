import { format } from 'date-fns';
import type { DailyLog } from '../../types';

interface WeeklyDigestModalProps {
  logs: DailyLog[];
  weekStart: Date;
  onClose: () => void;
}

function messageFor(activeDays: number) {
  if (activeDays === 7) return 'Perfect week. Elite behavior.';
  if (activeDays >= 5) return 'Strong week. Keep the momentum.';
  if (activeDays >= 3) return 'Good progress. Push for consistency.';
  if (activeDays >= 1) return 'Slow week. Every expert was once a beginner.';
  return 'No activity logged. The clock is ticking.';
}

export function WeeklyDigestModal({ logs, weekStart, onClose }: WeeklyDigestModalProps) {
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekStart.getDate() + 6);
  const weekKeys = Array.from({ length: 7 }, (_, index) => {
    const day = new Date(weekStart);
    day.setDate(weekStart.getDate() + index);
    return format(day, 'yyyy-MM-dd');
  });
  const logsByDate = new Map(logs.map((log) => [log.log_date, log]));
  const weekLogs = weekKeys.map((key) => logsByDate.get(key)).filter((log): log is DailyLog => Boolean(log));
  const xp = weekLogs.reduce((sum, log) => sum + log.xp_earned, 0);
  const tasks = weekLogs.reduce((sum, log) => sum + log.tasks_completed, 0);
  const minutes = weekLogs.reduce((sum, log) => sum + log.minutes_studied, 0);
  const activeDays = weekKeys.filter((key) => {
    const log = logsByDate.get(key);
    return log && (log.xp_earned > 0 || log.tasks_completed > 0 || log.minutes_studied > 0);
  }).length;
  const bestStreakDay = weekLogs.slice().sort((a, b) => b.xp_earned + b.tasks_completed - (a.xp_earned + a.tasks_completed))[0]?.log_date ?? 'None';

  return (
    <div className="digest-backdrop">
      <section className="glass-card w-[480px] max-w-[calc(100vw-32px)] p-6">
        <div className="mb-5">
          <h2 className="font-display text-2xl text-cyber-cyan">📊 WEEKLY REPORT</h2>
          <p className="mt-1 text-sm text-cyber-muted">
            Week of {format(weekStart, 'MMM d')} – {format(weekEnd, 'MMM d')}
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded border border-[var(--border-subtle)] p-3">
            <div className="text-[11px] uppercase text-cyber-muted">⚡ XP Earned</div>
            <div className="mt-2 font-display text-xl text-cyber-cyan">{xp}</div>
          </div>
          <div className="rounded border border-[var(--border-subtle)] p-3">
            <div className="text-[11px] uppercase text-cyber-muted">✅ Tasks Completed</div>
            <div className="mt-2 font-display text-xl text-cyber-cyan">{tasks}</div>
          </div>
          <div className="rounded border border-[var(--border-subtle)] p-3">
            <div className="text-[11px] uppercase text-cyber-muted">🔥 Best Streak Day</div>
            <div className="mt-2 font-display text-sm text-cyber-amber">{bestStreakDay}</div>
          </div>
          <div className="rounded border border-[var(--border-subtle)] p-3">
            <div className="text-[11px] uppercase text-cyber-muted">⏱️ Minutes Studied</div>
            <div className="mt-2 font-display text-xl text-cyber-cyan">{minutes}</div>
          </div>
        </div>
        <div className="mt-5">
          <div className="mb-2 text-xs text-cyber-muted">You were active {activeDays} / 7 days this week</div>
          <div className="flex gap-2">
            {weekKeys.map((key) => {
              const log = logsByDate.get(key);
              const active = Boolean(log && (log.xp_earned > 0 || log.tasks_completed > 0 || log.minutes_studied > 0));
              return <div key={key} className={`h-4 flex-1 rounded-full ${active ? 'bg-cyber-cyan' : 'bg-white/10'}`} />;
            })}
          </div>
        </div>
        <p className="mt-5 text-sm leading-6 text-cyber-text">{messageFor(activeDays)}</p>
        <div className="mt-6 flex justify-end">
          <button className="rounded border border-cyber-cyan/40 px-4 py-2 text-cyber-cyan hover:bg-cyber-cyan/10" onClick={onClose}>
            Let's Go →
          </button>
        </div>
      </section>
    </div>
  );
}
