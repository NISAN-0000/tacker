import { app, BrowserWindow, ipcMain, Notification, shell } from 'electron';
import { join } from 'node:path';
import { writeFileSync } from 'node:fs';
import { electronApp, is, optimizer } from '@electron-toolkit/utils';
import { initDatabase, getDatabase } from './db/database';
import {
  checkMilestones,
  addStudyMinutes,
  completeTask,
  exportAllData,
  exportJournalAsMarkdown,
  generateDailySchedule,
  getDailyLogs,
  getDailySchedule,
  getJournalEntries,
  getJournalEntriesByTag,
  getJournalEntry,
  getJournalSettings,
  getJournalStats,
  getJournalStreak,
  getMilestones,
  getStarredEntries,
  getTypingDailyStats,
  getTypingOverallStats,
  getTypingPersonalBests,
  getTypingSessions,
  getProfile,
  getStages,
  getTasks,
  getTopics,
  resetProgress,
  saveTopicNotes,
  saveTypingSession,
  searchJournalEntries,
  setLastDigestDate,
  setJournalPin,
  setJournalRequirePin,
  toggleStarEntry,
  uncompleteTask,
  updateProfile,
  updateStage,
  upsertDailyLog,
  upsertJournalEntry,
  deleteJournalEntry,
  verifyJournalPin
} from './db/queries';
import type { DailyLog, JournalEntry, Stage, UserProfile } from '../src/types';

