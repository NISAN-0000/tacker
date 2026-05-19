import { create } from 'zustand';
import type { CompleteTaskResult, DailyLog, DailyScheduleItem, Milestone, Stage, Task, Topic, UserProfile } from '../types';
import { todayKey } from '../utils/dateUtils';
import { handleCompletionFeedback } from './useAppStore';

interface RoadmapState {
  profile: UserProfile | null;
  stages: Stage[];
  topics: Topic[];
  tasks: Task[];
  dailySchedule: DailyScheduleItem[];
  dailyLogs: DailyLog[];
  milestones: Milestone[];
  isLoading: boolean;
  hydrate: () => Promise<void>;
  refreshAll: () => Promise<void>;
  completeTask: (taskId: string) => Promise<CompleteTaskResult>;
  uncompleteTask: (taskId: string) => Promise<void>;
  generateDailySchedule: () => Promise<void>;
  shuffleDailySchedule: () => Promise<void>;
  updateProfileName: (name: string) => Promise<void>;
  resetProgress: () => Promise<void>;
}

async function loadSnapshot() {
  const today = todayKey();
  let schedule = await window.electronAPI.getDailySchedule(today);
  if (schedule.length === 0) schedule = await window.electronAPI.generateDailySchedule(today);
  const [profile, stages, topics, tasks, dailyLogs, milestones] = await Promise.all([
    window.electronAPI.getProfile(),
    window.electronAPI.getStages(),
    window.electronAPI.getTopics(),
    window.electronAPI.getTasks(),
    window.electronAPI.getDailyLogs(365),
    window.electronAPI.getMilestones()
  ]);
  return { profile, stages, topics, tasks, dailySchedule: schedule, dailyLogs, milestones };
}

export const useRoadmapStore = create<RoadmapState>((set, get) => ({
  profile: null,
  stages: [],
  topics: [],
  tasks: [],
  dailySchedule: [],
  dailyLogs: [],
  milestones: [],
  isLoading: true,
  hydrate: async () => {
    set({ isLoading: true });
    try {
      const snapshot = await loadSnapshot();
      set({ ...snapshot, isLoading: false });
    } catch (error) {
      console.error('Failed to initialize tracker', error);
      set({ isLoading: false });
    }
  },
  refreshAll: async () => {
    const snapshot = await loadSnapshot();
    set({ ...snapshot, isLoading: false });
  },
  completeTask: async (taskId) => {
    const result = await window.electronAPI.completeTask(taskId);
    handleCompletionFeedback(result);
    await get().refreshAll();
    return result;
  },
  uncompleteTask: async (taskId) => {
    await window.electronAPI.uncompleteTask(taskId);
    await get().refreshAll();
  },
  generateDailySchedule: async () => {
    const schedule = await window.electronAPI.generateDailySchedule(todayKey());
    const tasks = await window.electronAPI.getTasks();
    set({ dailySchedule: schedule, tasks });
  },
  shuffleDailySchedule: async () => {
    const schedule = await window.electronAPI.generateDailySchedule(todayKey());
    const tasks = await window.electronAPI.getTasks();
    set({ dailySchedule: schedule, tasks });
  },
  updateProfileName: async (name) => {
    const profile = await window.electronAPI.updateProfile({ name });
    set({ profile });
  },
  resetProgress: async () => {
    await window.electronAPI.resetProgress();
    await get().refreshAll();
  }
}));
