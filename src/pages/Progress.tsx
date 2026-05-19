import { differenceInCalendarDays } from 'date-fns';
import { MilestoneList } from '../components/progress/MilestoneList';
import { SkillRadarChart } from '../components/progress/RadarChart';
import { WeeklyBarChart } from '../components/progress/WeeklyBarChart';
import { useRoadmapStore } from '../store/useRoadmapStore';

export function Progress() {
  const profile = useRoadmapStore((state) => state.profile);
  const tasks = useRoadmapStore((state) => state.tasks);
  const logs = useRoadmapStore((state) => state.dailyLogs);
  const total = tasks.length;
  const completed = tasks.filter((task) => task.is_completed).length;
  const labs = tasks.filter((task) => task.task_type === 'lab' && task.is_completed).length;
  const activeDays = logs.filter((log) => log.xp_earned > 0 || log.tasks_completed > 0).length;
  const last14 = logs.slice(-14);
  const avgDaily = last14.length ? last14.reduce((sum, log) => sum + log.xp_earned, 0) / 14 : 0;
  const daysToMaster = avgDaily > 0 ? Math.ceil(Math.max(0, 6100 - (profile?.total_xp ?? 0)) / avgDaily) : null;
  const createdDays = profile?.created_at ? differenceInCalendarDays(new Date(), new Date(profile.created_at)) + 1 : 1;

  const stats = [
    ['Total XP earned', profile?.total_xp ?? 0],
    ['Tasks completed', `${completed} / ${total}`],
    ['Labs completed', labs],
    ['Longest streak', `${profile?.longest_streak ?? 0} days`],
    ['Days active', `${activeDays} / ${createdDays}`],
    ['Est. days to Master', daysToMaster ?? 'Insufficient data']
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl">Progress</h1>
        <p className="mt-1 text-sm text-cyber-muted">Analytics across skill domains, activity, and achievements.</p>
      </div>
      <div className="grid gap-5 xl:grid-cols-2">
        <SkillRadarChart />
        <WeeklyBarChart />
      </div>
      <section className="grid gap-3 md:grid-cols-2 xl:grid-cols-6">
        {stats.map(([label, value]) => (
          <div key={label} className="glass-card p-4">
            <div className="text-[11px] uppercase text-cyber-muted">{label}</div>
            <div className="mt-2 font-display text-xl text-cyber-cyan">{value}</div>
          </div>
        ))}
      </section>
      <MilestoneList />
    </div>
  );
}
