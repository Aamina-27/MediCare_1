
import React, { useState } from 'react';
import { useCare } from '../context/CareContext';
import { Plus, Trash2, Pause, Play, AlertCircle, Pill, ChevronRight, Info, Clock, X } from 'lucide-react';
import { Medication } from '../types';

const MedicationManager: React.FC = () => {
  const { medications, currentPatientId, addMedication, deleteMedication, updateMedicationStatus, patients } = useCare();
  const [showAddForm, setShowAddForm] = useState(false);

  // Form State
  const [newMed, setNewMed] = useState({
    name: '',
    dosage: '',
    frequency: 'Daily' as Medication['frequency'],
    timings: ['08:00'],
    foodInstruction: 'None' as Medication['foodInstruction'],
  });

  const activePatient = patients.find(p => p.id === currentPatientId);
  const patientMedications = medications.filter(m => m.patientId === currentPatientId);

  if (!currentPatientId) {
    return (
      <div className="h-full flex items-center justify-center p-24 text-center">
        <div className="max-w-md">
          <div className="bg-slate-100 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner">
            <Pill className="w-10 h-10 text-slate-300" />
          </div>
          <h2 className="text-3xl font-black text-slate-800 mb-3 tracking-tight">Access Restricted</h2>
          <p className="text-slate-500 text-lg font-medium leading-relaxed">Select a specific resident profile to view or modify their clinical medication schedule.</p>
        </div>
      </div>
    );
  }

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (newMed.timings.length === 0) {
      alert("Please add at least one administration time.");
      return;
    }
    addMedication({
      ...newMed,
      patientId: currentPatientId,
      status: 'Active',
      startDate: new Date().toISOString()
    });
    setNewMed({ name: '', dosage: '', frequency: 'Daily', timings: ['08:00'], foodInstruction: 'None' });
    setShowAddForm(false);
  };

  const handleAddTime = () => {
    setNewMed(prev => ({
      ...prev,
      timings: [...prev.timings, '08:00']
    }));
  };

  const handleRemoveTime = (index: number) => {
    setNewMed(prev => ({
      ...prev,
      timings: prev.timings.filter((_, i) => i !== index)
    }));
  };

  const handleUpdateTime = (index: number, val: string) => {
    setNewMed(prev => {
      const newTimings = [...prev.timings];
      newTimings[index] = val;
      return { ...prev, timings: newTimings };
    });
  };

  return (
    <div className="p-8 lg:p-12 max-w-5xl">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight mb-2">Medication Records</h1>
          <p className="text-lg text-slate-500 font-medium">Prescribed plan for <span className="text-slate-800 font-bold">{activePatient?.name}</span> • Room {activePatient?.room}</p>
        </div>
        <button 
          onClick={() => setShowAddForm(true)}
          className="flex items-center gap-2.5 bg-cyan-600 hover:bg-cyan-700 text-white px-7 py-3.5 rounded-2xl font-bold shadow-xl shadow-cyan-100 transition-all active:scale-95 text-[15px] uppercase tracking-wider"
        >
          <Plus className="w-5 h-5" />
          Add Prescription
        </button>
      </div>

      {showAddForm && (
        <div className="mb-12 p-8 bg-white rounded-3xl shadow-xl shadow-slate-200 border border-cyan-100 animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="flex items-center gap-3 mb-8">
            <div className="bg-cyan-100 p-2.5 rounded-xl">
              <Pill className="w-6 h-6 text-cyan-600" />
            </div>
            <h2 className="text-2xl font-black text-slate-800">New Clinical Record</h2>
          </div>
          
          <form onSubmit={handleAdd} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex flex-col gap-2">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest px-1">Medication Name</label>
                <input 
                  required
                  className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-cyan-500/10 focus:border-cyan-500 outline-none font-semibold text-slate-900 placeholder:text-slate-400" 
                  placeholder="e.g. Metoprolol"
                  value={newMed.name}
                  onChange={e => setNewMed({...newMed, name: e.target.value})}
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest px-1">Exact Dosage</label>
                <input 
                  required
                  className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-cyan-500/10 focus:border-cyan-500 outline-none font-semibold text-slate-900 placeholder:text-slate-400" 
                  placeholder="e.g. 25mg Tablet"
                  value={newMed.dosage}
                  onChange={e => setNewMed({...newMed, dosage: e.target.value})}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex flex-col gap-2">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest px-1">Administration Frequency</label>
                <select 
                  className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-cyan-500/10 focus:border-cyan-500 outline-none font-semibold text-slate-900 appearance-none cursor-pointer"
                  value={newMed.frequency}
                  onChange={e => setNewMed({...newMed, frequency: e.target.value as any})}
                >
                  <option value="Daily">Once Daily</option>
                  <option value="Twice Daily">Twice Daily (BID)</option>
                  <option value="Three Times Daily">Three Times Daily (TID)</option>
                  <option value="Weekly">Weekly</option>
                </select>
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest px-1">Food Requirement</label>
                <select 
                  className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-cyan-500/10 focus:border-cyan-500 outline-none font-semibold text-slate-900 appearance-none cursor-pointer"
                  value={newMed.foodInstruction}
                  onChange={e => setNewMed({...newMed, foodInstruction: e.target.value as any})}
                >
                  <option value="None">No Food Requirements</option>
                  <option value="Before Food">Before Food</option>
                  <option value="With Food">With Food</option>
                  <option value="After Food">After Food</option>
                  <option value="Empty Stomach">On Empty Stomach</option>
                </select>
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex justify-between items-center mb-1 px-1">
                <label className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">Exact Administration Timings</label>
                <button 
                  type="button" 
                  onClick={handleAddTime}
                  className="text-cyan-600 hover:text-cyan-700 text-[11px] font-bold uppercase tracking-wider flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Time
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {newMed.timings.map((time, idx) => (
                  <div key={idx} className="relative group">
                    <div className="absolute left-3 top-1/2 -translate-y-1/2">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                    </div>
                    <input 
                      type="time"
                      required
                      className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-cyan-500/10 focus:border-cyan-500 outline-none font-bold text-slate-900"
                      value={time}
                      onChange={e => handleUpdateTime(idx, e.target.value)}
                    />
                    {newMed.timings.length > 1 && (
                      <button 
                        type="button"
                        onClick={() => handleRemoveTime(idx)}
                        className="absolute -top-2 -right-2 bg-rose-500 text-white p-1 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-4 pt-4">
              <button type="submit" className="flex-1 bg-slate-900 text-white font-bold py-4 rounded-2xl hover:bg-slate-800 shadow-xl transition-all active:scale-[0.98] uppercase tracking-widest text-[13px]">Add to Chart</button>
              <button type="button" onClick={() => setShowAddForm(false)} className="flex-1 bg-slate-100 text-slate-600 font-bold py-4 rounded-2xl hover:bg-slate-200 transition-all uppercase tracking-widest text-[13px]">Cancel</button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="bg-slate-50 px-8 py-4 border-b border-slate-200 flex items-center justify-between">
            <span className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-400">Current Medications</span>
            <span className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-400">{patientMedications.length} Prescriptions</span>
        </div>
        <ul className="divide-y divide-slate-100">
          {patientMedications.length === 0 ? (
            <li className="px-8 py-20 text-center text-slate-400">
                <Pill className="w-12 h-12 mx-auto mb-4 opacity-10" />
                <p className="font-medium italic">No medication history found for this resident.</p>
            </li>
          ) : (
            patientMedications.map(med => (
              <li key={med.id} className="px-8 py-6 flex items-center justify-between group hover:bg-slate-50/50 transition-colors">
                <div className="flex items-center gap-5">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors shadow-sm ${med.status === 'Active' ? 'bg-cyan-50 text-cyan-600' : 'bg-slate-100 text-slate-400'}`}>
                        <Pill className="w-6 h-6" />
                    </div>
                    <div className="flex flex-col">
                        <div className="flex items-center gap-2">
                            <span className={`text-xl font-bold tracking-tight ${med.status === 'Active' ? 'text-slate-900' : 'text-slate-400 line-through'}`}>{med.name}</span>
                            <span className="text-lg font-medium text-slate-400">{med.dosage}</span>
                        </div>
                        <div className="flex items-center gap-3 text-[13px] font-bold text-slate-500 mt-1 uppercase tracking-wide">
                            <span className="flex items-center gap-1.5">
                                <ChevronRight className="w-3.5 h-3.5 text-cyan-400" />
                                {med.frequency}
                            </span>
                            <span className="text-slate-200">•</span>
                            <span className="text-slate-400">Times: {med.timings.join(', ')}</span>
                            <span className="text-slate-200">•</span>
                            <span className="text-slate-600">{med.foodInstruction}</span>
                            {med.status === 'Paused' && (
                                <>
                                    <span className="text-slate-200">•</span>
                                    <span className="text-amber-600">On Hold</span>
                                </>
                            )}
                        </div>
                    </div>
                </div>
                <div className="flex items-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                  <button 
                    onClick={() => updateMedicationStatus(med.id, med.status === 'Active' ? 'Paused' : 'Active')}
                    className={`p-3 rounded-xl transition-all shadow-sm ${med.status === 'Active' ? 'bg-amber-50 text-amber-600 hover:bg-amber-100' : 'bg-green-50 text-green-600 hover:bg-green-100'}`}
                    title={med.status === 'Active' ? 'Pause' : 'Resume'}
                  >
                    {med.status === 'Active' ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                  </button>
                  <button 
                    onClick={() => deleteMedication(med.id)}
                    className="p-3 bg-rose-50 text-rose-600 hover:bg-rose-100 rounded-xl transition-all shadow-sm"
                    title="Remove Record"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </li>
            ))
          )}
        </ul>
      </div>

      <div className="mt-8 flex items-start gap-3 text-slate-400 max-w-2xl px-2">
          <Info className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <p className="text-xs leading-relaxed font-medium">
            Changes made here directly affect the daily task list for all caregivers on the floor. Verify all dosage entries against the physical physician order file (POF) before confirming changes.
          </p>
      </div>
    </div>
  );
};

export default MedicationManager;
