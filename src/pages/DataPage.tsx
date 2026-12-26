import { useWorkspace } from "../context/WorkspaceContext.tsx";
import { DemoBadge, PrecomputedBadge } from "../components/StatusUI.tsx";

export default function DataPage() {
  const { state, resetDemoData } = useWorkspace();
  const cacheEntries = Object.values(state.analysisCache);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            Stored Browser Data
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            All records below are stored exclusively in this browser’s <code className="font-mono text-xs">localStorage</code>. Nothing is synced to a database or user account.
          </p>
        </div>
        <button
          type="button"
          onClick={resetDemoData}
          className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md"
        >
          Reset demo data
        </button>
      </div>

      {/* Opportunities */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200">
          <h2 className="font-display text-base font-semibold text-slate-900">
            Opportunities ({state.opportunities.length})
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-medium">
                <th className="py-2.5 px-4">Title</th>
                <th className="py-2.5 px-3">Origin</th>
                <th className="py-2.5 px-3">Requirements</th>
                <th className="py-2.5 px-4">Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.opportunities.map((o) => (
                <tr key={o.id}>
                  <td className="py-3 px-4 font-medium text-slate-900">{o.title}</td>
                  <td className="py-3 px-3">
                    {o.isDemo ? (
                      <DemoBadge label="Demo (illustrative)" />
                    ) : (
                      <span className="text-blue-700 font-medium">User-provided</span>
                    )}
                    {o.isPrecomputed && <span className="ml-2"><PrecomputedBadge /></span>}
                  </td>
                  <td className="py-3 px-3 tabular-nums text-slate-600">{o.requirements.length}</td>
                  <td className="py-3 px-4 tabular-nums text-slate-500">{o.updatedAt.slice(0, 10)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Cached Analyses */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200">
          <h2 className="font-display text-base font-semibold text-slate-900">
            Cached Document Analyses ({cacheEntries.length})
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-medium">
                <th className="py-2.5 px-4">Filename</th>
                <th className="py-2.5 px-3">Origin</th>
                <th className="py-2.5 px-3">Parsed Chars</th>
                <th className="py-2.5 px-4">Verified Quotes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {cacheEntries.map((c) => (
                <tr key={c.cacheKey}>
                  <td className="py-3 px-4 font-medium text-slate-900">{c.filename}</td>
                  <td className="py-3 px-3">
                    {c.isPrecomputed ? <PrecomputedBadge /> : <span className="text-blue-700 font-medium">Live AI result</span>}
                  </td>
                  <td className="py-3 px-3 tabular-nums text-slate-600">{c.extractedTextLength.toLocaleString()}</td>
                  <td className="py-3 px-4 tabular-nums text-slate-700">
                    {c.evidenceSummary.verifiedCount} / {c.evidenceSummary.totalRequirements}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
