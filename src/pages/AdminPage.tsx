import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { useWorkspace } from "../context/WorkspaceContext.tsx";
import { formatTimeAgo } from "../lib/scoring.ts";

interface HealthData {
  status: string;
  geminiConfigured: boolean;
  model: string;
  uptimeSeconds: number;
  bootTime: string;
  rateLimitPerMinute: number;
  maxUploadMb: number;
}

export default function AdminPage() {
  const { state } = useWorkspace();
  const [health, setHealth] = useState<HealthData | null>(null);
  const [healthError, setHealthError] = useState("");
  const [checking, setChecking] = useState(false);

  const checkHealth = async () => {
    setChecking(true);
    setHealthError("");
    try {
      const res = await fetch("/api/health");
      if (!res.ok) throw new Error(`Health endpoint returned HTTP ${res.status}.`);
      const data = (await res.json()) as HealthData;
      setHealth(data);
    } catch (err) {
      setHealthError(err instanceof Error ? err.message : "Could not reach /api/health.");
    } finally {
      setChecking(false);
    }
  };

  useEffect(() => {
    checkHealth();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            Admin Status & Counts
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Local workspace record counts paired with live server status from <code className="font-mono text-xs">/api/health</code>.
          </p>
        </div>
        <button
          type="button"
          disabled={checking}
          onClick={checkHealth}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${checking ? "animate-spin" : ""}`} />
          Refresh Health
        </button>
      </div>

      {/* Record Counts */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          ["Opportunities", state.opportunities.length],
          ["Team Tasks", state.tasks.length],
          ["Cached Analyses", Object.keys(state.analysisCache).length],
          ["Activity Entries", state.activityLog.length],
        ].map(([label, val]) => (
          <div key={String(label)} className="bg-white border border-slate-200 rounded-lg p-5">
            <p className="text-xs text-slate-500">{label}</p>
            <p className="mt-1 font-display text-2xl font-bold text-slate-900 tabular-nums">{val}</p>
          </div>
        ))}
      </div>

      {/* Server Health */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-3">
        <h2 className="font-display text-base font-semibold text-slate-900">
          Server Health Route (<code className="font-mono text-sm">GET /api/health</code>)
        </h2>
        {healthError ? (
          <p className="text-sm text-red-700">{healthError}</p>
        ) : !health ? (
          <p className="text-sm text-slate-500">Checking server...</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
            <div>
              <p className="text-slate-500">Server Status</p>
              <p className="mt-0.5 font-semibold text-emerald-700">{health.status}</p>
            </div>
            <div>
              <p className="text-slate-500">GEMINI_API_KEY Configured</p>
              <p className={`mt-0.5 font-semibold ${health.geminiConfigured ? "text-emerald-700" : "text-amber-700"}`}>
                {health.geminiConfigured ? "Yes (server-side only)" : "No (key missing)"}
              </p>
            </div>
            <div>
              <p className="text-slate-500">Active Model</p>
              <p className="mt-0.5 font-mono text-slate-900">{health.model}</p>
            </div>
            <div>
              <p className="text-slate-500">Rate Limit (AI routes)</p>
              <p className="mt-0.5 font-mono text-slate-900 tabular-nums">{health.rateLimitPerMinute} req/min per IP</p>
            </div>
            <div>
              <p className="text-slate-500">Upload Limit</p>
              <p className="mt-0.5 font-mono text-slate-900 tabular-nums">{health.maxUploadMb} MB</p>
            </div>
            <div>
              <p className="text-slate-500">Uptime</p>
              <p className="mt-0.5 font-mono text-slate-900 tabular-nums">{health.uptimeSeconds}s</p>
            </div>
          </div>
        )}
      </div>

      {/* Recent Activity */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200">
          <h2 className="font-display text-base font-semibold text-slate-900">Recent Local Activity</h2>
        </div>
        <div className="divide-y divide-slate-100 text-xs">
          {state.activityLog.slice(0, 12).map((evt) => (
            <div key={evt.id} className="px-5 py-3 flex items-center justify-between gap-4">
              <span className="text-slate-800">
                <strong>{evt.actor}</strong> {evt.action} <strong>{evt.target}</strong>
              </span>
              <span className="text-slate-400 tabular-nums shrink-0">{formatTimeAgo(evt.timestamp)}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
