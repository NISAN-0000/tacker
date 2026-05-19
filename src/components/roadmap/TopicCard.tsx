import { ChevronDown, FileText } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Task, Topic } from '../../types';
import { useRoadmapStore } from '../../store/useRoadmapStore';
import { ProgressBar } from '../shared/ProgressBar';
import { TaskItem } from './TaskItem';

export function TopicCard({ topic, tasks }: { topic: Topic; tasks: Task[] }) {
  const refreshAll = useRoadmapStore((state) => state.refreshAll);
  const [open, setOpen] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);
  const [notes, setNotes] = useState(topic.notes ?? '');
  const [saved, setSaved] = useState(false);
  const done = tasks.filter((task) => task.is_completed).length;
  const progress = tasks.length ? Math.round((done / tasks.length) * 100) : 0;

  useEffect(() => {
    setNotes(topic.notes ?? '');
  }, [topic.notes]);

  async function saveNotes() {
    await window.electronAPI.saveTopicNotes(topic.id, notes);
    setSaved(true);
    await refreshAll();
    window.setTimeout(() => setSaved(false), 1500);
  }

  return (
    <div className="rounded border border-white/10 bg-white/[0.025] p-4">
      <button className="flex w-full items-start justify-between gap-4 text-left" onClick={() => setOpen((value) => !value)}>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base text-cyber-text">{topic.title}</h3>
            <span className="text-[11px] text-cyber-muted">{topic.xp_reward} XP pool</span>
          </div>
          <p className="mt-1 text-xs leading-5 text-cyber-muted">{topic.description}</p>
        </div>
        <ChevronDown className={`shrink-0 text-cyber-cyan transition-transform ${open ? 'rotate-180' : ''}`} size={18} />
      </button>
      <div className="mt-3 flex items-center gap-3">
        <div className="flex-1">
          <ProgressBar value={progress} />
        </div>
        <span className="text-[11px] text-cyber-muted">{done}/{tasks.length} tasks</span>
      </div>
      {open && (
        <div className="mt-4 space-y-2">
          {tasks.map((task) => (
            <TaskItem key={task.id} task={task} />
          ))}
          <div className="pt-2">
            <button className="flex items-center gap-2 rounded border border-[var(--border-subtle)] px-3 py-2 text-xs text-cyber-muted hover:text-cyber-cyan" onClick={() => setNotesOpen((value) => !value)}>
              <FileText size={14} /> Notes
            </button>
            {notesOpen && (
              <div className="mt-3">
                <textarea
                  value={notes}
                  onChange={(event) => setNotes(event.target.value)}
                  onBlur={saveNotes}
                  className="min-h-[80px] w-full resize-y rounded border border-[var(--border-subtle)] bg-transparent p-[10px] font-mono text-xs text-cyber-text outline-none focus:border-cyber-cyan/40"
                  placeholder="Add your notes, key commands, or observations for this topic..."
                />
                <div className={`mt-1 text-[11px] text-cyber-muted transition-opacity ${saved ? 'opacity-100' : 'opacity-0'}`}>Saved ✓</div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
