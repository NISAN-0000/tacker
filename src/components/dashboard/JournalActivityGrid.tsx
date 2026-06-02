import { format } from 'date-fns';
import { useEffect, useMemo, useState } from 'react';
import type { JournalEntry } from '../../types';
import { useAppStore } from '../../store/useAppStore';
import { rollingYearDays, todayKey } from '../../utils/dateUtils';

function cellColor(words: number) {
  if (words === 0) return '#1a2035';
  if (words <= 50) return '#2d3a6e';
  if (words <= 150) return '#4a5fa8';
  if (words <= 300) return '#7aa2f7';
  return '#c0d4ff';
}

export function JournalActivityGrid() {
  const openJournalDate = useAppStore((state) => state.openJournalDate);
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const today = todayKey();

  useEffect(() => {
    window.electronAPI.journal.getAll(500, 0).then(setEntries);
  }, []);

  const cells = useMemo(() => {
    const byDate = new Map(entries.map((entry) => [entry.entry_date, entry]));
    return rollingYearDays().map((day) => {
      const key = format(day, 'yyyy-MM-dd');
      const entry = byDate.get(key);
      return { key, words: entry?.word_count ?? 0, mood: entry?.mood ?? 0 };
    });
  }, [entries]);

  return (
    <section className="glass-card p-5">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-display text-lg text-cyber-text">Writing Activity</h2>
        <span className="text-[11px] uppercase text-cyber-muted">Operator's Log</span>
      </div>
      <div className="overflow-x-auto pb-2">
        <div className="grid w-max grid-flow-col grid-rows-7 gap-[4px]">
          {cells.map((cell, index) => (
            <button
              key={cell.key}
              title={`${cell.key} - ${cell.words} words - Mood: ${cell.mood || '-'}`}
              className={`grid-cell h-[11px] w-[11px] rounded-[3px] ${cell.key === today ? 'ring-1 ring-cyber-cyan ring-offset-1 ring-offset-cyber-bg' : ''}`}
              style={{ backgroundColor: cellColor(cell.words), animationDelay: `${Math.min(index * 4, 900)}ms` }}
              onClick={() => openJournalDate(cell.key)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
