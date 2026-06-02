import { useEffect, useState } from 'react';
import { BarChart3, BookOpen, CalendarCheck, FileText, Gauge, Keyboard, Map, Settings, Terminal, type LucideIcon } from 'lucide-react';
import appIcon from '../../../build/icon.png';
import { type PageId, useAppStore } from '../../store/useAppStore';
import { useRoadmapStore } from '../../store/useRoadmapStore';
import { todayKey } from '../../utils/dateUtils';

const nav: Array<{ id: PageId; label: string; icon: LucideIcon }> = [
  { id: 'dashboard', label: 'Dashboard', icon: Gauge },
  { id: 'roadmap', label: 'Roadmap', icon: Map },
  { id: 'daily', label: 'Daily Tasks', icon: CalendarCheck },
  { id: 'journal', label: "Operator's Log", icon: BookOpen },
  { id: 'notepad', label: 'Notepad', icon: FileText },
  { id: 'typing', label: 'Typing Practice', icon: Keyboard },
  { id: 'cheatsheet', label: 'Cheat Sheet', icon: Terminal },
  { id: 'progress', label: 'Progress', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings }
];

export function Sidebar() {
  const page = useAppStore((state) => state.page);
  const setPage = useAppStore((state) => state.setPage);
  const profile = useRoadmapStore((state) => state.profile);
  const [todayHasLog, setTodayHasLog] = useState(true);

  useEffect(() => {
    window.electronAPI.journal.getOne(todayKey()).then((entry) => setTodayHasLog(Boolean(entry)));
  }, [page]);

  return (
    <aside className="flex w-64 shrink-0 flex-col border-r border-[var(--border-subtle)] bg-[var(--bg-panel)] p-4">
      <div className="mb-8 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded border border-[var(--border-glow)] bg-[rgba(122,162,247,0.10)] text-cyber-cyan">
          <img src={appIcon} alt="" className="h-9 w-9 rounded" />
        </div>
        <div>
          <div className="font-display text-base text-cyber-cyan">SOC PATH</div>
          <div className="text-[11px] uppercase text-cyber-muted">Local Training OS</div>
        </div>
      </div>
      <nav className="space-y-2">
        {nav.map((item) => {
          const Icon = item.icon;
          const active = page === item.id;
          return (
            <button
              key={item.id}
              className={`flex w-full items-center gap-3 rounded px-3 py-3 text-left transition-all duration-200 ${
                active
                  ? 'border-l-2 border-l-cyber-cyan bg-[rgba(122,162,247,0.12)] text-cyber-text'
                  : 'text-[var(--text-secondary)] hover:bg-[rgba(255,255,255,0.05)] hover:text-cyber-text'
              }`}
              onClick={() => setPage(item.id)}
            >
              <Icon size={18} />
              <span className="text-sm">{item.label}</span>
              {item.id === 'journal' && !todayHasLog ? <span className="ml-auto h-2 w-2 rounded-full bg-cyber-cyan shadow-[0_0_8px_rgba(122,162,247,0.6)]" /> : null}
            </button>
          );
        })}
      </nav>
      <div className="mt-auto glass-card p-3">
        <div className="text-[11px] uppercase text-cyber-muted">Total XP</div>
        <div className="font-display text-2xl text-cyber-cyan">{profile?.total_xp ?? 0}</div>
      </div>
      <div className="mt-3 rounded border border-[var(--border-subtle)] p-3">
        <div className="mb-2 font-display text-[10px] uppercase text-cyber-dim">Shortcuts</div>
        <div className="grid grid-cols-2 gap-x-3 gap-y-1 text-[10px] text-cyber-muted">
          <span>Ctrl+1</span>
          <span>Dashboard</span>
          <span>Ctrl+2</span>
          <span>Roadmap</span>
          <span>Ctrl+3</span>
          <span>Daily</span>
          <span>Ctrl+4</span>
          <span>Typing</span>
        </div>
      </div>
    </aside>
  );
}
