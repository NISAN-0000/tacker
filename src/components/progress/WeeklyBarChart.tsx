import { format, startOfWeek, subWeeks } from 'date-fns';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useRoadmapStore } from '../../store/useRoadmapStore';

export function WeeklyBarChart() {
  const logs = useRoadmapStore((state) => state.dailyLogs);
  const weeks = Array.from({ length: 8 }, (_, index) => {
    const start = startOfWeek(subWeeks(new Date(), 7 - index), { weekStartsOn: 1 });
    const key = format(start, 'yyyy-MM-dd');
    const label = format(start, 'MMM d');
    return { key, label, xp: 0 };
  });
  logs.forEach((log) => {
    const weekKey = format(startOfWeek(new Date(`${log.log_date}T00:00:00`), { weekStartsOn: 1 }), 'yyyy-MM-dd');
    const match = weeks.find((week) => week.key === weekKey);
    if (match) match.xp += log.xp_earned;
  });

  return (
    <section className="glass-card h-[320px] p-5">
      <h2 className="mb-4 font-display text-lg">Weekly Activity</h2>
      <ResponsiveContainer width="100%" height="82%">
        <BarChart data={weeks}>
          <CartesianGrid stroke="rgba(255,255,255,0.05)" vertical={false} />
          <XAxis dataKey="label" tick={{ fill: '#565f89', fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: '#565f89', fontSize: 11 }} axisLine={false} tickLine={false} />
          <Tooltip contentStyle={{ background: '#1f2335', border: '1px solid rgba(122,162,247,0.18)', borderRadius: 8, color: '#c0caf5' }} />
          <Bar dataKey="xp" fill="#7aa2f7" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </section>
  );
}
