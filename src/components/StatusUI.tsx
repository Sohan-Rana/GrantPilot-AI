import React from "react";
import { AlertTriangle, CheckCircle2, ShieldAlert, ArrowRight } from "lucide-react";
import type { GoNoGoResult } from "../lib/scoring.ts";

export function DemoBadge({ label = "Demo" }: { label?: string }) {
  return (
    <span className="inline-flex items-center px-1.5 py-0.5 text-[11px] font-medium bg-slate-100 text-slate-700 border border-slate-200 rounded whitespace-nowrap shrink-0">
      {label}
    </span>
  );
}

export function PrecomputedBadge() {
  return (
    <span className="inline-flex items-center px-1.5 py-0.5 text-[11px] font-medium bg-amber-50 text-amber-800 border border-amber-200 rounded whitespace-nowrap shrink-0">
      Precomputed demo result
    </span>
  );
}

export function VerificationLabel({ verified }: { verified: boolean }) {
  if (verified) {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 whitespace-nowrap shrink-0">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
        Verified in source
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-700 whitespace-nowrap shrink-0">
      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
      Unverified, check manually
    </span>
  );
}

export function GoNoGoCard({
  result,
  title = "Go / No-Go Decision",
  compact = false,
}: {
  result: GoNoGoResult;
  title?: string;
  compact?: boolean;
}) {
  const styles =
    result.decision === "Go"
      ? {
          wrap: "bg-emerald-50/60 border-emerald-200",
          label: "text-emerald-800",
          icon: <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />,
        }
      : result.decision === "No-Go"
      ? {
          wrap: "bg-red-50/60 border-red-200",
          label: "text-red-800",
          icon: <ShieldAlert className="w-5 h-5 text-red-700 shrink-0" />,
        }
      : {
          wrap: "bg-amber-50/60 border-amber-200",
          label: "text-amber-800",
          icon: <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0" />,
        };

  return (
    <div className={`border rounded-lg ${compact ? "p-4" : "p-5"} ${styles.wrap}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          {styles.icon}
          <div>
            <p className="text-xs font-medium text-slate-600">{title} (rule-based in code)</p>
            <h3 className={`text-lg font-semibold ${styles.label}`}>{result.decision}</h3>
          </div>
        </div>
        <span className="text-xs text-slate-500">Fixed policy rules</span>
      </div>
      <p className="mt-2 text-sm text-slate-700">{result.reason}</p>
      {result.topActions.length > 0 && (
        <div className="mt-3 pt-3 border-t border-slate-200/70">
          <p className="text-xs font-medium text-slate-600 mb-1.5">Top {result.topActions.length} actions</p>
          <ul className="space-y-1">
            {result.topActions.map((act, idx) => (
              <li key={idx} className="flex items-start gap-2 text-sm text-slate-800">
                <ArrowRight className="w-3.5 h-3.5 mt-1 text-slate-500 shrink-0" />
                <span>{act}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export function triggerFileDownload(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
