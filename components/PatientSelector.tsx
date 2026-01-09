
import React, { useState } from 'react';
import { useCare } from '../context/CareContext';
import { Plus, UserPlus, X, Search } from 'lucide-react';

const PatientSelector: React.FC = () => {
  const { patients, currentPatientId, setCurrentPatientId, addPatient } = useCare();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    room: '',
    age: '',
    allergies: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addPatient({
      name: formData.name,
      room: formData.room,
      age: formData.age ? parseInt(formData.age) : undefined,
      allergies: formData.allergies.split(',').map(s => s.trim()).filter(s => s !== ''),
      dateOfBirth: '1950-01-01', // Default mock DOB
      medicalConditions: [],
      photoUrl: `https://picsum.photos/seed/${formData.name}/200/200`,
      emergencyContacts: []
    });
    setFormData({ name: '', room: '', age: '', allergies: '' });
    setIsModalOpen(false);
  };

  return (
    <div className="bg-white border-b border-slate-200 sticky top-0 z-30 px-8 py-4 flex items-center gap-6 shadow-sm shadow-slate-200/50">
      <div className="flex-1 max-w-xl flex items-center gap-4">
        <div className="flex flex-col gap-1 w-full">
          <div className="flex items-center justify-between mb-1 px-1">
            <span className="text-[11px] font-extrabold text-slate-400 uppercase tracking-widest">Active Patient Context</span>
            <button 
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-1.5 text-[11px] font-extrabold text-cyan-600 hover:text-cyan-700 transition-colors uppercase tracking-widest"
            >
              <UserPlus className="w-3.5 h-3.5" />
              Add Profile
            </button>
          </div>
          
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-cyan-500 transition-colors" />
            <select
              id="patient-select"
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 text-slate-900 text-[14px] rounded-xl focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 block font-semibold outline-none transition-all cursor-pointer hover:bg-slate-100/50 appearance-none"
              value={currentPatientId || ''}
              onChange={(e) => setCurrentPatientId(e.target.value || null)}
            >
              <option value="">Overview: All Residents</option>
              {patients.map(p => (
                <option key={p.id} value={p.id}>
                  {p.name} — Room {p.room}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="hidden lg:flex items-center gap-2 border-l border-slate-200 pl-6 text-slate-400">
        <div className="text-right">
          <p className="text-[10px] font-bold uppercase tracking-widest leading-none">Status</p>
          <p className="text-xs font-bold text-green-600 mt-1 flex items-center gap-1 justify-end">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
            System Live
          </p>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-8 py-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <div className="flex items-center gap-3">
                <div className="bg-cyan-100 p-2 rounded-lg">
                  <UserPlus className="w-5 h-5 text-cyan-600" />
                </div>
                <h3 className="font-extrabold text-slate-800 text-lg">New Resident Profile</h3>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 p-2 hover:bg-slate-100 rounded-full transition-all">
                <X className="w-6 h-6" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-8 space-y-5">
              <div className="grid grid-cols-2 gap-5">
                <div className="col-span-2">
                  <label className="block text-[11px] font-bold text-slate-500 uppercase mb-2 tracking-widest">Full Legal Name</label>
                  <input required className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 outline-none font-medium text-slate-900" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase mb-2 tracking-widest">Room Number</label>
                  <input required className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 outline-none font-medium text-slate-900" placeholder="e.g. 101-A" value={formData.room} onChange={e => setFormData({...formData, room: e.target.value})} />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-500 uppercase mb-2 tracking-widest">Age</label>
                  <input type="number" className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 outline-none font-medium text-slate-900" value={formData.age} onChange={e => setFormData({...formData, age: e.target.value})} />
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase mb-2 tracking-widest">Known Allergies</label>
                <input className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 outline-none font-medium text-slate-900" placeholder="Separated by commas" value={formData.allergies} onChange={e => setFormData({...formData, allergies: e.target.value})} />
              </div>
              <button type="submit" className="w-full py-4 bg-cyan-600 text-white rounded-2xl font-bold hover:bg-cyan-700 shadow-xl shadow-cyan-200 transition-all active:scale-[0.98] mt-2">
                Save Profile
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PatientSelector;
