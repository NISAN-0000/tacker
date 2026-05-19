import { ChevronDown, ExternalLink, Lock } from 'lucide-react';
import { useEffect, useState } from 'react';
import { roadmapData } from '../../data/roadmapData';
import type { Stage, Task, Topic } from '../../types';
import { ProgressBar } from '../shared/ProgressBar';
import { TopicCard } from './TopicCard';

const levelColors = {
  beginner: '#9ece6a',
  intermediate: '#73daca',
  advanced: '#e0af68',
  master: '#f7768e',
  elite: '#bb9af7'
};

export function StageCard({ stage, topics, tasks, forceOpen }: { stage: Stage; topics: Topic[]; tasks: Task[]; forceOpen?: boolean }) {
  const [open, setOpen] = useState(forceOpen ?? stage.is_unlocked === 1);
  useEffect(() => {
    if (forceOpen) setOpen(true);
  }, [forceOpen]);
  const done = topics.filter((topic) => topic.is_completed).length;
  const progress = topics.length ? Math.round((done / topics.length) * 100) : 0;
  const locked = stage.is_unlocked === 0;
  const color = levelColors[stage.level];
  const resources = roadmapData.find((item) => item.id === stage.id)?.resources ?? [];

  return (
    <section className={`glass-card p-5 ${locked ? 'opacity-50 grayscale' : ''} ${stage.unlocked_at && !stage.is_completed ? 'stage-shimmer' : ''}`}>
      <button className="flex w-full items-start justify-between gap-5 text-left" onClick={() => setOpen((value) => !value)}>
        <div className="flex min-w-0 gap-4">
          <div className="font-display flex h-12 w-12 shrink-0 items-center justify-center rounded border text-lg" style={{ borderColor: `${color}66`, color }}>
            {stage.order_index}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="font-display text-2xl text-cyber-text">{stage.title}</h2>
              <span className="rounded border px-2 py-1 text-[11px] uppercase" style={{ color, borderColor: `${color}55`, backgroundColor: `${color}12` }}>
                {stage.level}
              </span>
              {locked && <Lock size={16} className="text-cyber-muted" />}
            </div>
            <p className="mt-2 max-w-4xl text-sm leading-6 text-cyber-muted">{stage.description}</p>
            <div className="mt-3 text-[11px] uppercase text-cyber-muted">Estimated duration: {stage.estimated_weeks} weeks</div>
          </div>
        </div>
        <ChevronDown className={`shrink-0 text-cyber-cyan transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      <div className="mt-5 flex items-center gap-4">
        <div className="flex-1">
          <ProgressBar value={progress} color={color} />
        </div>
        <span className="text-xs text-cyber-muted">{done} / {topics.length} topics done</span>
      </div>
      {open && (
        <div className="mt-5 space-y-3">
          {topics.map((topic) => (
            <TopicCard key={topic.id} topic={topic} tasks={tasks.filter((task) => task.topic_id === topic.id)} />
          ))}
          {resources.length > 0 && (
            <div className="rounded border border-[var(--border-subtle)] bg-white/[0.02] p-4">
              <div className="mb-3 font-display text-[11px] uppercase text-cyber-dim">📚 Free Resources</div>
              <div className="flex flex-wrap gap-2">
                {resources.map((resource) => (
                  <button key={resource.url} className="resource-link" onClick={() => window.electronAPI.openExternal(resource.url)}>
                    {resource.label} <ExternalLink size={12} />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
