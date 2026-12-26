import { useEffect, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle2, AlertTriangle } from "lucide-react";
import { computeReadiness, countPlaceholders, daysRemainingInTimezone } from "../lib/scoring.ts";
import { PROPOSAL_SECTIONS } from "../types.ts";
import type { AnalyzedRequirement, OpportunityRecord } from "../types.ts";

export type WaypointStatus = "done" | "current" | "blocked" | "pending";

export interface FlightWaypoint {
  key: "upload" | "analyze" | "eligibility" | "draft" | "compliance" | "submit";
  label: string;
  route: string;
  status: WaypointStatus;
  detail: string;
}

export function deriveFlightWaypoints(opp: OpportunityRecord | null): FlightWaypoint[] {
  if (!opp) {
    return [
      { key: "upload", label: "Upload", route: "/analyze", status: "current", detail: "Upload or paste RFP" },
      { key: "analyze", label: "Analyze", route: "/analyze", status: "pending", detail: "Extract requirements" },
      { key: "eligibility", label: "Eligibility", route: "/opportunities", status: "pending", detail: "Check fit rules" },
      { key: "draft", label: "Draft", route: "/proposals", status: "pending", detail: "11 proposal sections" },
      { key: "compliance", label: "Compliance", route: "/compliance", status: "pending", detail: "Checklist & score" },
      { key: "submit", label: "Submit", route: "/deadlines", status: "pending", detail: "Final landing" },
    ];
  }

  const rd = computeReadiness(opp);
  const hasSource = Boolean(opp.sourceFilename || opp.extractedText || opp.requirements.length > 0);
  const isAnalyzed = opp.requirements.length > 0;
  const ea = opp.eligibilityAssessment;
  const hasDisqualifier = Boolean(ea && (ea.disqualifying.length > 0 || ea.overallStatus === "Ineligible"));
  const eligDone = Boolean(ea && !hasDisqualifier && ea.overallStatus === "Eligible");
  const hasAnyDraft = PROPOSAL_SECTIONS.some((s) => (opp.proposalSections[s.key] || "").trim().length > 20);
  const allDraftClean = PROPOSAL_SECTIONS.every((s) => {
    const val = (opp.proposalSections[s.key] || "").trim();
    return val.length >= 25 && countPlaceholders(val) === 0;
  });
  const complianceBlocked = rd.mandatoryMissing > 0;
  const daysLeft = daysRemainingInTimezone(opp.deadlineISO, opp.deadlineTimezone);
  const overdue = daysLeft !== null && daysLeft < 0 && opp.status !== "Submitted";
  const submitted = opp.status === "Submitted";

  const raw: Array<{ key: FlightWaypoint["key"]; label: string; route: string; done: boolean; blocked: boolean; detail: string }> = [
    {
      key: "upload",
      label: "Upload",
      route: "/analyze",
      done: hasSource,
      blocked: false,
      detail: hasSource ? "Document loaded" : "Upload RFP",
    },
    {
      key: "analyze",
      label: "Analyze",
      route: "/analyze",
      done: isAnalyzed,
      blocked: false,
      detail: isAnalyzed ? `${opp.requirements.length} requirements` : "Not analyzed",
    },
    {
      key: "eligibility",
      label: "Eligibility",
      route: "/opportunities",
      done: eligDone,
      blocked: hasDisqualifier,
      detail: hasDisqualifier
        ? "Disqualifier found"
        : ea
        ? ea.overallStatus
        : "Not checked",
    },
    {
      key: "draft",
      label: "Draft",
      route: "/proposals",
      done: allDraftClean,
      blocked: false,
      detail: allDraftClean
        ? "11/11 clean"
        : hasAnyDraft
        ? `${rd.sectionsFilledClean}/11 clean`
        : "Not drafted",
    },
    {
      key: "compliance",
      label: "Compliance",
      route: "/compliance",
      done: !complianceBlocked && rd.total >= 80,
      blocked: complianceBlocked,
      detail: complianceBlocked
        ? `${rd.mandatoryMissing} mandatory missing`
        : `Score ${rd.total}/100`,
    },
    {
      key: "submit",
      label: "Submit",
      route: "/deadlines",
      done: submitted,
      blocked: overdue,
      detail: submitted
        ? "Submitted"
        : overdue
        ? `${Math.abs(daysLeft!)}d overdue`
        : daysLeft !== null
        ? `${daysLeft}d left`
        : opp.status,
    },
  ];

  // Current stage is the first non-done waypoint
  let currentIdx = raw.findIndex((w) => !w.done);
  if (currentIdx === -1) currentIdx = raw.length - 1;

  return raw.map((w, idx) => {
    let status: WaypointStatus = "pending";
    if (w.blocked) status = "blocked";
    else if (w.done && idx !== currentIdx) status = "done";
    else if (w.done && idx === raw.length - 1) status = "done";
    else if (idx === currentIdx) status = "current";
    else if (w.done) status = "done";
    return { key: w.key, label: w.label, route: w.route, status, detail: w.detail };
  });
}

