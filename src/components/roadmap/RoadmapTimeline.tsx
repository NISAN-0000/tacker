import type { LevelId } from '../../types';
import { useAppStore } from '../../store/useAppStore';
import { useRoadmapStore } from '../../store/useRoadmapStore';
import { StageCard } from './StageCard';

export function RoadmapTimeline({ filter }: { filter: 'all' | Exclude<LevelId, 'elite'> }) {
  const selectedStageId = useAppStore((state) => state.selectedStageId);
  const stages = useRoadmapStore((state) => state.stages);
  const topics = useRoadmapStore((state) => state.topics);
  const tasks = useRoadmapStore((state) => state.tasks);
  const visible = stages.filter((stage) => filter === 'all' || stage.level === filter);
  return (
    <div className="space-y-5">
      {visible.map((stage) => (
        <StageCard
          key={stage.id}
          stage={stage}
          forceOpen={selectedStageId === stage.id}
          topics={topics.filter((topic) => topic.stage_id === stage.id)}
          tasks={tasks.filter((task) => task.stage_id === stage.id)}
        />
      ))}
    </div>
  );
}
