import { format } from 'date-fns';
import { useMemo } from 'react';
import { useRoadmapStore } from '../../store/useRoadmapStore';
import { rollingYearDays, todayKey } from '../../utils/dateUtils';

function cellColor(xp: number) {
  if (xp === 0) return '#24283b';
  if (xp <= 50) return 'rgba(158, 206, 106, 0.28)';
  if (xp <= 150) return 'rgba(115, 218, 202, 0.42)';
  if (xp <= 300) return 'rgba(122, 162, 247, 0.58)';
  return '#7aa2f7';
}

export function ContributionGrid() {
  const logs = useRoadmapStore((state) => state.dailyLogs);
  const today = todayKey();
  const cells = useMemo(() => {
    const byDate = new Map(logs.map((log) => [log.log_date, log]));
    return rollingYearDays().map((day) => {
      const key = format(day, 'yyyy-MM-dd');
      const log = byDate.get(key);
      return { key, xp: log?.xp_earned ?? 0, tasks: log?.tasks_completed ?? 0 };
    });
  }, [logs]);

  return (
    <section className="glass-card p-5">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-display text-lg text-cyber-text">Contribution Grid</h2>
        <span className="text-[11px] uppercase text-cyber-muted">365-day rolling window</span>
      </div>
      <div className="overflow-x-auto pb-2">
        <div className="grid w-max grid-flow-col grid-rows-7 gap-[4px]">
          {cells.map((cell, index) => (
            <div
              key={cell.key}
              title={`${cell.key} · ${cell.xp} XP · ${cell.tasks} tasks`}
              className={`grid-cell h-[13px] w-[13px] rounded-[3px] ${cell.key === today ? 'ring-1 ring-cyber-cyan ring-offset-1 ring-offset-cyber-bg' : ''}`}
              style={{ backgroundColor: cellColor(cell.xp), animationDelay: `${Math.min(index * 4, 900)}ms` }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
