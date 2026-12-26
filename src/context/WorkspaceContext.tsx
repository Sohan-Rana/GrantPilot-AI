import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { createInitialDemoWorkspace } from "../data/sampleRfp.ts";
import type {
  ActivityEvent,
  AnalysisCacheEntry,
  CoverageItem,
  EligibilityAssessment,
  OpportunityRecord,
  OrganizationProfile,
  ProposalSectionKey,
  TeamTask,
  WorkspaceState,
} from "../types.ts";

const STORAGE_KEY = "grantpilot_ai_workspace_v1";

function safeReadStorage(): WorkspaceState | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as WorkspaceState;
    if (!parsed || !Array.isArray(parsed.opportunities) || !parsed.orgProfile) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function safeWriteStorage(state: WorkspaceState): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

interface WorkspaceContextValue {
  state: WorkspaceState;
  storageError: boolean;
  selectedOpportunity: OpportunityRecord | null;
  setSelectedOpportunityId: (id: string) => void;
  resetDemoData: () => void;
  addOpportunity: (opp: OpportunityRecord) => void;
  updateOpportunity: (id: string, patch: Partial<OpportunityRecord>, logMsg?: string) => void;
  deleteOpportunity: (id: string) => void;
  toggleRequirementComplete: (oppId: string, reqId: string) => void;
  updateRequirementNote: (oppId: string, reqId: string, note: string) => void;
  toggleAttachmentReady: (oppId: string, attId: string) => void;
  setEligibilityAssessment: (oppId: string, assessment: EligibilityAssessment) => void;
  updateProposalSection: (oppId: string, key: ProposalSectionKey, value: string, logAction?: string) => void;
  updateProposalSectionsBatch: (oppId: string, sections: Partial<Record<ProposalSectionKey, string>>, logAction?: string) => void;
  setCoverageMatrix: (oppId: string, items: CoverageItem[], checkedAt: string) => void;
  updateOrgProfile: (patch: Partial<OrganizationProfile>) => void;
  cacheAnalysis: (entry: AnalysisCacheEntry) => void;
  addTask: (task: Omit<TeamTask, "id" | "createdAt" | "comments">) => void;
  updateTask: (taskId: string, patch: Partial<TeamTask>, logMsg?: string) => void;
  deleteTask: (taskId: string) => void;
  addTaskComment: (taskId: string, authorName: string, text: string) => void;
  logActivity: (actor: string, action: string, target: string, kind: ActivityEvent["kind"]) => void;
}

