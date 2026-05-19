import { useState } from 'react';
import { CheckCircle2, Plus, Shuffle } from 'lucide-react';
import { Modal } from '../components/shared/Modal';
import { TaskTypeBadge } from '../components/shared/Badge';
import { useRoadmapStore } from '../store/useRoadmapStore';
import { prettyDate, todayKey } from '../utils/dateUtils';

export function DailyTasks() {
  const schedule = useRoadmapStore((state) => state.dailySchedule);
  const completeTask = useRoadmapStore((state) => state.completeTask);
  const uncompleteTask = useRoadmapStore((state) => state.uncompleteTask);
  const shuffle = useRoadmapStore((state) => state.shuffleDailySchedule);
  const refresh = useRoadmapStore((state) => state.refreshAll);
  const [customOpen, setCustomOpen] = useState(false);
  const [customTitle, setCustomTitle] = useState('');
  const remaining = schedule.filter((item) => item.task.is_completed === 0).length;
  const minutes = schedule.filter((item) => item.task.is_completed === 0).reduce((sum, item) => sum + item.task.estimated_minutes, 0);
  const earned = schedule.filter((item) => item.task.is_completed === 1).reduce((sum, item) => sum + item.task.xp_reward, 0);

  async function addCustomTask() {
    const title = customTitle.trim();
    if (!title) return;
    await window.electronAPI.upsertDailyLog(todayKey(), { notes: `Custom task: ${title}` });
    setCustomTitle('');
    setCustomOpen(false);
    await refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl uppercase">Today - {prettyDate(new Date())}</h1>
          <p className="mt-1 text-sm text-cyber-muted">{remaining} tasks remaining · Est. {minutes} minutes</p>
        </div>
        <div className="flex gap-2">
          <button className="flex items-center gap-2 rounded border border-cyber-cyan/30 px-3 py-2 text-cyber-cyan hover:bg-cyber-cyan/10" onClick={shuffle}>
            <Shuffle size={16} /> Shuffle Today's Tasks
          </button>
          <button className="flex items-center gap-2 rounded border border-white/10 px-3 py-2 text-cyber-text hover:bg-white/5" onClick={() => setCustomOpen(true)}>
            <Plus size={16} /> Add Custom Task
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {schedule.map((item) => (
          <label key={item.id} className="glass-card flex cursor-pointer items-start gap-4 p-4">
            <input
              type="checkbox"
              checked={item.task.is_completed === 1}
              onChange={(event) => (event.target.checked ? completeTask(item.task.id) : uncompleteTask(item.task.id))}
              className="mt-1 h-5 w-5 accent-cyber-cyan"
            />
            <div className="min-w-0 flex-1">
              <div className={`text-base ${item.task.is_completed ? 'text-cyber-muted line-through' : 'text-cyber-text'}`}>{item.task.title}</div>
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <TaskTypeBadge type={item.task.task_type} />
                <span className="text-xs text-cyber-muted">{item.task.estimated_minutes} min · {item.task.xp_reward} XP</span>
              </div>
            </div>
          </label>
        ))}
      </div>

      {schedule.length > 0 && remaining === 0 && (
        <div className="glass-card border-cyber-cyan/30 p-6 text-center">
          <CheckCircle2 className="mx-auto mb-3 text-cyber-cyan" size={34} />
          <div className="font-display text-xl text-cyber-cyan">All done! +{earned} XP earned today. Streak maintained!</div>
        </div>
      )}

      {customOpen && (
        <Modal
          title="Add Custom Task"
          onClose={() => setCustomOpen(false)}
          actions={
            <button className="rounded border border-cyber-cyan/40 px-4 py-2 text-cyber-cyan hover:bg-cyber-cyan/10" onClick={addCustomTask}>
              Add Task
            </button>
          }
        >
          <input
            autoFocus
            value={customTitle}
            onChange={(event) => setCustomTitle(event.target.value)}
            className="w-full rounded border border-[var(--border-subtle)] bg-cyber-secondary px-3 py-2 text-cyber-text outline-none focus:border-cyber-cyan/50"
            placeholder="Custom objective"
          />
          <p className="mt-3 text-xs text-cyber-muted">Custom objectives are tracked in today's local notes and award no XP.</p>
        </Modal>
      )}
    </div>
  );
}
