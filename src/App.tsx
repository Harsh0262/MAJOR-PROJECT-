import React, { useState, useEffect } from 'react';
import { TabType, ScanAnalysis, Patient, DiagnosticReport } from './types';
import { INITIAL_SCANS, INITIAL_PATIENTS } from './data/mockData';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { SearchModal } from './components/SearchModal';
import { CreatePatientModal } from './components/CreatePatientModal';
import { UploadDicomModal } from './components/UploadDicomModal';
import { HipaaModal } from './components/HipaaModal';
import { EmailModal } from './components/EmailModal';

// Views
import { DashboardView } from './views/DashboardView';
import { NewScanView } from './views/NewScanView';
import { PatientsView } from './views/PatientsView';
import { StudiesView } from './views/StudiesView';
import { AnalyticsView } from './views/AnalyticsView';
import { AIModelsView } from './views/AIModelsView';
import { AlertsView } from './views/AlertsView';
import { ReportsView } from './views/ReportsView';
import { IntegrationsView } from './views/IntegrationsView';
import { SettingsView } from './views/SettingsView';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [scans, setScans] = useState<ScanAnalysis[]>(INITIAL_SCANS);
  const [patients, setPatients] = useState<Patient[]>(INITIAL_PATIENTS);
  const [activeScan, setActiveScan] = useState<ScanAnalysis>(INITIAL_SCANS[0]);
  const [selectedPatientId, setSelectedPatientId] = useState<string | undefined>();
  const [selectedReportScanId, setSelectedReportScanId] = useState<string | undefined>();
  const [darkMode, setDarkMode] = useState<boolean>(true);

  // Modals
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isCreatePatientOpen, setIsCreatePatientOpen] = useState(false);
  const [isUploadDicomOpen, setIsUploadDicomOpen] = useState(false);
  const [isHipaaOpen, setIsHipaaOpen] = useState(false);

  // Email Modal State
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [emailModalConfig, setEmailModalConfig] = useState<{
    scan?: ScanAnalysis | null;
    patient?: Patient | null;
    report?: DiagnosticReport | null;
    recipientType?: 'patient' | 'doctor';
  }>({});

  const handleOpenEmailModal = (config: {
    scan?: ScanAnalysis | null;
    patient?: Patient | null;
    report?: DiagnosticReport | null;
    recipientType?: 'patient' | 'doctor';
  }) => {
    setEmailModalConfig(config);
    setIsEmailModalOpen(true);
  };

  const handleNavigateToPatient = (patientId?: string) => {
    if (patientId) {
      const matchP = patients.find((p) => p.id === patientId || p.mrn === patientId);
      if (matchP) {
        setSelectedPatientId(matchP.id);
      }
    }
    setActiveTab('patients');
  };

  const handleNavigateToReport = (scanId?: string) => {
    setSelectedReportScanId(scanId);
    setActiveTab('reports');
  };

  // Keyboard shortcut listener (⌘K / Ctrl+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleAddPatient = (newPatient: Patient) => {
    setPatients((prev) => [newPatient, ...prev]);
  };

  const handleAddScan = (newScan: ScanAnalysis) => {
    setScans((prev) => [newScan, ...prev]);
    setActiveScan(newScan);
    setActiveTab('dashboard');
  };

  return (
    <div className={`app-shell min-h-screen font-sans bg-[#050505] text-[#e5e5e5] flex ${darkMode ? 'dark' : ''}`}>
      {/* Sidebar Navigation */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        alertCount={scans.filter((s) => s.status === 'Critical').length}
        onUploadDicom={() => {
          setIsCreatePatientOpen(false);
          setIsUploadDicomOpen(true);
        }}
        onCreatePatient={() => {
          setIsUploadDicomOpen(false);
          setIsCreatePatientOpen(true);
        }}
        onShowHipaaModal={() => setIsHipaaOpen(true)}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-y-auto">
        <Header
          onOpenSearch={() => setIsSearchOpen(true)}
          onOpenAlerts={() => setActiveTab('alerts')}
          alertCount={scans.filter((s) => s.status === 'Critical').length}
          darkMode={darkMode}
          setDarkMode={setDarkMode}
        />

        <main className="app-main flex-1 pb-12">
          {activeTab === 'dashboard' && (
            <DashboardView
              scans={scans}
              patients={patients}
              activeScan={activeScan}
              setActiveScan={setActiveScan}
              setActiveTab={setActiveTab}
              onOpenUploadModal={() => setIsUploadDicomOpen(true)}
              onNavigateToPatient={handleNavigateToPatient}
              onNavigateToReport={handleNavigateToReport}
              onOpenEmailModal={handleOpenEmailModal}
            />
          )}

          {activeTab === 'new-scan' && (
            <NewScanView onAddScan={handleAddScan} />
          )}

          {activeTab === 'patients' && (
            <PatientsView
              patients={patients}
              scans={scans}
              selectedPatientId={selectedPatientId}
              onCreatePatient={() => setIsCreatePatientOpen(true)}
              onSelectScan={(s) => {
                setActiveScan(s);
                setActiveTab('dashboard');
              }}
              onNavigateToReport={handleNavigateToReport}
              onOpenEmailModal={handleOpenEmailModal}
            />
          )}

          {activeTab === 'studies' && (
            <StudiesView
              scans={scans}
              onSelectScan={(s) => {
                setActiveScan(s);
                setActiveTab('dashboard');
              }}
            />
          )}

          {activeTab === 'analytics' && <AnalyticsView />}

          {activeTab === 'ai-models' && <AIModelsView />}

          {activeTab === 'alerts' && (
            <AlertsView
              scans={scans}
              onSelectScan={(s) => {
                setActiveScan(s);
                setActiveTab('dashboard');
              }}
            />
          )}

          {activeTab === 'reports' && (
            <ReportsView
              scans={scans}
              selectedScanId={selectedReportScanId}
              onSelectScan={(s) => {
                setActiveScan(s);
                setActiveTab('dashboard');
              }}
              onNavigateToPatient={handleNavigateToPatient}
              onOpenEmailModal={handleOpenEmailModal}
            />
          )}

          {activeTab === 'integrations' && <IntegrationsView />}

          {activeTab === 'settings' && <SettingsView />}
        </main>
      </div>

      {/* Global Modals */}
      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        patients={patients}
        scans={scans}
        onSelectScan={(s) => {
          setActiveScan(s);
          setActiveTab('dashboard');
        }}
        onSelectPatient={() => {
          setActiveTab('patients');
        }}
      />

      <CreatePatientModal
        isOpen={isCreatePatientOpen}
        onClose={() => setIsCreatePatientOpen(false)}
        onAddPatient={handleAddPatient}
      />

      <UploadDicomModal
        isOpen={isUploadDicomOpen}
        onClose={() => setIsUploadDicomOpen(false)}
        onScanUploaded={handleAddScan}
      />

      <HipaaModal
        isOpen={isHipaaOpen}
        onClose={() => setIsHipaaOpen(false)}
      />

      <EmailModal
        isOpen={isEmailModalOpen}
        onClose={() => setIsEmailModalOpen(false)}
        scan={emailModalConfig.scan}
        patient={emailModalConfig.patient}
        report={emailModalConfig.report}
        recipientType={emailModalConfig.recipientType}
      />

    </div>
  );
}
