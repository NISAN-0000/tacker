import { PolarAngleAxis, PolarGrid, Radar, RadarChart as ReRadarChart, ResponsiveContainer } from 'recharts';
import { domainMap } from '../../data/roadmapData';
import { useRoadmapStore } from '../../store/useRoadmapStore';

const domains = ['IAM & Identity', 'Network Security', 'Data Protection', 'Threat Detection', 'Pentesting', 'Compliance'];

export function SkillRadarChart() {
  const topics = useRoadmapStore((state) => state.topics);
  const tasks = useRoadmapStore((state) => state.tasks);
  const data = domains.map((domain) => {
    const domainTopicIds = topics.filter((topic) => domainMap[topic.id] === domain).map((topic) => topic.id);
    const domainTasks = tasks.filter((task) => domainTopicIds.includes(task.topic_id));
    const done = domainTasks.filter((task) => task.is_completed).length;
    return { domain, score: domainTasks.length ? Math.round((done / domainTasks.length) * 100) : 0 };
  });

  return (
    <section className="glass-card h-[360px] p-5">
      <h2 className="mb-4 font-display text-lg">Skill Radar</h2>
      <ResponsiveContainer width="100%" height="85%">
        <ReRadarChart data={data}>
          <PolarGrid stroke="rgba(122,162,247,0.18)" />
          <PolarAngleAxis dataKey="domain" tick={{ fill: '#c0caf5', fontSize: 11 }} />
          <Radar dataKey="score" stroke="#7aa2f7" fill="#7aa2f7" fillOpacity={0.18} />
        </ReRadarChart>
      </ResponsiveContainer>
    </section>
  );
}
