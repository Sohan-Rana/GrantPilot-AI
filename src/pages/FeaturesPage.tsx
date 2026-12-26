import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

interface FeatureClaim {
  num: number;
  title: string;
  whatItDoes: string;
  steps: string[];
  expected: string;
  link: string;
  linkLabel: string;
}

const TEN_CLAIMS: FeatureClaim[] = [
  {
    num: 1,
    title: "Analyze a PDF, DOCX, TXT or pasted RFP",
    whatItDoes:
      "Uploads a file up to 10 MB (PDF sent inline to Gemini with server-side text extraction via unpdf; DOCX parsed with mammoth; TXT decoded as UTF-8) or accepts pasted text and returns structured grant metadata.",
    steps: [
      "Open the Analyze page and choose Upload File or Paste Text.",
      "Click 'Try sample RFP' (or upload a PDF/DOCX/TXT under 10 MB and click 'Run Analysis').",
      "Wait for the structured response card showing title, issuer, funding amount, deadline, attachments, criteria, and risks.",
    ],
    expected:
      "Structured analysis appears or an explicit API error with Retry is shown (with a labelled 'Precomputed demo result' fallback only for the sample RFP).",
    link: "/analyze",
    linkLabel: "Open /analyze",
  },
  {
    num: 2,
    title: "Extract requirements with mandatory flags, risk and a source quote verified by code",
    whatItDoes:
      "Every extracted requirement and deadline includes a short verbatim quote. Server code normalizes spaces/case/punctuation and searches the extracted document text to mark each quote 'Verified in source' or 'Unverified, check manually'.",
    steps: [
      "Run or open an analysis on the Analyze page (e.g., from the cached sample RFP).",
      "Inspect the Mandatory and Risk columns in the Extracted Requirements table.",
      "Click any requirement row to expand its exact quoted source sentence and verification badge.",
    ],
    expected:
      "Expanded rows show the quoted text and whether code confirmed the exact substring inside the parsed document text.",
    link: "/analyze",
    linkLabel: "Inspect quotes on /analyze",
  },
  {
    num: 3,
    title: "Check eligibility against an organization profile",
    whatItDoes:
      "Compares your organization type, country, size, years operating, category, funding need, and experience against the selected opportunity's rules via server-side Gemini.",
    steps: [
      "Go to Opportunities and click 'Eligibility' on any row (or scroll to Eligibility Assessment).",
      "Review or edit the organization profile fields and click 'Run Eligibility Check'.",
      "Read the met, possibly met, missing, disqualifying, evidence needed, and next steps lists.",
    ],
    expected:
      "Result is labelled 'AI assessment, not an official decision' and updates the opportunity's eligibility score and Go / No-Go card.",
    link: "/opportunities",
    linkLabel: "Open /opportunities",
  },
  {
    num: 4,
    title: "Generate a proposal draft and see which requirements it covers, with Fix gap",
    whatItDoes:
      "Drafts all 11 standard sections using [ADD: ...] placeholders instead of inventing facts. The Coverage Matrix maps requirements to sections with code-verified supporting sentences, and Fix gap drafts an addendum for human review before inserting.",
    steps: [
      "Open Proposals and select an opportunity with requirements.",
      "Click 'Generate All Sections' (optional) and then click 'Check Coverage' on the Coverage Matrix.",
      "Click 'Fix gap' on any Partial or Missing row, review the drafted text, and click 'Accept & Insert' or 'Discard'.",
    ],
    expected:
      "Text is inserted only on Accept, and each supporting sentence displays whether code found it inside the live proposal text.",
    link: "/proposals",
    linkLabel: "Open /proposals",
  },
  {
    num: 5,
    title: "Regenerate and edit a single section",
    whatItDoes:
      "Adjusts tone (Formal, Persuasive, Technical, Concise) and target word count, lets you regenerate one section independently, edit directly with localStorage autosave, and copy the text.",
    steps: [
      "On Proposals, pick a Tone and Words/section value in the toolbar.",
      "Click 'Regenerate' on a single section card such as Executive Summary.",
      "Edit a sentence directly in the textarea, refresh the browser, and click 'Copy'.",
    ],
    expected:
      "Only the targeted section regenerates, manual edits persist across page refresh, and word/[ADD:] counts update live.",
    link: "/proposals",
    linkLabel: "Edit sections on /proposals",
  },
  {
    num: 6,
    title: "Readiness score and Go / No-Go card that change as items are completed",
    whatItDoes:
      "Deterministic code computes a 0–100 score (40 mandatory, 20 attachments, 25 clean proposal sections without [ADD:], 15 eligibility), caps it at 69 with a red warning if any mandatory item is missing, and evaluates Go / Go with fixes / No-Go rules.",
    steps: [
      "Open Compliance and note the current Readiness Score and Go / No-Go decision.",
      "Check off an incomplete mandatory requirement and mark a required attachment ready.",
      "Watch the formula breakdown, 69 cap warning, and Go / No-Go card recalculate immediately.",
    ],
    expected:
      "Checking all mandatory items lifts the 69 cap immediately and removes the red incomplete warning.",
    link: "/compliance",
    linkLabel: "Open /compliance",
  },
  {
    num: 7,
    title: "Add, edit, delete and filter opportunities",
    whatItDoes:
      "Provides full browser-local CRUD for grant and tender records with instant search plus category and status filters.",
    steps: [
      "Open Opportunities and click 'Add Opportunity' to create a new record.",
      "Search by title or switch the Category and Status dropdowns.",
      "Click the edit icon to update fields, or the delete icon and confirm removal.",
    ],
    expected:
      "Changes persist in localStorage and immediately reflect on Dashboard totals, Deadlines, and Compliance selectors.",
    link: "/opportunities",
    linkLabel: "Manage on /opportunities",
  },
  {
    num: 8,
    title: "Deadline calendar with days remaining and overdue warnings",
    whatItDoes:
      "Displays submission deadlines and tasks in both a month calendar and chronological list with countdown calculated in the stated timezone and manual task creation.",
    steps: [
      "Open Deadlines and switch between Both, Calendar, and List views.",
      "Use the previous/next month arrows to inspect scheduled opportunity deadlines.",
      "Add a manual task with a past date and verify it displays an overdue warning.",
    ],
    expected:
      "Past-due incomplete items display a red overdue indicator and countdown updates using each record's stated timezone.",
    link: "/deadlines",
    linkLabel: "Open /deadlines",
  },
  {
    num: 9,
    title: "Assign tasks and comment",
    whatItDoes:
      "Lets teams assign proposal tasks to demo members, change status and review approval state, post comments, and inspect the local activity log.",
    steps: [
      "Open Team and create a new task assigned to any demo member.",
      "Change its Status or Review status dropdown (e.g., Approved or Changes Requested).",
      "Post a comment and confirm it appears in both the task card and Activity Log.",
    ],
    expected:
      "Tasks, comments, and activity entries save locally and are labelled 'Local demo, not real-time'.",
    link: "/team",
    linkLabel: "Open /team",
  },
  {
    num: 10,
    title: "Export the proposal (print to PDF, .txt) and the coverage matrix (.csv)",
    whatItDoes:
      "Exports the current proposal via a print-friendly layout (browser Save as PDF), downloads a plain-text .txt proposal file, and downloads the coverage matrix as a .csv file.",
    steps: [
      "Open Proposals and select an opportunity with drafted sections.",
      "Click 'Save as PDF' to verify navigation chrome hides cleanly in print preview.",
      "Click 'Export .txt' and 'Matrix .csv' to download both structured files.",
    ],
    expected:
      "Both downloads trigger immediately with the opportunity's live text and code-verified coverage status.",
    link: "/proposals",
    linkLabel: "Export on /proposals",
  },
];

