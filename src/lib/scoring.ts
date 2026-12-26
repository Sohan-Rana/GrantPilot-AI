import { PROPOSAL_SECTIONS } from "../types.ts";
import type {
  CoverageItem,
  OpportunityRecord,
  ProposalSectionKey,
} from "../types.ts";

export interface ReadinessBreakdown {
  total: number;
  uncappedTotal: number;
  cappedAt69: boolean;
  mandatoryScore: number;
  mandatoryCompleted: number;
  mandatoryTotal: number;
  mandatoryMissing: number;
  attachmentsScore: number;
  attachmentsReady: number;
  attachmentsTotal: number;
  proposalScore: number;
  sectionsFilledClean: number;
  sectionsTotal: number;
  sectionsWithPlaceholders: number;
  eligibilityScore: number;
  eligibilityLabel: string;
}

export interface GoNoGoResult {
  decision: "Go" | "Go with fixes" | "No-Go";
  reason: string;
  topActions: string[];
}

export function countPlaceholders(text: string): number {
  const matches = text.match(/\[ADD:[^\]]*\]/gi);
  return matches ? matches.length : 0;
}

/**
 * Deterministic readiness score (0-100) computed purely in code:
 * - Mandatory requirements completed: 40 pts
 * - Required attachments ready: 20 pts
 * - Proposal sections filled without [ADD:] placeholders: 25 pts
 * - Eligibility status: 15 pts
 * Hard rule: if ANY mandatory requirement is incomplete, cap total at 69.
 */
export function computeReadiness(opp: OpportunityRecord): ReadinessBreakdown {
  const mandatoryReqs = opp.requirements.filter((r) => r.mandatory);
  const mandatoryCompleted = mandatoryReqs.filter((r) => r.completed).length;
  const mandatoryTotal = mandatoryReqs.length;
  const mandatoryMissing = mandatoryTotal - mandatoryCompleted;
  const mandatoryScore =
    mandatoryTotal > 0 ? Math.round((mandatoryCompleted / mandatoryTotal) * 40) : 40;

  const reqAttachments = opp.attachments.filter((a) => a.mandatory);
  const attachmentsReady = reqAttachments.filter((a) => a.ready).length;
  const attachmentsTotal = reqAttachments.length;
  const attachmentsScore =
    attachmentsTotal > 0 ? Math.round((attachmentsReady / attachmentsTotal) * 20) : 20;

  const sectionsTotal = PROPOSAL_SECTIONS.length; // 11
  let sectionsFilledClean = 0;
  let sectionsWithPlaceholders = 0;
  for (const sec of PROPOSAL_SECTIONS) {
    const val = (opp.proposalSections[sec.key] || "").trim();
    if (!val) continue;
    if (countPlaceholders(val) > 0) {
      sectionsWithPlaceholders += 1;
    } else if (val.length >= 25) {
      sectionsFilledClean += 1;
    }
  }
  const proposalScore = Math.round((sectionsFilledClean / sectionsTotal) * 25);

  let eligibilityScore = 0;
  let eligibilityLabel = "Not checked";
  const ea = opp.eligibilityAssessment;
  if (ea) {
    if (ea.disqualifying.length > 0 || ea.overallStatus === "Ineligible") {
      eligibilityScore = 0;
      eligibilityLabel = "Disqualifying items found";
    } else if (ea.overallStatus === "Eligible") {
      eligibilityScore = 15;
      eligibilityLabel = "Eligible (AI assessment)";
    } else if (ea.overallStatus === "Possibly Eligible") {
      eligibilityScore = 8;
      eligibilityLabel = "Possibly eligible (AI assessment)";
    } else {
      eligibilityScore = 4;
      eligibilityLabel = "Insufficient info";
    }
  }

  const uncappedTotal = Math.min(
    100,
    mandatoryScore + attachmentsScore + proposalScore + eligibilityScore
  );
  const cappedAt69 = mandatoryMissing > 0;
  const total = cappedAt69 ? Math.min(uncappedTotal, 69) : uncappedTotal;

  return {
    total,
    uncappedTotal,
    cappedAt69,
    mandatoryScore,
    mandatoryCompleted,
    mandatoryTotal,
    mandatoryMissing,
    attachmentsScore,
    attachmentsReady,
    attachmentsTotal,
    proposalScore,
    sectionsFilledClean,
    sectionsTotal,
    sectionsWithPlaceholders,
    eligibilityScore,
    eligibilityLabel,
  };
}

