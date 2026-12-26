import { Link } from "react-router-dom";
import { AlertTriangle, CheckCircle2, ArrowRight } from "lucide-react";
import { useWorkspace } from "../context/WorkspaceContext.tsx";
import { computeGoNoGo, computeReadiness } from "../lib/scoring.ts";
import { DemoBadge, GoNoGoCard, VerificationLabel } from "../components/StatusUI.tsx";
import { FlightPath, ReadinessGauge, deriveFlightWaypoints } from "../components/FlightDeck.tsx";

export default function CompliancePage() {
  const {
    state,
    selectedOpportunity,
    setSelectedOpportunityId,
    toggleRequirementComplete,
    updateRequirementNote,
    toggleAttachmentReady,
  } = useWorkspace();

  if (!selectedOpportunity) {
    return (
      <div className="bg-white border border-slate-200 rounded-lg p-8 text-center">
        <p className="text-sm text-slate-600">No opportunities available yet.</p>
        <Link to="/analyze" className="inline-block mt-3 px-4 py-2 text-xs font-semibold text-white bg-blue-700 rounded-md">
          Analyze an RFP
        </Link>
      </div>
    );
  }

  const opp = selectedOpportunity;
  const r = computeReadiness(opp);
  const goNoGo = computeGoNoGo(opp);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
              Compliance Checklist & Readiness Score
            </h1>
            {opp.isDemo && <DemoBadge />}
          </div>
          <p className="mt-1 text-sm text-slate-600">
            Score (0–100) is calculated strictly in code from live workspace data. Check requirements and attach evidence notes below.
          </p>
        </div>

        <select
          aria-label="Select opportunity for compliance checklist"
          value={opp.id}
          onChange={(e) => setSelectedOpportunityId(e.target.value)}
          className="px-3 py-2 text-xs border border-slate-300 rounded-md bg-white text-slate-800 max-w-xs"
        >
          {state.opportunities.map((o) => (
            <option key={o.id} value={o.id}>{o.title}</option>
          ))}
        </select>
      </div>

      {/* Signature 1: Flight Path across top */}
      <FlightPath
        waypoints={deriveFlightWaypoints(opp)}
        title={opp.title}
      />

      {/* Warning banner if any mandatory item missing */}
      {r.cappedAt69 && (
        <div className="border border-red-200 bg-red-50 rounded-lg p-4 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-red-900">
              Submission incomplete — Readiness score capped at 69
            </p>
            <p className="text-xs text-red-800 mt-0.5">
              {r.mandatoryMissing} mandatory requirement{r.mandatoryMissing > 1 ? "s are" : " is"} still unchecked. This proposal is not ready for submission until every mandatory item is completed.
            </p>
          </div>
        </div>
      )}

      {/* Signature 2: Readiness Gauge Dial & Go/No-Go side by side */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-[#DDD8CE] rounded-lg p-5 space-y-5">
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="shrink-0">
              <ReadinessGauge
                score={r.total}
                cappedAt69={r.cappedAt69}
                uncappedTotal={r.uncappedTotal}
              />
            </div>

            {/* Exact Formula Breakdown */}
            <div className="flex-1 w-full grid grid-cols-2 gap-4 text-xs">
              <div className="border border-[#ECE8DF] rounded-md p-3 bg-[#F7F5F0]/50">
                <p className="text-slate-600">Mandatory items (40)</p>
                <p className="mt-1 font-mono text-base font-semibold text-[#0B1530] tabular-nums">
                  {r.mandatoryScore} / 40
                </p>
                <p className="font-mono text-[11px] text-slate-500 tabular-nums">
                  {r.mandatoryCompleted}/{r.mandatoryTotal} done
                </p>
              </div>
              <div className="border border-[#ECE8DF] rounded-md p-3 bg-[#F7F5F0]/50">
                <p className="text-slate-600">Attachments (20)</p>
                <p className="mt-1 font-mono text-base font-semibold text-[#0B1530] tabular-nums">
                  {r.attachmentsScore} / 20
                </p>
                <p className="font-mono text-[11px] text-slate-500 tabular-nums">
                  {r.attachmentsReady}/{r.attachmentsTotal} ready
                </p>
              </div>
              <div className="border border-[#ECE8DF] rounded-md p-3 bg-[#F7F5F0]/50">
                <p className="text-slate-600">Proposal clean (25)</p>
                <p className="mt-1 font-mono text-base font-semibold text-[#0B1530] tabular-nums">
                  {r.proposalScore} / 25
                </p>
                <p className="font-mono text-[11px] text-slate-500 tabular-nums">
                  {r.sectionsFilledClean}/{r.sectionsTotal} no [ADD:]
                </p>
              </div>
              <div className="border border-[#ECE8DF] rounded-md p-3 bg-[#F7F5F0]/50">
                <p className="text-slate-600">Eligibility (15)</p>
                <p className="mt-1 font-mono text-base font-semibold text-[#0B1530] tabular-nums">
                  {r.eligibilityScore} / 15
                </p>
                <p className="text-[11px] text-slate-500 truncate">{r.eligibilityLabel}</p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-3 border-t border-[#ECE8DF] text-xs">
            <Link to="/proposals" className="inline-flex items-center gap-1 font-medium text-[#3B6CFF] hover:underline">
              Edit proposal sections ({r.sectionsWithPlaceholders} with placeholders)
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link to="/opportunities" className="inline-flex items-center gap-1 font-medium text-[#3B6CFF] hover:underline">
              Run eligibility check
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5">
          <GoNoGoCard result={goNoGo} />
        </div>
      </div>

      {/* Requirements Checklist */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="font-display text-base font-semibold text-slate-900">
            Requirements Checklist ({opp.requirements.length})
          </h2>
          <span className="text-xs text-slate-500">Tick items & record evidence notes</span>
        </div>

        <div className="divide-y divide-slate-100">
          {opp.requirements.map((req) => (
            <div key={req.id} className="p-4 sm:px-5 space-y-2.5">
              <div className="flex items-start gap-3">
                <input
                  id={`chk-${req.id}`}
                  type="checkbox"
                  checked={Boolean(req.completed)}
                  onChange={() => toggleRequirementComplete(opp.id, req.id)}
                  className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600 cursor-pointer"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label
                      htmlFor={`chk-${req.id}`}
                      className={`text-sm font-medium cursor-pointer ${
                        req.completed ? "text-slate-500 line-through" : "text-slate-900"
                      }`}
                    >
                      {req.title}
                    </label>
                    <div className="flex items-center gap-3 text-xs">
                      <span className={req.mandatory ? "font-semibold text-red-700" : "text-slate-500"}>
                        {req.mandatory ? "Mandatory" : "Optional"}
                      </span>
                      <VerificationLabel verified={req.verified} />
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 mt-0.5">{req.description}</p>
                  <input
                    type="text"
                    value={req.evidenceNote || ""}
                    onChange={(e) => updateRequirementNote(opp.id, req.id, e.target.value)}
                    placeholder="Add evidence note (e.g., file location, reference number, reviewer name)..."
                    className="mt-2 w-full px-3 py-1.5 text-xs border border-slate-200 rounded bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-600"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Required Attachments Checklist */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="font-display text-base font-semibold text-slate-900">
            Required Attachments ({opp.attachments.length})
          </h2>
          <span className="text-xs text-slate-500 tabular-nums">
            {r.attachmentsReady}/{r.attachmentsTotal} mandatory ready
          </span>
        </div>

        <div className="divide-y divide-slate-100">
          {opp.attachments.length === 0 ? (
            <p className="p-5 text-sm text-slate-500">No attachments listed for this opportunity.</p>
          ) : (
            opp.attachments.map((att) => (
              <label
                key={att.id}
                className="p-4 sm:px-5 flex items-start gap-3 cursor-pointer hover:bg-slate-50"
              >
                <input
                  type="checkbox"
                  checked={Boolean(att.ready)}
                  onChange={() => toggleAttachmentReady(opp.id, att.id)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-600"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className={`text-sm font-medium ${att.ready ? "text-slate-500 line-through" : "text-slate-900"}`}>
                      {att.name}
                    </span>
                    <span className={`text-xs font-medium ${att.mandatory ? "text-red-700" : "text-slate-500"}`}>
                      {att.mandatory ? "Mandatory" : "Optional"}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">
                    {att.sourceSection} {att.notes ? `· ${att.notes}` : ""}
                  </p>
                </div>
                {att.ready && <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />}
              </label>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
