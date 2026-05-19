import type { LevelId } from '../types';

export const LEVELS = [
  { id: 'beginner', label: 'Beginner', minXP: 0, maxXP: 800, color: '#9ece6a', icon: '🌱' },
  { id: 'intermediate', label: 'Intermediate', minXP: 800, maxXP: 2600, color: '#73daca', icon: '⚡' },
  { id: 'advanced', label: 'Advanced', minXP: 2600, maxXP: 6100, color: '#e0af68', icon: '🔥' },
  { id: 'master', label: 'Master', minXP: 6100, maxXP: 11100, color: '#f7768e', icon: '💀' },
  { id: 'elite', label: 'Elite', minXP: 11100, maxXP: 99999, color: '#bb9af7', icon: '👑' }
] as const;

export function getLevelFromXP(xp: number) {
  return LEVELS.slice().reverse().find((level) => xp >= level.minXP) ?? LEVELS[0];
}

export function getLevelProgress(xp: number) {
  const level = getLevelFromXP(xp);
  const range = level.maxXP - level.minXP;
  const earned = xp - level.minXP;
  return Math.min(100, Math.round((earned / range) * 100));
}

export function getXPToNextLevel(xp: number) {
  const level = getLevelFromXP(xp);
  return Math.max(0, level.maxXP - xp);
}

export function levelIdFromXP(xp: number): LevelId {
  return getLevelFromXP(xp).id;
}
