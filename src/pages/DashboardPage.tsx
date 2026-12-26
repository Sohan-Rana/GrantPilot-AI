import { Link } from "react-router-dom";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Cell,
} from "recharts";
import { AlertTriangle, ArrowRight, CalendarDays, FileSearch, FileText } from "lucide-react";
import { useWorkspace } from "../context/WorkspaceContext.tsx";
import {
  computeGoNoGo,
  computeReadiness,
  daysRemainingInTimezone,
} from "../lib/scoring.ts";
import { DemoBadge, GoNoGoCard } from "../components/StatusUI.tsx";
import {
  FlightPath,
  ReadinessGauge,
  deriveFlightWaypoints,
} from "../components/FlightDeck.tsx";

const STATUS_COLORS: Record<string, string> = {
  Drafting: "#3B6CFF",
  Review: "#7C5CFF",
  Ready: "#16A34A",
  Submitted: "#0B1530",
  Archived: "#94A3B8",
};

export default function DashboardPage() {
  const { state, selectedOpportunity, setSelectedOpportunityId } = useWorkspace();
  const opps = state.opportunities;

  const activeOpps = opps.filter((o) => o.status !== "Archived");
  const readinessScores = opps.map((o) => ({ opp: o, score: computeReadiness(o) }));
  const avgReadiness =
    readinessScores.length > 0
      ? Math.round(
          readinessScores.reduce((acc, item) => acc + item.score.total, 0) /
            readinessScores.length
        )
      : 0;

  const upcoming = [...opps]
    .filter((o) => o.status !== "Archived" && o.deadlineISO)
    .map((o) => ({
      opp: o,
      days: daysRemainingInTimezone(o.deadlineISO, o.deadlineTimezone),
    }))
    .sort((a, b) => (a.days ?? 9999) - (b.days ?? 9999));

  const alerts: Array<{ id: string; title: string; detail: string; to: string; oppId: string; severe: boolean }> = [];
  for (const item of readinessScores) {
    const days = daysRemainingInTimezone(item.opp.deadlineISO, item.opp.deadlineTimezone);
    if (days !== null && days < 0 && item.opp.status !== "Submitted") {
      alerts.push({
        id: `overdue-${item.opp.id}`,
        title: `Overdue deadline: ${item.opp.title}`,
        detail: `${Math.abs(days)} day(s) past ${item.opp.deadlineDisplay}`,
        to: "/deadlines",
        oppId: item.opp.id,
        severe: true,
      });
    }
    if (item.score.mandatoryMissing > 0) {
      alerts.push({
        id: `mand-${item.opp.id}`,
        title: `${item.score.mandatoryMissing} mandatory requirement(s) incomplete`,
        detail: `${item.opp.title} — score capped at 69 until resolved`,
        to: "/compliance",
        oppId: item.opp.id,
        severe: item.score.mandatoryMissing >= 2,
      });
    }
  }

  const pipelineCounts = ["Drafting", "Review", "Ready", "Submitted", "Archived"].map((status) => ({
    status,
    count: opps.filter((o) => o.status === status).length,
  }));

  const featuredOpp = selectedOpportunity ?? opps[0] ?? null;
  const featuredGoNoGo = featuredOpp ? computeGoNoGo(featuredOpp) : null;
  const featuredReadiness = featuredOpp ? computeReadiness(featuredOpp) : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#0B1530]">
            Workspace Overview
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Track active opportunities, readiness scores, deadlines, and blockers. All sample records are illustrative demo data.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/analyze"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#3B6CFF] hover:bg-[#2955DB] rounded-md transition-colors whitespace-nowrap"
          >
            <FileSearch className="w-3.5 h-3.5" />
            Analyze Document
          </Link>
          <Link
            to="/proposals"
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-[#0B1530] bg-white border border-[#CFC9BD] hover:bg-[#F2EFE8] rounded-md transition-colors whitespace-nowrap"
          >
            <FileText className="w-3.5 h-3.5" />
            Open Proposals
          </Link>
        </div>
      </div>

      {/* Signature 1: Flight Path across top of focus opportunity */}
      {featuredOpp && (
        <FlightPath
          waypoints={deriveFlightWaypoints(featuredOpp)}
          title={featuredOpp.title}
        />
      )}

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <p className="text-xs font-medium text-slate-500">Total Opportunities</p>
          <p className="mt-2 font-display text-3xl font-bold text-slate-900 tabular-nums">
            {opps.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {opps.filter((o) => o.isDemo).length} demo · {opps.filter((o) => !o.isDemo).length} user
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <p className="text-xs font-medium text-slate-500">Active Proposals</p>
          <p className="mt-2 font-display text-3xl font-bold text-slate-900 tabular-nums">
            {activeOpps.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {opps.filter((o) => o.status === "Ready").length} marked ready
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <p className="text-xs font-medium text-slate-500">Average Readiness</p>
          <p className="mt-2 font-display text-3xl font-bold text-blue-700 tabular-nums">
            {avgReadiness}
            <span className="text-base font-normal text-slate-400">/100</span>
          </p>
          <p className="mt-1 text-xs text-slate-500">Computed in code</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <p className="text-xs font-medium text-slate-500">Open Team Tasks</p>
          <p className="mt-2 font-display text-3xl font-bold text-slate-900 tabular-nums">
            {state.tasks.filter((t) => t.status !== "Done").length}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {state.tasks.filter((t) => t.priority === "High" && t.status !== "Done").length} high priority
          </p>
        </div>
      </div>

      {/* Main 2-column grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-5">
          <div className="flex items-center justify-between gap-2 mb-4">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Opportunity Pipeline
            </h2>
            <Link to="/opportunities" className="text-xs font-medium text-blue-700 hover:underline">
              Manage all
            </Link>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={pipelineCounts} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="status" tick={{ fontSize: 12, fill: "#475569" }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: "#64748B" }} axisLine={false} tickLine={false} />
                <Tooltip
                  cursor={{ fill: "#F1F5F9" }}
                  contentStyle={{
                    borderRadius: 6,
                    border: "1px solid #CBD5E1",
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="count" radius={[4, 4, 0, 0]} maxBarSize={48}>
                  {pipelineCounts.map((entry) => (
                    <Cell key={entry.status} fill={STATUS_COLORS[entry.status] || "#2563EB"} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-4">
          {featuredOpp && featuredGoNoGo && featuredReadiness ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <p className="font-mono text-[11px] uppercase tracking-wider text-slate-500">
                  Focus Readiness Dial
                </p>
                {opps.length > 1 && (
                  <select
                    aria-label="Select focus opportunity"
                    value={featuredOpp.id}
                    onChange={(e) => setSelectedOpportunityId(e.target.value)}
                    className="text-xs border border-[#CFC9BD] rounded px-2 py-1 bg-white text-[#0B1530] max-w-[200px]"
                  >
                    {opps.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.title}
                      </option>
                    ))}
                  </select>
                )}
              </div>
              <div className="bg-white border border-[#DDD8CE] rounded-lg p-4">
                <ReadinessGauge
                  score={featuredReadiness.total}
                  cappedAt69={featuredReadiness.cappedAt69}
                  uncappedTotal={featuredReadiness.uncappedTotal}
                />
              </div>
              <GoNoGoCard result={featuredGoNoGo} title={featuredOpp.title} compact />
            </div>
          ) : (
            <div className="bg-white border border-[#DDD8CE] rounded-lg p-6 text-center">
              <p className="text-sm text-slate-600">No opportunities in this workspace yet.</p>
              <Link
                to="/analyze"
                className="inline-block mt-3 px-4 py-2 text-xs font-semibold text-white bg-[#3B6CFF] rounded-md"
              >
                Analyze your first RFP
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Deadlines & Priority Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-lg p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display text-base font-semibold text-slate-900 flex items-center gap-2">
              <CalendarDays className="w-4 h-4 text-slate-500" />
              Next Deadlines
            </h2>
            <Link to="/deadlines" className="text-xs font-medium text-blue-700 hover:underline">
              Calendar view
            </Link>
          </div>
          {upcoming.length === 0 ? (
            <p className="text-sm text-slate-500 py-4">No scheduled deadlines.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {upcoming.slice(0, 5).map(({ opp, days }) => (
                <div key={opp.id} className="py-3 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium text-slate-900 truncate">{opp.title}</p>
                      {opp.isDemo && <DemoBadge />}
                    </div>
                    <p className="text-xs text-slate-500 tabular-nums">
                      {opp.deadlineDisplay} · {opp.status}
                    </p>
                  </div>
                  <span
                    className={`text-xs font-semibold tabular-nums whitespace-nowrap shrink-0 ${
                      days !== null && days < 0
                        ? "text-red-700"
                        : days !== null && days <= 10
                        ? "text-amber-700"
                        : "text-slate-700"
                    }`}
                  >
                    {days === null ? "TBD" : days < 0 ? `${Math.abs(days)}d overdue` : `${days}d left`}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-lg p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display text-base font-semibold text-slate-900 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600" />
              Priority Alerts
            </h2>
            <span className="text-xs text-slate-500 tabular-nums">{alerts.length} active</span>
          </div>
          {alerts.length === 0 ? (
            <p className="text-sm text-emerald-700 py-4">No overdue deadlines or missing mandatory items.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {alerts.slice(0, 5).map((alert) => (
                <Link
                  key={alert.id}
                  to={alert.to}
                  onClick={() => setSelectedOpportunityId(alert.oppId)}
                  className="block py-3 hover:bg-slate-50 -mx-2 px-2 rounded transition-colors"
                >
                  <p className={`text-sm font-medium ${alert.severe ? "text-red-700" : "text-amber-800"}`}>
                    {alert.title}
                  </p>
                  <p className="text-xs text-slate-600 mt-0.5">{alert.detail}</p>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
