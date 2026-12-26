export type RiskLevel = "Low" | "Medium" | "High";

export type ProposalSectionKey =
  | "executiveSummary"
  | "problemStatement"
  | "objectives"
  | "solution"
  | "methodology"
  | "implementationPlan"
  | "budgetJustification"
  | "outcomes"
  | "monitoringAndEvaluation"
  | "sustainability"
  | "organizationalCapacity";

export const PROPOSAL_SECTIONS: Array<{ key: ProposalSectionKey; label: string }> = [
  { key: "executiveSummary", label: "Executive Summary" },
  { key: "problemStatement", label: "Problem Statement" },
  { key: "objectives", label: "Objectives" },
  { key: "solution", label: "Solution" },
  { key: "methodology", label: "Methodology" },
  { key: "implementationPlan", label: "Implementation Plan and Timeline" },
  { key: "budgetJustification", label: "Budget Justification" },
  { key: "outcomes", label: "Outcomes" },
  { key: "monitoringAndEvaluation", label: "Monitoring and Evaluation" },
  { key: "sustainability", label: "Sustainability" },
  { key: "organizationalCapacity", label: "Organizational Capacity" },
];

export interface AnalyzedRequirement {
  id: string;
  title: string;
  description: string;
  category: string;
  mandatory: boolean;
  sourceSection: string;
  riskLevel: RiskLevel;
  sourceQuote: string;
  verified: boolean;
  verificationMethod?: "exact_normalized" | "alnum_normalized" | "not_found";
  completed?: boolean;
  evidenceNote?: string;
}

export interface AnalyzedAttachment {
  id: string;
  name: string;
  mandatory: boolean;
  notes: string;
  sourceSection: string;
  ready?: boolean;
}

export interface EvaluationCriterion {
  criterion: string;
  weight: string;
  description: string;
}

export interface DocumentAnalysisResult {
  title: string;
  issuer: string;
  category: string;
  fundingAmount: string;
  deadlineDisplay: string;
  deadlineISO: string;
  deadlineTimezone: string;
  deadlineQuote: string;
  deadlineVerified: boolean;
  deadlineVerificationMethod?: string;
  summary: string;
  eligibilityCriteria: string[];
  submissionInstructions: string[];
  attachments: AnalyzedAttachment[];
  evaluationCriteria: EvaluationCriterion[];
  risksAndAmbiguities: string[];
  requirements: AnalyzedRequirement[];
}

export interface EligibilityProfile {
  orgType: string;
  country: string;
  size: string;
  yearsOperating: string;
  projectCategory: string;
  fundingNeed: string;
  priorExperience: string;
}

export interface EligibilityAssessment {
  overallStatus: "Eligible" | "Possibly Eligible" | "Ineligible" | "Insufficient Info";
  summary: string;
  met: string[];
  possiblyMet: string[];
  missing: string[];
  disqualifying: string[];
  evidenceNeeded: string[];
  nextSteps: string[];
  assessedAt: string;
  isPrecomputed?: boolean;
}

export type OpportunityStatus = "Drafting" | "Review" | "Ready" | "Submitted" | "Archived";

export interface CoverageItem {
  requirementId: string;
  status: "Covered" | "Partial" | "Missing";
  sectionKey: string;
  supportingSentence: string;
  rationale: string;
  sentenceVerified: boolean;
}

export interface OpportunityRecord {
  id: string;
  isDemo: boolean;
  isPrecomputed?: boolean;
  sourceFilename?: string;
  extractedText?: string;
  title: string;
  issuer: string;
  category: string;
  status: OpportunityStatus;
  fundingAmount: string;
  deadlineISO: string;
  deadlineDisplay: string;
  deadlineTimezone: string;
  deadlineQuote?: string;
  deadlineVerified?: boolean;
  summary: string;
  eligibilityCriteria: string[];
  submissionInstructions: string[];
  attachments: AnalyzedAttachment[];
  evaluationCriteria: EvaluationCriterion[];
  risksAndAmbiguities: string[];
  requirements: AnalyzedRequirement[];
  eligibilityAssessment?: EligibilityAssessment;
  proposalSections: Record<ProposalSectionKey, string>;
  coverageMatrix: CoverageItem[];
  lastCoverageCheckAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrganizationProfile {
  name: string;
  type: string;
  country: string;
  mission: string;
  yearsOperating: string;
  teamSize: string;
  trackRecord: string;
  targetBeneficiaries: string;
  budgetNotes: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  email: string;
  initials: string;
}

export interface TeamTask {
  id: string;
  title: string;
  opportunityId: string;
  assigneeId: string;
  dueDateISO: string;
  priority: "Low" | "Medium" | "High";
  status: "To Do" | "In Progress" | "In Review" | "Done";
  reviewStatus: "Pending" | "Approved" | "Changes Requested";
  isManual?: boolean;
  isDemo: boolean;
  comments: Array<{
    id: string;
    authorName: string;
    text: string;
    createdAt: string;
  }>;
  createdAt: string;
}

export interface ActivityEvent {
  id: string;
  actor: string;
  action: string;
  target: string;
  timestamp: string;
  kind: "analysis" | "proposal" | "compliance" | "eligibility" | "opportunity" | "team" | "system";
}

export interface AnalysisCacheEntry {
  cacheKey: string;
  filename: string;
  extractedText: string;
  extractedTextLength: number;
  analyzedAt: string;
  evidenceSummary: {
    totalRequirements: number;
    verifiedCount: number;
    unverifiedCount: number;
    deadlineVerified: boolean;
  };
  analysis: DocumentAnalysisResult;
  isPrecomputed?: boolean;
}

export interface WorkspaceState {
  version: number;
  opportunities: OpportunityRecord[];
  orgProfile: OrganizationProfile;
  teamMembers: TeamMember[];
  tasks: TeamTask[];
  activityLog: ActivityEvent[];
  analysisCache: Record<string, AnalysisCacheEntry>;
  selectedOpportunityId: string;
}
