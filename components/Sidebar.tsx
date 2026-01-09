
import React from 'react';
import { 
  Home, User, Pill, Activity, BarChart3, ShieldCheck, 
  ClipboardList, LifeBuoy, LogOut, Sun, Moon, Sunset,
  Volume2, VolumeX
} from 'lucide-react';
import { useCare } from '../context/CareContext';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const { caregiver, logout, voiceRemindersEnabled, setVoiceRemindersEnabled } = useCare();

  const navItems = [
    { id: 'dashboard', label: 'Task List', icon: Home },
    { id: 'profile', label: 'Patient Profile', icon: User },
    { id: 'medications', label: 'Medications', icon: Pill },
    { id: 'side-effects', label: 'Observations', icon: Activity },
    { id: 'emergency', label: 'Emergency Support', icon: LifeBuoy },
    { id: 'handover', label: 'Shift Handover', icon: ClipboardList },
    { id: 'analytics', label: 'Safety Trends', icon: BarChart3 },
  ];

  if (!caregiver) return null;

  const ShiftIcon = caregiver.shift === 'Morning' ? Sun : caregiver.shift === 'Evening' ? Sunset : Moon;

  return (
    <div className="w-72 bg-[#0f172a] text-white min-h-screen flex flex-col hidden md:flex shrink-0 border-r border-white/5">
      <div className="p-8 flex items-center gap-3">
        <div className="bg-cyan-500 p-2 rounded-xl shadow-lg shadow-cyan-500/20">
          <ShieldCheck className="w-7 h-7 text-white" />
        </div>
        <span className="font-extrabold text-2xl tracking-tight">MediCare</span>
      </div>

      <div className="px-4 flex flex-col gap-1.5 overflow-y-auto flex-1 mt-4">
        <p className="px-4 text-[11px] font-bold text-slate-500 uppercase tracking-[0.2em] mb-2">Main Menu</p>
        {navItems.map(item => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`flex items-center gap-3.5 px-5 py-3.5 rounded-xl transition-all duration-200 group ${
              activeTab === item.id 
                ? 'bg-cyan-600 text-white shadow-xl shadow-cyan-900/20' 
                : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-100'
            }`}
          >
            <item.icon className={`w-5 h-5 transition-transform duration-200 ${activeTab === item.id ? 'scale-110' : 'group-hover:scale-110'} ${item.id === 'emergency' && activeTab !== 'emergency' ? 'text-rose-400' : ''}`} />
            <span className="font-semibold text-[15px]">{item.label}</span>
          </button>
        ))}
      </div>

      <div className="mt-auto p-6 border-t border-white/5 bg-slate-900/40">
        <div className="bg-slate-800/40 p-5 rounded-3xl border border-white/5 shadow-inner">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 bg-cyan-600 rounded-2xl flex items-center justify-center font-black text-xl shadow-lg shadow-cyan-900/40 ring-2 ring-white/10">
              {caregiver.name.split(' ').map(n => n[0]).join('')}
            </div>
            <div className="min-w-0">
              <p className="font-black text-[15px] truncate leading-tight text-white">{caregiver.name}</p>
              <p className="text-[10px] text-cyan-400 font-black uppercase tracking-widest mt-1 flex items-center gap-1.5">
                <ShiftIcon className="w-3 h-3" />
                {caregiver.shift} Shift
              </p>
            </div>
          </div>
          
          <div className="space-y-2 mb-4">
             <button 
              onClick={() => setVoiceRemindersEnabled(!voiceRemindersEnabled)}
              className={`w-full flex items-center justify-between px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all duration-200 ${
                voiceRemindersEnabled ? 'bg-cyan-900/40 text-cyan-400 border border-cyan-400/30' : 'bg-slate-900/40 text-slate-500 border border-white/5'
              }`}
            >
              <div className="flex items-center gap-2">
                {voiceRemindersEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
                Voice Alerts
              </div>
              <span>{voiceRemindersEnabled ? 'ON' : 'OFF'}</span>
            </button>
          </div>

          <button 
            onClick={logout}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-slate-900/50 hover:bg-rose-600 hover:text-white text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] transition-all duration-200"
          >
            <LogOut className="w-3.5 h-3.5" />
            Switch Staff
          </button>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