/**
 * Signature 1: Flight Path inline SVG route
 * Waypoints: Upload -> Analyze -> Eligibility -> Draft -> Compliance -> Submit
 * Plane icon sits at the current stage; blocked waypoints turn red.
 */
export function FlightPath({
  waypoints,
  animateDraw = false,
  interactive = true,
  dark = false,
  title,
}: {
  waypoints: FlightWaypoint[];
  animateDraw?: boolean;
  interactive?: boolean;
  dark?: boolean;
  title?: string;
}) {
  const navigate = useNavigate();
  const xs = [60, 188, 316, 444, 572, 700];
  const yBase = 56;
  const arcD = `M ${xs[0]} ${yBase} Q 124 38, ${xs[1]} ${yBase} T ${xs[2]} ${yBase} T ${xs[3]} ${yBase} T ${xs[4]} ${yBase} T ${xs[5]} ${yBase}`;

  // Place plane on current waypoint (or last non-blocked reached / first blocked)
  let planeIdx = waypoints.findIndex((w) => w.status === "current");
  if (planeIdx === -1) planeIdx = waypoints.findIndex((w) => w.status === "blocked");
  if (planeIdx === -1) planeIdx = waypoints.length - 1;
  const planeX = xs[planeIdx] ?? xs[0];

  const trackColor = dark ? "#24345D" : "#D6D2C7";
  const activeColor = "#3B6CFF";
  const labelMain = dark ? "#F7F5F0" : "#0B1530";
  const labelSub = dark ? "#94A3B8" : "#64748B";

  return (
    <div
      className={`rounded-lg border px-4 py-3 ${
        dark
          ? "bg-[#0B1530] border-[#1F2F57]"
          : "bg-white border-[#DDD8CE]"
      }`}
    >
      {title && (
        <div className="flex items-center justify-between gap-2 mb-1">
          <span className={`font-mono text-[11px] uppercase tracking-wider ${labelSub}`}>
            Flight Path
          </span>
          <span className={`font-mono text-[11px] truncate ${dark ? "text-slate-300" : "text-slate-600"}`}>
            {title}
          </span>
        </div>
      )}

      <div className="w-full overflow-x-auto">
        <svg
          viewBox="0 0 760 112"
          className="w-full min-w-[540px] h-auto block"
          role="img"
          aria-label="Opportunity flight path from Upload to Submit"
        >
          {/* Base dashed flight track */}
          <path
            d={arcD}
            fill="none"
            stroke={trackColor}
            strokeWidth="2"
            strokeDasharray="5 5"
          />

          {/* Progress or self-drawing electric blue route */}
          <path
            d={arcD}
            fill="none"
            stroke={activeColor}
            strokeWidth="2.5"
            strokeLinecap="round"
            className={animateDraw ? "flight-path-line-animate" : ""}
            style={
              animateDraw
                ? undefined
                : {
                    strokeDasharray: "1000",
                    strokeDashoffset: String(Math.max(0, 1000 - ((planeIdx / (waypoints.length - 1)) * 680 + 80))),
                    transition: "stroke-dashoffset 600ms cubic-bezier(0.16, 1, 0.3, 1)",
                  }
            }
          />

          {/* Waypoint nodes */}
          {waypoints.map((wp, idx) => {
            const cx = xs[idx];
            const isBlocked = wp.status === "blocked";
            const isDone = wp.status === "done";
            const isCurrent = wp.status === "current";

            const fill = isBlocked
              ? "#DC2626"
              : isDone
              ? "#3B6CFF"
              : isCurrent
              ? "#7C5CFF"
              : dark
              ? "#0B1530"
              : "#FFFFFF";
            const stroke = isBlocked
              ? "#991B1B"
              : isDone
              ? "#3B6CFF"
              : isCurrent
              ? "#7C5CFF"
              : dark
              ? "#475569"
              : "#94A3B8";

            return (
              <g
                key={wp.key}
                className={interactive ? "cursor-pointer" : ""}
                onClick={() => interactive && navigate(wp.route)}
                role={interactive ? "button" : undefined}
                tabIndex={interactive ? 0 : undefined}
                onKeyDown={(e) => {
                  if (interactive && (e.key === "Enter" || e.key === " ")) {
                    e.preventDefault();
                    navigate(wp.route);
                  }
                }}
              >
                <circle
                  cx={cx}
                  cy={yBase}
                  r={isCurrent || isBlocked ? 8 : 6.5}
                  fill={fill}
                  stroke={stroke}
                  strokeWidth="2"
                />
                {isDone && (
                  <path
                    d={`M ${cx - 3} ${yBase} l 2 2 l 4 -4`}
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}
                {isBlocked && (
                  <path
                    d={`M ${cx - 2.5} ${yBase - 2.5} l 5 5 M ${cx + 2.5} ${yBase - 2.5} l -5 5`}
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                )}
                <text
                  x={cx}
                  y={84}
                  textAnchor="middle"
                  fill={isBlocked ? "#DC2626" : labelMain}
                  fontSize="12"
                  fontWeight={isCurrent || isBlocked ? "700" : "500"}
                  style={{ fontFamily: "Space Grotesk, sans-serif" }}
                >
                  {wp.label}
                </text>
                <text
                  x={cx}
                  y={100}
                  textAnchor="middle"
                  fill={isBlocked ? "#B91C1C" : labelSub}
                  fontSize="10"
                  style={{ fontFamily: "JetBrains Mono, monospace" }}
                >
                  {wp.detail.length > 18 ? wp.detail.slice(0, 17) + "…" : wp.detail}
                </text>
              </g>
            );
          })}

          {/* Crisp inline SVG plane positioned above the current waypoint */}
          <g
            transform={`translate(${planeX}, 22)`}
            className={animateDraw ? "flight-plane-animate" : ""}
            aria-hidden="true"
          >
            <g transform="translate(-12, -10) scale(0.95)">
              <path
                d="M2 12 L9 10 L14 3 L16 3 L13 10 L20 10 L22 7 L23.5 7 L22.2 12 L23.5 17 L22 17 L20 14 L13 14 L16 21 L14 21 L9 14 L2 12 Z"
                fill={waypoints[planeIdx]?.status === "blocked" ? "#DC2626" : "#3B6CFF"}
              />
            </g>
          </g>
        </svg>
      </div>
    </div>
  );
}

/**
 * Signature 2: Semicircular Readiness Gauge Instrument Dial
 * Animates needle rotation smoothly whenever score changes (respects prefers-reduced-motion).
 */
export function ReadinessGauge({
  score,
  cappedAt69,
  uncappedTotal,
}: {
  score: number;
  cappedAt69: boolean;
  uncappedTotal: number;
}) {
  const clamped = Math.max(0, Math.min(100, score));
  // Needle rotates from -90 deg (score 0) to +90 deg (score 100)
  const angle = -90 + (clamped / 100) * 180;

  const toneColor = cappedAt69
    ? "#DC2626"
    : clamped >= 85
    ? "#16A34A"
    : clamped >= 70
    ? "#3B6CFF"
    : "#D97706";

  const statusText = cappedAt69
    ? "Capped at 69 — mandatory missing"
    : clamped >= 85
    ? "Strong readiness for review"
    : "Additional work recommended";

  // Helper to plot arc segment on semicircle centered at (120, 124), radius 88
  const arcPoint = (pct: number, r = 88) => {
    const rad = Math.PI - (pct / 100) * Math.PI;
    return {
      x: 120 + r * Math.cos(rad),
      y: 124 - r * Math.sin(rad),
    };
  };

  const makeArc = (from: number, to: number, r = 88) => {
    const a = arcPoint(from, r);
    const b = arcPoint(to, r);
    return `M ${a.x.toFixed(1)} ${a.y.toFixed(1)} A ${r} ${r} 0 0 1 ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
  };

  const ticks = [0, 25, 50, 69, 85, 100];

  return (
    <div className="flex flex-col items-center">
      <svg
        viewBox="0 0 240 144"
        className="w-full max-w-[260px] h-auto"
        role="meter"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Readiness score ${clamped} out of 100`}
      >
        {/* Background track zones */}
        <path d={makeArc(0, 69)} fill="none" stroke="#E5E0D5" strokeWidth="14" strokeLinecap="butt" />
        <path d={makeArc(69, 85)} fill="none" stroke="#FDE68A" strokeWidth="14" strokeLinecap="butt" />
        <path d={makeArc(85, 100)} fill="none" stroke="#BBF7D0" strokeWidth="14" strokeLinecap="butt" />

        {/* Active score sweep arc */}
        {clamped > 0 && (
          <path
            d={makeArc(0, clamped)}
            fill="none"
            stroke={toneColor}
            strokeWidth="14"
            strokeLinecap="round"
            style={{ transition: "stroke 300ms ease" }}
          />
        )}

        {/* Scale tick marks */}
        {ticks.map((t) => {
          const inner = arcPoint(t, 72);
          const outer = arcPoint(t, 79);
          const lbl = arcPoint(t, 104);
          return (
            <g key={t}>
              <line
                x1={inner.x}
                y1={inner.y}
                x2={outer.x}
                y2={outer.y}
                stroke={t === 69 ? "#DC2626" : "#64748B"}
                strokeWidth={t === 69 ? "2" : "1"}
              />
              <text
                x={lbl.x}
                y={lbl.y + 3}
                textAnchor="middle"
                fontSize="9"
                fill={t === 69 ? "#DC2626" : "#475569"}
                fontWeight={t === 69 ? "700" : "500"}
                style={{ fontFamily: "JetBrains Mono, monospace" }}
              >
                {t}
              </text>
            </g>
          );
        })}

        {/* Animated Needle */}
        <g
          className="gauge-needle"
          style={{ transform: `rotate(${angle}deg)` }}
        >
          <polygon points="116.5,124 123.5,124 120,42" fill="#0B1530" />
        </g>

        {/* Center hub */}
        <circle cx="120" cy="124" r="8" fill="#0B1530" />
        <circle cx="120" cy="124" r="3" fill="#F7F5F0" />
      </svg>

      <div className="text-center -mt-1">
        <p className="font-mono text-3xl font-semibold tabular-nums" style={{ color: toneColor }}>
          {clamped}
          <span className="text-sm text-slate-500 font-normal"> / 100</span>
        </p>
        <p className={`text-xs font-medium mt-0.5 ${cappedAt69 ? "text-red-700" : "text-slate-700"}`}>
          {statusText}
        </p>
        {cappedAt69 && uncappedTotal > 69 && (
          <p className="font-mono text-[11px] text-red-700 mt-0.5 tabular-nums">
            Raw sum {uncappedTotal} capped at 69
          </p>
        )}
      </div>
    </div>
  );
}

