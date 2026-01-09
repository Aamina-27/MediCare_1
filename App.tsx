
import React, { useState } from 'react';
import { CareProvider, useCare } from './context/CareContext';
import Sidebar from './components/Sidebar';
import PatientSelector from './components/PatientSelector';
import NotificationStack from './components/NotificationStack';
import Dashboard from './pages/Dashboard';
import MedicationManager from './pages/MedicationManager';
import SideEffects from './pages/SideEffects';
import Analytics from './pages/Analytics';
import PatientProfile from './pages/PatientProfile';
import Handover from './pages/Handover';
import EmergencyAssistant from './pages/EmergencyAssistant';
import Login from './pages/Login';
import { AlertCircle, LayoutDashboard, Pill, Activity, User, ClipboardList } from 'lucide-react';

const AppContent: React.FC = () => {
  const { caregiver } = useCare();
  const [activeTab, setActiveTab] = useState('dashboard');

  if (!caregiver) {
    return <Login />;
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard />;
      case 'profile': return <PatientProfile />;
      case 'medications': return <MedicationManager />;
      case 'side-effects': return <SideEffects />;
      case 'emergency': return <EmergencyAssistant />;
      case 'handover': return <Handover />;
      case 'analytics': return <Analytics />;
      default: return <Dashboard />;
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden relative">
      {/* Visual Alerts Overlay */}
      <NotificationStack />

      {/* Sidebar */}
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar for Context */}
        <PatientSelector />

        {/* Dynamic Content */}
        <main className="flex-1 overflow-y-auto pb-24 md:pb-6">
          {renderContent()}
        </main>

        {/* Institutional Footer Disclaimer */}
        <footer className="p-3 bg-white border-t flex items-center justify-center gap-4 text-[10px] text-slate-400 font-semibold uppercase tracking-widest">
          <div className="flex items-center gap-1">
            <AlertCircle className="w-3 h-3 text-amber-500" />
            <span>NOT FOR CLINICAL DIAGNOSIS</span>
          </div>
          <span className="hidden md:inline">•</span>
          <div className="hidden md:block">
            Institutional Care Delivery Support System v1.1.0
          </div>
          <span className="hidden md:inline">•</span>
          <div className="text-slate-500">
            Caregiver Session: {caregiver.name} ({caregiver.shift} Shift)
          </div>
        </footer>
      </div>

      {/* Mobile Navigation */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t flex justify-around py-3 px-2 shadow-2xl z-20">
        {[
          { id: 'dashboard', icon: LayoutDashboard, label: 'Tasks' },
          { id: 'medications', icon: Pill, label: 'Meds' },
          { id: 'side-effects', icon: Activity, label: 'Alerts' },
          { id: 'emergency', icon: Activity, label: 'SOS' },
          { id: 'profile', icon: User, label: 'User' },
        ].map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`flex flex-col items-center flex-1 ${activeTab === tab.id ? 'text-blue-600' : 'text-slate-400'}`}>
            <tab.icon className="w-5 h-5 mb-1" />
            <span className="text-[9px] font-bold uppercase tracking-tighter">{tab.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <CareProvider>
      <AppContent />
    </CareProvider>
  );
};

export default App;
