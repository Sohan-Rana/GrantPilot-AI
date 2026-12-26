import type {
  AnalysisCacheEntry,
  OpportunityRecord,
  ProposalSectionKey,
  WorkspaceState,
} from "../types.ts";

export const SAMPLE_RFP_FILENAME = "SAMPLE_GreenGrid_Resilience_Fund_RFP_2027.txt";

export const SAMPLE_RFP_TEXT = `REQUEST FOR PROPOSALS (FICTIONAL DEMO DOCUMENT — NOT A REAL FUNDING CALL)
Program: Coastal Clean-Energy & Community Microgrid Resilience Fund (CCMRF-2027)
Issuer: Meridian Climate Infrastructure Alliance (Illustrative Foundation)
Maximum Award: USD 250,000 per single-entity project (up to 24 months)

Section 1. Purpose and Overview
The Meridian Climate Infrastructure Alliance invites registered non-profit organizations, universities, research institutes, and social enterprises in South and Southeast Asia to submit proposals for solar-backed community microgrids serving flood-prone rural clinics and schools. This RFP is a fictional illustrative sample created solely to test GrantPilot AI workflows.

Section 2. Submission Deadline
Complete applications must be uploaded through the Alliance online portal no later than 2027-02-15 at 17:00 UTC. Late submissions will not be accepted under any circumstances, regardless of technical connectivity issues.

Section 3. Eligibility Criteria
3.1 Legal Registration: Applicants must hold active legal registration as a non-profit NGO, accredited university, research body, or registered social enterprise for at least 3 continuous years prior to the submission deadline.
3.2 Geographic Scope: Implementation activities must take place within Bangladesh, Nepal, Sri Lanka, Vietnam, or Indonesia. For-profit holding companies without a registered local entity are ineligible.
3.3 Prior Experience: Lead applicants must demonstrate at least 2 completed renewable energy or rural infrastructure projects within the past 5 years.

Section 4. Mandatory Technical & Compliance Requirements
4.1 Community Needs Assessment: Proposals must include a baseline energy reliability assessment covering at least 3 target rural clinics or primary schools in the project district.
4.2 Climate Flood-Resilience Design: System engineering must elevate battery enclosures and inverters at least 1.5 meters above the 10-year historical flood mark documented by local authorities.
4.3 Local Maintenance Plan: Applicants must commit to training at least 6 local community technicians with a documented 36-month preventive maintenance schedule and spare-parts reserve.
4.4 Open-Source Telemetry Reporting: Grantees must publish anonymized monthly uptime and kilowatt-hour generation metrics in an open CSV format every quarter for 24 months.
4.5 Safeguarding and Environmental Screening: Applicants must submit a signed safeguarding policy and complete the rapid environmental battery-disposal screening checklist.
4.6 Cost-Share Contribution: Applicants must provide a minimum 10% verified co-financing commitment (cash or documented in-kind engineering hours) alongside the requested grant budget.
4.7 Audited Financial Statements: Lead organizations must attach externally audited financial statements covering the two most recent fiscal years.
4.8 Conflict of Interest Declaration: Every board director and key project personnel must sign the Alliance conflict of interest disclosure form prior to award execution.
4.9 Optional Gender & Inclusion Bonus: Proposals incorporating women-led solar enterprise cooperatives may receive up to 5 bonus evaluation points during peer review.

Section 5. Required Attachments
- Signed Cover Letter on official organizational letterhead (mandatory)
- Audited Financial Statements for the past 2 fiscal years (mandatory)
- Detailed Line-Item Budget and Cost-Share Verification Table in XLSX or PDF (mandatory)
- Signed Safeguarding & Battery-Disposal Screening Form (mandatory)
- Letters of Support from target district health or education offices (optional, strongly recommended)

Section 6. Submission Instructions
Submit a single compiled narrative PDF (maximum 15 pages, 11pt font minimum) plus separate attachment files via the portal. File names must follow the format CCMRF2027_OrgShortName_DocumentType.pdf. Email submissions will be discarded unread.

Section 7. Evaluation Criteria
- Technical Design & Flood Resilience: 30% (engineering rigor, battery sizing, safety standards)
- Community Impact & Reach: 25% (number of patients/students served, equity focus)
- Sustainability & Local Maintenance: 20% (technician training, spare-parts governance, tariff plan)
- Organizational Capacity & Track Record: 15% (prior microgrid delivery, financial controls)
- Cost-Effectiveness & Budget Realism: 10% (cost per installed kW and 10% cost-share clarity)

Section 8. Ambiguities and Program Notes
Note: The Alliance reserves the right to negotiate final installed kilowatt targets during grant contracting. Eligible indirect cost caps are not explicitly specified in this solicitation and should be clarified during the pre-bid Q&A window. Hardware import duty exemptions depend on national regulations in the implementing country.`;

