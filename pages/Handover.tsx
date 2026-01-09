
import React, { useMemo } from 'react';
import { useCare } from '../context/CareContext';
import { ClipboardList, AlertTriangle, CheckCircle, Clock, User } from 'lucide-react';
import { format, subHours, isAfter } from 'date-fns';

const Handover: React.FC = () => {
  const { doseLogs, sideEffectReports, patients, medications } = useCare();

  const shiftStart = subHours(new Date(), 8); // Assume 8-hour shift

  const shiftStats = useMemo(() => {
    const shiftLogs = doseLogs.filter(l => isAfter(new Date(l.timestamp), shiftStart));
    const shiftAlerts = sideEffectReports.filter(r => isAfter(new Date(r.timestamp), shiftStart));
    
    const missed = shiftLogs.filter(l => l.status === 'Missed');
    const urgentAlerts = shiftAlerts.filter(r => r.severity === 'Urgent' || r.severity === 'Concerning');

    const patientsImpacted = new Set([
        ...missed.map(l => l.patientId),
        ...urgentAlerts.map(r => r.patientId)
    ]);

    return { 
        missedCount: missed.length, 
        urgentCount: urgentAlerts.length, 
        shiftLogs, 
        missed, 
        urgentAlerts,
        patientsImpacted: Array.from(patientsImpacted)
    };
  }, [doseLogs, sideEffectReports, shiftStart]);

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <header className="mb-8 flex justify-between items-end border-b border-slate-200 pb-6">
        <div>
          <h1 className="text-2xl font-black text-slate-900 mb-1">Shift Handover Summary</h1>
          <p className="text-slate-500 font-medium">Reporting window: {format(shiftStart, 'MMM d, HH:mm')} - Present</p>
        </div>
        <div className="bg-slate-100 px-4 py-2 rounded-lg text-xs font-bold text-slate-600 uppercase tracking-widest border border-slate-200">
          Institutional Report
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <section>
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2 text-red-600">
              <AlertTriangle className="w-5 h-5" />
              Critical Events & Missed Doses
            </h2>
            <div className="space-y-3">
              {shiftStats.missed.length === 0 && shiftStats.urgentAlerts.length === 0 ? (
                <div className="bg-green-50 border border-green-100 p-6 rounded-2xl text-center text-green-700">
                    <CheckCircle className="w-10 h-10 mx-auto mb-2 opacity-50" />
                    <p className="font-bold">No critical exceptions recorded this shift.</p>
                </div>
              ) : (
                <>
                  {shiftStats.missed.map(log => {
                    const patient = patients.find(p => p.id === log.patientId);
                    const med = medications.find(m => m.id === log.medicationId);
                    return (
                      <div key={log.id} className="bg-white p-4 rounded-xl border-l-4 border-l-red-500 shadow-sm border border-slate-200">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Missed Medication</p>
                            <h4 className="font-bold text-slate-900">{med?.name} ({med?.dosage})</h4>
                            <p className="text-sm text-slate-600">Patient: {patient?.name} (Room {patient?.room})</p>
                          </div>
                          <span className="text-xs font-bold text-slate-400">{format(new Date(log.timestamp), 'HH:mm')}</span>
                        </div>
                      </div>
                    );
                  })}
                  {shiftStats.urgentAlerts.map(alert => {
                    const patient = patients.find(p => p.id === alert.patientId);
                    return (
                      <div key={alert.id} className="bg-white p-4 rounded-xl border-l-4 border-l-amber-500 shadow-sm border border-slate-200">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="text-[10px] font-bold text-amber-600 uppercase tracking-wider mb-1">{alert.severity} Side Effect</p>
                            <h4 className="font-bold text-slate-900">{alert.symptom}</h4>
                            <p className="text-sm text-slate-600">Patient: {patient?.name}</p>
                            <p className="text-xs text-slate-400 mt-2 italic">"{alert.caregiverNotes}"</p>
                          </div>
                          <span className="text-xs font-bold text-slate-400">{format(new Date(alert.timestamp), 'HH:mm')}</span>
                        </div>
                      </div>
                    );
                  })}
                </>
              )}
            </div>
          </section>

          <section>
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2 text-slate-800">
              <Clock className="w-5 h-5 text-blue-500" />
              Full Shift Log (Recent)
            </h2>
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-slate-50 border-b border-slate-200">
                        <tr>
                            <th className="px-4 py-3 text-[10px] font-black text-slate-500 uppercase tracking-widest">Time</th>
                            <th className="px-4 py-3 text-[10px] font-black text-slate-500 uppercase tracking-widest">Patient</th>
                            <th className="px-4 py-3 text-[10px] font-black text-slate-500 uppercase tracking-widest">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {shiftStats.shiftLogs.map(log => {
                            const p = patients.find(pat => pat.id === log.patientId);
                            const m = medications.find(med => med.id === log.medicationId);
                            return (
                                <tr key={log.id} className="text-sm">
                                    <td className="px-4 py-3 text-slate-400 font-mono">{format(new Date(log.timestamp), 'HH:mm')}</td>
                                    <td className="px-4 py-3 font-semibold text-slate-800">{p?.name}</td>
                                    <td className="px-4 py-3">
                                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${log.status === 'Administered' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                            {m?.name} - {log.status}
                                        </span>
                                    </td>
                                </tr>
                            )
                        })}
                    </tbody>
                </table>
            </div>
          </section>
        </div>

        <div className="space-y-8">
            <div className="bg-slate-900 text-white p-6 rounded-2xl shadow-xl">
                <h3 className="text-sm font-bold text-slate-500 uppercase tracking-widest mb-4">Handover Focus List</h3>
                <p className="text-xs text-slate-400 mb-6 italic">The following patients had clinical exceptions this shift and require priority review during the handover brief.</p>
                <div className="space-y-4">
                    {shiftStats.patientsImpacted.length === 0 ? (
                        <p className="text-sm text-center py-4 text-slate-600">Clear handback status.</p>
                    ) : (
                        shiftStats.patientsImpacted.map(id => {
                            const p = patients.find(pat => pat.id === id);
                            return (
                                <div key={id} className="flex items-center gap-3 bg-slate-800 p-3 rounded-xl border border-slate-700">
                                    <User className="w-5 h-5 text-blue-400" />
                                    <div>
                                        <p className="font-bold text-sm">{p?.name}</p>
                                        <p className="text-[10px] text-slate-500">Room {p?.room}</p>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            </div>

            <div className="bg-amber-50 p-6 rounded-2xl border border-amber-200">
                <h3 className="font-bold text-amber-900 text-sm mb-2 flex items-center gap-2">
                    <ClipboardList className="w-4 h-4" />
                    Shift Completion Checklist
                </h3>
                <ul className="space-y-2">
                    {['Audit all digital logs', 'Confirm controlled substances count', 'Check emergency equipment state', 'Brief oncoming caregiver'].map(item => (
                        <li key={item} className="flex items-center gap-2 text-xs text-amber-800 font-medium">
                            <div className="w-3 h-3 rounded border border-amber-400 flex-shrink-0" />
                            {item}
                        </li>
                    ))}
                </ul>
            </div>
        </div>
      </div>
    </div>
  );
};

export default Handover;
