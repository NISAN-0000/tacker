import type { TaskType } from '../../types';

const taskStyle: Record<TaskType, { icon: string; color: string; label: string }> = {
  read: { icon: '📖', color: '#7aa2f7', label: 'Read' },
  lab: { icon: '🔬', color: '#9ece6a', label: 'Lab' },
  quiz: { icon: '🧪', color: '#e0af68', label: 'Quiz' },
  research: { icon: '💡', color: '#bb9af7', label: 'Research' },
  project: { icon: '🏗️', color: '#f7768e', label: 'Project' },
  study: { icon: '📖', color: '#7aa2f7', label: 'Study' }
};

export function Badge({ children, color = 'var(--accent-cyan)' }: { children: React.ReactNode; color?: string }) {
  return (
    <span
      className="inline-flex items-center rounded border px-2 py-1 text-[11px] uppercase leading-none"
      style={{ borderColor: `${color}55`, color, backgroundColor: `${color}12` }}
    >
      {children}
    </span>
  );
}

export function TaskTypeBadge({ type }: { type: TaskType }) {
  const style = taskStyle[type];
  return (
    <Badge color={style.color}>
      <span className="mr-1">{style.icon}</span>
      {style.label}
    </Badge>
  );
}
