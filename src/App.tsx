import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { WorkspaceProvider } from "./context/WorkspaceContext.tsx";
import { AppShell } from "./components/AppShell.tsx";
import LandingPage from "./pages/LandingPage.tsx";
import DashboardPage from "./pages/DashboardPage.tsx";
import AnalyzePage from "./pages/AnalyzePage.tsx";
import OpportunitiesPage from "./pages/OpportunitiesPage.tsx";
import ProposalsPage from "./pages/ProposalsPage.tsx";
import CompliancePage from "./pages/CompliancePage.tsx";
import DeadlinesPage from "./pages/DeadlinesPage.tsx";
import TeamPage from "./pages/TeamPage.tsx";
import FeaturesPage from "./pages/FeaturesPage.tsx";
import AdminPage from "./pages/AdminPage.tsx";
import DataPage from "./pages/DataPage.tsx";
import SecurityPage from "./pages/SecurityPage.tsx";
import ArchitecturePage from "./pages/ArchitecturePage.tsx";
import PitchDeckPage from "./pages/PitchDeckPage.tsx";
import AuditPage from "./pages/AuditPage.tsx";

function WithShell({ children }: { children: React.ReactNode }) {
  return <AppShell>{children}</AppShell>;
}

export default function App() {
  return (
    <WorkspaceProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/app" element={<WithShell><DashboardPage /></WithShell>} />
          <Route path="/analyze" element={<WithShell><AnalyzePage /></WithShell>} />
          <Route path="/opportunities" element={<WithShell><OpportunitiesPage /></WithShell>} />
          <Route path="/proposals" element={<WithShell><ProposalsPage /></WithShell>} />
          <Route path="/compliance" element={<WithShell><CompliancePage /></WithShell>} />
          <Route path="/deadlines" element={<WithShell><DeadlinesPage /></WithShell>} />
          <Route path="/team" element={<WithShell><TeamPage /></WithShell>} />
          <Route path="/features" element={<WithShell><FeaturesPage /></WithShell>} />
          <Route path="/admin" element={<WithShell><AdminPage /></WithShell>} />
          <Route path="/data" element={<WithShell><DataPage /></WithShell>} />
          <Route path="/security" element={<WithShell><SecurityPage /></WithShell>} />
          <Route path="/architecture" element={<WithShell><ArchitecturePage /></WithShell>} />
          <Route path="/pitchdeck" element={<WithShell><PitchDeckPage /></WithShell>} />
          <Route path="/audit" element={<WithShell><AuditPage /></WithShell>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </WorkspaceProvider>
  );
}
