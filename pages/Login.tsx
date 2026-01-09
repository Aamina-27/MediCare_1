
import React, { useState } from 'react';
import { useCare } from '../context/CareContext';
import { ShieldCheck, User, Briefcase, Clock, AlertCircle } from 'lucide-react';
import { Caregiver } from '../types';

const Login: React.FC = () => {
  const { login } = useCare();
  const [formData, setFormData] = useState<Omit<Caregiver, 'id'>>({
    name: '',
    role: 'Nurse',
    shift: 'Morning'
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.name.trim()) {
      login(formData);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="w-full max-w-lg">
        <div className="text-center mb-10">
          <div className="bg-cyan-600 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-cyan-200">
            <ShieldCheck className="w-9 h-9 text-white" />
          </div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight mb-3">MediCare Station</h1>
          <p className="text-slate-500 font-medium">Internal Caregiver Round Identification</p>
        </div>

        <div className="bg-white p-10 rounded-[2.5rem] shadow-2xl shadow-slate-200 border border-slate-100">
          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] px-1">
                <User className="w-3.5 h-3.5" />
                Caregiver Name
              </label>
              <input 
                required
                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-cyan-500/10 focus:border-cyan-500 outline-none font-bold text-slate-900 placeholder:text-slate-300 text-lg shadow-inner"
                placeholder="Full Name (e.g. Nurse Jenkins)"
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
              />
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] px-1">
                  <Briefcase className="w-3.5 h-3.5" />
                  Staff Role
                </label>
                <select 
                  className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-cyan-500/10 focus:border-cyan-500 outline-none font-bold text-slate-900 appearance-none cursor-pointer"
                  value={formData.role}
                  onChange={e => setFormData({...formData, role: e.target.value as any})}
                >
                  <option value="Nurse">Registered Nurse</option>
                  <option value="Senior Caregiver">Senior Staff</option>
                  <option value="Caregiver">Caregiver</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="flex items-center gap-2 text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] px-1">
                  <Clock className="w-3.5 h-3.5" />
                  Active Shift
                </label>
                <select 
                  className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-cyan-500/10 focus:border-cyan-500 outline-none font-bold text-slate-900 appearance-none cursor-pointer"
                  value={formData.shift}
                  onChange={e => setFormData({...formData, shift: e.target.value as any})}
                >
                  <option value="Morning">Morning (07-15)</option>
                  <option value="Evening">Evening (15-23)</option>
                  <option value="Night">Night (23-07)</option>
                </select>
              </div>
            </div>

            <button 
              type="submit" 
              className="w-full bg-[#0f172a] text-white font-black py-5 rounded-2xl hover:bg-slate-800 transition-all shadow-xl active:scale-[0.98] uppercase tracking-[0.2em] text-[15px]"
            >
              Start My Rounds
            </button>
          </form>

          <div className="mt-8 p-4 bg-blue-50/50 rounded-2xl border border-blue-100 flex gap-3 text-blue-700">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <p className="text-[11px] font-medium leading-relaxed">
              <strong>Institutional Notice:</strong> This station is for round accountability only. No passwords required. All actions are logged under this identity for handover continuity.
            </p>
          </div>
        </div>

        <p className="text-center mt-8 text-slate-400 font-bold text-[10px] uppercase tracking-[0.3em]">
          Internal Hospital Systems v1.1
        </p>
      </div>
    </div>
  );
};

export default Login;
