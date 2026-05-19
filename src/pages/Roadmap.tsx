import { useMemo, useState } from 'react';
import { RoadmapTimeline } from '../components/roadmap/RoadmapTimeline';
import type { LevelId } from '../types';
import { useRoadmapStore } from '../store/useRoadmapStore';

const filters: Array<'all' | Exclude<LevelId, 'elite'>> = ['all', 'beginner', 'intermediate', 'advanced', 'master'];

export function Roadmap() {
  const [filter, setFilter] = useState<'all' | Exclude<LevelId, 'elite'>>('all');
  const tasks = useRoadmapStore((state) => state.tasks);
  const complete = tasks.filter((task) => task.is_completed).length;
  const totalXp = useMemo(() => tasks.reduce((sum, task) => sum + task.xp_reward, 0), [tasks]);
  const overall = tasks.length ? Math.round((complete / tasks.length) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl">Roadmap</h1>
          <p className="mt-1 text-sm text-cyber-muted">{overall}% overall complete · Total XP possible: {totalXp.toLocaleString()}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {filters.map((item) => (
            <button
              key={item}
              onClick={() => setFilter(item)}
              className={`rounded border px-3 py-2 text-xs uppercase ${
                filter === item ? 'border-cyber-cyan bg-cyber-cyan/10 text-cyber-cyan' : 'border-white/10 text-cyber-muted hover:text-cyber-text'
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>
      <RoadmapTimeline filter={filter} />
    </div>
  );
}
