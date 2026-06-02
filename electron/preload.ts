import { contextBridge, ipcRenderer } from 'electron';
import type { DailyLog, JournalEntry, Stage, TypingSessionInput, UserProfile } from '../src/types';

contextBridge.exposeInMainWorld('electronAPI', {
  getProfile: () => ipcRenderer.invoke('db:getProfile'),
  updateProfile: (data: Partial<Pick<UserProfile, 'name' | 'theme'>>) => ipcRenderer.invoke('db:updateProfile', data),

  getStages: () => ipcRenderer.invoke('db:getStages'),
  updateStage: (id: string, data: Partial<Stage>) => ipcRenderer.invoke('db:updateStage', id, data),

  getTopics: (stageId?: string) => ipcRenderer.invoke('db:getTopics', stageId),

  getTasks: (topicId?: string) => ipcRenderer.invoke('db:getTasks', topicId),
  completeTask: (taskId: string) => ipcRenderer.invoke('db:completeTask', taskId),
  uncompleteTask: (taskId: string) => ipcRenderer.invoke('db:uncompleteTask', taskId),

  getDailySchedule: (date: string) => ipcRenderer.invoke('db:getDailySchedule', date),
  generateDailySchedule: (date: string) => ipcRenderer.invoke('db:generateDailySchedule', date),

  getDailyLogs: (days: number) => ipcRenderer.invoke('db:getDailyLogs', days),
  upsertDailyLog: (date: string, data: Partial<DailyLog>) => ipcRenderer.invoke('db:upsertDailyLog', date, data),
  addStudyMinutes: (date: string, minutes: number) => ipcRenderer.invoke('db:addStudyMinutes', date, minutes),

  getMilestones: () => ipcRenderer.invoke('db:getMilestones'),
  checkMilestones: () => ipcRenderer.invoke('db:checkMilestones'),
  saveTopicNotes: (topicId: string, notes: string) => ipcRenderer.invoke('db:saveTopicNotes', topicId, notes),
  setLastDigestDate: (date: string) => ipcRenderer.invoke('db:setLastDigestDate', date),
  saveTypingSession: (data: TypingSessionInput) => ipcRenderer.invoke('db:saveTypingSession', data),
  getTypingSessions: (limit?: number) => ipcRenderer.invoke('db:getTypingSessions', limit),
  getTypingPersonalBests: () => ipcRenderer.invoke('db:getTypingPersonalBests'),
  getTypingDailyStats: (days?: number) => ipcRenderer.invoke('db:getTypingDailyStats', days),
  getTypingOverallStats: () => ipcRenderer.invoke('db:getTypingOverallStats'),

  exportData: () => ipcRenderer.invoke('db:exportData'),
  resetProgress: () => ipcRenderer.invoke('db:resetProgress'),
  journal: {
    upsert: (date: string, data: Partial<JournalEntry>) => ipcRenderer.invoke('journal:upsert', date, data),
    getOne: (date: string) => ipcRenderer.invoke('journal:getOne', date),
    getAll: (limit?: number, offset?: number) => ipcRenderer.invoke('journal:getAll', limit, offset),
    getStarred: () => ipcRenderer.invoke('journal:getStarred'),
    search: (query: string) => ipcRenderer.invoke('journal:search', query),
    getByTag: (tag: string) => ipcRenderer.invoke('journal:getByTag', tag),
    getStats: () => ipcRenderer.invoke('journal:getStats'),
    getStreak: () => ipcRenderer.invoke('journal:getStreak'),
    toggleStar: (id: number) => ipcRenderer.invoke('journal:toggleStar', id),
    delete: (id: number) => ipcRenderer.invoke('journal:delete', id),
    exportMarkdown: () => ipcRenderer.invoke('journal:exportMarkdown'),
    getSettings: () => ipcRenderer.invoke('journal:getSettings'),
    setPin: (pinHash: string) => ipcRenderer.invoke('journal:setPin', pinHash),
    verifyPin: (pinHash: string) => ipcRenderer.invoke('journal:verifyPin', pinHash),
    setRequirePin: (requirePin: boolean) => ipcRenderer.invoke('journal:setRequirePin', requirePin)
  },
  openExternal: (url: string) => ipcRenderer.invoke('app:openExternal', url),
  notify: (title: string, body: string) => ipcRenderer.invoke('app:notify', title, body),
  windowControl: (action: 'minimize' | 'maximize' | 'close') => ipcRenderer.invoke('window:control', action)
});
