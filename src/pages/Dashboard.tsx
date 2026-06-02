import { ContributionGrid } from '../components/dashboard/ContributionGrid';
import { JournalActivityGrid } from '../components/dashboard/JournalActivityGrid';
import { StageOverviewCard } from '../components/dashboard/StageOverviewCard';
import { StreakCard } from '../components/dashboard/StreakCard';
import { TodayTasksWidget } from '../components/dashboard/TodayTasksWidget';
import { XPProgressBar } from '../components/dashboard/XPProgressBar';
import { MilestoneList } from '../components/progress/MilestoneList';
import { getTodaysTip, securityTips } from '../data/securityTips';

export function Dashboard() {
  const tip = getTodaysTip();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl text-cyber-text">Dashboard</h1>
        <p className="mt-1 text-sm text-cyber-muted">Your local cloud security operation status.</p>
      </div>
      <div className="grid gap-5 xl:grid-cols-3">
        <StreakCard />
        <XPProgressBar />
        <TodayTasksWidget />
      </div>
      <section className="daily-intel-card glass-card p-5">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="font-display text-sm text-cyber-cyan">📡 DAILY INTEL</h2>
          <span className="rounded border border-cyber-cyan/30 px-2 py-1 text-[11px] uppercase text-cyber-cyan">{tip.category}</span>
        </div>
        <div className="flex gap-4">
          <div className="text-[32px] leading-none">{tip.icon}</div>
          <div className="min-w-0 flex-1">
            <p className="text-sm leading-6 text-cyber-text">{tip.tip}</p>
            <div className="mt-3 text-[11px] text-cyber-muted">
              Tip #{tip.id} of {securityTips.length} · Refreshes tomorrow
            </div>
          </div>
        </div>
      </section>
      <ContributionGrid />
      <JournalActivityGrid />
      <div className="grid gap-5 xl:grid-cols-2">
        <StageOverviewCard />
        <MilestoneList compact />
      </div>
    </div>
  );
}
