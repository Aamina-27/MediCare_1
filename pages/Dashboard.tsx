
import React, { useMemo, useState } from 'react';
import { useCare } from '../context/CareContext';
import { format } from 'date-fns';
// Added ShieldCheck to the lucide-react imports
import { CheckCircle2, XCircle, Clock, Info, Layers, MessageSquare, Send, Calendar, ShieldCheck } from 'lucide-react';
import { ScheduledDose } from '../types';

const Dashboard: React.FC = () => {
  const { getDailySchedule, logDose, currentPatientId, medications, patients, addCaregiverNote, caregiverNotes } = useCare();
  const [noteText, setNoteText] = useState('');
  
  const today = new Date();
  const schedule = useMemo(() => getDailySchedule(today), [getDailySchedule]);

  const filteredSchedule = useMemo(() => {
    return currentPatientId 
      ? schedule.filter(s => s.patientId === currentPatientId)
      : schedule;
  }, [schedule, currentPatientId]);

  const overlapMap = useMemo(() => {
    const counts: Record<string, number> = {};
    filteredSchedule.forEach(dose => {
      const time = format(new Date(dose.scheduledTime), 'HH:mm');
      counts[time] = (counts[time] || 0) + 1;
    });
    return counts;
  }, [filteredSchedule]);

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteText.trim() || !currentPatientId) return;
    addCaregiverNote({
      patientId: currentPatientId,
      text: noteText,
    });
    setNoteText('');
  };

  const MedicationCard: React.FC<{ dose: ScheduledDose }> = ({ dose }) => {
    const med = medications.find(m => m.id === dose.medicationId);
    const patient = patients.find(p => p.id === dose.patientId);
    const status = dose.status;
    const time = format(new Date(dose.scheduledTime), 'HH:mm');
    const hasOverlap = overlapMap[time] > 1;

    if (!med || !patient) return null;

    return (
      <div className={`p-6 rounded-2xl border bg-white transition-all duration-300 group shadow-sm hover:shadow-md ${
        status === 'Administered' ? 'border-green-100 ring-1 ring-green-50' : 
        status === 'Missed' ? 'border-rose-100 ring-1 ring-rose-50' : 
        'border-slate-100'
      }`}>
        <div className="flex justify-between items-start mb-4">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 mb-3">
              <span className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold uppercase tracking-widest ${
                status === 'Administered' ? 'bg-green-100 text-green-700' :
                status === 'Missed' ? 'bg-rose-100 text-rose-700' :
                'bg-slate-100 text-slate-500'
              }`}>
                {format(new Date(dose.scheduledTime), 'hh:mm aa')}
              </span>
              {hasOverlap && (
                <span className="flex items-center gap-1.5 px-2.5 py-1 bg-amber-50 text-amber-700 rounded-lg text-[10px] font-extrabold uppercase tracking-widest border border-amber-100 shadow-sm">
                  <Layers className="w-3 h-3" />
                  Concurrent
                </span>
              )}
            </div>
            <h3 className="text-xl font-bold text-slate-900 leading-tight mb-1">{med.name}</h3>
            <p className="text-[15px] font-semibold text-cyan-600 mb-2">{med.dosage}</p>
            <div className="flex items-center gap-2">
               <div className="w-6 h-6 rounded-lg bg-slate-100 flex items-center justify-center">
                  <Calendar className="w-3 h-3 text-slate-400" />
               </div>
               <p className="text-[13px] font-bold text-slate-400 uppercase tracking-wide">Rm {patient.room} • {patient.name}</p>
            </div>
          </div>
          {status !== 'Pending' && (
            <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-black uppercase tracking-[0.1em] ${
              status === 'Administered' ? 'bg-green-500 text-white shadow-lg shadow-green-200' : 'bg-rose-500 text-white shadow-lg shadow-rose-200'
            }`}>
              {status === 'Administered' ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
              {status}
            </div>
          )}
        </div>

        <div className="flex items-start gap-2.5 text-[11px] font-bold uppercase tracking-widest text-slate-500 bg-slate-50/80 p-3.5 rounded-xl border border-slate-100 mb-5 leading-relaxed">
          <Info className="w-4 h-4 text-cyan-500 flex-shrink-0" />
          <span>Instruction: <span className="text-slate-800">{med.foodInstruction}</span></span>
        </div>

        {status === 'Pending' && (
          <div className="grid grid-cols-2 gap-4 mt-2">
            <button
              onClick={() => logDose(med.id, patient.id, 'Administered', dose.scheduledTime)}
              className="flex items-center justify-center gap-2 py-3 bg-cyan-600 hover:bg-cyan-700 text-white rounded-xl font-bold transition-all shadow-lg shadow-cyan-100 hover:shadow-cyan-200 active:scale-[0.98] text-[13px] uppercase tracking-wider"
            >
              <CheckCircle2 className="w-5 h-5" />
              Confirm
            </button>
            <button
              onClick={() => logDose(med.id, patient.id, 'Missed', dose.scheduledTime)}
              className="flex items-center justify-center gap-2 py-3 bg-white hover:bg-rose-50 text-rose-600 border border-rose-100 rounded-xl font-bold transition-all hover:border-rose-200 active:scale-[0.98] text-[13px] uppercase tracking-wider"
            >
              <XCircle className="w-5 h-5" />
              Missed
            </button>
          </div>
        )}
      </div>
    );
  };

  const patient = patients.find(p => p.id === currentPatientId);
  const patientNotes = currentPatientId ? caregiverNotes.filter(n => n.patientId === currentPatientId).sort((a,b) => b.timestamp.localeCompare(a.timestamp)) : [];

  return (
    <div className="p-8 lg:p-12">
      <header className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 text-cyan-600 font-bold text-[11px] uppercase tracking-[0.2em] mb-2">
            <Calendar className="w-4 h-4" />
            {format(today, 'EEEE, MMMM do')}
          </div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight mb-2">Medication Rounds</h1>
          <p className="text-slate-500 text-lg font-medium">Administration workflow for <span className="text-slate-800 font-bold">{currentPatientId ? patient?.name : 'All Facility Residents'}</span></p>
        </div>
        {currentPatientId && patient && patient.allergies && patient.allergies.length > 0 && (
            <div className="flex items-center gap-2 text-[11px] font-black uppercase text-rose-700 bg-rose-100/50 px-5 py-2.5 rounded-2xl border border-rose-200 shadow-sm animate-pulse">
                <AlertCircle className="w-4 h-4" />
                Safety Alert: {patient.allergies.join(', ')}
            </div>
        )}
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredSchedule.length === 0 ? (
                <div className="col-span-full py-24 text-center bg-white border border-slate-200 rounded-3xl shadow-sm">
                    <div className="bg-slate-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
                      <Clock className="w-10 h-10 text-slate-300" />
                    </div>
                    <h3 className="text-2xl font-black text-slate-800 mb-2">No Active Rounds</h3>
                    <p className="text-slate-500 font-medium">All medications for this patient have been resolved or none are scheduled.</p>
                </div>
                ) : (
                filteredSchedule.map(dose => (
                    <MedicationCard key={dose.id} dose={dose} />
                ))
                )}
            </div>
        </div>

        {currentPatientId && (
            <div className="space-y-8">
                <section className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 uppercase tracking-[0.15em]">
                          <MessageSquare className="w-4 h-4 text-cyan-600" />
                          Caregiver Notes
                      </h3>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{patientNotes.length} Entries</span>
                    </div>
                    
                    <form onSubmit={handleAddNote} className="mb-8">
                        <div className="relative group">
                            <textarea 
                                required
                                value={noteText}
                                onChange={e => setNoteText(e.target.value)}
                                className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-[14px] focus:ring-4 focus:ring-cyan-500/10 focus:border-cyan-500 outline-none h-28 resize-none transition-all placeholder:text-slate-400" 
                                placeholder="Record behavior, refusal reasons, or mood observations..."
                            />
                            <button type="submit" className="absolute bottom-3 right-3 p-2 bg-cyan-600 text-white rounded-xl hover:bg-cyan-700 transition-all shadow-lg shadow-cyan-900/10 active:scale-90">
                                <Send className="w-5 h-5" />
                            </button>
                        </div>
                    </form>

                    <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                        {patientNotes.length === 0 ? (
                            <div className="py-12 text-center">
                              <p className="text-xs text-slate-400 font-medium italic">No observational notes logged yet.</p>
                            </div>
                        ) : (
                            patientNotes.map(note => (
                                <div key={note.id} className="p-4 bg-slate-50/50 border border-slate-100 rounded-2xl transition-all hover:bg-slate-50">
                                    <p className="text-[14px] text-slate-700 mb-3 leading-relaxed font-medium">{note.text}</p>
                                    <div className="flex justify-between items-center text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">
                                        <div className="flex items-center gap-1.5">
                                          <div className="w-1.5 h-1.5 rounded-full bg-cyan-500"></div>
                                          Nurse Jenkins
                                        </div>
                                        <span>{format(new Date(note.timestamp), 'MMM d, HH:mm')}</span>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </section>

                <div className="bg-[#0f172a] text-white p-6 rounded-3xl shadow-xl shadow-slate-200">
                    <div className="flex items-center gap-2 mb-3">
                      <ShieldCheck className="w-4 h-4 text-cyan-400" />
                      <p className="text-[11px] font-black uppercase tracking-[0.2em] text-cyan-400">Communication Policy</p>
                    </div>
                    <p className="text-xs leading-relaxed text-slate-400 font-medium">
                      Notes are essential for shift handover continuity. Avoid clinical diagnoses. Document subjective observations clearly for the attending clinician.
                    </p>
                </div>
            </div>
        )}
      </div>
    </div>
  );
};

// Re-importing AlertCircle locally if not in global scope or standard import
import { AlertCircle } from 'lucide-react';

export default Dashboard;
