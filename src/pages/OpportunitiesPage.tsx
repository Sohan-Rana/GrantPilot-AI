import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  ShieldCheck,
  Loader2,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";
import { useWorkspace } from "../context/WorkspaceContext.tsx";
import { createEmptySections } from "../data/sampleRfp.ts";
import { computeGoNoGo, computeReadiness } from "../lib/scoring.ts";
import { DemoBadge } from "../components/StatusUI.tsx";
import { FlightPath, deriveFlightWaypoints } from "../components/FlightDeck.tsx";
import type {
  EligibilityProfile,
  OpportunityRecord,
  OpportunityStatus,
} from "../types.ts";

const STATUSES: OpportunityStatus[] = ["Drafting", "Review", "Ready", "Submitted", "Archived"];

export default function OpportunitiesPage() {
  const {
    state,
    selectedOpportunity,
    setSelectedOpportunityId,
    addOpportunity,
    updateOpportunity,
    deleteOpportunity,
    setEligibilityAssessment,
  } = useWorkspace();

  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formError, setFormError] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [form, setForm] = useState({
    title: "",
    issuer: "",
    category: "Clean Energy & Climate",
    status: "Drafting" as OpportunityStatus,
    fundingAmount: "",
    deadlineISO: "",
    deadlineTimezone: "UTC",
    summary: "",
  });

  // Eligibility checker state
  const [eligOppId, setEligOppId] = useState<string>(selectedOpportunity?.id || state.opportunities[0]?.id || "");
  const [eligProfile, setEligProfile] = useState<EligibilityProfile>({
    orgType: state.orgProfile.type || "Non-profit NGO",
    country: state.orgProfile.country || "Bangladesh",
    size: state.orgProfile.teamSize || "18 staff",
    yearsOperating: state.orgProfile.yearsOperating || "6",
    projectCategory: "Clean Energy & Climate",
    fundingNeed: "USD 220,000",
    priorExperience: state.orgProfile.trackRecord || "",
  });
  const [eligLoading, setEligLoading] = useState(false);
  const [eligError, setEligError] = useState("");

  const categories = ["All", ...Array.from(new Set(state.opportunities.map((o) => o.category).filter(Boolean)))];

  const filtered = state.opportunities.filter((o) => {
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      o.title.toLowerCase().includes(q) ||
      o.issuer.toLowerCase().includes(q) ||
      o.category.toLowerCase().includes(q);
    const matchCat = catFilter === "All" || o.category === catFilter;
    const matchStatus = statusFilter === "All" || o.status === statusFilter;
    return matchSearch && matchCat && matchStatus;
  });

  const openAdd = () => {
    setEditingId(null);
    setFormError("");
    setForm({
      title: "",
      issuer: "",
      category: "Clean Energy & Climate",
      status: "Drafting",
      fundingAmount: "",
      deadlineISO: "",
      deadlineTimezone: "UTC",
      summary: "",
    });
    setModalOpen(true);
  };

  const openEdit = (opp: OpportunityRecord) => {
    setEditingId(opp.id);
    setFormError("");
    setForm({
      title: opp.title,
      issuer: opp.issuer,
      category: opp.category,
      status: opp.status,
      fundingAmount: opp.fundingAmount,
      deadlineISO: opp.deadlineISO,
      deadlineTimezone: opp.deadlineTimezone || "UTC",
      summary: opp.summary,
    });
    setModalOpen(true);
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setFormError("Opportunity title is required.");
      return;
    }
    const deadlineDisplay = form.deadlineISO ? `${form.deadlineISO} ${form.deadlineTimezone}` : "Not found";
    if (editingId) {
      updateOpportunity(
        editingId,
        {
          title: form.title.trim(),
          issuer: form.issuer.trim() || "Not specified",
          category: form.category.trim() || "General",
          status: form.status,
          fundingAmount: form.fundingAmount.trim() || "Not found",
          deadlineISO: form.deadlineISO,
          deadlineTimezone: form.deadlineTimezone.trim() || "UTC",
          deadlineDisplay,
          summary: form.summary.trim(),
        },
        "updated opportunity"
      );
    } else {
      const nowIso = new Date().toISOString();
      const newOpp: OpportunityRecord = {
        id: `opp-${Date.now()}`,
        isDemo: false,
        title: form.title.trim(),
        issuer: form.issuer.trim() || "Not specified",
        category: form.category.trim() || "General",
        status: form.status,
        fundingAmount: form.fundingAmount.trim() || "Not found",
        deadlineISO: form.deadlineISO,
        deadlineTimezone: form.deadlineTimezone.trim() || "UTC",
        deadlineDisplay,
        summary: form.summary.trim(),
        eligibilityCriteria: [],
        submissionInstructions: [],
        attachments: [],
        evaluationCriteria: [],
        risksAndAmbiguities: [],
        requirements: [],
        proposalSections: createEmptySections(),
        coverageMatrix: [],
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      addOpportunity(newOpp);
      setEligOppId(newOpp.id);
    }
    setModalOpen(false);
  };

  const activeEligOpp =
    state.opportunities.find((o) => o.id === eligOppId) ?? state.opportunities[0] ?? null;

  const handleRunEligibility = async () => {
    if (!activeEligOpp) return;
    setEligError("");
    setEligLoading(true);
    try {
      const res = await fetch("/api/eligibility", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          opportunityTitle: activeEligOpp.title,
          opportunitySummary: activeEligOpp.summary,
          eligibilityCriteria: activeEligOpp.eligibilityCriteria,
          requirements: activeEligOpp.requirements.map((r) => ({
            title: r.title,
            description: r.description,
            mandatory: r.mandatory,
          })),
          profile: eligProfile,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `Eligibility check failed (${res.status}).`);
      setEligibilityAssessment(activeEligOpp.id, {
        ...data.assessment,
        assessedAt: data.assessedAt || new Date().toISOString(),
        isPrecomputed: false,
      });
      setSelectedOpportunityId(activeEligOpp.id);
    } catch (err) {
      setEligError(err instanceof Error ? err.message : "Could not run eligibility check.");
    } finally {
      setEligLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            Opportunities & Eligibility
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Add, edit, delete, search, and filter grants or tenders. Demo records are illustrative, not real funding calls.
          </p>
        </div>
        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-md whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Opportunity
        </button>
      </div>

      {activeEligOpp && (
        <FlightPath waypoints={deriveFlightWaypoints(activeEligOpp)} title={activeEligOpp.title} />
      )}

      {/* Filters */}
      <div className="bg-white border border-slate-200 rounded-lg p-4 grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-6 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, issuer, or category..."
            className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>
        <div className="md:col-span-3">
          <select
            aria-label="Filter by category"
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white"
          >
            {categories.map((c) => (
              <option key={c} value={c}>Category: {c}</option>
            ))}
          </select>
        </div>
        <div className="md:col-span-3">
          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white"
          >
            <option value="All">Status: All</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>Status: {s}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-medium">
                <th className="py-2.5 px-4">Opportunity</th>
                <th className="py-2.5 px-3">Category</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3">Amount</th>
                <th className="py-2.5 px-3">Deadline</th>
                <th className="py-2.5 px-3">Readiness</th>
                <th className="py-2.5 px-3">Decision</th>
                <th className="py-2.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-500">
                    No matching opportunities found.
                  </td>
                </tr>
              ) : (
                filtered.map((opp) => {
                  const rd = computeReadiness(opp);
                  const gng = computeGoNoGo(opp);
                  return (
                    <tr key={opp.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-slate-900">{opp.title}</span>
                          {opp.isDemo && <DemoBadge />}
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5">{opp.issuer}</p>
                      </td>
                      <td className="py-3 px-3 text-slate-600">{opp.category}</td>
                      <td className="py-3 px-3 font-medium text-slate-800">{opp.status}</td>
                      <td className="py-3 px-3 tabular-nums text-slate-700">{opp.fundingAmount}</td>
                      <td className="py-3 px-3 tabular-nums text-slate-600 whitespace-nowrap">
                        {opp.deadlineISO || "Not found"}
                      </td>
                      <td className="py-3 px-3 tabular-nums font-semibold">
                        <Link
                          to="/compliance"
                          onClick={() => setSelectedOpportunityId(opp.id)}
                          className={
                            rd.cappedAt69
                              ? "text-red-700 hover:underline"
                              : rd.total >= 85
                              ? "text-emerald-700 hover:underline"
                              : "text-amber-700 hover:underline"
                          }
                        >
                          {rd.total}/100
                        </Link>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap font-semibold">
                        <span
                          className={
                            gng.decision === "Go"
                              ? "text-emerald-700"
                              : gng.decision === "No-Go"
                              ? "text-red-700"
                              : "text-amber-700"
                          }
                        >
                          {gng.decision}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEligOppId(opp.id);
                              setSelectedOpportunityId(opp.id);
                              document.getElementById("eligibility-section")?.scrollIntoView({ behavior: "smooth" });
                            }}
                            className="px-2 py-1 text-[11px] font-medium text-violet-800 bg-violet-50 hover:bg-violet-100 rounded"
                          >
                            Eligibility
                          </button>
                          <button
                            type="button"
                            aria-label={`Edit ${opp.title}`}
                            onClick={() => openEdit(opp)}
                            className="p-1.5 text-slate-500 hover:text-slate-900 rounded hover:bg-slate-100"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          {confirmDeleteId === opp.id ? (
                            <span className="inline-flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => {
                                  deleteOpportunity(opp.id);
                                  setConfirmDeleteId(null);
                                }}
                                className="px-2 py-0.5 text-[11px] font-medium bg-red-600 text-white rounded"
                              >
                                Delete
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-1.5 py-0.5 text-[11px] text-slate-600"
                              >
                                Cancel
                              </button>
                            </span>
                          ) : (
                            <button
                              type="button"
                              aria-label={`Delete ${opp.title}`}
                              onClick={() => setConfirmDeleteId(opp.id)}
                              className="p-1.5 text-slate-500 hover:text-red-700 rounded hover:bg-red-50"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Eligibility Check Section */}
      <section id="eligibility-section" className="bg-white border border-slate-200 rounded-lg p-5 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-violet-700" />
              Eligibility Assessment
            </h2>
            <p className="text-xs text-slate-600 mt-1">
              Screen your organization profile against an opportunity’s rules. Labelled clearly: <strong>AI assessment, not an official decision</strong>.
            </p>
          </div>
          <select
            aria-label="Opportunity for eligibility check"
            value={activeEligOpp?.id || ""}
            onChange={(e) => setEligOppId(e.target.value)}
            className="px-3 py-2 text-xs border border-slate-300 rounded-md bg-white max-w-xs"
          >
            {state.opportunities.map((o) => (
              <option key={o.id} value={o.id}>{o.title}</option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {(
            [
              ["orgType", "Organization type", "e.g. Non-profit NGO, startup, university"],
              ["country", "Country", "e.g. Bangladesh"],
              ["size", "Organization size", "e.g. 18 staff"],
              ["yearsOperating", "Years operating", "e.g. 6"],
              ["projectCategory", "Project category", "e.g. Clean Energy & Climate"],
              ["fundingNeed", "Funding need", "e.g. USD 220,000"],
            ] as const
          ).map(([field, label, placeholder]) => (
            <div key={field}>
              <label className="block text-xs font-medium text-slate-600 mb-1">{label}</label>
              <input
                type="text"
                value={eligProfile[field]}
                onChange={(e) => setEligProfile({ ...eligProfile, [field]: e.target.value })}
                placeholder={placeholder}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white"
              />
            </div>
          ))}
          <div className="md:col-span-2 lg:col-span-3">
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Relevant prior experience
            </label>
            <textarea
              rows={2}
              value={eligProfile.priorExperience}
              onChange={(e) => setEligProfile({ ...eligProfile, priorExperience: e.target.value })}
              placeholder="Summarize completed projects, audited statements, or relevant credentials..."
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-md bg-white"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-slate-500">AI assessment, not an official decision.</span>
          <button
            type="button"
            disabled={eligLoading || !activeEligOpp}
            onClick={handleRunEligibility}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-violet-700 hover:bg-violet-800 disabled:opacity-50 rounded-md"
          >
            {eligLoading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Checking eligibility...
              </>
            ) : (
              "Run Eligibility Check"
            )}
          </button>
        </div>

        {eligError && (
          <div className="flex items-start gap-2 text-xs text-red-800 bg-red-50 border border-red-200 rounded p-3">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{eligError}</span>
          </div>
        )}

        {activeEligOpp?.eligibilityAssessment && (
          <div className="border-t border-slate-200 pt-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {activeEligOpp.eligibilityAssessment.overallStatus === "Eligible" ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-700" />
                ) : (
                  <AlertTriangle
                    className={`w-5 h-5 ${
                      activeEligOpp.eligibilityAssessment.overallStatus === "Ineligible"
                        ? "text-red-700"
                        : "text-amber-700"
                    }`}
                  />
                )}
                <h3 className="font-display text-base font-semibold text-slate-900">
                  {activeEligOpp.eligibilityAssessment.overallStatus}
                </h3>
                <span className="text-xs text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded">
                  AI assessment, not an official decision
                </span>
              </div>
              {activeEligOpp.eligibilityAssessment.isPrecomputed && (
                <DemoBadge label="Illustrative seeded result" />
              )}
            </div>

            <p className="text-sm text-slate-700">{activeEligOpp.eligibilityAssessment.summary}</p>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
              <div className="border border-emerald-200 bg-emerald-50/40 rounded-md p-3.5">
                <p className="font-semibold text-emerald-900 mb-2">Met ({activeEligOpp.eligibilityAssessment.met.length})</p>
                <ul className="space-y-1 text-emerald-900 list-disc pl-4">
                  {activeEligOpp.eligibilityAssessment.met.length > 0
                    ? activeEligOpp.eligibilityAssessment.met.map((m, i) => <li key={i}>{m}</li>)
                    : <li className="list-none -ml-4 text-slate-500">None listed</li>}
                </ul>
              </div>
              <div className="border border-amber-200 bg-amber-50/40 rounded-md p-3.5">
                <p className="font-semibold text-amber-900 mb-2">Possibly Met ({activeEligOpp.eligibilityAssessment.possiblyMet.length})</p>
                <ul className="space-y-1 text-amber-900 list-disc pl-4">
                  {activeEligOpp.eligibilityAssessment.possiblyMet.length > 0
                    ? activeEligOpp.eligibilityAssessment.possiblyMet.map((m, i) => <li key={i}>{m}</li>)
                    : <li className="list-none -ml-4 text-slate-500">None listed</li>}
                </ul>
              </div>
              <div className="border border-red-200 bg-red-50/40 rounded-md p-3.5">
                <p className="font-semibold text-red-900 mb-2">
                  Missing / Disqualifying ({activeEligOpp.eligibilityAssessment.missing.length + activeEligOpp.eligibilityAssessment.disqualifying.length})
                </p>
                <ul className="space-y-1 text-red-900 list-disc pl-4">
                  {activeEligOpp.eligibilityAssessment.disqualifying.map((d, i) => (
                    <li key={`d-${i}`}><strong>Disqualifier:</strong> {d}</li>
                  ))}
                  {activeEligOpp.eligibilityAssessment.missing.map((m, i) => <li key={`m-${i}`}>{m}</li>)}
                  {activeEligOpp.eligibilityAssessment.disqualifying.length === 0 &&
                    activeEligOpp.eligibilityAssessment.missing.length === 0 && (
                      <li className="list-none -ml-4 text-slate-500">None identified</li>
                    )}
                </ul>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <p className="font-semibold text-slate-800 mb-1.5">Evidence Needed</p>
                <ul className="space-y-1 text-slate-700 list-disc pl-4">
                  {activeEligOpp.eligibilityAssessment.evidenceNeeded.map((e, i) => <li key={i}>{e}</li>)}
                </ul>
              </div>
              <div>
                <p className="font-semibold text-slate-800 mb-1.5">Next Steps</p>
                <ul className="space-y-1 text-slate-700 list-disc pl-4">
                  {activeEligOpp.eligibilityAssessment.nextSteps.map((s, i) => <li key={i}>{s}</li>)}
                </ul>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveForm}
            className="bg-white border border-slate-200 rounded-lg max-w-lg w-full p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold text-slate-900">
                {editingId ? "Edit Opportunity" : "Add Opportunity"}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1 text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded p-2">{formError}</p>}

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Title *</label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Issuer</label>
                  <input
                    type="text"
                    value={form.issuer}
                    onChange={(e) => setForm({ ...form, issuer: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Category</label>
                  <input
                    type="text"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value as OpportunityStatus })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md bg-white"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Funding amount</label>
                  <input
                    type="text"
                    value={form.fundingAmount}
                    onChange={(e) => setForm({ ...form, fundingAmount: e.target.value })}
                    placeholder="e.g. USD 100,000"
                    className="w-full px-3 py-2 border border-slate-300 rounded-md"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Deadline date</label>
                  <input
                    type="date"
                    value={form.deadlineISO}
                    onChange={(e) => setForm({ ...form, deadlineISO: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-md"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 mb-1">Timezone</label>
                  <input
                    type="text"
                    value={form.deadlineTimezone}
                    onChange={(e) => setForm({ ...form, deadlineTimezone: e.target.value })}
                    placeholder="UTC, Asia/Dhaka, EST..."
                    className="w-full px-3 py-2 border border-slate-300 rounded-md"
                  />
                </div>
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Summary</label>
                <textarea
                  rows={3}
                  value={form.summary}
                  onChange={(e) => setForm({ ...form, summary: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-md"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-md"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-md"
              >
                {editingId ? "Save Changes" : "Create Opportunity"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
