
import React, { useState } from 'react';
import { useCare } from '../context/CareContext';
// Added LifeBuoy to icons
import { Activity, AlertTriangle, ShieldAlert, CheckCircle, Info, Phone, User, Stethoscope, Clock, LifeBuoy } from 'lucide-react';
import { SIDE_EFFECT_TRIAGE_INFO } from '../constants';
import { Severity } from '../types';

const SideEffects: React.FC = () => {
  const { currentPatientId, patients, reportSideEffect, sideEffectReports } = useCare();
  const [symptom, setSymptom] = useState('');
  const [severity, setSeverity] = useState<Severity>('Mild');
  const [notes, setNotes] = useState('');
  const [showConfirmation, setShowConfirmation] = useState(false);

  const activePatient = patients.find(p => p.id === currentPatientId);
  const patientReports = sideEffectReports.filter(r => r.patientId === currentPatientId).sort((a, b) => b.timestamp.localeCompare(a.timestamp));

  if (!currentPatientId) {
    return (
      <div className="p-24 text-center">
        <div className="bg-slate-100 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-8">
            <Stethoscope className="w-10 h-10 text-slate-300" />
        </div>
        <h2 className="text-3xl font-black text-slate-800 mb-3 tracking-tight">Observation Mode</h2>
        <p className="text-slate-500 text-lg font-medium max-w-md mx-auto">Select a resident to record clinical observations or review their triage history.</p>
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    reportSideEffect({
      patientId: currentPatientId,
      symptom,
      severity,
      caregiverNotes: notes
    });
    setSymptom('');
    setSeverity('Mild');
    setNotes('');
    setShowConfirmation(true);
    setTimeout(() => setShowConfirmation(false), 3000);
  };

  const severityStyles = {
    Mild: 'border-cyan-200 bg-cyan-50/50 text-cyan-700',
    Monitor: 'border-amber-200 bg-amber-50/50 text-amber-700',
    Concerning: 'border-orange-200 bg-orange-50/50 text-orange-700',
    Urgent: 'border-rose-300 bg-rose-50 text-rose-800 animate-pulse',
  };

  const severityBadgeStyles = {
    Mild: 'bg-cyan-100 text-cyan-700 border-cyan-200',
    Monitor: 'bg-amber-100 text-amber-700 border-amber-200',
    Concerning: 'bg-orange-100 text-orange-700 border-orange-200',
    Urgent: 'bg-rose-600 text-white border-rose-600 shadow-lg shadow-rose-200',
  };

  return (
    <div className="p-8 lg:p-12 max-w-7xl mx-auto">
      <header className="mb-12">
        <h1 className="text-4xl font-black text-slate-900 tracking-tight mb-2">Triage & Observations</h1>
        <p className="text-lg text-slate-500 font-medium">Monitoring Resident: <span className="text-slate-800 font-bold">{activePatient?.name}</span></p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Form Section */}
        <section className="bg-white p-10 rounded-[2.5rem] shadow-sm border border-slate-200">
          <div className="flex items-center gap-3 mb-8">
            <div className="bg-cyan-100 p-2.5 rounded-xl">
              <Activity className="text-cyan-600 w-6 h-6" />
            </div>
            <h2 className="text-2xl font-black text-slate-800">New Clinical Report</h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="space-y-2">
              <label className="block text-[11px] font-black text-slate-400 uppercase mb-2 tracking-[0.2em] px-1">Observed Symptom</label>
              <input 
                required
                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-cyan-500/10 focus:border-cyan-500 outline-none font-bold text-slate-900 placeholder:text-slate-400 text-lg shadow-inner"
                placeholder="e.g. Unusual Confusion, Vertigo, Rash"
                value={symptom}
                onChange={e => setSymptom(e.target.value)}
              />
            </div>
            
            <div className="space-y-4">
              <label className="block text-[11px] font-black text-slate-400 uppercase mb-2 tracking-[0.2em] px-1">Triage Tier</label>
              <div className="grid grid-cols-2 gap-4">
                {(Object.keys(SIDE_EFFECT_TRIAGE_INFO) as Severity[]).map(sev => (
                  <button
                    key={sev}
                    type="button"
                    onClick={() => setSeverity(sev)}
                    className={`px-4 py-4 rounded-2xl text-[13px] font-black border transition-all uppercase tracking-widest ${
                      severity === sev 
                        ? 'border-cyan-600 bg-cyan-600 text-white shadow-xl shadow-cyan-200' 
                        : 'border-slate-200 bg-white text-slate-500 hover:border-cyan-400'
                    }`}
                  >
                    {sev}
                  </button>
                ))}
              </div>
            </div>

            <div className={`p-6 rounded-2xl border-2 border-dashed ${severityStyles[severity]} transition-all duration-300`}>
              <div className="flex gap-4 items-start">
                <Info className={`w-6 h-6 flex-shrink-0 mt-0.5 ${severity === 'Urgent' ? 'text-rose-600' : 'text-cyan-500'}`} />
                <div>
                  <p className="font-black text-[11px] uppercase tracking-widest mb-1.5">Action Protocol:</p>
                  <p className="text-sm font-bold leading-relaxed">{SIDE_EFFECT_TRIAGE_INFO[severity].action}</p>
                </div>
              </div>
            </div>

            {severity === 'Urgent' && activePatient && (
              <div className="space-y-4 animate-in slide-in-from-bottom-4 duration-300">
                <div className="p-6 bg-rose-600 text-white rounded-3xl flex items-center gap-5 shadow-2xl shadow-rose-200 border-4 border-rose-500">
                    <ShieldAlert className="w-12 h-12 flex-shrink-0" />
                    <div>
                        <p className="font-black text-lg uppercase tracking-widest leading-none mb-2">Immediate Escalation</p>
                        <p className="text-[13px] font-bold opacity-90 leading-snug">Notify Charge Nurse immediately. Dial 911 or Facility Code Blue for this resident.</p>
                    </div>
                </div>

                <div className="bg-slate-900 p-4 rounded-2xl text-center">
                  <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mb-4">Urgent Response Tool Available</p>
                  <button 
                    type="button"
                    className="w-full bg-cyan-600 hover:bg-cyan-700 text-white py-3 rounded-xl font-black text-xs uppercase tracking-[0.2em] shadow-lg flex items-center justify-center gap-2"
                  >
                    <LifeBuoy className="w-4 h-4" />
                    Start Emergency Assistant
                  </button>
                </div>
                
                <div className="bg-slate-900 p-6 rounded-3xl border border-slate-800 shadow-xl">
                    <h4 className="text-[11px] font-black uppercase text-slate-500 mb-4 tracking-[0.2em]">Validated Emergency Contacts</h4>
                    <div className="space-y-3">
                        {activePatient.emergencyContacts.length ? activePatient.emergencyContacts.map(c => (
                            <div key={c.id} className="flex items-center justify-between bg-slate-800/50 p-4 rounded-2xl border border-slate-700/50 hover:bg-slate-800 transition-colors">
                                <div className="min-w-0">
                                    <p className="text-sm font-bold text-white truncate">{c.name}</p>
                                    <p className="text-[10px] text-cyan-400 font-black uppercase tracking-widest">{c.role}</p>
                                </div>
                                <a href={`tel:${c.phoneNumber}`} className="bg-rose-500 text-white p-3 rounded-xl hover:bg-rose-600 transition-all shadow-lg shadow-rose-900/40">
                                    <Phone className="w-5 h-5" />
                                </a>
                            </div>
                        )) : (
                            <div className="py-4 text-center">
                              <p className="text-[11px] text-slate-500 font-bold uppercase tracking-widest italic">No clinical contacts on file.</p>
                            </div>
                        )}
                    </div>
                </div>
              </div>
            )}

            <div className="space-y-2">
              <label className="block text-[11px] font-black text-slate-400 uppercase mb-2 tracking-[0.2em] px-1">Observational Notes</label>
              <textarea 
                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-4 focus:ring-cyan-500/10 focus:border-cyan-500 outline-none h-32 resize-none text-[15px] font-semibold text-slate-900 placeholder:text-slate-400 shadow-inner"
                placeholder="Detail the clinical context, behavioral triggers, or physical indicators..."
                value={notes}
                onChange={e => setNotes(e.target.value)}
              />
            </div>

            <button type="submit" className="w-full bg-[#0f172a] text-white font-black py-5 rounded-2xl hover:bg-slate-800 transition-all shadow-xl active:scale-[0.98] uppercase tracking-[0.2em] text-[15px] group">
              Submit Report
              <CheckCircle className="inline-block ml-3 w-5 h-5 text-cyan-500 group-hover:scale-110 transition-transform" />
            </button>

            {showConfirmation && (
              <div className="flex items-center justify-center gap-3 text-green-600 font-black bg-green-50 py-4 rounded-2xl border border-green-200 animate-in fade-in slide-in-from-top-4 uppercase tracking-widest text-xs">
                <CheckCircle className="w-6 h-6" />
                Electronic Record Saved
              </div>
            )}
          </form>
        </section>

        {/* History Section */}
        <section className="space-y-8">
          <div className="flex justify-between items-center bg-slate-100/50 p-6 rounded-3xl border border-slate-200/50">
            <h2 className="text-xl font-black flex items-center gap-3 text-slate-800 uppercase tracking-tight">
                <Activity className="text-slate-400 w-6 h-6" />
                Observational History
            </h2>
            <span className="bg-white px-4 py-1.5 rounded-full text-[11px] font-black text-slate-500 border border-slate-200 shadow-sm uppercase tracking-widest">
              {patientReports.length} Logs
            </span>
          </div>

          <div className="space-y-5 max-h-[850px] overflow-y-auto pr-3 custom-scrollbar">
            {patientReports.length === 0 ? (
              <div className="bg-white p-20 text-center text-slate-400 border border-slate-100 rounded-[2.5rem] shadow-inner">
                <Activity className="w-16 h-16 mx-auto mb-6 opacity-5" />
                <p className="text-lg font-bold">No active history reported.</p>
                <p className="text-sm font-medium opacity-60">Observational continuity is vital for clinical handover.</p>
              </div>
            ) : (
              patientReports.map(report => (
                <div key={report.id} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md hover:border-slate-200 transition-all duration-300">
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="text-lg font-black text-slate-900 tracking-tight uppercase">{report.symptom}</h3>
                    <span className={`text-[10px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest border ${severityBadgeStyles[report.severity]}`}>
                      {report.severity}
                    </span>
                  </div>
                  <div className="bg-slate-50/50 p-4 rounded-2xl border border-slate-50 mb-4">
                    <p className="text-[15px] text-slate-600 leading-relaxed font-semibold italic">"{report.caregiverNotes}"</p>
                  </div>
                  <div className="flex justify-between items-center text-[10px] text-slate-400 font-black uppercase tracking-[0.15em] pt-4 border-t border-slate-50">
                    <span className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-cyan-400"></div>
                        Caregiver: {report.caregiverId}
                    </span>
                    <span className="flex items-center gap-1.5 bg-slate-50 px-3 py-1 rounded-full">
                        <Clock className="w-3 h-3" />
                        {new Date(report.timestamp).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default SideEffects;
