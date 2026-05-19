import { CheckCircle2 } from 'lucide-react';
import { useRoadmapStore } from '../../store/useRoadmapStore';
import { TaskTypeBadge } from '../shared/Badge';

export function TodayTasksWidget() {
  const schedule = useRoadmapStore((state) => state.dailySchedule);
  const completeTask = useRoadmapStore((state) => state.completeTask);
  const uncompleteTask = useRoadmapStore((state) => state.uncompleteTask);

  return (
    <section className="glass-card p-5">
      <div className="mb-4 flex items-center justify-between">
        <span className="text-[11px] uppercase text-cyber-muted">Today's Focus</span>
        <CheckCircle2 size={20} className="text-cyber-cyan" />
      </div>
      <div className="space-y-3">
        {schedule.slice(0, 5).map((item) => (
          <label key={item.id} className="flex cursor-pointer items-start gap-3 rounded border border-white/5 bg-white/[0.02] p-3 hover:border-cyber-cyan/20">
            <input
              type="checkbox"
              checked={item.task.is_completed === 1}
              onChange={(event) => (event.target.checked ? completeTask(item.task.id) : uncompleteTask(item.task.id))}
              className="mt-1 h-4 w-4 accent-cyber-cyan"
            />
            <span className="min-w-0 flex-1">
              <span className={`block text-sm ${item.task.is_completed ? 'text-cyber-muted line-through' : 'text-cyber-text'}`}>{item.task.title}</span>
              <span className="mt-2 flex flex-wrap items-center gap-2">
                <TaskTypeBadge type={item.task.task_type} />
                <span className="text-[11px] text-cyber-muted">{item.task.estimated_minutes} min · {item.task.xp_reward} XP</span>
              </span>
            </span>
          </label>
        ))}
        {schedule.length === 0 && <p className="text-sm text-cyber-muted">No active tasks. Generate a schedule from Daily Tasks.</p>}
      </div>
    </section>
  );
}