let mainWindow: BrowserWindow | null = null;
const appIconPath = app.isPackaged
  ? join(process.resourcesPath, 'icon.png')
  : join(__dirname, '../../build/icon.png');

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1320,
    height: 860,
    minWidth: 1024,
    minHeight: 700,
    show: false,
    icon: appIconPath,
    frame: false,
    titleBarStyle: process.platform === 'darwin' ? 'hiddenInset' : 'hidden',
    backgroundColor: '#050712',
    webPreferences: {
      preload: join(__dirname, '../preload/preload.js'),
      sandbox: false,
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  mainWindow.on('ready-to-show', () => {
    mainWindow?.show();
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  if (is.dev && process.env.ELECTRON_RENDERER_URL) {
    mainWindow.loadURL(process.env.ELECTRON_RENDERER_URL);
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'));
  }
}

function registerIpc() {
  ipcMain.handle('db:getProfile', () => getProfile(getDatabase()));
  ipcMain.handle('db:updateProfile', (_event, data: Partial<Pick<UserProfile, 'name' | 'theme'>>) => updateProfile(getDatabase(), data));
  ipcMain.handle('db:getStages', () => getStages(getDatabase()));
  ipcMain.handle('db:updateStage', (_event, id: string, data: Partial<Stage>) => updateStage(getDatabase(), id, data));
  ipcMain.handle('db:getTopics', (_event, stageId?: string) => getTopics(getDatabase(), stageId));
  ipcMain.handle('db:getTasks', (_event, topicId?: string) => getTasks(getDatabase(), topicId));
  ipcMain.handle('db:completeTask', (_event, taskId: string) => completeTask(getDatabase(), taskId));
  ipcMain.handle('db:uncompleteTask', (_event, taskId: string) => uncompleteTask(getDatabase(), taskId));
  ipcMain.handle('db:getDailySchedule', (_event, date: string) => getDailySchedule(getDatabase(), date));
  ipcMain.handle('db:generateDailySchedule', (_event, date: string) => generateDailySchedule(getDatabase(), date));
  ipcMain.handle('db:getDailyLogs', (_event, days: number) => getDailyLogs(getDatabase(), days));
  ipcMain.handle('db:upsertDailyLog', (_event, date: string, data: Partial<DailyLog>) => upsertDailyLog(getDatabase(), date, data));
  ipcMain.handle('db:addStudyMinutes', (_event, date: string, minutes: number) => addStudyMinutes(getDatabase(), date, minutes));
  ipcMain.handle('db:getMilestones', () => getMilestones(getDatabase()));
  ipcMain.handle('db:checkMilestones', () => checkMilestones(getDatabase()));
  ipcMain.handle('db:saveTopicNotes', (_event, topicId: string, notes: string) => saveTopicNotes(getDatabase(), topicId, notes));
  ipcMain.handle('db:setLastDigestDate', (_event, date: string) => setLastDigestDate(getDatabase(), date));
  ipcMain.handle('db:saveTypingSession', (_event, data) => saveTypingSession(getDatabase(), data));
  ipcMain.handle('db:getTypingSessions', (_event, limit?: number) => getTypingSessions(getDatabase(), limit));
  ipcMain.handle('db:getTypingPersonalBests', () => getTypingPersonalBests(getDatabase()));
  ipcMain.handle('db:getTypingDailyStats', (_event, days?: number) => getTypingDailyStats(getDatabase(), days));
  ipcMain.handle('db:getTypingOverallStats', () => getTypingOverallStats(getDatabase()));
  ipcMain.handle('db:exportData', () => exportAllData(getDatabase()));
  ipcMain.handle('db:resetProgress', () => resetProgress(getDatabase()));
  ipcMain.handle('journal:upsert', (_event, date: string, data: Partial<JournalEntry>) => upsertJournalEntry(getDatabase(), date, data));
  ipcMain.handle('journal:getOne', (_event, date: string) => getJournalEntry(getDatabase(), date));
  ipcMain.handle('journal:getAll', (_event, limit?: number, offset?: number) => getJournalEntries(getDatabase(), limit, offset));
  ipcMain.handle('journal:getStarred', () => getStarredEntries(getDatabase()));
  ipcMain.handle('journal:search', (_event, query: string) => searchJournalEntries(getDatabase(), query));
  ipcMain.handle('journal:getByTag', (_event, tag: string) => getJournalEntriesByTag(getDatabase(), tag));
  ipcMain.handle('journal:getStats', () => getJournalStats(getDatabase()));
  ipcMain.handle('journal:getStreak', () => getJournalStreak(getDatabase()));
  ipcMain.handle('journal:toggleStar', (_event, id: number) => toggleStarEntry(getDatabase(), id));
  ipcMain.handle('journal:delete', (_event, id: number) => deleteJournalEntry(getDatabase(), id));
  ipcMain.handle('journal:getSettings', () => getJournalSettings(getDatabase()));
  ipcMain.handle('journal:setPin', (_event, pinHash: string) => setJournalPin(getDatabase(), pinHash));
  ipcMain.handle('journal:verifyPin', (_event, pinHash: string) => verifyJournalPin(getDatabase(), pinHash));
  ipcMain.handle('journal:setRequirePin', (_event, requirePin: boolean) => setJournalRequirePin(getDatabase(), requirePin));
  ipcMain.handle('journal:exportMarkdown', async () => {
    const markdown = exportJournalAsMarkdown(getDatabase());
    const { filePath } = await import('electron').then(({ dialog }) =>
      dialog.showSaveDialog({
        defaultPath: `operators-log-${new Date().toISOString().slice(0, 10)}.md`,
        filters: [{ name: 'Markdown', extensions: ['md'] }]
      })
    );
    if (filePath) writeFileSync(filePath, markdown, 'utf-8');
    return { saved: Boolean(filePath) };
  });
  ipcMain.handle('app:openExternal', (_event, url: string) => shell.openExternal(url));
  ipcMain.handle('app:notify', (_event, title: string, body: string) => {
    if (Notification.isSupported()) new Notification({ title, body }).show();
  });
  ipcMain.handle('window:control', (_event, action: 'minimize' | 'maximize' | 'close') => {
    if (!mainWindow) return;
    if (action === 'minimize') mainWindow.minimize();
    if (action === 'maximize') {
      if (mainWindow.isMaximized()) mainWindow.unmaximize();
      else mainWindow.maximize();
    }
    if (action === 'close') mainWindow.close();
  });
}

app.whenReady().then(() => {
  electronApp.setAppUserModelId('com.cloudsectracker.app');
  app.on('browser-window-created', (_, window) => optimizer.watchWindowShortcuts(window));
  initDatabase();
  registerIpc();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
