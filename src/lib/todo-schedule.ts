import { addDays, differenceInCalendarDays, format, parseISO } from "date-fns";
import type { Todo } from "./idea-pages";

export const dateKey = (date: Date) => format(date, "yyyy-MM-dd");
export const calendarDate = (value: string) => parseISO(value);
export function taskOnDate(task: Todo, day: string) {
  const start = task.startDate || task.endDate;
  const end = task.endDate || task.startDate;
  return Boolean(start && end && day >= start && day <= end);
}
export function ganttSpan(task: Todo, first: Date, days: number) {
  const start = task.startDate || task.endDate;
  const end = task.endDate || task.startDate;
  if (!start || !end || end < start) return null;
  const offset = Math.max(0, differenceInCalendarDays(calendarDate(start), first));
  const finish = Math.min(days - 1, differenceInCalendarDays(calendarDate(end), first));
  return finish < offset ? null : { offset, length: finish - offset + 1 };
}
export function reminderDue(task: Todo, now: number) {
  return !task.done && Boolean(task.reminderAt) && task.reminderDismissedAt !== task.reminderAt && Date.parse(task.reminderAt ?? "") <= now;
}
export const timelineDays = (first: Date, count: number) => Array.from({ length: count }, (_, i) => addDays(first, i));