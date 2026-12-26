import { useState } from "react";
import { ChevronLeft, ChevronRight, Plus, AlertTriangle, CheckCircle2 } from "lucide-react";
import { useWorkspace } from "../context/WorkspaceContext.tsx";
import { daysRemainingInTimezone } from "../lib/scoring.ts";
import { DemoBadge } from "../components/StatusUI.tsx";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function DeadlinesPage() {
  const { state, addTask, updateTask } = useWorkspace();
  const [cursor, setCursor] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [viewMode, setViewMode] = useState<"both" | "calendar" | "list">("both");
  const [newTitle, setNewTitle] = useState("");
  const [newDate, setNewDate] = useState("");
  const [newPriority, setNewPriority] = useState<"Low" | "Medium" | "High">("Medium");
  const [newOppId, setNewOppId] = useState(state.opportunities[0]?.id || "");

  // Combine opportunities + manual tasks
  const events = [
    ...state.opportunities
      .filter((o) => /^\d{4}-\d{2}-\d{2}$/.test(o.deadlineISO))
      .map((o) => ({
        id: `opp-${o.id}`,
        title: o.title,
        kind: "Submission deadline" as const,
        dateISO: o.deadlineISO,
        timezone: o.deadlineTimezone || "UTC",
        priority: o.status === "Ready" ? "Medium" : "High",
        done: o.status === "Submitted" || o.status === "Archived",
        isDemo: o.isDemo,
        taskId: undefined as string | undefined,
      })),
    ...state.tasks
      .filter((t) => /^\d{4}-\d{2}-\d{2}$/.test(t.dueDateISO))
      .map((t) => ({
        id: `task-${t.id}`,
        title: t.title,
        kind: t.isManual ? ("Manual task" as const) : ("Team task" as const),
        dateISO: t.dueDateISO,
        timezone: "UTC",
        priority: t.priority,
        done: t.status === "Done",
        isDemo: t.isDemo,
        taskId: t.id,
      })),
  ].sort((a, b) => a.dateISO.localeCompare(b.dateISO));

  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const monthLabel = cursor.toLocaleString("en-US", { month: "long", year: "numeric" });
  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells: Array<{ day: number | null; iso: string }> = [];
  for (let i = 0; i < firstDayOfWeek; i++) cells.push({ day: null, iso: "" });
  for (let d = 1; d <= daysInMonth; d++) {
    const iso = `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
    cells.push({ day: d, iso });
  }

  const handleAddManualTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newDate) return;
    addTask({
      title: newTitle.trim(),
      opportunityId: newOppId || state.opportunities[0]?.id || "",
      assigneeId: state.teamMembers[0]?.id || "",
      dueDateISO: newDate,
      priority: newPriority,
      status: "To Do",
      reviewStatus: "Pending",
      isManual: true,
      isDemo: false,
    });
    setNewTitle("");
    setNewDate("");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            Deadlines & Schedule
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Days remaining are calculated in each opportunity’s stated timezone. Overdue items are flagged clearly.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
          {(["both", "calendar", "list"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setViewMode(m)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md capitalize ${
                viewMode === m ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      {/* Add Manual Task */}
      <form
        onSubmit={handleAddManualTask}
        className="bg-white border border-slate-200 rounded-lg p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
      >
        <div className="md:col-span-4">
          <label className="block text-xs font-medium text-slate-600 mb-1">Add manual deadline / task</label>
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="e.g. Request CFO signature on budget"
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md"
          />
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs font-medium text-slate-600 mb-1">Due date</label>
          <input
            type="date"
            value={newDate}
            onChange={(e) => setNewDate(e.target.value)}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md"
          />
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs font-medium text-slate-600 mb-1">Priority</label>
          <select
            value={newPriority}
            onChange={(e) => setNewPriority(e.target.value as "Low" | "Medium" | "High")}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white"
          >
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs font-medium text-slate-600 mb-1">Opportunity</label>
          <select
            value={newOppId}
            onChange={(e) => setNewOppId(e.target.value)}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white"
          >
            {state.opportunities.map((o) => (
              <option key={o.id} value={o.id}>{o.title}</option>
            ))}
          </select>
        </div>
        <div className="md:col-span-2">
          <button
            type="submit"
            disabled={!newTitle.trim() || !newDate}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-50 rounded-md"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Task
          </button>
        </div>
      </form>

      {/* Month Calendar */}
      {(viewMode === "both" || viewMode === "calendar") && (
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-slate-900">{monthLabel}</h2>
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label="Previous month"
                onClick={() => setCursor(new Date(year, month - 1, 1))}
                className="p-1.5 text-slate-600 hover:bg-slate-100 rounded"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  const n = new Date();
                  setCursor(new Date(n.getFullYear(), n.getMonth(), 1));
                }}
                className="px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded"
              >
                Today
              </button>
              <button
                type="button"
                aria-label="Next month"
                onClick={() => setCursor(new Date(year, month + 1, 1))}
                className="p-1.5 text-slate-600 hover:bg-slate-100 rounded"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 border-b border-slate-200 bg-slate-50 text-[11px] font-medium text-slate-600">
            {WEEKDAYS.map((w) => (
              <div key={w} className="py-2 px-2 text-center">{w}</div>
            ))}
          </div>

          <div className="grid grid-cols-7 divide-x divide-y divide-slate-100">
            {cells.map((cell, idx) => {
              const dayEvents = cell.iso ? events.filter((e) => e.dateISO === cell.iso) : [];
              return (
                <div
                  key={idx}
                  className={`min-h-[82px] p-1.5 text-xs ${cell.day ? "bg-white" : "bg-slate-50/50"}`}
                >
                  {cell.day && (
                    <>
                      <span className="font-mono text-[11px] text-slate-500 tabular-nums">{cell.day}</span>
                      <div className="mt-1 space-y-1">
                        {dayEvents.map((ev) => {
                          const dLeft = daysRemainingInTimezone(ev.dateISO, ev.timezone);
                          const overdue = !ev.done && dLeft !== null && dLeft < 0;
                          return (
                            <div
                              key={ev.id}
                              title={`${ev.title} (${ev.kind})`}
                              className={`px-1.5 py-0.5 rounded text-[10px] leading-tight truncate border ${
                                ev.done
                                  ? "bg-slate-100 text-slate-500 border-slate-200 line-through"
                                  : overdue
                                  ? "bg-red-50 text-red-800 border-red-200"
                                  : ev.kind === "Submission deadline"
                                  ? "bg-blue-50 text-blue-900 border-blue-200"
                                  : "bg-violet-50 text-violet-900 border-violet-200"
                              }`}
                            >
                              {ev.title}
                            </div>
                          );
                        })}
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Deadline List */}
      {(viewMode === "both" || viewMode === "list") && (
        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Chronological Schedule ({events.length})
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-medium">
                  <th className="py-2.5 px-4">Item</th>
                  <th className="py-2.5 px-3">Type</th>
                  <th className="py-2.5 px-3">Date & Timezone</th>
                  <th className="py-2.5 px-3">Priority</th>
                  <th className="py-2.5 px-4 text-right">Countdown</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {events.map((ev) => {
                  const days = daysRemainingInTimezone(ev.dateISO, ev.timezone);
                  const overdue = !ev.done && days !== null && days < 0;
                  return (
                    <tr key={ev.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          {ev.taskId && (
                            <input
                              type="checkbox"
                              checked={ev.done}
                              onChange={() =>
                                updateTask(
                                  ev.taskId!,
                                  { status: ev.done ? "To Do" : "Done" },
                                  ev.done ? "reopened task" : "completed task"
                                )
                              }
                              className="h-3.5 w-3.5 rounded border-slate-300 text-blue-700"
                            />
                          )}
                          <span className={`font-medium ${ev.done ? "text-slate-400 line-through" : "text-slate-900"}`}>
                            {ev.title}
                          </span>
                          {ev.isDemo && <DemoBadge />}
                        </div>
                      </td>
                      <td className="py-3 px-3 text-slate-600">{ev.kind}</td>
                      <td className="py-3 px-3 tabular-nums text-slate-700">
                        {ev.dateISO} ({ev.timezone})
                      </td>
                      <td className="py-3 px-3 font-medium">
                        <span
                          className={
                            ev.priority === "High"
                              ? "text-red-700"
                              : ev.priority === "Medium"
                              ? "text-amber-700"
                              : "text-slate-600"
                          }
                        >
                          {ev.priority}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right tabular-nums whitespace-nowrap">
                        {ev.done ? (
                          <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Done
                          </span>
                        ) : overdue ? (
                          <span className="inline-flex items-center gap-1 text-red-700 font-semibold">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            {Math.abs(days!)}d overdue
                          </span>
                        ) : days === 0 ? (
                          <span className="text-amber-700 font-semibold">Due today</span>
                        ) : (
                          <span className={days !== null && days <= 7 ? "text-amber-700 font-semibold" : "text-slate-700"}>
                            {days}d remaining
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
