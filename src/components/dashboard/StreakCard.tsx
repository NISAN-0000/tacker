import { Flame } from 'lucide-react';
import { useRoadmapStore } from '../../store/useRoadmapStore';

export function StreakCard() {
  const profile = useRoadmapStore((state) => state.profile);
  const streak = profile?.current_streak ?? 0;
  return (
    <section className={`glass-card p-5 ${streak > 0 ? 'shadow-[0_0_28px_rgba(224,175,104,0.08)]' : ''}`}>
      <div className="mb-3 flex items-center justify-between">
        <span className="text-[11px] uppercase text-cyber-muted">Current Streak</span>
        <Flame className={streak >= 7 ? 'streak-pulse text-cyber-amber' : 'text-cyber-amber'} size={22} />
      </div>
      <div className="font-display text-[40px] leading-none text-cyber-amber">{streak} days</div>
      <div className="mt-3 text-xs text-cyber-muted">Longest record: {profile?.longest_streak ?? 0} days</div>
    </section>
  );
}