export default function FeaturesPage() {
  return (
    <div className="space-y-6">
      <div className="max-w-3xl">
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
          10 Testable Feature Claims
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Every claim below reflects live functionality implemented in this build. Follow the test steps to verify each flow directly.
        </p>
      </div>

      <div className="space-y-4">
        {TEN_CLAIMS.map((claim) => (
          <article key={claim.num} className="bg-white border border-slate-200 rounded-lg p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-mono text-xs font-semibold text-blue-700">
                  Claim {String(claim.num).padStart(2, "0")}
                </p>
                <h2 className="font-display text-base font-semibold text-slate-900 mt-0.5">
                  {claim.title}
                </h2>
              </div>
              <Link
                to={claim.link}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-md whitespace-nowrap shrink-0"
              >
                {claim.linkLabel}
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <p className="mt-2.5 text-sm text-slate-700 leading-relaxed">{claim.whatItDoes}</p>

            <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-1 lg:grid-cols-12 gap-4 text-xs">
              <div className="lg:col-span-8">
                <p className="font-semibold text-slate-800 mb-1.5">Test steps</p>
                <ol className="list-decimal pl-5 space-y-1 text-slate-600">
                  {claim.steps.map((s, idx) => (
                    <li key={idx}>{s}</li>
                  ))}
                </ol>
              </div>
              <div className="lg:col-span-4 bg-slate-50 border border-slate-200 rounded-md p-3">
                <p className="font-semibold text-slate-800 mb-1">Expected result</p>
                <p className="text-slate-600 leading-relaxed">{claim.expected}</p>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