export const PRECOMPUTED_SAMPLE_ANALYSIS: AnalysisCacheEntry = {
  cacheKey: "precomputed-sample-rfp-v1",
  filename: SAMPLE_RFP_FILENAME,
  extractedText: SAMPLE_RFP_TEXT,
  extractedTextLength: SAMPLE_RFP_TEXT.length,
  analyzedAt: "2026-12-20T09:00:00.000Z",
  isPrecomputed: true,
  evidenceSummary: {
    totalRequirements: 9,
    verifiedCount: 9,
    unverifiedCount: 0,
    deadlineVerified: true,
  },
  analysis: {
    title: "Coastal Clean-Energy & Community Microgrid Resilience Fund (CCMRF-2027)",
    issuer: "Meridian Climate Infrastructure Alliance (Illustrative Foundation)",
    category: "Clean Energy & Climate",
    fundingAmount: "USD 250,000 per single-entity project (up to 24 months)",
    deadlineDisplay: "2027-02-15 17:00 UTC",
    deadlineISO: "2027-02-15",
    deadlineTimezone: "UTC",
    deadlineQuote: "Complete applications must be uploaded through the Alliance online portal no later than 2027-02-15 at 17:00 UTC.",
    deadlineVerified: true,
    deadlineVerificationMethod: "exact_normalized",
    summary:
      "Fictional sample RFP funding solar-backed community microgrids serving flood-prone rural clinics and schools across five South and Southeast Asian countries. Requires 3+ years registration, 10% co-financing, audited financials, flood-resilient engineering, and local technician training.",
    eligibilityCriteria: [
      "Active legal registration as a non-profit NGO, accredited university, research body, or registered social enterprise for at least 3 continuous years prior to deadline.",
      "Implementation must occur within Bangladesh, Nepal, Sri Lanka, Vietnam, or Indonesia.",
      "For-profit holding companies without a registered local entity are ineligible.",
      "Lead applicant must demonstrate at least 2 completed renewable energy or rural infrastructure projects in the past 5 years.",
    ],
    submissionInstructions: [
      "Submit one compiled narrative PDF (max 15 pages, 11pt font minimum) plus separate attachment files via the online portal.",
      "Use file naming format CCMRF2027_OrgShortName_DocumentType.pdf.",
      "Email submissions will be discarded unread; late submissions are not accepted.",
    ],
    attachments: [
      {
        id: "att-1",
        name: "Signed Cover Letter on official organizational letterhead",
        mandatory: true,
        notes: "Must be signed by authorized signatory.",
        sourceSection: "Section 5. Required Attachments",
        ready: false,
      },
      {
        id: "att-2",
        name: "Audited Financial Statements (past 2 fiscal years)",
        mandatory: true,
        notes: "Externally audited statements for the two most recent fiscal years.",
        sourceSection: "Section 5. Required Attachments",
        ready: false,
      },
      {
        id: "att-3",
        name: "Detailed Line-Item Budget and Cost-Share Verification Table",
        mandatory: true,
        notes: "Submit in XLSX or PDF including 10% co-financing proof.",
        sourceSection: "Section 5. Required Attachments",
        ready: false,
      },
      {
        id: "att-4",
        name: "Signed Safeguarding & Battery-Disposal Screening Form",
        mandatory: true,
        notes: "Rapid environmental screening checklist plus policy.",
        sourceSection: "Section 5. Required Attachments",
        ready: false,
      },
      {
        id: "att-5",
        name: "Letters of Support from target district health or education offices",
        mandatory: false,
        notes: "Optional but strongly recommended.",
        sourceSection: "Section 5. Required Attachments",
        ready: false,
      },
    ],
    evaluationCriteria: [
      {
        criterion: "Technical Design & Flood Resilience",
        weight: "30%",
        description: "Engineering rigor, battery sizing, safety standards.",
      },
      {
        criterion: "Community Impact & Reach",
        weight: "25%",
        description: "Number of patients/students served and equity focus.",
      },
      {
        criterion: "Sustainability & Local Maintenance",
        weight: "20%",
        description: "Technician training, spare-parts governance, tariff plan.",
      },
      {
        criterion: "Organizational Capacity & Track Record",
        weight: "15%",
        description: "Prior microgrid delivery and financial controls.",
      },
      {
        criterion: "Cost-Effectiveness & Budget Realism",
        weight: "10%",
        description: "Cost per installed kW and 10% cost-share clarity.",
      },
    ],
    risksAndAmbiguities: [
      "Indirect/overhead cost caps are not specified in the solicitation and need pre-bid Q&A clarification.",
      "Final installed kilowatt targets remain negotiable during grant contracting.",
      "Hardware import duty exemptions depend on national regulations in the implementing country.",
      "Strict portal cutoff with no exception for connectivity failures.",
    ],
    requirements: [
      {
        id: "req-1",
        title: "Community Needs Assessment",
        description: "Baseline energy reliability assessment covering at least 3 target rural clinics or primary schools.",
        category: "Technical",
        mandatory: true,
        sourceSection: "Section 4.1",
        riskLevel: "High",
        sourceQuote: "Proposals must include a baseline energy reliability assessment covering at least 3 target rural clinics or primary schools in the project district.",
        verified: true,
        verificationMethod: "exact_normalized",
        completed: false,
        evidenceNote: "",
      },
      {
        id: "req-2",
        title: "Climate Flood-Resilience Design",
        description: "Elevate battery enclosures and inverters at least 1.5 m above the 10-year historical flood mark.",
        category: "Engineering",
        mandatory: true,
        sourceSection: "Section 4.2",
        riskLevel: "High",
        sourceQuote: "System engineering must elevate battery enclosures and inverters at least 1.5 meters above the 10-year historical flood mark documented by local authorities.",
        verified: true,
        verificationMethod: "exact_normalized",
        completed: false,
        evidenceNote: "",
      },
      {
        id: "req-3",
        title: "Local Maintenance Plan",
        description: "Train at least 6 community technicians with a 36-month preventive schedule and spare-parts reserve.",
        category: "Sustainability",
        mandatory: true,
        sourceSection: "Section 4.3",
        riskLevel: "Medium",
        sourceQuote: "Applicants must commit to training at least 6 local community technicians with a documented 36-month preventive maintenance schedule and spare-parts reserve.",
        verified: true,
        verificationMethod: "exact_normalized",
        completed: false,
        evidenceNote: "",
      },
      {
        id: "req-4",
        title: "Open-Source Telemetry Reporting",
        description: "Publish anonymized monthly uptime and kWh metrics in open CSV every quarter for 24 months.",
        category: "Monitoring",
        mandatory: true,
        sourceSection: "Section 4.4",
        riskLevel: "Medium",
        sourceQuote: "Grantees must publish anonymized monthly uptime and kilowatt-hour generation metrics in an open CSV format every quarter for 24 months.",
        verified: true,
        verificationMethod: "exact_normalized",
        completed: false,
        evidenceNote: "",
      },
      {
        id: "req-5",
        title: "Safeguarding and Environmental Screening",
        description: "Submit signed safeguarding policy and rapid environmental battery-disposal screening checklist.",
        category: "Compliance",
        mandatory: true,
        sourceSection: "Section 4.5",
        riskLevel: "High",
        sourceQuote: "Applicants must submit a signed safeguarding policy and complete the rapid environmental battery-disposal screening checklist.",
        verified: true,
        verificationMethod: "exact_normalized",
        completed: false,
        evidenceNote: "",
      },
      {
        id: "req-6",
        title: "10% Cost-Share Contribution",
        description: "Minimum 10% verified co-financing commitment (cash or documented in-kind engineering hours).",
        category: "Financial",
        mandatory: true,
        sourceSection: "Section 4.6",
        riskLevel: "High",
        sourceQuote: "Applicants must provide a minimum 10% verified co-financing commitment (cash or documented in-kind engineering hours) alongside the requested grant budget.",
        verified: true,
        verificationMethod: "exact_normalized",
        completed: false,
        evidenceNote: "",
      },
      {
        id: "req-7",
        title: "Audited Financial Statements",
        description: "Externally audited financial statements covering the two most recent fiscal years.",
        category: "Financial",
        mandatory: true,
        sourceSection: "Section 4.7",
        riskLevel: "High",
        sourceQuote: "Lead organizations must attach externally audited financial statements covering the two most recent fiscal years.",
        verified: true,
        verificationMethod: "exact_normalized",
        completed: false,
        evidenceNote: "",
      },
      {
        id: "req-8",
        title: "Conflict of Interest Declaration",
        description: "Signed disclosure form from every board director and key project personnel before award execution.",
        category: "Governance",
        mandatory: true,
        sourceSection: "Section 4.8",
        riskLevel: "Medium",
        sourceQuote: "Every board director and key project personnel must sign the Alliance conflict of interest disclosure form prior to award execution.",
        verified: true,
        verificationMethod: "exact_normalized",
        completed: false,
        evidenceNote: "",
      },
      {
        id: "req-9",
        title: "Gender & Inclusion Bonus",
        description: "Optional integration of women-led solar enterprise cooperatives for up to 5 bonus points.",
        category: "Inclusion",
        mandatory: false,
        sourceSection: "Section 4.9",
        riskLevel: "Low",
        sourceQuote: "Proposals incorporating women-led solar enterprise cooperatives may receive up to 5 bonus evaluation points during peer review.",
        verified: true,
        verificationMethod: "exact_normalized",
        completed: false,
        evidenceNote: "",
      },
    ],
  },
};

