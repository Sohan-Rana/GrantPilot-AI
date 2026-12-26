import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, FileSearch, FileText, ShieldCheck } from "lucide-react";
import { FlightPath } from "../components/FlightDeck.tsx";
import type { FlightWaypoint } from "../components/FlightDeck.tsx";

const HERO_WAYPOINTS: FlightWaypoint[] = [
  { key: "upload", label: "Upload", route: "/analyze", status: "done", detail: "PDF / DOCX / TXT" },
  { key: "analyze", label: "Analyze", route: "/analyze", status: "done", detail: "Quotes verified" },
  { key: "eligibility", label: "Eligibility", route: "/opportunities", status: "done", detail: "Fit screened" },
  { key: "draft", label: "Draft", route: "/proposals", status: "current", detail: "11 sections" },
  { key: "compliance", label: "Compliance", route: "/compliance", status: "pending", detail: "0-100 dial" },
  { key: "submit", label: "Submit", route: "/deadlines", status: "pending", detail: "On-time landing" },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#0B1530] flex flex-col">
      {/* Strict 3-zone top bar contract */}
      <header className="w-full max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between gap-8 border-b border-[#DDD8CE]">
        <Link
          to="/"
          className="font-display text-lg font-bold tracking-tight text-[#0B1530] whitespace-nowrap shrink-0"
        >
          GrantPilot AI
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
          <Link to="/features" className="hover:text-[#0B1530] transition-colors whitespace-nowrap shrink-0">
            Features
          </Link>
          <Link to="/architecture" className="hover:text-[#0B1530] transition-colors whitespace-nowrap shrink-0">
            Architecture
          </Link>
          <Link to="/security" className="hover:text-[#0B1530] transition-colors whitespace-nowrap shrink-0">
            Security
          </Link>
          <Link to="/pitchdeck" className="hover:text-[#0B1530] transition-colors whitespace-nowrap shrink-0">
            Pitch Deck
          </Link>
        </nav>

        <div className="flex items-center shrink-0">
          <Link
            to="/app"
            className="px-4 py-2 text-xs font-semibold text-white bg-[#3B6CFF] hover:bg-[#2955DB] rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            Try Demo Workspace
          </Link>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero with self-drawing Flight Path SVG (zero stock images) */}
        <section className="w-full max-w-[1200px] mx-auto px-6 py-14 lg:py-20 space-y-10">
          <div className="max-w-3xl">
            <p className="font-mono text-xs text-slate-600 mb-3">
              From Opportunity to Submission, Intelligently
            </p>
            <h1
              className="font-display font-bold tracking-tight text-[#0B1530] leading-[1.08]"
              style={{ fontSize: "clamp(2.2rem, 4vw, 3.5rem)", textWrap: "balance" }}
            >
              Every grant application is a flight. Land it checked and submission-ready.
            </h1>
            <p className="mt-5 text-base leading-relaxed text-slate-700 max-w-2xl">
              Upload a grant, RFP, or tender document. Verify every extracted requirement against
              exact source quotes in code, draft structured proposals without invented claims, and
              monitor readiness on an instrument dial before submitting.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-4">
              <Link
                to="/app"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#3B6CFF] hover:bg-[#2955DB] rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                Try Demo Workspace
                <ArrowRight className="w-4 h-4 shrink-0" />
              </Link>
              <Link
                to="/analyze"
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-[#0B1530] bg-white border border-[#CFC9BD] hover:bg-[#F2EFE8] rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                Analyze Sample RFP
              </Link>
            </div>
          </div>

          {/* Self-drawing Flight Path centerpiece */}
          <div className="pt-2">
            <FlightPath
              waypoints={HERO_WAYPOINTS}
              animateDraw
              interactive
              title="6-Stage Application Route"
            />
            <p className="mt-2.5 font-mono text-[11px] text-slate-500">
              No login required · Browser-local storage only · Sample records are illustrative demos
            </p>
          </div>
        </section>

        {/* Three signature mechanisms */}
        <section className="border-t border-[#DDD8CE] bg-white">
          <div className="w-full max-w-[1200px] mx-auto px-6 py-14">
            <div className="max-w-2xl mb-8">
              <h2 className="font-display text-2xl font-bold tracking-tight text-[#0B1530]">
                Flight deck controls verified in code
              </h2>
              <p className="mt-2 text-sm text-slate-600">
                AI extracts requirements and drafts prose; deterministic code confirms exact quotes,
                coverage sentences, Go / No-Go rules, and readiness scoring.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="border border-[#DDD8CE] bg-[#F7F5F0]/60 rounded-lg p-6">
                <FileSearch className="w-5 h-5 text-[#3B6CFF] mb-3" />
                <h3 className="font-display text-base font-semibold text-[#0B1530]">
                  01. Evidence Split View
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Requirements sit beside the parsed source text. Click any row to highlight the
                  exact verbatim quote matched by code or flag it unverified for manual review.
                </p>
                <Link
                  to="/analyze"
                  className="inline-flex items-center gap-1 mt-4 text-xs font-semibold text-[#3B6CFF] hover:underline"
                >
                  Open Analyzer
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="border border-[#DDD8CE] bg-[#F7F5F0]/60 rounded-lg p-6">
                <FileText className="w-5 h-5 text-[#7C5CFF] mb-3" />
                <h3 className="font-display text-base font-semibold text-[#0B1530]">
                  02. Coverage Matrix & Fix Gap
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Links every requirement to Covered, Partial, or Missing proposal sections with a
                  code-checked supporting sentence. Fix gap drafts text for review before inserting.
                </p>
                <Link
                  to="/proposals"
                  className="inline-flex items-center gap-1 mt-4 text-xs font-semibold text-[#7C5CFF] hover:underline"
                >
                  Open Proposals
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="border border-[#DDD8CE] bg-[#F7F5F0]/60 rounded-lg p-6">
                <ShieldCheck className="w-5 h-5 text-[#0B1530] mb-3" />
                <h3 className="font-display text-base font-semibold text-[#0B1530]">
                  03. Readiness Dial & Go / No-Go
                </h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  A live semicircular gauge displays the 0–100 score formula (40/20/25/15) and
                  caps at 69 whenever any mandatory requirement remains incomplete.
                </p>
                <Link
                  to="/compliance"
                  className="inline-flex items-center gap-1 mt-4 text-xs font-semibold text-[#0B1530] hover:underline"
                >
                  Open Compliance
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-[#E6E2D8] flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                  PDF, DOCX, TXT & pasted text (10 MB max)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                  Server-side Gemini API key
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                  Export PDF print view, TXT, and CSV
                </span>
              </div>
              <Link
                to="/features"
                className="text-xs font-semibold text-[#3B6CFF] hover:underline whitespace-nowrap"
              >
                Review 10 testable feature claims
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#DDD8CE] bg-[#F7F5F0]">
        <div className="w-full max-w-[1200px] mx-auto px-6 py-6 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-600">
          <span>GrantPilot AI · From Opportunity to Submission, Intelligently</span>
          <div className="flex flex-wrap items-center gap-5">
            <Link to="/features" className="hover:text-[#0B1530]">Features</Link>
            <Link to="/security" className="hover:text-[#0B1530]">Security</Link>
            <Link to="/data" className="hover:text-[#0B1530]">Data</Link>
            <Link to="/audit" className="hover:text-[#0B1530]">Audit</Link>
            <Link to="/admin" className="hover:text-[#0B1530]">Status</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
