import { useState } from "react";
import { Plus, MessageSquare, Trash2 } from "lucide-react";
import { useWorkspace } from "../context/WorkspaceContext.tsx";
import { DemoBadge } from "../components/StatusUI.tsx";
import { formatTimeAgo } from "../lib/scoring.ts";
import type { TeamTask } from "../types.ts";

export default function TeamPage() {
  const { state, addTask, updateTask, deleteTask, addTaskComment } = useWorkspace();
  const [title, setTitle] = useState("");
  const [oppId, setOppId] = useState(state.opportunities[0]?.id || "");
  const [assigneeId, setAssigneeId] = useState(state.teamMembers[0]?.id || "");
  const [dueDateISO, setDueDateISO] = useState("");
  const [priority, setPriority] = useState<TeamTask["priority"]>("Medium");
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({});
  const [commentAuthor, setCommentAuthor] = useState(state.teamMembers[0]?.name || "Nadia Rahman");

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addTask({
      title: title.trim(),
      opportunityId: oppId || state.opportunities[0]?.id || "",
      assigneeId: assigneeId || state.teamMembers[0]?.id || "",
      dueDateISO,
      priority,
      status: "To Do",
      reviewStatus: "Pending",
      isDemo: false,
    });
    setTitle("");
    setDueDateISO("");
  };

  const handleAddComment = (taskId: string) => {
    const text = (commentDrafts[taskId] || "").trim();
    if (!text) return;
    addTaskComment(taskId, commentAuthor, text);
    setCommentDrafts((prev) => ({ ...prev, [taskId]: "" }));
  };

  const memberMap = new Map(state.teamMembers.map((m) => [m.id, m]));
  const oppMap = new Map(state.opportunities.map((o) => [o.id, o]));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
              Team Tasks & Reviews
            </h1>
            <DemoBadge label="Local demo, not real-time" />
          </div>
          <p className="mt-1 text-sm text-slate-600">
            Assign proposal tasks, post review comments, and track status changes locally in this browser.
          </p>
        </div>
      </div>

      {/* Team roster */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {state.teamMembers.map((m) => {
          const openCount = state.tasks.filter((t) => t.assigneeId === m.id && t.status !== "Done").length;
          return (
            <div key={m.id} className="bg-white border border-slate-200 rounded-lg p-4 flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-slate-900 text-white text-xs font-semibold flex items-center justify-center shrink-0">
                {m.initials}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-900 truncate">{m.name}</p>
                <p className="text-[11px] text-slate-500 truncate">
                  {m.role} · {openCount} open
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Task Form */}
      <form
        onSubmit={handleCreate}
        className="bg-white border border-slate-200 rounded-lg p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
      >
        <div className="md:col-span-4">
          <label className="block text-xs font-medium text-slate-600 mb-1">Task title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Proofread Executive Summary & metrics"
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md"
          />
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs font-medium text-slate-600 mb-1">Assignee</label>
          <select
            value={assigneeId}
            onChange={(e) => setAssigneeId(e.target.value)}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white"
          >
            {state.teamMembers.map((m) => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs font-medium text-slate-600 mb-1">Opportunity</label>
          <select
            value={oppId}
            onChange={(e) => setOppId(e.target.value)}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white"
          >
            {state.opportunities.map((o) => (
              <option key={o.id} value={o.id}>{o.title}</option>
            ))}
          </select>
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs font-medium text-slate-600 mb-1">Due date</label>
          <input
            type="date"
            value={dueDateISO}
            onChange={(e) => setDueDateISO(e.target.value)}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md"
          />
        </div>
        <div className="md:col-span-1">
          <label className="block text-xs font-medium text-slate-600 mb-1">Priority</label>
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as TeamTask["priority"])}
            className="w-full px-2 py-2 text-xs border border-slate-300 rounded-md bg-white"
          >
            <option value="High">High</option>
            <option value="Medium">Med</option>
            <option value="Low">Low</option>
          </select>
        </div>
        <div className="md:col-span-1">
          <button
            type="submit"
            disabled={!title.trim()}
            className="w-full inline-flex items-center justify-center gap-1 px-3 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-50 rounded-md"
          >
            <Plus className="w-3.5 h-3.5" />
            Add
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Tasks list */}
        <div className="lg:col-span-8 space-y-4">
          {state.tasks.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-lg p-6 text-center text-sm text-slate-500">
              No tasks yet. Create one above.
            </div>
          ) : (
            state.tasks.map((task) => {
              const assignee = memberMap.get(task.assigneeId);
              const opp = oppMap.get(task.opportunityId);
              return (
                <div key={task.id} className="bg-white border border-slate-200 rounded-lg p-4 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-semibold text-slate-900">{task.title}</h3>
                        {task.isDemo && <DemoBadge />}
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                        {opp?.title || "General"} · {assignee?.name || "Unassigned"} · Due {task.dueDateISO || "TBD"}
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label={`Delete task ${task.title}`}
                      onClick={() => deleteTask(task.id)}
                      className="p-1 text-slate-400 hover:text-red-700 rounded"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <select
                      aria-label="Task assignee"
                      value={task.assigneeId}
                      onChange={(e) =>
                        updateTask(task.id, { assigneeId: e.target.value }, "reassigned task")
                      }
                      className="px-2 py-1 border border-slate-300 rounded bg-white"
                    >
                      {state.teamMembers.map((m) => (
                        <option key={m.id} value={m.id}>{m.name}</option>
                      ))}
                    </select>

                    <select
                      aria-label="Task status"
                      value={task.status}
                      onChange={(e) =>
                        updateTask(
                          task.id,
                          { status: e.target.value as TeamTask["status"] },
                          `set status to ${e.target.value} on`
                        )
                      }
                      className="px-2 py-1 border border-slate-300 rounded bg-white"
                    >
                      <option value="To Do">To Do</option>
                      <option value="In Progress">In Progress</option>
                      <option value="In Review">In Review</option>
                      <option value="Done">Done</option>
                    </select>

                    <select
                      aria-label="Review status"
                      value={task.reviewStatus}
                      onChange={(e) =>
                        updateTask(
                          task.id,
                          { reviewStatus: e.target.value as TeamTask["reviewStatus"] },
                          `marked review ${e.target.value} on`
                        )
                      }
                      className={`px-2 py-1 border rounded font-medium ${
                        task.reviewStatus === "Approved"
                          ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                          : task.reviewStatus === "Changes Requested"
                          ? "border-red-300 bg-red-50 text-red-800"
                          : "border-slate-300 bg-white text-slate-700"
                      }`}
                    >
                      <option value="Pending">Review: Pending</option>
                      <option value="Approved">Review: Approved</option>
                      <option value="Changes Requested">Review: Changes Requested</option>
                    </select>
                  </div>

                  {/* Comments */}
                  <div className="pt-3 border-t border-slate-100 space-y-2">
                    {task.comments.length > 0 && (
                      <div className="space-y-1.5">
                        {task.comments.map((c) => (
                          <div key={c.id} className="bg-slate-50 border border-slate-100 rounded px-3 py-2 text-xs">
                            <span className="font-semibold text-slate-800">{c.authorName}</span>
                            <span className="text-slate-400"> · {formatTimeAgo(c.createdAt)}</span>
                            <p className="text-slate-700 mt-0.5">{c.text}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
                      <select
                        aria-label="Comment as"
                        value={commentAuthor}
                        onChange={(e) => setCommentAuthor(e.target.value)}
                        className="px-2 py-1.5 text-xs border border-slate-300 rounded bg-white shrink-0"
                      >
                        {state.teamMembers.map((m) => (
                          <option key={m.id} value={m.name}>{m.name}</option>
                        ))}
                      </select>
                      <input
                        type="text"
                        value={commentDrafts[task.id] || ""}
                        onChange={(e) => setCommentDrafts((p) => ({ ...p, [task.id]: e.target.value }))}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            handleAddComment(task.id);
                          }
                        }}
                        placeholder="Add a review comment..."
                        className="flex-1 min-w-[160px] px-3 py-1.5 text-xs border border-slate-300 rounded"
                      />
                      <button
                        type="button"
                        onClick={() => handleAddComment(task.id)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded shrink-0"
                      >
                        <MessageSquare className="w-3.5 h-3.5" />
                        Post
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Activity Log */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-lg p-5 h-fit">
          <h2 className="font-display text-base font-semibold text-slate-900 mb-3">
            Activity Log
          </h2>
          <p className="text-[11px] text-slate-500 mb-3">Local demo, not real-time.</p>
          <div className="divide-y divide-slate-100 max-h-[520px] overflow-y-auto">
            {state.activityLog.slice(0, 20).map((evt) => (
              <div key={evt.id} className="py-2.5 text-xs">
                <p className="text-slate-800">
                  <span className="font-semibold">{evt.actor}</span> {evt.action}{" "}
                  <span className="font-medium">{evt.target}</span>
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">{formatTimeAgo(evt.timestamp)}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