/**
 * Deterministic Go / No-Go rule engine in code:
 * - Any disqualifier: No-Go
 * - Missing mandatory items OR unknown/unverified eligibility: Go with fixes
 * - Otherwise: Go
 */
export function computeGoNoGo(opp: OpportunityRecord): GoNoGoResult {
  const breakdown = computeReadiness(opp);
  const ea = opp.eligibilityAssessment;
  const hasDisqualifier =
    Boolean(ea && (ea.disqualifying.length > 0 || ea.overallStatus === "Ineligible"));
  const eligibilityUnknown =
    !ea || ea.overallStatus === "Possibly Eligible" || ea.overallStatus === "Insufficient Info";
  const missingReqAttachments = opp.attachments.filter((a) => a.mandatory && !a.ready);

  const actions: string[] = [];
  if (hasDisqualifier && ea?.disqualifying[0]) {
    actions.push(`Resolve disqualifier: ${ea.disqualifying[0]}`);
  }
  if (!ea) {
    actions.push("Run the eligibility check with your organization profile.");
  } else if (eligibilityUnknown) {
    actions.push(ea.nextSteps[0] || "Gather evidence to confirm eligibility requirements.");
  }
  if (breakdown.mandatoryMissing > 0) {
    const firstMissing = opp.requirements.find((r) => r.mandatory && !r.completed);
    actions.push(
      firstMissing
        ? `Complete mandatory requirement: ${firstMissing.title}`
        : `Complete ${breakdown.mandatoryMissing} remaining mandatory requirement(s).`
    );
  }
  if (missingReqAttachments.length > 0) {
    actions.push(`Prepare required attachment: ${missingReqAttachments[0].name}`);
  }
  if (breakdown.sectionsWithPlaceholders > 0) {
    actions.push(`Replace [ADD: ...] placeholders in ${breakdown.sectionsWithPlaceholders} proposal section(s).`);
  }
  if (breakdown.sectionsFilledClean < breakdown.sectionsTotal && actions.length < 3) {
    actions.push("Draft or complete remaining proposal sections.");
  }

  const topActions = actions.slice(0, 3);
  if (topActions.length === 0) {
    topActions.push("Perform final human proofread and verify submission portal rules.");
  }

  if (hasDisqualifier) {
    return {
      decision: "No-Go",
      reason: "One or more disqualifying eligibility factors were identified.",
      topActions,
    };
  }
  if (breakdown.mandatoryMissing > 0 || eligibilityUnknown) {
    const reasons: string[] = [];
    if (breakdown.mandatoryMissing > 0) {
      reasons.push(`${breakdown.mandatoryMissing} mandatory requirement(s) incomplete`);
    }
    if (!ea) {
      reasons.push("eligibility has not been checked yet");
    } else if (eligibilityUnknown) {
      reasons.push("eligibility needs confirmation");
    }
    return {
      decision: "Go with fixes",
      reason: `Address before submission: ${reasons.join(" and ")}.`,
      topActions,
    };
  }
  return {
    decision: "Go",
    reason: "No disqualifiers found, eligibility assessed as met, and mandatory requirements are checked off.",
    topActions,
  };
}