const WorkspaceContext = createContext<WorkspaceContextValue | null>(null);

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<WorkspaceState>(() => {
    const saved = safeReadStorage();
    return saved ?? createInitialDemoWorkspace();
  });
  const [storageError, setStorageError] = useState(false);

  useEffect(() => {
    const ok = safeWriteStorage(state);
    if (!ok) setStorageError(true);
    else setStorageError(false);
  }, [state]);

  const appendActivity = (
    prev: WorkspaceState,
    actor: string,
    action: string,
    target: string,
    kind: ActivityEvent["kind"]
  ): ActivityEvent[] => {
    const evt: ActivityEvent = {
      id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      actor,
      action,
      target,
      timestamp: new Date().toISOString(),
      kind,
    };
    return [evt, ...prev.activityLog].slice(0, 60);
  };

  const logActivity = useCallback(
    (actor: string, action: string, target: string, kind: ActivityEvent["kind"]) => {
      setState((prev) => ({
        ...prev,
        activityLog: appendActivity(prev, actor, action, target, kind),
      }));
    },
    []
  );

  const setSelectedOpportunityId = useCallback((id: string) => {
    setState((prev) => ({ ...prev, selectedOpportunityId: id }));
  }, []);

  const resetDemoData = useCallback(() => {
    const fresh = createInitialDemoWorkspace();
    safeWriteStorage(fresh);
    setState(fresh);
  }, []);

  const addOpportunity = useCallback((opp: OpportunityRecord) => {
    setState((prev) => ({
      ...prev,
      opportunities: [opp, ...prev.opportunities],
      selectedOpportunityId: opp.id,
      activityLog: appendActivity(prev, "User", "saved opportunity", opp.title, "opportunity"),
    }));
  }, []);

  const updateOpportunity = useCallback(
    (id: string, patch: Partial<OpportunityRecord>, logMsg?: string) => {
      setState((prev) => {
        const target = prev.opportunities.find((o) => o.id === id);
        if (!target) return prev;
        const opportunities = prev.opportunities.map((o) =>
          o.id === id ? { ...o, ...patch, updatedAt: new Date().toISOString() } : o
        );
        return {
          ...prev,
          opportunities,
          activityLog: logMsg
            ? appendActivity(prev, "User", logMsg, patch.title || target.title, "opportunity")
            : prev.activityLog,
        };
      });
    },
    []
  );

  const deleteOpportunity = useCallback((id: string) => {
    setState((prev) => {
      const target = prev.opportunities.find((o) => o.id === id);
      const nextOpps = prev.opportunities.filter((o) => o.id !== id);
      const nextSelected =
        prev.selectedOpportunityId === id ? nextOpps[0]?.id || "" : prev.selectedOpportunityId;
      return {
        ...prev,
        opportunities: nextOpps,
        tasks: prev.tasks.filter((t) => t.opportunityId !== id),
        selectedOpportunityId: nextSelected,
        activityLog: target
          ? appendActivity(prev, "User", "deleted opportunity", target.title, "opportunity")
          : prev.activityLog,
      };
    });
  }, []);

  const toggleRequirementComplete = useCallback((oppId: string, reqId: string) => {
    setState((prev) => {
      let reqTitle = "";
      let nextCompleted = false;
      const opportunities = prev.opportunities.map((o) => {
        if (o.id !== oppId) return o;
        return {
          ...o,
          updatedAt: new Date().toISOString(),
          requirements: o.requirements.map((r) => {
            if (r.id !== reqId) return r;
            reqTitle = r.title;
            nextCompleted = !r.completed;
            return { ...r, completed: nextCompleted };
          }),
        };
      });
      return {
        ...prev,
        opportunities,
        activityLog: reqTitle
          ? appendActivity(
              prev,
              "User",
              nextCompleted ? "marked completed" : "unchecked",
              reqTitle,
              "compliance"
            )
          : prev.activityLog,
      };
    });
  }, []);

  const updateRequirementNote = useCallback((oppId: string, reqId: string, note: string) => {
    setState((prev) => ({
      ...prev,
      opportunities: prev.opportunities.map((o) =>
        o.id !== oppId
          ? o
          : {
              ...o,
              updatedAt: new Date().toISOString(),
              requirements: o.requirements.map((r) =>
                r.id === reqId ? { ...r, evidenceNote: note } : r
              ),
            }
      ),
    }));
  }, []);

  const toggleAttachmentReady = useCallback((oppId: string, attId: string) => {
    setState((prev) => {
      let attName = "";
      let nextReady = false;
      const opportunities = prev.opportunities.map((o) => {
        if (o.id !== oppId) return o;
        return {
          ...o,
          updatedAt: new Date().toISOString(),
          attachments: o.attachments.map((a) => {
            if (a.id !== attId) return a;
            attName = a.name;
            nextReady = !a.ready;
            return { ...a, ready: nextReady };
          }),
        };
      });
      return {
        ...prev,
        opportunities,
        activityLog: attName
          ? appendActivity(
              prev,
              "User",
              nextReady ? "marked attachment ready" : "unchecked attachment",
              attName,
              "compliance"
            )
          : prev.activityLog,
      };
    });
  }, []);

  const setEligibilityAssessment = useCallback(
    (oppId: string, assessment: EligibilityAssessment) => {
      setState((prev) => {
        const opp = prev.opportunities.find((o) => o.id === oppId);
        return {
          ...prev,
          opportunities: prev.opportunities.map((o) =>
            o.id === oppId
              ? { ...o, eligibilityAssessment: assessment, updatedAt: new Date().toISOString() }
              : o
          ),
          activityLog: opp
            ? appendActivity(
                prev,
                "GrantPilot AI",
                `assessed eligibility (${assessment.overallStatus}) for`,
                opp.title,
                "eligibility"
              )
            : prev.activityLog,
        };
      });
    },
    []
  );

  const updateProposalSection = useCallback(
    (oppId: string, key: ProposalSectionKey, value: string, logAction?: string) => {
      setState((prev) => {
        const opp = prev.opportunities.find((o) => o.id === oppId);
        return {
          ...prev,
          opportunities: prev.opportunities.map((o) =>
            o.id === oppId
              ? {
                  ...o,
                  updatedAt: new Date().toISOString(),
                  proposalSections: { ...o.proposalSections, [key]: value },
                }
              : o
          ),
          activityLog:
            logAction && opp
              ? appendActivity(prev, "GrantPilot AI", logAction, opp.title, "proposal")
              : prev.activityLog,
        };
      });
    },
    []
  );

  const updateProposalSectionsBatch = useCallback(
    (oppId: string, sections: Partial<Record<ProposalSectionKey, string>>, logAction?: string) => {
      setState((prev) => {
        const opp = prev.opportunities.find((o) => o.id === oppId);
        return {
          ...prev,
          opportunities: prev.opportunities.map((o) =>
            o.id === oppId
              ? {
                  ...o,
                  updatedAt: new Date().toISOString(),
                  proposalSections: { ...o.proposalSections, ...sections },
                }
              : o
          ),
          activityLog:
            logAction && opp
              ? appendActivity(prev, "GrantPilot AI", logAction, opp.title, "proposal")
              : prev.activityLog,
        };
      });
    },
    []
  );

  const setCoverageMatrix = useCallback(
    (oppId: string, items: CoverageItem[], checkedAt: string) => {
      setState((prev) => {
        const opp = prev.opportunities.find((o) => o.id === oppId);
        return {
          ...prev,
          opportunities: prev.opportunities.map((o) =>
            o.id === oppId
              ? {
                  ...o,
                  coverageMatrix: items,
                  lastCoverageCheckAt: checkedAt,
                  updatedAt: new Date().toISOString(),
                }
              : o
          ),
          activityLog: opp
            ? appendActivity(prev, "GrantPilot AI", "updated coverage matrix for", opp.title, "proposal")
            : prev.activityLog,
        };
      });
    },
    []
  );

  const updateOrgProfile = useCallback((patch: Partial<OrganizationProfile>) => {
    setState((prev) => ({
      ...prev,
      orgProfile: { ...prev.orgProfile, ...patch },
    }));
  }, []);

  const cacheAnalysis = useCallback((entry: AnalysisCacheEntry) => {
    setState((prev) => ({
      ...prev,
      analysisCache: { ...prev.analysisCache, [entry.cacheKey]: entry },
      activityLog: appendActivity(
        prev,
        entry.isPrecomputed ? "System" : "GrantPilot AI",
        entry.isPrecomputed ? "loaded precomputed demo analysis for" : "analyzed document",
        entry.filename,
        "analysis"
      ),
    }));
  }, []);

  const addTask = useCallback((task: Omit<TeamTask, "id" | "createdAt" | "comments">) => {
    const newTask: TeamTask = {
      ...task,
      id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      comments: [],
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      tasks: [newTask, ...prev.tasks],
      activityLog: appendActivity(prev, "User", "created task", newTask.title, "team"),
    }));
  }, []);

  const updateTask = useCallback((taskId: string, patch: Partial<TeamTask>, logMsg?: string) => {
    setState((prev) => {
      const target = prev.tasks.find((t) => t.id === taskId);
      if (!target) return prev;
      return {
        ...prev,
        tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, ...patch } : t)),
        activityLog: logMsg
          ? appendActivity(prev, "User", logMsg, target.title, "team")
          : prev.activityLog,
      };
    });
  }, []);

  const deleteTask = useCallback((taskId: string) => {
    setState((prev) => {
      const target = prev.tasks.find((t) => t.id === taskId);
      return {
        ...prev,
        tasks: prev.tasks.filter((t) => t.id !== taskId),
        activityLog: target
          ? appendActivity(prev, "User", "deleted task", target.title, "team")
          : prev.activityLog,
      };
    });
  }, []);

  const addTaskComment = useCallback((taskId: string, authorName: string, text: string) => {
    const clean = text.trim();
    if (!clean) return;
    setState((prev) => {
      const target = prev.tasks.find((t) => t.id === taskId);
      if (!target) return prev;
      const comment = {
        id: `c-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        authorName,
        text: clean,
        createdAt: new Date().toISOString(),
      };
      return {
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === taskId ? { ...t, comments: [...t.comments, comment] } : t
        ),
        activityLog: appendActivity(prev, authorName, "commented on", target.title, "team"),
      };
    });
  }, []);

  const selectedOpportunity =
    state.opportunities.find((o) => o.id === state.selectedOpportunityId) ??
    state.opportunities[0] ??
    null;

  return (
    <WorkspaceContext.Provider
      value={{
        state,
        storageError,
        selectedOpportunity,
        setSelectedOpportunityId,
        resetDemoData,
        addOpportunity,
        updateOpportunity,
        deleteOpportunity,
        toggleRequirementComplete,
        updateRequirementNote,
        toggleAttachmentReady,
        setEligibilityAssessment,
        updateProposalSection,
        updateProposalSectionsBatch,
        setCoverageMatrix,
        updateOrgProfile,
        cacheAnalysis,
        addTask,
        updateTask,
        deleteTask,
        addTaskComment,
        logActivity,
      }}
    >
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace(): WorkspaceContextValue {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error("useWorkspace must be used inside WorkspaceProvider");
  return ctx;
}
