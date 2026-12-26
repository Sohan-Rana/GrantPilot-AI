export default function SecurityPage() {
  const sections = [
    {
      title: "Server-side API key handling",
      body: "The GEMINI_API_KEY secret is read exclusively by the Node.js Express server process. It is never bundled into frontend JavaScript, never sent to the browser, and there is no UI field asking users to enter API keys.",
    },
    {
      title: "Document processing & external API transfer",
      body: "When you click Run Analysis, Check Eligibility, Generate, Check Coverage, or Fix gap, the relevant document or text snippet is sent from our server to the Google Gemini API (using store: false on single-turn calls). Do not upload confidential, classified, or personally sensitive documents.",
    },
    {
      title: "Local browser storage only",
      body: "GrantPilot AI has no login, no authentication, and no cloud database. Opportunities, checklists, drafts, tasks, comments, and analysis caches are saved solely in this browser's localStorage.",
    },
    {
      title: "Prompt-injection & validation safeguards",
      body: "Uploaded document text is wrapped as untrusted data with explicit system instructions to ignore commands inside the file. Every AI JSON response is validated with Zod schemas (with one retry on mismatch) and quote/sentence checks run deterministically in code.",
    },
    {
      title: "AI limitations & mandatory human review",
      body: "AI outputs can miss requirements, misread PDF scans, or misunderstand nuanced eligibility clauses. Eligibility assessments are labelled 'AI assessment, not an official decision'. All proposals, quotes, figures, and [ADD: ...] placeholders require human verification before real submission.",
    },
    {
      title: "Certifications disclaimer",
      body: "GrantPilot AI makes no compliance or security certification claims (no SOC 2, ISO 27001, HIPAA, or GDPR certification is claimed).",
    },
  ];

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
          Security, Privacy & AI Limits
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Plain-language summary of how data moves through GrantPilot AI and what safeguards apply.
        </p>
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-sm text-amber-900">
        <strong>Do not upload confidential files.</strong> This is a browser-local demo app that sends uploaded documents to Google Gemini through the Node server for analysis.
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {sections.map((s) => (
          <div key={s.title} className="bg-white border border-slate-200 rounded-lg p-5">
            <h2 className="font-display text-base font-semibold text-slate-900">{s.title}</h2>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">{s.body}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
