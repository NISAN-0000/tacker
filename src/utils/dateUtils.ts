import { eachDayOfInterval, endOfDay, format, startOfDay, subDays, subWeeks } from 'date-fns';

export const todayKey = () => format(new Date(), 'yyyy-MM-dd');

export const prettyDate = (date: Date | string) => format(new Date(date), 'EEEE, MMMM d, yyyy');

export function rollingYearDays() {
  const end = endOfDay(new Date());
  const start = startOfDay(subDays(end, 364));
  return eachDayOfInterval({ start, end });
}

export function lastEightWeeksKeys() {
  return Array.from({ length: 8 }, (_, index) => {
    const date = subWeeks(new Date(), 7 - index);
    return format(date, "MMM d");
  });
}
