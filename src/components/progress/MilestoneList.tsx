import { Lock } from 'lucide-react';
import { useRoadmapStore } from '../../store/useRoadmapStore';
import type { Milestone } from '../../types';

const milestoneGroups: Array<{ title: string; matches: (milestone: Milestone) => boolean }> = [
  { title: '🔥 Streaks', matches: (milestone) => milestone.condition_type === 'streak' },
  { title: '⚡ XP', matches: (milestone) => milestone.condition_type === 'xp_threshold' },
  { title: '📋 Tasks', matches: (milestone) => milestone.condition_type === 'tasks_count' },
  { title: '🔬 Labs', matches: (milestone) => milestone.condition_type === 'lab_count' || milestone.condition_type === 'labs_count' },
  { title: '🏗️ Stages', matches: (milestone) => milestone.condition_type === 'stage_complete' },
  { title: '⌨️ Typing', matches: (milestone) => milestone.condition_type.startsWith('typing_') },
  { title: '🔒 Secret', matches: (milestone) => milestone.is_hidden === 1 }
];

function MilestoneCard({ milestone }: { milestone: Milestone }) {
  const isMystery = milestone.is_hidden === 1 && milestone.is_unlocked === 0;
  const isSecretUnlocked = milestone.is_hidden === 1 && milestone.is_unlocked === 1;
  return (
    <div
      key={milestone.id}
      title={isMystery ? undefined : milestone.description}
      className={`rounded border border-white/10 bg-white/[0.025] p-3 ${
        milestone.is_unlocked ? 'text-cyber-text' : 'opacity-45 grayscale'
      } ${isMystery ? 'milestone-hidden opacity-100' : ''} ${isSecretUnlocked ? 'milestone-secret-unlocked stage-shimmer' : ''}`}
    >
      <div className="flex items-center gap-3">
        <span className="text-2xl">{isMystery ? '🔒' : milestone.is_unlocked ? milestone.icon : <Lock size={20} />}</span>
        <div>
          <div className="text-sm">{isMystery ? '???' : milestone.title}</div>
          <div className="text-[11px] text-cyber-muted">
            {isMystery ? 'Hidden achievement — keep playing to discover' : milestone.is_unlocked ? milestone.unlocked_at ?? 'Unlocked' : milestone.description}
          </div>
        </div>
      </div>
    </div>
  );
}

export function MilestoneList({ compact = false }: { compact?: boolean }) {
  const milestones = useRoadmapStore((state) => state.milestones);
  const list = compact ? milestones.filter((milestone) => milestone.is_unlocked).slice(0, 3) : milestones;
  const grouped = milestoneGroups.map((group) => ({ ...group, milestones: list.filter(group.matches) })).filter((group) => group.milestones.length > 0);
  return (
    <section className="glass-card p-5">
      <h2 className="mb-4 font-display text-lg">{compact ? 'Recent Milestones' : 'Milestones'}</h2>
      <div className={compact ? 'space-y-3' : 'space-y-6'}>
        {compact
          ? list.map((milestone) => <MilestoneCard key={milestone.id} milestone={milestone} />)
          : grouped.map((group) => (
              <div key={group.title}>
                <h3 className="mb-3 font-display text-sm text-cyber-cyan">{group.title}</h3>
                <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                  {group.milestones.map((milestone) => (
                    <MilestoneCard key={milestone.id} milestone={milestone} />
                  ))}
                </div>
              </div>
            ))}
        {list.length === 0 && <p className="text-sm text-cyber-muted">Complete your first task to earn achievements.</p>}
      </div>
    </section>
  );
}
