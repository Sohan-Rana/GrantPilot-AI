import { Link } from "react-router-dom";

const AUDIT_ROWS = [
  { route: "/", feature: "Landing page & Try Demo Workspace CTA", status: "Not tested" },
  { route: "/app", feature: "Dashboard totals, pipeline chart, alerts & focus Go/No-Go", status: "Not tested" },
  { route: "/analyze", feature: "PDF/DOCX/TXT/paste upload, sample RFP, quote verification & cache", status: "Not tested" },
  { route: "/opportunities", feature: "CRUD, search/filter, AI eligibility check", status: "Not tested" },
  { route: "/proposals", feature: "11 sections, generate/regenerate, coverage matrix, Fix gap, exports", status: "Not tested" },
  { route: "/compliance", feature: "Checklist, evidence notes, 0-100 score formula & 69 cap", status: "Not tested" },
  { route: "/deadlines", feature: "Month calendar, list, timezone countdown, overdue warnings", status: "Not tested" },
  { route: "/team", feature: "Demo team tasks, assignment, comments, review status, log", status: "Not tested" },
  { route: "/features", feature: "10 numbered testable claims with links", status: "Not tested" },
  { route: "/admin", feature: "Counts, recent activity & live /api/health", status: "Not tested" },
  { route: "/data", feature: "localStorage inventory with Demo vs User labels", status: "Not tested" },
  { route: "/security", feature: "Privacy, key handling, Gemini limits & disclaimer", status: "Not tested" },
  { route: "/architecture", feature: "System diagram", status: "Not tested" },
  { route: "/pitchdeck", feature: "8-slide deck with assumption labels", status: "Not tested" },
  { route: "/audit", feature: "Route status table & known limitations", status: "Not tested" },
];

const LIMITATIONS = [
  "No user accounts, login, or cloud database — data exists only in this browser's localStorage.",
  "Team collaboration is a local single-browser demo, not real-time multi-user sync.",
  "Scanned image-only PDFs may yield empty extracted text; Gemini can read inline PDF pages, though code-based quote verification requires extractable text.",
  "Live AI endpoints depend on a valid server-side GEMINI_API_KEY and available quota (HTTP 429 may occur on free-tier limits).",
  "No PDF binary library is used on export; 'Save as PDF' relies on the browser's print-friendly stylesheet.",
  "Eligibility checks are AI assessments, not official funder decisions.",
];

export default function AuditPage() {
  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
          Routes Audit & Known Limitations
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Statuses default honestly to “Not tested” and are never marked passed unless explicitly run and verified.
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-medium">
                <th className="py-2.5 px-4">Route</th>
                <th className="py-2.5 px-3">Feature Scope</th>
                <th className="py-2.5 px-4 text-right">Manual QA Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {AUDIT_ROWS.map((row) => (
                <tr key={row.route} className="hover:bg-slate-50">
                  <td className="py-2.5 px-4 font-mono">
                    <Link to={row.route} className="text-blue-700 hover:underline">
                      {row.route}
                    </Link>
                  </td>
                  <td className="py-2.5 px-3 text-slate-700">{row.feature}</td>
                  <td className="py-2.5 px-4 text-right text-slate-500 font-medium whitespace-nowrap">
                    {row.status}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg p-5">
        <h2 className="font-display text-base font-semibold text-slate-900 mb-3">
          Known Limitations
        </h2>
        <ul className="list-disc pl-5 space-y-2 text-sm text-slate-700">
          {LIMITATIONS.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
