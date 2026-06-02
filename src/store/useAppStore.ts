import { create } from 'zustand';
import type { CompleteTaskResult, Milestone, Stage } from '../types';

export type PageId = 'dashboard' | 'roadmap' | 'daily' | 'journal' | 'notepad' | 'progress' | 'typing' | 'cheatsheet' | 'settings';

interface XpToast {
  id: number;
  xp: number;
}

interface AppState {
  page: PageId;
  selectedStageId: string | null;
  selectedJournalDate: string | null;
  xpToasts: XpToast[];
  unlockModal: { title: string; body: string } | null;
  setPage: (page: PageId, selectedStageId?: string | null) => void;
  openJournalDate: (date: string) => void;
  addXpToast: (xp: number) => void;
  dismissXpToast: (id: number) => void;
  showUnlock: (stage: Stage | undefined, allComplete?: boolean) => void;
  showMilestones: (milestones: Milestone[]) => void;
  closeUnlock: () => void;
}

const narratives: Record<string, string> = {
  stage_1:
    'Your operation begins. Every elite cloud security engineer started exactly where you are now. The cloud holds secrets - learn to find them.',
  stage_2:
    "The fundamentals are yours. Now we go deeper. Threats are no longer abstract - you're beginning to see the attack surface.",
  stage_3:
    "You've crossed into advanced territory. The gap between you and most professionals is widening. Think like an attacker. Defend like an architect.",
  stage_4:
    "Few reach this level. This is where mastery begins. You're not just learning security - you're engineering it at scale.",
  all_complete: 'Objective complete. You are now among the elite. The cloud bends to your will.'
};

export const useAppStore = create<AppState>((set) => ({
  page: 'dashboard',
  selectedStageId: null,
  selectedJournalDate: null,
  xpToasts: [],
  unlockModal: null,
  setPage: (page, selectedStageId = null) => set({ page, selectedStageId }),
  openJournalDate: (date) => set({ page: 'journal', selectedJournalDate: date }),
  addXpToast: (xp) => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    set((state) => ({ xpToasts: [...state.xpToasts, { id, xp }] }));
    window.setTimeout(() => useAppStore.getState().dismissXpToast(id), 1400);
  },
  dismissXpToast: (id) => set((state) => ({ xpToasts: state.xpToasts.filter((toast) => toast.id !== id) })),
  showUnlock: (stage, allComplete) => {
    if (allComplete) {
      set({ unlockModal: { title: 'Objective Complete', body: narratives.all_complete } });
      return;
    }
    if (stage) set({ unlockModal: { title: `${stage.title} Unlocked`, body: narratives[stage.id] ?? stage.description } });
  },
  showMilestones: (milestones) => {
    if (milestones.length > 0) {
      set({
        unlockModal: {
          title: `${milestones.length} Achievement${milestones.length === 1 ? '' : 's'} Unlocked`,
          body: milestones.map((milestone) => `${milestone.icon} ${milestone.title}`).join('  ')
        }
      });
    }
  },
  closeUnlock: () => set({ unlockModal: null })
}));

export function handleCompletionFeedback(result: CompleteTaskResult) {
  if (result.xpGained > 0) useAppStore.getState().addXpToast(result.xpGained);
  if (result.stageUnlocked || result.allComplete) useAppStore.getState().showUnlock(result.stageUnlocked, result.allComplete);
  else if (result.milestonesUnlocked.length > 0) useAppStore.getState().showMilestones(result.milestonesUnlocked);
}
