import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const SLIDES = [
  {
    num: 1,
    title: "Problem",
    body: "NGOs, startups, universities, and SMEs spend days dissecting dense 20–100 page grant RFPs and tenders. Missed mandatory requirements, unverified claims, and late compliance checks routinely disqualify strong proposals.",
    note: "Problem framing for pitch discussion.",
  },
  {
    num: 2,
    title: "Solution",
    body: "GrantPilot AI turns a grant, RFP, or tender document into a checked, submission-ready proposal workspace: evidence-verified requirements, eligibility screening, 11-section drafting with [ADD: ...] placeholders, coverage matrix, readiness scoring, and deadlines.",
    note: "From Opportunity to Submission, Intelligently.",
  },
  {
    num: 3,
    title: "Demo Flow",
    body: "Upload or run the fictional sample RFP → inspect code-verified quotes → save opportunity → run eligibility check → draft proposal sections → run coverage matrix & Fix gap → complete checklist to lift the 69 score cap → export PDF/TXT/CSV.",
    note: "All 10 steps are testable live via /features.",
  },
  {
    num: 4,
    title: "Technology",
    body: "React + TypeScript + Tailwind SPA backed by Node.js Express routes calling Google Gemini (structured JSON, store: false) via server-side GEMINI_API_KEY. Deterministic TypeScript code handles quote verification, sentence checks, 0–100 scoring, and Go / No-Go rules.",
    note: "No fabricated telemetry or black-box scores.",
  },
  {
    num: 5,
    title: "Customers",
    body: "Primary segments: development NGOs and non-profits, university research offices, climate/health startups, social enterprises, and B2B tender teams responding to institutional RFPs.",
    note: "Market sizing assumption: hundreds of thousands of recurring grant/tender applicants globally (unverified estimate).",
  },
  {
    num: 6,
    title: "Pricing (Assumptions)",
    body: "Free: $0/mo (2 analyses/mo, local browser demo) · Pro: $29/mo (individual consultants & founders) · Team: $99/mo (up to 5 seats, shared cloud workspace planned) · Enterprise: Custom (SSO, private cloud, audit workflows planned).",
    note: "Illustrative pricing assumptions for planning only — billing and team sync are not built in this demo.",
  },
  {
    num: 7,
    title: "Advantage",
    body: "Unlike generic chat wrappers, GrantPilot AI pairs AI extraction with deterministic code checks: exact quote verification in source documents, live sentence confirmation in the coverage matrix, explicit [ADD: ...] anti-hallucination placeholders, and hard-capped readiness scoring.",
    note: "Transparency and auditability reduce disqualification risk.",
  },
  {
    num: 8,
    title: "Expansion Roadmap",
    body: "Phase 1: Dhaka (NGOs, accelerators, research labs) → Phase 2: Bangladesh (national tenders & universities) → Phase 3: South Asia (regional climate, health & agri grants) → Phase 4: Global multi-language RFP & donor ecosystems.",
    note: "All geographic expansion timelines and revenue targets are planning assumptions, not historical metrics.",
  },
];

export default function PitchDeckPage() {
  const [index, setIndex] = useState(0);
  const slide = SLIDES[index];

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            Pitch Deck (8 Slides)
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            All pricing tiers, market sizes, and expansion milestones are labelled planning assumptions.
          </p>
        </div>
        <span className="font-mono text-xs text-slate-500 tabular-nums">
          Slide {slide.num} of {SLIDES.length}
        </span>
      </div>

      <div className="bg-[#0B1530] text-[#F7F5F0] rounded-xl p-8 sm:p-12 min-h-[300px] flex flex-col justify-between border border-[#1A284D]">
        <div>
          <p className="font-mono text-xs text-[#7DA2FF] mb-2">
            {String(slide.num).padStart(2, "0")} / {String(SLIDES.length).padStart(2, "0")} · Assumption-labelled deck
          </p>
          <h2 className="font-display text-3xl font-bold tracking-tight">{slide.title}</h2>
          <p className="mt-5 text-base leading-relaxed text-slate-200 max-w-2xl">{slide.body}</p>
        </div>
        <p className="mt-8 pt-4 border-t border-[#1E2E58] text-xs text-slate-400">{slide.note}</p>
      </div>

      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          disabled={index === 0}
          onClick={() => setIndex((i) => Math.max(0, i - 1))}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 disabled:opacity-40 rounded-md"
        >
          <ChevronLeft className="w-4 h-4" />
          Previous
        </button>

        <div className="flex flex-wrap items-center justify-center gap-1.5">
          {SLIDES.map((s, idx) => (
            <button
              key={s.num}
              type="button"
              onClick={() => setIndex(idx)}
              className={`px-2.5 py-1 text-xs font-medium rounded ${
                idx === index ? "bg-blue-700 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {s.num}
            </button>
          ))}
        </div>

        <button
          type="button"
          disabled={index === SLIDES.length - 1}
          onClick={() => setIndex((i) => Math.min(SLIDES.length - 1, i + 1))}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 disabled:opacity-40 rounded-md"
        >
          Next
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
