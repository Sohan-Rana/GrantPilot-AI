import React, { useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  FileSearch,
  Briefcase,
  FileText,
  CheckSquare,
  CalendarDays,
  Users,
  Compass,
  Settings,
  Database,
  Shield,
  GitBranch,
  Presentation,
  ClipboardCheck,
  Menu,
  X,
  RotateCcw,
} from "lucide-react";
import { useWorkspace } from "../context/WorkspaceContext.tsx";

const PRIMARY_NAV = [
  { to: "/app", label: "Dashboard", icon: LayoutDashboard },
  { to: "/analyze", label: "Analyze RFP", icon: FileSearch },
  { to: "/opportunities", label: "Opportunities", icon: Briefcase },
  { to: "/proposals", label: "Proposals", icon: FileText },
  { to: "/compliance", label: "Compliance", icon: CheckSquare },
  { to: "/deadlines", label: "Deadlines", icon: CalendarDays },
  { to: "/team", label: "Team", icon: Users },
];

const SECONDARY_NAV = [
  { to: "/features", label: "Features Guide", icon: Compass },
  { to: "/admin", label: "Admin Status", icon: Settings },
  { to: "/data", label: "Local Data", icon: Database },
  { to: "/security", label: "Security", icon: Shield },
  { to: "/architecture", label: "Architecture", icon: GitBranch },
  { to: "/pitchdeck", label: "Pitch Deck", icon: Presentation },
  { to: "/audit", label: "Test Audit", icon: ClipboardCheck },
];

const ROUTE_TITLES: Record<string, string> = {
  "/app": "Dashboard",
  "/analyze": "Document Analysis",
  "/opportunities": "Opportunities",
  "/proposals": "Proposal Drafting",
  "/compliance": "Compliance & Readiness",
  "/deadlines": "Deadlines",
  "/team": "Team & Review",
  "/features": "Verified Features",
  "/admin": "Admin Status",
  "/data": "Stored Data",
  "/security": "Security & Limits",
  "/architecture": "System Architecture",
  "/pitchdeck": "Pitch Deck",
  "/audit": "Audit Log",
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [resetConfirm, setResetConfirm] = useState(false);
  const { resetDemoData, storageError } = useWorkspace();
  const location = useLocation();
  const pageTitle = ROUTE_TITLES[location.pathname] || "Workspace";

  const handleReset = () => {
    resetDemoData();
    setResetConfirm(false);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#0B1530] text-slate-200 select-none">
      <div className="flex items-center justify-between px-5 py-4 border-b border-[#1A284D]">
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="inline-flex items-center gap-2 font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0"
        >
          <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" aria-hidden="true">
            <path
              d="M2 12 L9 10 L14 3 L16 3 L13 10 L20 10 L22 7 L23.5 7 L22.2 12 L23.5 17 L22 17 L20 14 L13 14 L16 21 L14 21 L9 14 L2 12 Z"
              fill="#3B6CFF"
            />
          </svg>
          <span>GrantPilot AI</span>
        </Link>
        <button
          type="button"
          aria-label="Close navigation menu"
          className="lg:hidden p-1.5 text-slate-400 hover:text-white rounded"
          onClick={() => setMobileOpen(false)}
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        <nav aria-label="Workspace navigation" className="space-y-0.5">
          {PRIMARY_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 px-3 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
                    isActive
                      ? "bg-[#3B6CFF] text-white"
                      : "text-slate-300 hover:bg-[#142246] hover:text-white"
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div>
          <p className="px-3 mb-2 font-mono text-[10px] uppercase tracking-wider text-slate-400">
            Reference
          </p>
          <nav aria-label="Supporting pages" className="space-y-0.5">
            {SECONDARY_NAV.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                      isActive
                        ? "bg-[#1A284D] text-white"
                        : "text-slate-400 hover:bg-[#142246] hover:text-slate-200"
                    }`
                  }
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>
      </div>

      <div className="p-4 border-t border-[#1A284D] space-y-2.5">
        <p className="text-[11px] leading-relaxed text-slate-400">
          Data is stored only in this browser. No login or cloud account is used.
        </p>
        {!resetConfirm ? (
          <button
            type="button"
            onClick={() => setResetConfirm(true)}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-200 bg-[#142246] hover:bg-[#1E3160] border border-[#24386B] rounded-md transition-colors whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5 shrink-0" />
            Reset demo data
          </button>
        ) : (
          <div className="space-y-1.5">
            <p className="text-[11px] text-amber-300">Replace local data with defaults?</p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleReset}
                className="flex-1 px-2 py-1.5 text-xs font-medium bg-red-600 text-white rounded hover:bg-red-500 whitespace-nowrap"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setResetConfirm(false)}
                className="flex-1 px-2 py-1.5 text-xs font-medium bg-[#1E3160] text-slate-200 rounded hover:bg-[#2A427E] whitespace-nowrap"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F7F5F0] text-[#0B1530]">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-60 shrink-0 sticky top-0 h-screen no-print">
        {sidebarContent}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div
            className="fixed inset-0 bg-[#0B1530]/65"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 max-w-[82vw] h-full shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-[#F7F5F0] border-b border-[#DDD8CE] px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-1.5 text-[#0B1530] hover:bg-[#E9E4DA] rounded-md"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <Link to="/" className="text-slate-600 hover:text-[#0B1530] whitespace-nowrap shrink-0 hidden sm:inline">
                GrantPilot AI
              </Link>
              <span className="text-slate-400 hidden sm:inline">/</span>
              <span className="font-display font-semibold text-[#0B1530] truncate">{pageTitle}</span>
            </div>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <span className="hidden md:inline font-mono text-[11px] text-slate-600 whitespace-nowrap">
              Local browser storage
            </span>
            <Link
              to="/analyze"
              className="px-3.5 py-1.5 text-xs font-semibold text-white bg-[#3B6CFF] hover:bg-[#2955DB] rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              Analyze RFP
            </Link>
          </div>
        </header>

        {storageError && (
          <div className="px-4 sm:px-6 lg:px-8 py-2 bg-amber-50 border-b border-amber-200 text-xs text-amber-900 no-print">
            Browser storage is restricted or full. Changes remain active for this tab only.
          </div>
        )}

        <main className="flex-1 w-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {children}
        </main>
      </div>
    </div>
  );
}
