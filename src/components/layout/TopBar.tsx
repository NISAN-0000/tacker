import { Minus, Square, X } from 'lucide-react';
import { useRoadmapStore } from '../../store/useRoadmapStore';

export function TopBar() {
  const profile = useRoadmapStore((state) => state.profile);
  return (
    <header className="drag-region flex h-12 shrink-0 items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-panel)] px-4">
      <div className="flex items-center gap-3">
        <div className="h-2 w-2 rounded-full bg-cyber-cyan shadow-[0_0_10px_rgba(122,162,247,0.55)]" />
        <span className="font-display text-sm uppercase text-cyber-text">Cloud Security Roadmap Tracker</span>
      </div>
      <div className="no-drag flex items-center gap-2">
        <span className="mr-3 text-[11px] uppercase text-cyber-muted">Operator: {profile?.name ?? 'Hacker'}</span>
        <button className="rounded p-2 text-cyber-muted hover:bg-white/5 hover:text-cyber-text" onClick={() => window.electronAPI.windowControl('minimize')} aria-label="Minimize">
          <Minus size={15} />
        </button>
        <button className="rounded p-2 text-cyber-muted hover:bg-white/5 hover:text-cyber-text" onClick={() => window.electronAPI.windowControl('maximize')} aria-label="Maximize">
          <Square size={13} />
        </button>
        <button className="rounded p-2 text-cyber-muted hover:bg-cyber-red/20 hover:text-cyber-red" onClick={() => window.electronAPI.windowControl('close')} aria-label="Close">
          <X size={15} />
        </button>
      </div>
    </header>
  );
}