export function createEmptySections(): Record<ProposalSectionKey, string> {
  return {
    executiveSummary: "",
    problemStatement: "",
    objectives: "",
    solution: "",
    methodology: "",
    implementationPlan: "",
    budgetJustification: "",
    outcomes: "",
    monitoringAndEvaluation: "",
    sustainability: "",
    organizationalCapacity: "",
  };
}

function isoPlusDays(days: number): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function createInitialDemoWorkspace(): WorkspaceState {
  const nowIso = new Date().toISOString();
  const opp1Due = isoPlusDays(18);
  const opp2Due = isoPlusDays(-4); // Overdue example for deadline demo!
  const opp3Due = isoPlusDays(42);

  const opp1: OpportunityRecord = {
    id: "demo-opp-1",
    isDemo: true,
    sourceFilename: SAMPLE_RFP_FILENAME,
    extractedText: SAMPLE_RFP_TEXT,
    title: "Coastal Clinic Solar Microgrid Grant (CCMRF-2027)",
    issuer: "Meridian Climate Infrastructure Alliance (Illustrative)",
    category: "Clean Energy & Climate",
    status: "Drafting",
    fundingAmount: "USD 250,000",
    deadlineISO: opp1Due,
    deadlineDisplay: `${opp1Due} 17:00 UTC`,
    deadlineTimezone: "UTC",
    deadlineQuote: PRECOMPUTED_SAMPLE_ANALYSIS.analysis.deadlineQuote,
    deadlineVerified: false,
    summary:
      "Illustrative clean-energy grant supporting flood-resilient solar microgrids at rural clinics and schools across South and Southeast Asia.",
    eligibilityCriteria: PRECOMPUTED_SAMPLE_ANALYSIS.analysis.eligibilityCriteria,
    submissionInstructions: PRECOMPUTED_SAMPLE_ANALYSIS.analysis.submissionInstructions,
    attachments: [
      { id: "d1-att-1", name: "Signed Cover Letter on official letterhead", mandatory: true, notes: "Authorized signatory required.", sourceSection: "Section 5", ready: true },
      { id: "d1-att-2", name: "Audited Financial Statements (past 2 FY)", mandatory: true, notes: "External auditor signature needed.", sourceSection: "Section 5", ready: true },
      { id: "d1-att-3", name: "Line-Item Budget & 10% Cost-Share Table", mandatory: true, notes: "XLSX or PDF format.", sourceSection: "Section 5", ready: false },
      { id: "d1-att-4", name: "Safeguarding & Battery-Disposal Form", mandatory: true, notes: "Environmental screening checklist.", sourceSection: "Section 5", ready: true },
      { id: "d1-att-5", name: "District Health Office Letters of Support", mandatory: false, notes: "Optional, strongly recommended.", sourceSection: "Section 5", ready: false },
    ],
    evaluationCriteria: PRECOMPUTED_SAMPLE_ANALYSIS.analysis.evaluationCriteria,
    risksAndAmbiguities: PRECOMPUTED_SAMPLE_ANALYSIS.analysis.risksAndAmbiguities,
    requirements: [
      {
        id: "req-1",
        title: "Community Needs Assessment",
        description: "Baseline energy reliability assessment covering at least 3 target rural clinics or primary schools.",
        category: "Technical",
        mandatory: true,
        sourceSection: "Section 4.1",
        riskLevel: "High",
        sourceQuote: "Proposals must include a baseline energy reliability assessment covering at least 3 target rural clinics or primary schools in the project district.",
        verified: true,
        verificationMethod: "exact_normalized",
        completed: true,
        evidenceNote: "Baseline outage survey drafted for 4 coastal clinics in Khulna (internal draft v1).",
      },
      {
        id: "req-2",
        title: "Climate Flood-Resilience Design",
        description: "Elevate battery enclosures and inverters at least 1.5 m above the 10-year historical flood mark.",
        category: "Engineering",
        mandatory: true,
        sourceSection: "Section 4.2",
        riskLevel: "High",
        sourceQuote: "System engineering must elevate battery enclosures and inverters at least 1.5 meters above the 10-year historical flood mark documented by local authorities.",
        verified: true,
        verificationMethod: "exact_normalized",
        completed: true,
        evidenceNote: "Elevated steel plinth specs prepared at 1.8 m above district flood benchmark.",
      },
      {
        id: "req-3",
        title: "Local Maintenance Plan",
        description: "Train at least 6 community technicians with a 36-month preventive schedule and spare-parts reserve.",
        category: "Sustainability",
        mandatory: true,
        sourceSection: "Section 4.3",
        riskLevel: "Medium",
        sourceQuote: "Applicants must commit to training at least 6 local community technicians with a documented 36-month preventive maintenance schedule and spare-parts reserve.",
        verified: true,
        verificationMethod: "exact_normalized",
        completed: true,
        evidenceNote: "Training curriculum outlines 8 local technicians with quarterly checks.",
      },
      {
        id: "req-4",
        title: "Open-Source Telemetry Reporting",
        description: "Publish anonymized monthly uptime and kWh metrics in open CSV every quarter for 24 months.",
        category: "Monitoring",
        mandatory: true,
        sourceSection: "Section 4.4",
        riskLevel: "Medium",
        sourceQuote: "Grantees must publish anonymized monthly uptime and kilowatt-hour generation metrics in an open CSV format every quarter for 24 months.",
        verified: true,
        verificationMethod: "exact_normalized",
        completed: false,
        evidenceNote: "",
      },
      {
        id: "req-5",
        title: "Safeguarding and Environmental Screening",
        description: "Submit signed safeguarding policy and rapid environmental battery-disposal screening checklist.",
        category: "Compliance",
        mandatory: true,
        sourceSection: "Section 4.5",
        riskLevel: "High",
        sourceQuote: "Applicants must submit a signed safeguarding policy and complete the rapid environmental battery-disposal screening checklist.",
        verified: true,
        verificationMethod: "exact_normalized",
        completed: true,
        evidenceNote: "Signed policy uploaded to local checklist folder.",
      },
      {
        id: "req-6",
        title: "10% Cost-Share Contribution",
        description: "Minimum 10% verified co-financing commitment (cash or documented in-kind engineering hours).",
        category: "Financial",
        mandatory: true,
        sourceSection: "Section 4.6",
        riskLevel: "High",
        sourceQuote: "Applicants must provide a minimum 10% verified co-financing commitment (cash or documented in-kind engineering hours) alongside the requested grant budget.",
        verified: true,
        verificationMethod: "exact_normalized",
        completed: false,
        evidenceNote: "",
      },
      {
        id: "req-7",
        title: "Audited Financial Statements",
        description: "Externally audited financial statements covering the two most recent fiscal years.",
        category: "Financial",
        mandatory: true,
        sourceSection: "Section 4.7",
        riskLevel: "High",
        sourceQuote: "Lead organizations must attach externally audited financial statements covering the two most recent fiscal years.",
        verified: true,
        verificationMethod: "exact_normalized",
        completed: true,
        evidenceNote: "FY2024 and FY2025 audited PDFs prepared.",
      },
      {
        id: "req-8",
        title: "Conflict of Interest Declaration",
        description: "Signed disclosure form from every board director and key project personnel before award execution.",
        category: "Governance",
        mandatory: true,
        sourceSection: "Section 4.8",
        riskLevel: "Medium",
        sourceQuote: "Every board director and key project personnel must sign the Alliance conflict of interest disclosure form prior to award execution.",
        verified: true,
        verificationMethod: "exact_normalized",
        completed: true,
        evidenceNote: "All 5 board signatures collected on demo template.",
      },
      {
        id: "req-9",
        title: "Gender & Inclusion Bonus",
        description: "Optional integration of women-led solar enterprise cooperatives for up to 5 bonus points.",
        category: "Inclusion",
        mandatory: false,
        sourceSection: "Section 4.9",
        riskLevel: "Low",
        sourceQuote: "Proposals incorporating women-led solar enterprise cooperatives may receive up to 5 bonus evaluation points during peer review.",
        verified: true,
        verificationMethod: "exact_normalized",
        completed: false,
        evidenceNote: "",
      },
    ],
    eligibilityAssessment: {
      overallStatus: "Possibly Eligible",
      summary: "AI assessment, not an official decision. Registration type, geography, and track record appear aligned, pending confirmation of the 10% co-financing letter.",
      met: [
        "Registered non-profit social enterprise operating for over 3 years.",
        "Project implementation takes place in Bangladesh, an eligible country.",
      ],
      possiblyMet: [
        "Prior experience: 2 past rural energy projects cited; completion certificates should be attached.",
      ],
      missing: [
        "Signed verification document for the minimum 10% cost-share commitment.",
      ],
      disqualifying: [],
      evidenceNeeded: [
        "NGO Bureau or Registrar certificate confirming 3+ years active status.",
        "Board letter verifying USD 25,000 equivalent cash or in-kind cost-share.",
      ],
      nextSteps: [
        "Obtain signed cost-share verification letter from finance director.",
        "Attach completion memos for the 2 prior rural infrastructure projects.",
      ],
      assessedAt: nowIso,
      isPrecomputed: true,
    },
    proposalSections: {
      executiveSummary:
        "This proposal outlines a 24-month deployment of solar-backed microgrids designed to keep rural clinics and primary schools powered during monsoon grid outages. The system pairs lithium-iron-phosphate storage with elevated switchgear engineered to remain operational above historical flood levels. Local technicians will be trained from project launch to guarantee long-term service continuity.",
      problemStatement:
        "Coastal clinics and schools face recurring power interruptions lasting multiple hours during seasonal storms, disrupting vaccine cold chains and evening classroom lighting. Baseline field surveys across 4 target rural clinics document frequent diesel generator failures and rising fuel expenses.",
      objectives:
        "1. Install resilient solar microgrids at 4 target rural clinics and schools within 18 months.\n2. Maintain 98% daytime uptime across critical medical loads throughout monsoon season.\n3. Train 8 local community technicians to execute a 36-month preventive maintenance schedule.",
      solution:
        "Each site receives a modular solar PV array paired with elevated battery enclosures and inverters installed 1.8 meters above the 10-year historical flood mark documented by local authorities. Smart load controllers prioritize vaccine refrigeration, emergency lighting, and water purification during low-irradiance periods.",
      methodology:
        "Implementation follows four gated phases: baseline energy audit, site-specific engineering and safeguarding screening, phased hardware procurement and installation, and structured handover to local maintenance committees. Environmental battery-disposal screening is completed prior to equipment dispatch.",
      implementationPlan:
        "Months 1-3: Finalize baseline energy reliability assessment across 4 target rural clinics and complete permitting. Months 4-9: Hardware procurement, elevated plinth construction, and installation. Months 10-12: Commissioning and technician training. Months 13-24: Operations monitoring and quarterly reporting. Exact contractor dates: [ADD: confirmed civil-works vendor schedule].",
      budgetJustification:
        "Requested funding covers solar modules, elevated battery enclosures, installation labor, safeguarding compliance, and technician training. Co-financing details and exact unit costs: [ADD: finalized line-item budget in USD and 10% cost-share verification letter].",
      outcomes:
        "Target facilities achieve uninterrupted power for essential healthcare refrigeration and primary school digital learning tools. Reduced diesel consumption lowers operating costs and emissions across participating coastal districts.",
      monitoringAndEvaluation:
        "Site loggers record generation, state-of-charge, and outage events continuously. Specific quarterly open-data publication pipeline: [ADD: public CSV repository URL and data officer name].",
      sustainability:
        "We commit to training 8 local community technicians with a documented 36-month preventive maintenance schedule and dedicated spare-parts reserve managed with local health committees. User tariff framework: [ADD: approved clinic maintenance fee policy].",
      organizationalCapacity:
        "Delta Clean Grid Initiative brings engineering and rural project management experience in Bangladesh. Staff credentials and audited FY totals: [ADD: lead engineer CV summary and audited FY2024-FY2025 revenue figures].",
    },
    coverageMatrix: [
      {
        requirementId: "req-1",
        status: "Covered",
        sectionKey: "problemStatement",
        supportingSentence: "Baseline field surveys across 4 target rural clinics document frequent diesel generator failures and rising fuel expenses.",
        rationale: "Covers baseline energy reliability assessment for more than 3 rural clinics.",
        sentenceVerified: true,
      },
      {
        requirementId: "req-2",
        status: "Covered",
        sectionKey: "solution",
        supportingSentence: "Each site receives a modular solar PV array paired with elevated battery enclosures and inverters installed 1.8 meters above the 10-year historical flood mark documented by local authorities.",
        rationale: "Exceeds the 1.5 m flood-elevation requirement.",
        sentenceVerified: true,
      },
      {
        requirementId: "req-3",
        status: "Covered",
        sectionKey: "sustainability",
        supportingSentence: "We commit to training 8 local community technicians with a documented 36-month preventive maintenance schedule and dedicated spare-parts reserve managed with local health committees.",
        rationale: "Exceeds the 6-technician minimum and cites 36-month schedule plus spares.",
        sentenceVerified: true,
      },
      {
        requirementId: "req-4",
        status: "Missing",
        sectionKey: "",
        supportingSentence: "",
        rationale: "Open-source CSV quarterly reporting for 24 months is not explicitly committed yet.",
        sentenceVerified: false,
      },
      {
        requirementId: "req-5",
        status: "Partial",
        sectionKey: "methodology",
        supportingSentence: "Environmental battery-disposal screening is completed prior to equipment dispatch.",
        rationale: "Mentions battery-disposal screening but omits signed safeguarding policy commitment.",
        sentenceVerified: true,
      },
      {
        requirementId: "req-6",
        status: "Missing",
        sectionKey: "",
        supportingSentence: "",
        rationale: "Budget section contains an [ADD:] placeholder instead of a verified 10% co-financing commitment.",
        sentenceVerified: false,
      },
    ],
    lastCoverageCheckAt: nowIso,
    createdAt: isoPlusDays(-12),
    updatedAt: nowIso,
  };

  const opp2: OpportunityRecord = {
    id: "demo-opp-2",
    isDemo: true,
    title: "Youth Digital Agriculture Pilot Fund",
    issuer: "South Asia AgriTech Cooperative (Illustrative)",
    category: "Agriculture & Livelihoods",
    status: "Review",
    fundingAmount: "USD 75,000",
    deadlineISO: opp2Due,
    deadlineDisplay: `${opp2Due} 23:59 BST`,
    deadlineTimezone: "Asia/Dhaka",
    summary: "Illustrative pilot grant supporting SMS weather advisories and soil-moisture kits for smallholder farmer cooperatives.",
    eligibilityCriteria: [
      "Registered NGO, cooperative, or university extension program in South Asia.",
      "Minimum 2 years operating history.",
    ],
    submissionInstructions: ["Submit proposal PDF and budget workbook via cooperative portal."],
    attachments: [
      { id: "d2-att-1", name: "Cooperative Registration Certificate", mandatory: true, notes: "PDF copy.", sourceSection: "Section 3", ready: true },
      { id: "d2-att-2", name: "12-Month Pilot Budget", mandatory: true, notes: "XLSX format.", sourceSection: "Section 3", ready: true },
    ],
    evaluationCriteria: [
      { criterion: "Farmer Reach", weight: "40%", description: "Smallholders served." },
      { criterion: "Cost per Household", weight: "30%", description: "Budget efficiency." },
      { criterion: "Data Sharing", weight: "30%", description: "Public learnings." },
    ],
    risksAndAmbiguities: ["Submission deadline has passed in this illustrative overdue record."],
    requirements: [
      {
        id: "r2-1",
        title: "Minimum 500 Smallholder Target",
        description: "Pilot must reach at least 500 smallholder farmers in 2 sub-districts.",
        category: "Impact",
        mandatory: true,
        sourceSection: "Section 2.1",
        riskLevel: "Medium",
        sourceQuote: "",
        verified: false,
        completed: true,
      },
      {
        id: "r2-2",
        title: "Local Language SMS Advisory",
        description: "Weather and irrigation alerts must be delivered in local language.",
        category: "Technical",
        mandatory: true,
        sourceSection: "Section 2.3",
        riskLevel: "Low",
        sourceQuote: "",
        verified: false,
        completed: false,
      },
    ],
    proposalSections: createEmptySections(),
    coverageMatrix: [],
    createdAt: isoPlusDays(-30),
    updatedAt: isoPlusDays(-5),
  };

  const opp3: OpportunityRecord = {
    id: "demo-opp-3",
    isDemo: true,
    title: "Urban Water Quality Sensor Tender",
    issuer: "Metro Civic Innovation Office (Illustrative)",
    category: "Water & Public Health",
    status: "Ready",
    fundingAmount: "USD 120,000",
    deadlineISO: opp3Due,
    deadlineDisplay: `${opp3Due} 16:00 UTC`,
    deadlineTimezone: "UTC",
    summary: "Illustrative municipal procurement tender for low-cost real-time turbidity and salinity monitoring nodes.",
    eligibilityCriteria: ["Legal entity registered to execute municipal hardware supply contracts."],
    submissionInstructions: ["Electronic bid upload with separate sealed financial envelope."],
    attachments: [
      { id: "d3-att-1", name: "Technical Spec Compliance Sheet", mandatory: true, notes: "Signed.", sourceSection: "Section 4", ready: true },
      { id: "d3-att-2", name: "ISO/Calibration Certificates", mandatory: true, notes: "Lab copies.", sourceSection: "Section 4", ready: true },
    ],
    evaluationCriteria: [
      { criterion: "Sensor Accuracy", weight: "50%", description: "Lab validation." },
      { criterion: "Price", weight: "50%", description: "Total 2-year cost." },
    ],
    risksAndAmbiguities: ["Warranty terms for monsoon damage should be confirmed."],
    requirements: [
      {
        id: "r3-1",
        title: "IP67 Waterproof Enclosure",
        description: "Field sensor nodes must meet IP67 ingress protection standard.",
        category: "Hardware",
        mandatory: true,
        sourceSection: "Section 3.2",
        riskLevel: "High",
        sourceQuote: "",
        verified: false,
        completed: true,
      },
    ],
    eligibilityAssessment: {
      overallStatus: "Eligible",
      summary: "AI assessment, not an official decision. Profile matches vendor registration criteria.",
      met: ["Registered engineering entity with hardware supply track record."],
      possiblyMet: [],
      missing: [],
      disqualifying: [],
      evidenceNeeded: ["Tax clearance certificate"],
      nextSteps: ["Upload final sealed pricing workbook."],
      assessedAt: nowIso,
      isPrecomputed: true,
    },
    proposalSections: {
      executiveSummary: "Turnkey municipal water-quality network with calibrated IP67 nodes and transparent public dashboard access.",
      problemStatement: "Municipal utilities require continuous salinity and turbidity readings across distribution reservoirs.",
      objectives: "Deploy 25 calibrated monitoring nodes with 95% annual data availability.",
      solution: "Low-power LoRaWAN nodes housed in IP67 enclosures with automated calibration checks.",
      methodology: "Lab calibration followed by phased installation and 30-day acceptance testing.",
      implementationPlan: "Six-month rollout across northern and coastal wards.",
      budgetJustification: "Pricing reflects hardware BOM, field calibration, and 24-month maintenance.",
      outcomes: "Faster contamination detection and lower manual sampling travel costs.",
      monitoringAndEvaluation: "Monthly drift checks against handheld reference meters.",
      sustainability: "Modular sensor cartridges allow low-cost field swaps.",
      organizationalCapacity: "Proven urban utility sensor deployments over the past four years.",
    },
    coverageMatrix: [],
    createdAt: isoPlusDays(-20),
    updatedAt: isoPlusDays(-1),
  };

  return {
    version: 1,
    opportunities: [opp1, opp2, opp3],
    selectedOpportunityId: opp1.id,
    orgProfile: {
      name: "Delta Clean Grid Initiative (Demo)",
      type: "Non-profit NGO",
      country: "Bangladesh",
      mission: "Deploying flood-resilient solar energy systems for rural healthcare clinics and public schools.",
      yearsOperating: "6",
      teamSize: "18",
      trackRecord: "Completed 2 community solar health-clinic microgrids in coastal Khulna and Satkhira districts between 2023 and 2025.",
      targetBeneficiaries: "Rural clinic patients, maternal health workers, and primary school students in flood-prone coastal unions.",
      budgetNotes: "Seeking USD 220,000 - 250,000 grant; exploring 10% in-kind engineering hours as co-financing.",
    },
    teamMembers: [
      { id: "tm-1", name: "Nadia Rahman", role: "Proposal Lead", email: "nadia@demo.local", initials: "NR" },
      { id: "tm-2", name: "Tariq Hasan", role: "Technical Engineer", email: "tariq@demo.local", initials: "TH" },
      { id: "tm-3", name: "Elena Novak", role: "Finance & Compliance", email: "elena@demo.local", initials: "EN" },
      { id: "tm-4", name: "Samir Patel", role: "M&E Specialist", email: "samir@demo.local", initials: "SP" },
    ],
    tasks: [
      {
        id: "task-1",
        title: "Verify 10% cost-share letter and upload budget workbook",
        opportunityId: opp1.id,
        assigneeId: "tm-3",
        dueDateISO: isoPlusDays(5),
        priority: "High",
        status: "In Progress",
        reviewStatus: "Pending",
        isDemo: true,
        comments: [
          {
            id: "c-1",
            authorName: "Nadia Rahman",
            text: "Please include the signed engineering-hours schedule alongside the cash line.",
            createdAt: isoPlusDays(-1) + "T10:15:00.000Z",
          },
        ],
        createdAt: isoPlusDays(-3) + "T09:00:00.000Z",
      },
      {
        id: "task-2",
        title: "Add open-source CSV telemetry clause to M&E section",
        opportunityId: opp1.id,
        assigneeId: "tm-4",
        dueDateISO: isoPlusDays(7),
        priority: "Medium",
        status: "To Do",
        reviewStatus: "Pending",
        isDemo: true,
        comments: [],
        createdAt: isoPlusDays(-2) + "T14:20:00.000Z",
      },
      {
        id: "task-3",
        title: "Review elevated battery enclosure CAD drawings",
        opportunityId: opp1.id,
        assigneeId: "tm-2",
        dueDateISO: isoPlusDays(4),
        priority: "High",
        status: "In Review",
        reviewStatus: "Approved",
        isDemo: true,
        comments: [
          {
            id: "c-2",
            authorName: "Tariq Hasan",
            text: "Confirmed 1.8 m plinth height clears 10-year historical mark by 0.3 m buffer.",
            createdAt: nowIso,
          },
        ],
        createdAt: isoPlusDays(-6) + "T11:00:00.000Z",
      },
    ],
    activityLog: [
      {
        id: "act-1",
        actor: "Tariq Hasan",
        action: "approved review on",
        target: "Elevated battery enclosure CAD drawings",
        timestamp: isoPlusDays(-1) + "T15:30:00.000Z",
        kind: "team",
      },
      {
        id: "act-2",
        actor: "GrantPilot AI",
        action: "ran coverage check on",
        target: "Coastal Clinic Solar Microgrid Grant (CCMRF-2027)",
        timestamp: isoPlusDays(-2) + "T11:10:00.000Z",
        kind: "proposal",
      },
      {
        id: "act-3",
        actor: "Nadia Rahman",
        action: "completed checklist items for",
        target: "Coastal Clinic Solar Microgrid Grant (CCMRF-2027)",
        timestamp: isoPlusDays(-3) + "T09:45:00.000Z",
        kind: "compliance",
      },
      {
        id: "act-4",
        actor: "System",
        action: "seeded illustrative demo workspace in browser localStorage",
        target: "Demo Data",
        timestamp: isoPlusDays(-12) + "T08:00:00.000Z",
        kind: "system",
      },
    ],
    analysisCache: {
      [PRECOMPUTED_SAMPLE_ANALYSIS.cacheKey]: PRECOMPUTED_SAMPLE_ANALYSIS,
    },
  };
}