export function normalizeTextClient(input: string): string {
  return input
    .toLowerCase()
    .replace(/[\u2018\u2019\u201A\u201B]/g, "'")
    .replace(/[\u201C\u201D\u201E\u201F]/g, '"')
    .replace(/[\u2010-\u2015\u2212]/g, "-")
    .replace(/[^a-z0-9'".,;:%$£€৳()\-+/ ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function verifySentenceInProposal(
  sentence: string,
  sections: Record<ProposalSectionKey, string>,
  citedSectionKey?: string
): boolean {
  const clean = (sentence || "").trim();
  if (clean.length < 6) return false;
  const normClean = normalizeTextClient(clean);
  if (citedSectionKey && citedSectionKey in sections) {
    const key = citedSectionKey as ProposalSectionKey;
    if (normalizeTextClient(sections[key] || "").includes(normClean)) return true;
  }
  const combined = Object.values(sections).join("\n\n");
  return normalizeTextClient(combined).includes(normClean);
}

export function buildCoverageCsv(opp: OpportunityRecord): string {
  const sectionMap = new Map(PROPOSAL_SECTIONS.map((s) => [s.key, s.label]));
  const covMap = new Map<string, CoverageItem>(opp.coverageMatrix.map((c) => [c.requirementId, c]));
  const escape = (v: string) => `"${String(v ?? "").replace(/"/g, '""')}"`;

  const header = [
    "Requirement ID",
    "Requirement Title",
    "Mandatory",
    "Risk Level",
    "Status",
    "Proposal Section",
    "Supporting Sentence",
    "Sentence Verified in Code",
    "Rationale",
  ].join(",");

  const rows = opp.requirements.map((req) => {
    const c = covMap.get(req.id);
    const secLabel = c?.sectionKey ? sectionMap.get(c.sectionKey as ProposalSectionKey) || c.sectionKey : "";
    return [
      escape(req.id),
      escape(req.title),
      escape(req.mandatory ? "Yes" : "No"),
      escape(req.riskLevel),
      escape(c?.status || "Unchecked"),
      escape(secLabel),
      escape(c?.supportingSentence || ""),
      escape(c ? (c.sentenceVerified ? "Yes" : "No") : "Not checked"),
      escape(c?.rationale || ""),
    ].join(",");
  });

  return [header, ...rows].join("\n");
}

export function buildProposalTxt(opp: OpportunityRecord): string {
  const lines: string[] = [
    opp.title,
    `Issuer: ${opp.issuer}`,
    `Funding Amount: ${opp.fundingAmount}`,
    `Deadline: ${opp.deadlineDisplay} (${opp.deadlineTimezone})`,
    opp.isDemo ? "NOTE: Illustrative demo record — verify all details before real use." : "",
    "",
    "=".repeat(64),
    "",
  ];
  for (const sec of PROPOSAL_SECTIONS) {
    lines.push(sec.label.toUpperCase());
    lines.push("-".repeat(sec.label.length));
    const body = (opp.proposalSections[sec.key] || "").trim();
    lines.push(body || "[Section not drafted yet]");
    lines.push("");
  }
  return lines.join("\n");
}

export function daysRemainingInTimezone(deadlineISO: string, timezone?: string): number | null {
  if (!deadlineISO || !/^\d{4}-\d{2}-\d{2}$/.test(deadlineISO)) return null;
  try {
    // Get "today" in stated timezone if valid IANA tz, else fallback to UTC
    let tz = "UTC";
    if (timezone) {
      const upper = timezone.toUpperCase();
      if (upper.includes("BST") || upper.includes("DHAKA") || upper.includes("UTC+6")) tz = "Asia/Dhaka";
      else if (upper.includes("EST") || upper.includes("EDT")) tz = "America/New_York";
      else if (upper.includes("PST") || upper.includes("PDT")) tz = "America/Los_Angeles";
      else if (upper.includes("CET") || upper.includes("CEST")) tz = "Europe/Berlin";
      else if (upper.includes("GMT") || upper.includes("UTC")) tz = "UTC";
      else {
        try {
          new Intl.DateTimeFormat("en-US", { timeZone: timezone });
          tz = timezone;
        } catch {
          tz = "UTC";
        }
      }
    }
    const todayStr = new Intl.DateTimeFormat("en-CA", {
      timeZone: tz,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
    const [ty, tm, td] = todayStr.split("-").map(Number);
    const [dy, dm, dd] = deadlineISO.split("-").map(Number);
    const todayMs = Date.UTC(ty, tm - 1, td);
    const dueMs = Date.UTC(dy, dm - 1, dd);
    return Math.round((dueMs - todayMs) / 86_400_000);
  } catch {
    return null;
  }
}

export function formatTimeAgo(iso: string): string {
  const diffSec = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 60) return "just now";
  const min = Math.floor(diffSec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  const d = Math.floor(hr / 24);
  return `${d}d ago`;
}
