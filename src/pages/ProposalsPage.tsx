import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Sparkles,
  RefreshCw,
  Copy,
  Check,
  Download,
  Printer,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Wrench,
  X,
} from "lucide-react";
import { useWorkspace } from "../context/WorkspaceContext.tsx";
import { PROPOSAL_SECTIONS } from "../types.ts";
import type { CoverageItem, ProposalSectionKey } from "../types.ts";
import {
  buildCoverageCsv,
  buildProposalTxt,
  countPlaceholders,
  verifySentenceInProposal,
} from "../lib/scoring.ts";
import { DemoBadge, triggerFileDownload } from "../components/StatusUI.tsx";
import { FlightPath, deriveFlightWaypoints } from "../components/FlightDeck.tsx";

const TONES = ["Formal", "Persuasive", "Technical", "Concise"] as const;

export default function ProposalsPage() {
  const {
    state,
    selectedOpportunity,
    setSelectedOpportunityId,
    updateProposalSection,
    updateProposalSectionsBatch,
    setCoverageMatrix,
    updateOrgProfile,
  } = useWorkspace();

  const [tone, setTone] = useState<(typeof TONES)[number]>("Formal");
  const [wordLimit, setWordLimit] = useState(220);
  const [showOrgForm, setShowOrgForm] = useState(false);
  const [generatingAll, setGeneratingAll] = useState(false);
  const [generatingKey, setGeneratingKey] = useState<ProposalSectionKey | null>(null);
  const [checkingCoverage, setCheckingCoverage] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState("");

  // Fix gap state
  const [fixGapLoadingId, setFixGapLoadingId] = useState<string | null>(null);
  const [gapDraft, setGapDraft] = useState<{
    reqId: string;
    reqTitle: string;
    sectionKey: ProposalSectionKey;
    proposedText: string;
    rationale: string;
  } | null>(null);

  if (!selectedOpportunity) {
    return (
      <div className="bg-white border border-slate-200 rounded-lg p-8 text-center">
        <p className="text-sm text-slate-600">No opportunity selected yet.</p>
        <Link to="/analyze" className="inline-block mt-3 px-4 py-2 text-xs font-semibold text-white bg-blue-700 rounded-md">
          Analyze an RFP first
        </Link>
      </div>
    );
  }

  const opp = selectedOpportunity;
  const totalPlaceholders = PROPOSAL_SECTIONS.reduce(
    (sum, s) => sum + countPlaceholders(opp.proposalSections[s.key] || ""),
    0
  );

  const handleGenerate = async (sectionKey?: ProposalSectionKey) => {
    setErrorMsg("");
    setSavedNotice("");
    if (sectionKey) setGeneratingKey(sectionKey);
    else setGeneratingAll(true);

    try {
      const res = await fetch("/api/proposals/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          opportunity: {
            title: opp.title,
            issuer: opp.issuer,
            fundingAmount: opp.fundingAmount,
            deadlineDisplay: opp.deadlineDisplay,
            summary: opp.summary,
            requirements: opp.requirements.map((r) => ({
              title: r.title,
              description: r.description,
              mandatory: r.mandatory,
            })),
            evaluationCriteria: opp.evaluationCriteria,
          },
          orgProfile: state.orgProfile,
          tone,
          wordLimit,
          sectionKey,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `Request failed (${res.status}).`);

      if (sectionKey) {
        updateProposalSection(
          opp.id,
          sectionKey,
          data.sections[sectionKey] || "",
          `regenerated section (${sectionKey}) for`
        );
      } else {
        updateProposalSectionsBatch(opp.id, data.sections, "generated full proposal draft for");
      }
      setSavedNotice("Draft updated and autosaved in browser storage.");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Failed to generate proposal content.");
    } finally {
      setGeneratingAll(false);
      setGeneratingKey(null);
    }
  };

  const handleCheckCoverage = async () => {
    if (opp.requirements.length === 0) {
      setErrorMsg("This opportunity has no extracted requirements to check coverage against.");
      return;
    }
    setErrorMsg("");
    setCheckingCoverage(true);
    try {
      const res = await fetch("/api/proposals/coverage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requirements: opp.requirements.map((r) => ({
            id: r.id,
            title: r.title,
            description: r.description,
            mandatory: r.mandatory,
          })),
          sections: opp.proposalSections,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `Coverage check failed (${res.status}).`);
      setCoverageMatrix(opp.id, data.items || [], data.checkedAt || new Date().toISOString());
      setSavedNotice("Coverage matrix updated and sentences verified in code.");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Coverage check failed.");
    } finally {
      setCheckingCoverage(false);
    }
  };

  const handleFixGap = async (reqId: string, existingSectionKey?: string) => {
    const req = opp.requirements.find((r) => r.id === reqId);
    if (!req) return;
    setErrorMsg("");
    setFixGapLoadingId(reqId);
    const targetKey: ProposalSectionKey =
      existingSectionKey && existingSectionKey in opp.proposalSections
        ? (existingSectionKey as ProposalSectionKey)
        : "solution";
    try {
      const res = await fetch("/api/proposals/fix-gap", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requirement: {
            title: req.title,
            description: req.description,
            mandatory: req.mandatory,
          },
          opportunityTitle: opp.title,
          sectionKey: targetKey,
          existingText: opp.proposalSections[targetKey] || "",
          orgProfile: state.orgProfile,
          tone,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `Fix gap failed (${res.status}).`);
      setGapDraft({
        reqId,
        reqTitle: req.title,
        sectionKey: (data.suggestedSectionKey || targetKey) as ProposalSectionKey,
        proposedText: data.proposedText || "",
        rationale: data.rationale || "",
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not draft fix-gap text.");
    } finally {
      setFixGapLoadingId(null);
    }
  };

  const handleAcceptGapDraft = () => {
    if (!gapDraft) return;
    const prevText = (opp.proposalSections[gapDraft.sectionKey] || "").trim();
    const combined = prevText ? `${prevText}\n\n${gapDraft.proposedText.trim()}` : gapDraft.proposedText.trim();
    updateProposalSection(
      opp.id,
      gapDraft.sectionKey,
      combined,
      `inserted reviewed gap-fix text into ${gapDraft.sectionKey} for`
    );
    // Re-verify immediately in client code
    const snippet = gapDraft.proposedText.trim().split(/(?<=[.!?])\s+/)[0] || gapDraft.proposedText.trim().slice(0, 120);
    const updatedSections = { ...opp.proposalSections, [gapDraft.sectionKey]: combined };
    const exists = verifySentenceInProposal(snippet, updatedSections, gapDraft.sectionKey);
    const nextMatrix: CoverageItem[] = opp.requirements.map((r) => {
      const existing = opp.coverageMatrix.find((c) => c.requirementId === r.id);
      if (r.id === gapDraft.reqId) {
        return {
          requirementId: r.id,
          status: exists ? "Covered" : "Partial",
          sectionKey: gapDraft.sectionKey,
          supportingSentence: snippet,
          rationale: "Drafted via Fix gap and accepted by user.",
          sentenceVerified: exists,
        };
      }
      return (
        existing || {
          requirementId: r.id,
          status: "Missing",
          sectionKey: "",
          supportingSentence: "",
          rationale: "Not checked yet.",
          sentenceVerified: false,
        }
      );
    });
    setCoverageMatrix(opp.id, nextMatrix, new Date().toISOString());
    setGapDraft(null);
    setSavedNotice("Gap-fix text inserted and saved. Run Check coverage to re-audit all rows.");
  };

  const handleCopy = (key: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const handleExportTxt = () => {
    const safeName = opp.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 48) || "proposal";
    triggerFileDownload(`${safeName}.txt`, buildProposalTxt(opp), "text/plain;charset=utf-8");
  };

  const handleExportCsv = () => {
    const safeName = opp.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 48) || "coverage";
    triggerFileDownload(`${safeName}-coverage-matrix.csv`, buildCoverageCsv(opp), "text/csv;charset=utf-8");
  };

  const covMap = new Map(opp.coverageMatrix.map((c) => [c.requirementId, c]));
  const sectionLabelMap = new Map(PROPOSAL_SECTIONS.map((s) => [s.key, s.label]));
  const busy = generatingAll || generatingKey !== null || checkingCoverage || fixGapLoadingId !== null;

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-wrap items-end justify-between gap-4 no-print">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
              Proposal Drafting & Coverage Matrix
            </h1>
            {opp.isDemo && <DemoBadge />}
          </div>
          <p className="mt-1 text-sm text-slate-600">
            Unknown facts use [ADD: ...] placeholders instead of invented claims. Edits autosave to this browser.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md whitespace-nowrap"
          >
            <Printer className="w-3.5 h-3.5" />
            Save as PDF
          </button>
          <button
            type="button"
            onClick={handleExportTxt}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Export .txt
          </button>
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Matrix .csv
          </button>
        </div>
      </div>

      {/* Print-only header */}
      <div className="hidden print:block mb-6 pb-4 border-b border-slate-300">
        <h1 className="font-display text-2xl font-bold text-slate-900">{opp.title}</h1>
        <p className="text-sm text-slate-600 mt-1">
          {opp.issuer} · Funding: {opp.fundingAmount} · Deadline: {opp.deadlineDisplay}
        </p>
      </div>

      <div className="no-print">
        <FlightPath waypoints={deriveFlightWaypoints(opp)} title={opp.title} />
      </div>

      {/* Toolbar */}
      <div className="bg-white border border-slate-200 rounded-lg p-4 space-y-4 no-print">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-4">
            <label htmlFor="prop-opp" className="block text-xs font-medium text-slate-600 mb-1">
              Opportunity
            </label>
            <select
              id="prop-opp"
              value={opp.id}
              onChange={(e) => setSelectedOpportunityId(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white text-slate-800"
            >
              {state.opportunities.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.title}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-2">
            <label htmlFor="prop-tone" className="block text-xs font-medium text-slate-600 mb-1">
              Tone
            </label>
            <select
              id="prop-tone"
              value={tone}
              onChange={(e) => setTone(e.target.value as (typeof TONES)[number])}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white text-slate-800"
            >
              {TONES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
          <div className="md:col-span-2">
            <label htmlFor="prop-words" className="block text-xs font-medium text-slate-600 mb-1">
              Words / section
            </label>
            <input
              id="prop-words"
              type="number"
              min={80}
              max={1000}
              step={20}
              value={wordLimit}
              onChange={(e) => setWordLimit(Math.min(1000, Math.max(80, Number(e.target.value) || 200)))}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white tabular-nums"
            />
          </div>
          <div className="md:col-span-4 flex flex-wrap items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowOrgForm((v) => !v)}
              className="px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md whitespace-nowrap"
            >
              {showOrgForm ? "Hide Org Profile" : "Org Profile"}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => handleGenerate()}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-violet-700 hover:bg-violet-800 disabled:opacity-50 rounded-md whitespace-nowrap"
            >
              {generatingAll ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Drafting all 11...
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5" />
                  Generate All Sections
                </>
              )}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs text-slate-600">
          <span className="tabular-nums">
            Remaining <span className="font-mono text-amber-700">[ADD: ...]</span> placeholders:{" "}
            <strong className={totalPlaceholders > 0 ? "text-amber-700" : "text-emerald-700"}>
              {totalPlaceholders}
            </strong>
          </span>
          {savedNotice && <span className="text-emerald-700 font-medium">{savedNotice}</span>}
        </div>

        {showOrgForm && (
          <div className="pt-4 border-t border-slate-200 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {(
              [
                ["name", "Organization Name"],
                ["type", "Organization Type"],
                ["country", "Country"],
                ["yearsOperating", "Years Operating"],
                ["teamSize", "Team Size"],
                ["mission", "Core Mission"],
                ["trackRecord", "Verified Track Record"],
                ["targetBeneficiaries", "Target Beneficiaries"],
                ["budgetNotes", "Budget & Co-financing Notes"],
              ] as const
            ).map(([field, label]) => (
              <div key={field}>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">{label}</label>
                <input
                  type="text"
                  value={state.orgProfile[field]}
                  onChange={(e) => updateOrgProfile({ [field]: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded bg-white"
                />
              </div>
            ))}
          </div>
        )}

        {errorMsg && (
          <div className="flex items-start gap-2 text-xs text-red-800 bg-red-50 border border-red-200 rounded p-3">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}
      </div>

      {/* Coverage Matrix */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden no-print">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900">
              Coverage Matrix ({opp.requirements.length} requirements)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Supporting sentences are verified by code against the live proposal text.
            </p>
          </div>
          <button
            type="button"
            disabled={busy || opp.requirements.length === 0}
            onClick={handleCheckCoverage}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-50 rounded-md whitespace-nowrap"
          >
            {checkingCoverage ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Checking...
              </>
            ) : (
              <>
                <CheckCircle2 className="w-3.5 h-3.5" />
                Check Coverage
              </>
            )}
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-medium">
                <th className="py-2.5 px-4">Requirement</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3">Section</th>
                <th className="py-2.5 px-3">Supporting Sentence & Verification</th>
                <th className="py-2.5 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {opp.requirements.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-6 text-center text-slate-500">
                    No requirements on this opportunity. Analyze an RFP to populate the matrix.
                  </td>
                </tr>
              ) : (
                opp.requirements.map((req) => {
                  const cov = covMap.get(req.id);
                  const status = cov?.status || "Unchecked";
                  const secLabel = cov?.sectionKey
                    ? sectionLabelMap.get(cov.sectionKey as ProposalSectionKey) || cov.sectionKey
                    : "—";
                  const liveVerified = cov?.supportingSentence
                    ? verifySentenceInProposal(cov.supportingSentence, opp.proposalSections, cov.sectionKey)
                    : false;

                  return (
                    <tr key={req.id} className="align-top hover:bg-slate-50/70">
                      <td className="py-3 px-4 font-medium text-slate-900 max-w-[240px]">
                        <div>{req.title}</div>
                        <div className="text-[11px] font-normal text-slate-500 mt-0.5">
                          {req.mandatory ? "Mandatory" : "Optional"}
                        </div>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap font-semibold">
                        <span
                          className={
                            status === "Covered"
                              ? "text-emerald-700"
                              : status === "Partial"
                              ? "text-amber-700"
                              : status === "Missing"
                              ? "text-red-700"
                              : "text-slate-500"
                          }
                        >
                          {status}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-slate-600 whitespace-nowrap">{secLabel}</td>
                      <td className="py-3 px-3 max-w-[380px]">
                        {cov?.supportingSentence ? (
                          <div className="space-y-1">
                            <p className="font-mono text-[11px] text-slate-700">“{cov.supportingSentence}”</p>
                            <p className={`text-[11px] font-medium ${liveVerified ? "text-emerald-700" : "text-amber-700"}`}>
                              {liveVerified ? "Confirmed in proposal text" : "Not found in current text"}
                            </p>
                          </div>
                        ) : (
                          <span className="text-slate-500">{cov?.rationale || "Click Check Coverage to audit."}</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        {status !== "Covered" && (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleFixGap(req.id, cov?.sectionKey)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-violet-800 bg-violet-50 border border-violet-200 hover:bg-violet-100 rounded disabled:opacity-50"
                          >
                            {fixGapLoadingId === req.id ? (
                              <Loader2 className="w-3 h-3 animate-spin" />
                            ) : (
                              <Wrench className="w-3 h-3" />
                            )}
                            Fix gap
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Review modal for Fix gap */}
      {gapDraft && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4 no-print">
          <div className="bg-white border border-slate-200 rounded-lg max-w-2xl w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-violet-700">Review Gap-Fix Draft before inserting</p>
                <h3 className="font-display text-lg font-semibold text-slate-900 mt-0.5">
                  {gapDraft.reqTitle}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close review dialog"
                onClick={() => setGapDraft(null)}
                className="p-1 text-slate-400 hover:text-slate-700 rounded"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Insert into section
              </label>
              <select
                value={gapDraft.sectionKey}
                onChange={(e) => setGapDraft({ ...gapDraft, sectionKey: e.target.value as ProposalSectionKey })}
                className="px-3 py-1.5 text-xs border border-slate-300 rounded bg-white"
              >
                {PROPOSAL_SECTIONS.map((s) => (
                  <option key={s.key} value={s.key}>{s.label}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Proposed addendum (editable before accept)
              </label>
              <textarea
                rows={6}
                value={gapDraft.proposedText}
                onChange={(e) => setGapDraft({ ...gapDraft, proposedText: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-violet-600"
              />
            </div>

            <p className="text-xs text-slate-600">Rationale: {gapDraft.rationale}</p>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setGapDraft(null)}
                className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md"
              >
                Discard
              </button>
              <button
                type="button"
                onClick={handleAcceptGapDraft}
                className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-md"
              >
                Accept & Insert
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 11 Proposal Sections */}
      <div className="space-y-4">
        {PROPOSAL_SECTIONS.map((sec, idx) => {
          const val = opp.proposalSections[sec.key] || "";
          const words = val.trim() ? val.trim().split(/\s+/).length : 0;
          const placeholders = countPlaceholders(val);

          return (
            <div
              key={sec.key}
              className="bg-white border border-slate-200 rounded-lg p-5 print-section"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div>
                  <h3 className="font-display text-base font-semibold text-slate-900">
                    {idx + 1}. {sec.label}
                  </h3>
                  <p className="text-xs text-slate-500 tabular-nums no-print">
                    {words} words
                    {placeholders > 0 ? (
                      <span className="text-amber-700 font-medium">
                        {" "}· {placeholders} [ADD:] placeholder{placeholders > 1 ? "s" : ""}
                      </span>
                    ) : val.trim().length >= 25 ? (
                      <span className="text-emerald-700"> · Complete (no placeholders)</span>
                    ) : (
                      <span> · Empty</span>
                    )}
                  </p>
                </div>

                <div className="flex items-center gap-2 no-print">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleGenerate(sec.key)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-violet-800 bg-violet-50 border border-violet-200 hover:bg-violet-100 rounded disabled:opacity-50"
                  >
                    {generatingKey === sec.key ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <RefreshCw className="w-3 h-3" />
                    )}
                    Regenerate
                  </button>
                  <button
                    type="button"
                    onClick={() => handleCopy(sec.key, val)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded"
                  >
                    {copiedKey === sec.key ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-700" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        Copy
                      </>
                    )}
                  </button>
                </div>
              </div>

              <textarea
                rows={5}
                value={val}
                onChange={(e) => updateProposalSection(opp.id, sec.key, e.target.value)}
                placeholder={`Write or generate ${sec.label}...`}
                className="w-full px-3 py-2.5 text-sm leading-relaxed border border-slate-200 rounded-md bg-slate-50/40 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 no-print"
              />
              <div className="hidden print:block text-sm leading-relaxed whitespace-pre-wrap text-slate-900">
                {val || "[Section not drafted yet]"}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
