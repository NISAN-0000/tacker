import { differenceInCalendarDays, parseISO } from 'date-fns';

export function nextStreak(lastActiveDate: string | null, currentStreak: number, today: string) {
  if (!lastActiveDate) return { streak: 1, updated: true };
  const diff = differenceInCalendarDays(parseISO(today), parseISO(lastActiveDate));
  if (diff === 0) return { streak: currentStreak, updated: false };
  if (diff === 1) return { streak: currentStreak + 1, updated: true };
  return { streak: 1, updated: true };
}
