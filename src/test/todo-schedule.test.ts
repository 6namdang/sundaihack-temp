import { describe, expect, it } from "vitest";
import { calendarDate, ganttSpan, reminderDue, taskOnDate } from "@/lib/todo-schedule";
import { emptyPages, loadPages, savePages, type Todo } from "@/lib/idea-pages";

const task: Todo = { id: "dated", text: "Make a model", done: false, startDate: "2026-11-10", endDate: "2026-11-12", reminderAt: "2026-11-10T15:30:00Z" };
describe("to-do scheduling", () => {
  it("includes both task range endpoints on the calendar", () => {
    expect(taskOnDate(task, "2026-11-10")).toBe(true);
    expect(taskOnDate(task, "2026-11-12")).toBe(true);
    expect(taskOnDate(task, "2026-11-13")).toBe(false);
  });
  it("spans three days on the Gantt chart and clips offscreen dates", () => {
    expect(ganttSpan(task, calendarDate("2026-11-09"), 14)).toEqual({ offset: 1, length: 3 });
    expect(ganttSpan(task, calendarDate("2026-11-12"), 14)).toEqual({ offset: 0, length: 1 });
    expect(ganttSpan(task, calendarDate("2026-11-13"), 14)).toBeNull();
  });
  it("fires at the reminder time, but not before or after dismissal or completion", () => {
    expect(reminderDue(task, Date.parse("2026-11-10T15:29:59Z"))).toBe(false);
    expect(reminderDue(task, Date.parse("2026-11-10T15:30:00Z"))).toBe(true);
    expect(reminderDue({ ...task, done: true }, Date.parse("2026-11-10T15:30:00Z"))).toBe(false);
    expect(reminderDue({ ...task, reminderDismissedAt: task.reminderAt }, Date.parse("2026-11-10T15:30:00Z"))).toBe(false);
  });
  it("saves task dates and reminder time without requiring dates for older tasks", () => {
    savePages({ ...emptyPages(), todos: [task, { id: "old", text: "Old task", done: false }] });
    expect(loadPages("").todos).toEqual([task, { id: "old", text: "Old task", done: false }]);
  });
  it("carries saved tasks and calendar dates into a different session idea", () => {
    savePages({ ...emptyPages(), todos: [task] });
    expect(loadPages("A different new session").todos).toEqual([task]);
    expect(taskOnDate(loadPages("A different new session").todos[0] ?? { id: "", text: "", done: false }, "2026-11-12")).toBe(true);
  });
});