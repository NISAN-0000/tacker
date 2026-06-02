import { useEffect, useState } from 'react';
import { format, startOfWeek, subDays } from 'date-fns';
import { Layout } from './components/layout/Layout';
import { WeeklyDigestModal } from './components/shared/WeeklyDigestModal';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { CheatSheet } from './pages/CheatSheet';
import { Dashboard } from './pages/Dashboard';
import { DailyTasks } from './pages/DailyTasks';
import { Journal } from './pages/Journal';
import { Notepad } from './pages/Notepad';
import { Progress } from './pages/Progress';
import { Roadmap } from './pages/Roadmap';
import { Settings } from './pages/Settings';
import { TypingPractice } from './pages/TypingPractice';
import { useAppStore } from './store/useAppStore';
import { useRoadmapStore } from './store/useRoadmapStore';

export default function App() {
  const page = useAppStore((state) => state.page);
  const setPage = useAppStore((state) => state.setPage);
  const hydrate = useRoadmapStore((state) => state.hydrate);
  const refreshAll = useRoadmapStore((state) => state.refreshAll);
  const isLoading = useRoadmapStore((state) => state.isLoading);
  const profile = useRoadmapStore((state) => state.profile);
  const logs = useRoadmapStore((state) => state.dailyLogs);
  const [digestWeekStart, setDigestWeekStart] = useState<Date | null>(null);

  useKeyboardShortcuts();

  useEffect(() => {
    hydrate();
  }, [hydrate]);

  useEffect(() => {
    if (isLoading || !profile) return;
    const today = new Date();
    if (today.getDay() !== 1) return;
    const thisMonday = startOfWeek(today, { weekStartsOn: 1 });
    const thisMondayKey = format(thisMonday, 'yyyy-MM-dd');
    if (profile.last_digest_date === thisMondayKey) return;

    setDigestWeekStart(startOfWeek(subDays(today, 7), { weekStartsOn: 1 }));
    window.electronAPI.setLastDigestDate(thisMondayKey).then(() => refreshAll());
  }, [isLoading, profile, refreshAll]);

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center bg-cyber-bg">
        <div className="glass-card p-8 text-center">
          <div className="font-display text-2xl text-cyber-cyan">Initializing Tracker</div>
          <div className="mt-2 text-sm text-cyber-muted">Seeding local SQLite mission data...</div>
        </div>
      </div>
    );
  }

  return (
    <Layout>
      {page === 'dashboard' && <Dashboard />}
      {page === 'roadmap' && <Roadmap />}
      {page === 'daily' && <DailyTasks />}
      {page === 'journal' && <Journal />}
      {page === 'notepad' && <Notepad />}
      {page === 'progress' && <Progress />}
      {page === 'typing' && <TypingPractice />}
      {page === 'cheatsheet' && <CheatSheet />}
      {page === 'settings' && <Settings />}
      {digestWeekStart && (
        <WeeklyDigestModal
          logs={logs}
          weekStart={digestWeekStart}
          onClose={() => {
            setDigestWeekStart(null);
            setPage('daily');
          }}
        />
      )}
    </Layout>
  );
}
