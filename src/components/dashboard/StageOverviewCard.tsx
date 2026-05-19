import { useAppStore } from '../../store/useAppStore';
import { useRoadmapStore } from '../../store/useRoadmapStore';
import { ProgressBar } from '../shared/ProgressBar';

export function StageOverviewCard() {
  const stages = useRoadmapStore((state) => state.stages);
  const topics = useRoadmapStore((state) => state.topics);
  const setPage = useAppStore((state) => state.setPage);

  return (
    <section className="glass-card p-5">
      <h2 className="mb-4 font-display text-lg">Stage Overview</h2>
      <div className="space-y-4">
        {stages.map((stage) => {
          const stageTopics = topics.filter((topic) => topic.stage_id === stage.id);
          const done = stageTopics.filter((topic) => topic.is_completed).length;
          const progress = stageTopics.length ? Math.round((done / stageTopics.length) * 100) : 0;
          return (
            <button key={stage.id} className="w-full text-left" onClick={() => setPage('roadmap', stage.id)}>
              <div className="mb-2 flex items-center justify-between gap-3">
                <span className="text-sm text-cyber-text">{stage.title}</span>
                <span className="text-[11px] text-cyber-muted">{done}/{stageTopics.length}</span>
              </div>
              <ProgressBar value={progress} color={stage.level === 'master' ? 'var(--accent-red)' : 'var(--accent-cyan)'} />
            </button>
          );
        })}
      </div>
    </section>
  );
}
