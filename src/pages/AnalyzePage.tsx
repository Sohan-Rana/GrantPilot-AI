import React, { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  Upload,
  FileText,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  BookmarkPlus,
  Sparkles,
  RotateCcw,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { useWorkspace } from "../context/WorkspaceContext.tsx";
import {
  SAMPLE_RFP_TEXT,
  SAMPLE_RFP_FILENAME,
  PRECOMPUTED_SAMPLE_ANALYSIS,
  createEmptySections,
} from "../data/sampleRfp.ts";
import { PrecomputedBadge, VerificationLabel } from "../components/StatusUI.tsx";
import { EvidenceSplitView, FlightPath } from "../components/FlightDeck.tsx";
import type { FlightWaypoint } from "../components/FlightDeck.tsx";
import type { AnalysisCacheEntry, AnalyzedRequirement, OpportunityRecord } from "../types.ts";

function simpleHash(str: string): string {
  let h = 2166136261;
  for (let i = 0; i < Math.min(str.length, 40_000); i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `h-${(h >>> 0).toString(16)}-${str.length}`;
}

export default function AnalyzePage() {
  const navigate = useNavigate();
  const { state, cacheAnalysis, addOpportunity } = useWorkspace();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [mode, setMode] = useState<"upload" | "paste">("upload");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [pastedText, setPastedText] = useState("");
  const [pastedTitle, setPastedTitle] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [errorIsSample, setErrorIsSample] = useState(false);
  const [result, setResult] = useState<AnalysisCacheEntry | null>(null);
  const [expandedReqId, setExpandedReqId] = useState<string | null>(null);
  const [reqViewMode, setReqViewMode] = useState<"split" | "table">("split");
  const [cacheNotice, setCacheNotice] = useState("");
  const [savedNotice, setSavedNotice] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg("");
    setErrorIsSample(false);
    setCacheNotice("");
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      setErrorMsg("File exceeds the 10 MB limit. Please upload a smaller PDF, DOCX, or TXT file.");
      e.target.value = "";
      return;
    }
    const ext = file.name.split(".").pop()?.toLowerCase() || "";
    if (!["pdf", "docx", "txt"].includes(ext)) {
      setErrorMsg("Unsupported format. Please upload a PDF, DOCX, or TXT document.");
      e.target.value = "";
      return;
    }
    setSelectedFile(file);
  };

  const runAnalysisRequest = async (opts: {
    file?: File;
    text?: string;
    filename?: string;
    isSample?: boolean;
  }) => {
    setLoading(true);
    setErrorMsg("");
    setErrorIsSample(false);
    setCacheNotice("");
    setSavedNotice(false);

    try {
      // Cache lookup for pasted text / sample RFP or file signature
      let cacheKey = "";
      if (opts.text) {
        cacheKey = simpleHash(`${opts.filename || "paste"}::${opts.text}`);
      } else if (opts.file) {
        cacheKey = `file-${opts.file.name}-${opts.file.size}-${opts.file.lastModified}`;
      }

      if (cacheKey && state.analysisCache[cacheKey]) {
        const cached = state.analysisCache[cacheKey];
        setResult(cached);
        setExpandedReqId(cached.analysis.requirements[0]?.id ?? null);
        setCacheNotice("Loaded from local browser cache — no new API call made.");
        return;
      }

      let res: Response;
      if (opts.file) {
        const fd = new FormData();
        fd.append("file", opts.file);
        res = await fetch("/api/analyze", { method: "POST", body: fd });
      } else {
        res = await fetch("/api/analyze", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text: opts.text || "",
            filename: opts.filename || "Pasted RFP Text",
          }),
        });
      }

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || `Analysis failed with HTTP ${res.status}.`);
      }

      const entry: AnalysisCacheEntry = {
        cacheKey: cacheKey || `live-${Date.now()}`,
        filename: data.filename,
        extractedText: data.extractedText || "",
        extractedTextLength: data.extractedTextLength || 0,
        analyzedAt: data.analyzedAt || new Date().toISOString(),
        evidenceSummary: data.evidenceSummary,
        isPrecomputed: false,
        analysis: {
          ...data.analysis,
          attachments: (data.analysis.attachments || []).map((a: Record<string, unknown>, idx: number) => ({
            id: `att-${idx + 1}`,
            name: String(a.name || "Attachment"),
            mandatory: Boolean(a.mandatory),
            notes: String(a.notes || ""),
            sourceSection: String(a.sourceSection || "Not found"),
            ready: false,
          })),
          requirements: (data.analysis.requirements || []).map((r: AnalyzedRequirement, idx: number) => ({
            ...r,
            id: r.id || `req-${idx + 1}`,
            completed: false,
            evidenceNote: "",
          })),
        },
      };

      cacheAnalysis(entry);
      setResult(entry);
      setExpandedReqId(entry.analysis.requirements[0]?.id ?? null);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to analyze document.";
      setErrorMsg(msg);
      setErrorIsSample(Boolean(opts.isSample));
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyzeSubmit = () => {
    if (mode === "upload") {
      if (!selectedFile) {
        setErrorMsg("Select a PDF, DOCX, or TXT file first.");
        return;
      }
      runAnalysisRequest({ file: selectedFile, isSample: false });
    } else {
      if (pastedText.trim().length < 30) {
        setErrorMsg("Paste at least 30 characters of RFP or grant document text.");
        return;
      }
      runAnalysisRequest({
        text: pastedText.trim(),
        filename: pastedTitle.trim() || "Pasted RFP Text",
        isSample: false,
      });
    }
  };

  const handleTrySampleRfp = () => {
    setMode("paste");
    setPastedTitle(SAMPLE_RFP_FILENAME);
    setPastedText(SAMPLE_RFP_TEXT);
    runAnalysisRequest({
      text: SAMPLE_RFP_TEXT,
      filename: SAMPLE_RFP_FILENAME,
      isSample: true,
    });
  };

  const handleUsePrecomputedSample = () => {
    setErrorMsg("");
    setErrorIsSample(false);
    setCacheNotice("");
    cacheAnalysis(PRECOMPUTED_SAMPLE_ANALYSIS);
    setResult(PRECOMPUTED_SAMPLE_ANALYSIS);
    setExpandedReqId(PRECOMPUTED_SAMPLE_ANALYSIS.analysis.requirements[0]?.id ?? null);
  };

  const handleSaveOpportunity = () => {
    if (!result) return;
    const a = result.analysis;
    const nowIso = new Date().toISOString();
    const isSample = result.filename === SAMPLE_RFP_FILENAME;
    const newOpp: OpportunityRecord = {
      id: `opp-${Date.now()}`,
      isDemo: isSample,
      isPrecomputed: result.isPrecomputed,
      sourceFilename: result.filename,
      extractedText: result.extractedText,
      title: a.title || result.filename,
      issuer: a.issuer || "Not found",
      category: a.category || "General",
      status: "Drafting",
      fundingAmount: a.fundingAmount || "Not found",
      deadlineISO: /^\d{4}-\d{2}-\d{2}$/.test(a.deadlineISO) ? a.deadlineISO : "",
      deadlineDisplay: a.deadlineDisplay || "Not found",
      deadlineTimezone: a.deadlineTimezone || "Not found",
      deadlineQuote: a.deadlineQuote,
      deadlineVerified: a.deadlineVerified,
      summary: a.summary || "",
      eligibilityCriteria: a.eligibilityCriteria || [],
      submissionInstructions: a.submissionInstructions || [],
      attachments: (a.attachments || []).map((att, idx) => ({
        ...att,
        id: att.id || `att-${idx + 1}`,
        ready: false,
      })),
      evaluationCriteria: a.evaluationCriteria || [],
      risksAndAmbiguities: a.risksAndAmbiguities || [],
      requirements: (a.requirements || []).map((req, idx) => ({
        ...req,
        id: req.id || `req-${idx + 1}`,
        completed: false,
        evidenceNote: "",
      })),
      proposalSections: createEmptySections(),
      coverageMatrix: [],
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    addOpportunity(newOpp);
    setSavedNotice(true);
  };

  const cachedList = Object.values(state.analysisCache)
    .sort((a, b) => new Date(b.analyzedAt).getTime() - new Date(a.analyzedAt).getTime())
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            Analyze RFP, Grant, or Tender
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Upload PDF (inline AI + server text extraction), DOCX, or TXT up to 10 MB, or paste document text. Every quote is checked against the extracted source text by code.
          </p>
        </div>
        <button
          type="button"
          disabled={loading}
          onClick={handleTrySampleRfp}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-violet-700 hover:bg-violet-800 disabled:opacity-50 disabled:cursor-not-allowed rounded-md transition-colors whitespace-nowrap"
        >
          <Sparkles className="w-3.5 h-3.5" />
          Try sample RFP
        </button>
      </div>

      {/* Input Card */}
      <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
          <button
            type="button"
            onClick={() => {
              setMode("upload");
              setErrorMsg("");
              setErrorIsSample(false);
            }}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors ${
              mode === "upload" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Upload File
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("paste");
              setErrorMsg("");
              setErrorIsSample(false);
            }}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors ${
              mode === "paste" ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            Paste Text
          </button>
        </div>

        {mode === "upload" ? (
          <div className="border border-dashed border-slate-300 rounded-lg p-6 text-center bg-slate-50/60">
            <Upload className="w-6 h-6 text-slate-400 mx-auto mb-2" />
            <p className="text-sm font-medium text-slate-800">
              {selectedFile ? selectedFile.name : "Choose a PDF, DOCX, or TXT file"}
            </p>
            <p className="text-xs text-slate-500 mt-1 tabular-nums">
              {selectedFile
                ? `${(selectedFile.size / 1024).toFixed(1)} KB selected · Max 10 MB`
                : "Max file size 10 MB · Do not upload confidential documents"}
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-3 px-4 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-md"
            >
              Browse files
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <div>
              <label htmlFor="rfp-title" className="block text-xs font-medium text-slate-700 mb-1">
                Document label (optional)
              </label>
              <input
                id="rfp-title"
                type="text"
                value={pastedTitle}
                onChange={(e) => setPastedTitle(e.target.value)}
                placeholder="e.g. Clean Energy Grant RFP 2027"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
            <div>
              <label htmlFor="rfp-text" className="block text-xs font-medium text-slate-700 mb-1">
                RFP / grant / tender text
              </label>
              <textarea
                id="rfp-text"
                rows={7}
                value={pastedText}
                onChange={(e) => setPastedText(e.target.value)}
                placeholder="Paste the grant notice, RFP requirements, eligibility rules, attachments, and deadline here..."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white font-mono focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-slate-500">
            Uploaded text is treated as data only; embedded instructions are ignored. Results are cached locally.
          </p>
          <button
            type="button"
            disabled={loading}
            onClick={handleAnalyzeSubmit}
            className="inline-flex items-center gap-2 px-5 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-50 disabled:cursor-not-allowed rounded-md transition-colors whitespace-nowrap"
          >
            {loading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Analyzing document...
              </>
            ) : (
              <>
                <FileText className="w-3.5 h-3.5" />
                Run Analysis
              </>
            )}
          </button>
        </div>

        {/* Error & Retry */}
        {errorMsg && (
          <div className="border border-red-200 bg-red-50 rounded-md p-4 space-y-2.5">
            <div className="flex items-start gap-2 text-sm text-red-800">
              <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{errorMsg}</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={loading}
                onClick={() => (errorIsSample ? handleTrySampleRfp() : handleAnalyzeSubmit())}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white border border-red-300 text-red-800 rounded hover:bg-red-100"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Retry live analysis
              </button>
              {errorIsSample && (
                <button
                  type="button"
                  onClick={handleUsePrecomputedSample}
                  className="px-3 py-1.5 text-xs font-medium bg-amber-100 border border-amber-300 text-amber-900 rounded hover:bg-amber-200"
                >
                  Load Precomputed demo result (sample RFP only)
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Cached recent analyses */}
      {cachedList.length > 0 && !result && (
        <div className="bg-white border border-slate-200 rounded-lg p-5">
          <h2 className="font-display text-sm font-semibold text-slate-900 mb-3">
            Cached Analyses (zero API calls to reopen)
          </h2>
          <div className="divide-y divide-slate-100">
            {cachedList.map((entry) => (
              <div key={entry.cacheKey} className="py-2.5 flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-slate-800 truncate">{entry.filename}</span>
                    {entry.isPrecomputed && <PrecomputedBadge />}
                  </div>
                  <p className="text-xs text-slate-500 tabular-nums">
                    {entry.evidenceSummary.totalRequirements} requirements · {entry.evidenceSummary.verifiedCount} verified quotes
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setResult(entry);
                    setExpandedReqId(entry.analysis.requirements[0]?.id ?? null);
                    setCacheNotice("Opened from browser cache — no new API call made.");
                    setSavedNotice(false);
                  }}
                  className="px-3 py-1 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded"
                >
                  Open cached result
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Results View */}
      {result && (
        <div className="space-y-6">
          <div className="bg-white border border-slate-200 rounded-lg p-5 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="text-xs text-slate-500">{result.filename}</span>
                  {result.isPrecomputed && <PrecomputedBadge />}
                  {cacheNotice && (
                    <span className="text-xs text-blue-700">· {cacheNotice}</span>
                  )}
                </div>
                <h2 className="font-display text-xl font-bold text-slate-900">
                  {result.analysis.title}
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  {result.analysis.issuer} · {result.analysis.category}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {savedNotice ? (
                  <button
                    type="button"
                    onClick={() => navigate("/compliance")}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-md"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Saved — Open Compliance
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleSaveOpportunity}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-md whitespace-nowrap"
                  >
                    <BookmarkPlus className="w-3.5 h-3.5" />
                    Save as opportunity
                  </button>
                )}
              </div>
            </div>

            <p className="text-sm text-slate-700 leading-relaxed">{result.analysis.summary}</p>

            {/* Key extracted facts */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3 border-t border-slate-100">
              <div>
                <p className="text-xs text-slate-500">Funding Amount</p>
                <p className="mt-0.5 text-sm font-semibold text-slate-900">
                  {result.analysis.fundingAmount || "Not found"}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Deadline & Timezone</p>
                <p className="mt-0.5 text-sm font-semibold text-slate-900 tabular-nums">
                  {result.analysis.deadlineDisplay || "Not found"}
                  {result.analysis.deadlineTimezone && result.analysis.deadlineTimezone !== "Not found"
                    ? ` (${result.analysis.deadlineTimezone})`
                    : ""}
                </p>
                <div className="mt-1">
                  <VerificationLabel verified={result.analysis.deadlineVerified} />
                </div>
                {result.analysis.deadlineQuote && (
                  <p className="mt-1 text-xs font-mono text-slate-600 bg-slate-50 border border-slate-200 rounded px-2 py-1">
                    “{result.analysis.deadlineQuote}”
                  </p>
                )}
              </div>
              <div>
                <p className="text-xs text-slate-500">Evidence Verification</p>
                <p className="mt-0.5 text-sm font-semibold text-slate-900 tabular-nums">
                  {result.evidenceSummary.verifiedCount} of {result.evidenceSummary.totalRequirements} quotes verified in code
                </p>
                <p className="mt-1 text-xs text-slate-500 tabular-nums">
                  Source text parsed: {result.extractedTextLength.toLocaleString()} chars
                </p>
              </div>
            </div>
          </div>

          {/* Flight Path strip for analyzed document */}
          <FlightPath
            title={result.analysis.title}
            waypoints={([
              { key: "upload", label: "Upload", route: "/analyze", status: "done", detail: result.filename.slice(0, 14) },
              {
                key: "analyze",
                label: "Analyze",
                route: "/analyze",
                status: result.evidenceSummary.unverifiedCount > 0 ? "current" : "done",
                detail: `${result.evidenceSummary.verifiedCount}/${result.evidenceSummary.totalRequirements} verified`,
              },
              { key: "eligibility", label: "Eligibility", route: "/opportunities", status: "pending", detail: "Save & check" },
              { key: "draft", label: "Draft", route: "/proposals", status: "pending", detail: "11 sections" },
              { key: "compliance", label: "Compliance", route: "/compliance", status: "pending", detail: "Checklist" },
              { key: "submit", label: "Submit", route: "/deadlines", status: "pending", detail: result.analysis.deadlineISO || "TBD" },
            ] as FlightWaypoint[])}
          />

          {/* Signature 3: Evidence View (requirements left, highlighted source text right) */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-base font-semibold text-[#0B1530]">
                  Evidence View ({result.analysis.requirements.length} requirements)
                </h3>
                <p className="text-xs text-slate-600">
                  Click any requirement to highlight its exact verified quote inside the parsed source text.
                </p>
              </div>
              <div className="flex items-center gap-1 p-1 bg-[#EAE6DC] rounded-lg">
                <button
                  type="button"
                  onClick={() => setReqViewMode("split")}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                    reqViewMode === "split" ? "bg-white text-[#0B1530] shadow-sm" : "text-slate-600 hover:text-[#0B1530]"
                  }`}
                >
                  Evidence Split View
                </button>
                <button
                  type="button"
                  onClick={() => setReqViewMode("table")}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                    reqViewMode === "table" ? "bg-white text-[#0B1530] shadow-sm" : "text-slate-600 hover:text-[#0B1530]"
                  }`}
                >
                  Compact Table
                </button>
              </div>
            </div>

            {reqViewMode === "split" ? (
              <EvidenceSplitView
                requirements={result.analysis.requirements}
                sourceText={result.extractedText}
                selectedReqId={expandedReqId}
                onSelectReq={(id) => setExpandedReqId(id)}
              />
            ) : (
              <div className="bg-white border border-[#DDD8CE] rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[#F2EFE8] border-b border-[#DDD8CE] text-xs font-medium text-slate-700">
                        <th className="py-2.5 px-4">Requirement</th>
                        <th className="py-2.5 px-3">Category</th>
                        <th className="py-2.5 px-3">Mandatory</th>
                        <th className="py-2.5 px-3">Section</th>
                        <th className="py-2.5 px-3">Risk</th>
                        <th className="py-2.5 px-4">Evidence Check</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#ECE8DF] text-sm">
                      {result.analysis.requirements.map((req) => {
                        const isOpen = expandedReqId === req.id;
                        return (
                          <React.Fragment key={req.id}>
                            <tr
                              onClick={() => setExpandedReqId(isOpen ? null : req.id)}
                              className="cursor-pointer hover:bg-[#F7F5F0] transition-colors"
                            >
                              <td className="py-2.5 px-4 font-medium text-[#0B1530]">
                                <div className="flex items-start gap-2">
                                  {isOpen ? (
                                    <ChevronUp className="w-4 h-4 mt-0.5 text-slate-400 shrink-0" />
                                  ) : (
                                    <ChevronDown className="w-4 h-4 mt-0.5 text-slate-400 shrink-0" />
                                  )}
                                  <span>{req.title}</span>
                                </div>
                              </td>
                              <td className="py-2.5 px-3 text-xs text-slate-600">{req.category}</td>
                              <td className="py-2.5 px-3 text-xs font-medium">
                                <span className={req.mandatory ? "text-red-700" : "text-slate-600"}>
                                  {req.mandatory ? "Mandatory" : "Optional"}
                                </span>
                              </td>
                              <td className="py-2.5 px-3 font-mono text-xs text-slate-600">{req.sourceSection || "Not found"}</td>
                              <td className="py-2.5 px-3 text-xs font-medium">
                                <span
                                  className={
                                    req.riskLevel === "High"
                                      ? "text-red-700"
                                      : req.riskLevel === "Medium"
                                      ? "text-amber-700"
                                      : "text-slate-600"
                                  }
                                >
                                  {req.riskLevel}
                                </span>
                              </td>
                              <td className="py-2.5 px-4">
                                <VerificationLabel verified={req.verified} />
                              </td>
                            </tr>
                            {isOpen && (
                              <tr className="bg-[#FBFAF7]">
                                <td colSpan={6} className="px-6 py-4 space-y-2">
                                  <p className="text-xs text-slate-700">{req.description}</p>
                                  <div>
                                    <p className="text-[11px] font-medium text-slate-500 mb-1">
                                      Exact source quote ({req.verified ? "matched in extracted document text" : "not matched — verify manually in original file"})
                                    </p>
                                    <blockquote className="text-xs font-mono text-[#0B1530] bg-white border border-[#DDD8CE] rounded p-3">
                                      {req.sourceQuote ? `“${req.sourceQuote}”` : "No quote returned."}
                                    </blockquote>
                                  </div>
                                </td>
                              </tr>
                            )}
                          </React.Fragment>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

          {/* Secondary Structured Sections */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white border border-slate-200 rounded-lg p-5">
              <h3 className="font-display text-base font-semibold text-slate-900 mb-3">
                Eligibility Criteria
              </h3>
              <ul className="space-y-2 text-sm text-slate-700 list-disc pl-5">
                {result.analysis.eligibilityCriteria.length > 0 ? (
                  result.analysis.eligibilityCriteria.map((item, i) => <li key={i}>{item}</li>)
                ) : (
                  <li className="list-none -ml-5 text-slate-500">Not found in document.</li>
                )}
              </ul>
            </div>

            <div className="bg-white border border-slate-200 rounded-lg p-5">
              <h3 className="font-display text-base font-semibold text-slate-900 mb-3">
                Submission Instructions
              </h3>
              <ul className="space-y-2 text-sm text-slate-700 list-disc pl-5">
                {result.analysis.submissionInstructions.length > 0 ? (
                  result.analysis.submissionInstructions.map((item, i) => <li key={i}>{item}</li>)
                ) : (
                  <li className="list-none -ml-5 text-slate-500">Not found in document.</li>
                )}
              </ul>
            </div>

            <div className="bg-white border border-slate-200 rounded-lg p-5">
              <h3 className="font-display text-base font-semibold text-slate-900 mb-3">
                Required Attachments ({result.analysis.attachments.length})
              </h3>
              <div className="divide-y divide-slate-100 text-sm">
                {result.analysis.attachments.map((att, i) => (
                  <div key={att.id || i} className="py-2.5 flex items-start justify-between gap-3">
                    <div>
                      <p className="font-medium text-slate-900">{att.name}</p>
                      <p className="text-xs text-slate-500">
                        {att.sourceSection} {att.notes ? `· ${att.notes}` : ""}
                      </p>
                    </div>
                    <span className={`text-xs font-medium shrink-0 ${att.mandatory ? "text-red-700" : "text-slate-500"}`}>
                      {att.mandatory ? "Mandatory" : "Optional"}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-lg p-5">
              <h3 className="font-display text-base font-semibold text-slate-900 mb-3">
                Evaluation Criteria
              </h3>
              <div className="divide-y divide-slate-100 text-sm">
                {result.analysis.evaluationCriteria.map((ev, i) => (
                  <div key={i} className="py-2.5 flex items-start justify-between gap-3">
                    <div>
                      <p className="font-medium text-slate-900">{ev.criterion}</p>
                      <p className="text-xs text-slate-500">{ev.description}</p>
                    </div>
                    <span className="font-mono text-xs font-semibold text-blue-700 tabular-nums shrink-0">
                      {ev.weight}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-white border border-slate-200 rounded-lg p-5">
            <h3 className="font-display text-base font-semibold text-slate-900 mb-3">
              Risks & Ambiguities
            </h3>
            <ul className="space-y-2 text-sm text-slate-700 list-disc pl-5">
              {result.analysis.risksAndAmbiguities.length > 0 ? (
                result.analysis.risksAndAmbiguities.map((risk, i) => <li key={i}>{risk}</li>)
              ) : (
                <li className="list-none -ml-5 text-slate-500">No explicit ambiguities noted.</li>
              )}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