/**
 * Signature 3: Evidence View (two-pane)
 * Requirements on the left; source document text on the right.
 * Clicking a requirement highlights its verified quote safely in React (no innerHTML).
 */
export function EvidenceSplitView({
  requirements,
  sourceText,
  selectedReqId,
  onSelectReq,
}: {
  requirements: AnalyzedRequirement[];
  sourceText: string;
  selectedReqId: string | null;
  onSelectReq: (id: string) => void;
}) {
  const highlightRef = useRef<HTMLElement | null>(null);
  const activeReq = requirements.find((r) => r.id === selectedReqId) ?? requirements[0] ?? null;

  // Locate quote span inside raw source text (case-insensitive, flexible whitespace match)
  const matchRange = useMemo(() => {
    const q = (activeReq?.sourceQuote || "").trim();
    if (!q || !sourceText) return null;

    // 1. Direct case-insensitive index lookup
    const lowerSrc = sourceText.toLowerCase();
    const lowerQ = q.toLowerCase();
    const directIdx = lowerSrc.indexOf(lowerQ);
    if (directIdx !== -1) {
      return { start: directIdx, end: directIdx + q.length };
    }

    // 2. Flexible whitespace regex escaping all special characters safely
    const escaped = q
      .split(/\s+/)
      .filter(Boolean)
      .map((tok) => tok.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
      .join("\\s+");
    if (escaped.length >= 6 && escaped.length < 1500) {
      try {
        const rx = new RegExp(escaped, "i");
        const m = rx.exec(sourceText);
        if (m && typeof m.index === "number") {
          return { start: m.index, end: m.index + m[0].length };
        }
      } catch {
        return null;
      }
    }
    return null;
  }, [activeReq, sourceText]);

  useEffect(() => {
    if (highlightRef.current) {
      highlightRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [selectedReqId, matchRange]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 border border-[#DDD8CE] rounded-lg overflow-hidden bg-white">
      {/* Left pane: requirements list */}
      <div className="lg:col-span-5 border-b lg:border-b-0 lg:border-r border-[#DDD8CE] max-h-[520px] overflow-y-auto divide-y divide-[#ECE8DF]">
        <div className="px-4 py-2.5 bg-[#F2EFE8] border-b border-[#DDD8CE] sticky top-0 z-10 flex items-center justify-between">
          <span className="font-mono text-[11px] font-medium text-[#0B1530]">
            Requirements ({requirements.length})
          </span>
          <span className="text-[11px] text-slate-600">Select to locate quote</span>
        </div>

        {requirements.map((req) => {
          const isSelected = activeReq?.id === req.id;
          return (
            <button
              key={req.id}
              type="button"
              onClick={() => onSelectReq(req.id)}
              className={`w-full text-left px-4 py-3 transition-colors ${
                isSelected ? "bg-[#EEF2FF]" : "hover:bg-[#F7F5F0]"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <p className={`text-xs font-semibold ${isSelected ? "text-[#3B6CFF]" : "text-[#0B1530]"}`}>
                  {req.title}
                </p>
                <span className={`font-mono text-[10px] shrink-0 ${req.mandatory ? "text-red-700 font-semibold" : "text-slate-500"}`}>
                  {req.mandatory ? "REQ" : "OPT"}
                </span>
              </div>
              <p className="text-[11px] text-slate-600 mt-1 line-clamp-2">{req.description}</p>
              <div className="mt-1.5 flex items-center justify-between gap-2 text-[11px]">
                <span className="font-mono text-slate-500">{req.sourceSection || "Not found"}</span>
                {req.verified ? (
                  <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                    <CheckCircle2 className="w-3 h-3" />
                    Verified in source
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-amber-700 font-medium">
                    <AlertTriangle className="w-3 h-3" />
                    Unverified, check manually
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Right pane: source text with live quote highlight */}
      <div className="lg:col-span-7 flex flex-col max-h-[520px]">
        <div className="px-4 py-2.5 bg-[#0B1530] text-[#F7F5F0] flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-[11px]">Source Document Text</span>
          {activeReq && (
            <span className="font-mono text-[11px] text-slate-300 truncate max-w-[320px]">
              {activeReq.verified ? "Exact quote highlighted" : "Quote not matched automatically"}
            </span>
          )}
        </div>

        {activeReq && !activeReq.verified && (
          <div className="px-4 py-2 bg-amber-50 border-b border-amber-200 text-xs text-amber-900">
            Unverified, check manually — quote:{" "}
            <span className="font-mono">{activeReq.sourceQuote || "none returned"}</span>
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-4 bg-[#FBFAF7] font-mono text-xs leading-relaxed text-[#1E293B] whitespace-pre-wrap">
          {!sourceText.trim() ? (
            <p className="text-slate-500 font-sans">
              No extractable source text available for this file (for example, a scanned image-only PDF). Check the original PDF manually.
            </p>
          ) : matchRange ? (
            <>
              <span>{sourceText.slice(0, matchRange.start)}</span>
              <mark
                ref={highlightRef}
                className="bg-[#3B6CFF]/20 text-[#0B1530] rounded px-0.5 ring-1 ring-[#3B6CFF]/50"
              >
                {sourceText.slice(matchRange.start, matchRange.end)}
              </mark>
              <span>{sourceText.slice(matchRange.end)}</span>
            </>
          ) : (
            sourceText
          )}
        </div>
      </div>
    </div>
  );
}
