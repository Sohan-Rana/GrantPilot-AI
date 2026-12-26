import { ArrowRight, ArrowLeft } from "lucide-react";

export default function ArchitecturePage() {
  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900">
          System Architecture
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          High-level data flow between the browser app, Node.js Express server, Google Gemini API, and local browser storage.
        </p>
      </div>

      <div className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="grid grid-cols-1 md:grid-cols-7 gap-4 items-center text-center">
          {/* Browser */}
          <div className="md:col-span-2 border border-[#3B6CFF]/40 bg-[#EEF2FF] rounded-lg p-4">
            <p className="font-display text-sm font-semibold text-[#0B1530]">Browser Client</p>
            <p className="text-xs text-[#3B6CFF] mt-1">React + TypeScript + Tailwind</p>
            <p className="text-[11px] text-slate-600 mt-2">
              Routes, uploads, readiness dial, Flight Path, Go / No-Go rules, CSV/TXT/PDF exports
            </p>
          </div>

          <div className="flex flex-col items-center justify-center text-slate-400">
            <ArrowRight className="w-5 h-5 hidden md:block" />
            <span className="text-[10px] font-mono text-slate-500 my-0.5">/api/*</span>
            <ArrowLeft className="w-5 h-5 hidden md:block" />
          </div>

          {/* Node Server */}
          <div className="md:col-span-2 border border-slate-300 bg-slate-50 rounded-lg p-4">
            <p className="font-display text-sm font-semibold text-slate-900">Node.js Server</p>
            <p className="text-xs text-slate-700 mt-1">Express + multer + unpdf + mammoth</p>
            <p className="text-[11px] text-slate-600 mt-2">
              Rate limiter, 10 MB cap, Zod validation + 1 retry, deterministic quote & sentence matching
            </p>
          </div>

          <div className="flex flex-col items-center justify-center text-slate-400">
            <ArrowRight className="w-5 h-5 hidden md:block" />
            <span className="text-[10px] font-mono text-slate-500 my-0.5">SDK key</span>
            <ArrowLeft className="w-5 h-5 hidden md:block" />
          </div>

          {/* Gemini */}
          <div className="md:col-span-1 border border-violet-200 bg-violet-50/60 rounded-lg p-4">
            <p className="font-display text-sm font-semibold text-violet-950">Gemini API</p>
            <p className="text-[11px] text-violet-800 mt-1 font-mono">gemini-helium</p>
            <p className="text-[11px] text-slate-600 mt-2">Structured JSON, store: false</p>
          </div>
        </div>

        {/* Local storage bar below */}
        <div className="mt-6 pt-5 border-t border-slate-200 grid grid-cols-1 md:grid-cols-7 gap-4 items-center">
          <div className="md:col-span-3 border border-emerald-200 bg-emerald-50/50 rounded-lg p-4">
            <p className="font-display text-sm font-semibold text-emerald-950">Browser localStorage</p>
            <p className="text-xs text-slate-600 mt-1">
              Stores opportunities, checklists, drafts, coverage matrix, tasks, comments, activity log, and cached analyses locally (no Firebase, no SQL database).
            </p>
          </div>
          <div className="md:col-span-4 text-xs text-slate-600 space-y-1.5">
            <p><strong>1.</strong> Files are parsed on the server (unpdf for PDF text + inline PDF bytes; mammoth for DOCX) before calling Gemini.</p>
            <p><strong>2.</strong> Deterministic code verifies every extracted RFP quote and every proposal coverage sentence.</p>
            <p><strong>3.</strong> Readiness scoring (0–100 with 69 cap) and Go / No-Go decisions run purely in TypeScript code.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
