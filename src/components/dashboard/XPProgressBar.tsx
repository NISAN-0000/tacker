import { LEVELS, getLevelFromXP, getLevelProgress, getXPToNextLevel } from '../../utils/xpUtils';
import { useRoadmapStore } from '../../store/useRoadmapStore';
import { ProgressBar } from '../shared/ProgressBar';

export function XPProgressBar() {
  const xp = useRoadmapStore((state) => state.profile?.total_xp ?? 0);
  const level = getLevelFromXP(xp);
  const next = LEVELS.find((candidate) => candidate.minXP === level.maxXP);
  return (
    <section className="glass-card p-5">
      <div className="mb-4 flex items-center justify-between">
        <span className="text-[11px] uppercase text-cyber-muted">Level & XP</span>
        <span className="text-2xl">{level.icon}</span>
      </div>
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <div className="font-display text-2xl" style={{ color: level.color }}>
            {level.label}
          </div>
          <div className="text-xs text-cyber-muted">{xp} / {level.maxXP} XP</div>
        </div>
        <div className="text-right text-xs text-cyber-muted">+{getXPToNextLevel(xp)} XP to {next?.label ?? 'Cap'}</div>
      </div>
      <ProgressBar value={getLevelProgress(xp)} color={level.color} />
    </section>
  );
}
