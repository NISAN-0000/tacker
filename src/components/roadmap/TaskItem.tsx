import { ExternalLink } from 'lucide-react';
import type { Task } from '../../types';
import { useRoadmapStore } from '../../store/useRoadmapStore';
import { TaskTypeBadge } from '../shared/Badge';

export function TaskItem({ task }: { task: Task }) {
  const completeTask = useRoadmapStore((state) => state.completeTask);
  const uncompleteTask = useRoadmapStore((state) => state.uncompleteTask);
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded border border-[var(--border-subtle)] bg-cyber-secondary/60 p-3 hover:border-cyber-cyan/20">
      <input
        type="checkbox"
        checked={task.is_completed === 1}
        onChange={(event) => (event.target.checked ? completeTask(task.id) : uncompleteTask(task.id))}
        className="mt-1 h-4 w-4 accent-cyber-cyan"
      />
      <div className="min-w-0 flex-1">
        <div className={task.is_completed ? 'text-cyber-muted line-through' : 'text-cyber-text'}>{task.title}</div>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <TaskTypeBadge type={task.task_type} />
          <span className="text-[11px] text-cyber-muted">{task.estimated_minutes} min · {task.xp_reward} XP · Difficulty {task.difficulty}/5</span>
          {task.resource_url && (
            <a href={task.resource_url} target="_blank" rel="noreferrer" className="text-cyber-cyan">
              <ExternalLink size={14} />
            </a>
          )}
        </div>
      </div>
    </label>
  );
}
