
import React, { useState, useEffect } from 'react';
import { useCare } from '../context/CareContext';
import { 
  ShieldAlert, AlertCircle, CheckCircle2, XCircle, 
  Phone, Clipboard, FileText, Loader2, Info, ChevronRight 
} from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { format } from 'date-fns';

type AssistantState = 'IDLE' | 'ASSESSING' | 'GUIDANCE' | 'SUMMARY';
type SeverityLevel = 'MONITOR' | 'URGENT' | 'CRITICAL';

const EmergencyAssistant: React.FC = () => {
  const { currentPatientId, patients, medications, doseLogs, sideEffectReports } = useCare();
  const [state, setState] = useState<AssistantState>('IDLE');
  const [severity, setSeverity] = useState<SeverityLevel>('MONITOR');
  const [summary, setSummary] = useState<string>('');
  const [loading, setLoading] = useState(false);
  
  // Triage state
  const [answers, setAnswers] = useState({
    conscious: true,
    breathing: true,
    severePain: false,
    bleeding: false,
    suddenConfusion: false
  });

  const patient = patients.find(p => p.id === currentPatientId);

  const resetAssistant = () => {
    setState('IDLE');
    setSeverity('MONITOR');
    setSummary('');
    setAnswers({
      conscious: true,
      breathing: true,
      severePain: false,
      bleeding: false,
      suddenConfusion: false
    });
  };

  const handleTriage = () => {
    if (!answers.conscious || !answers.breathing) {
      setSeverity('CRITICAL');
    } else if (answers.severePain || answers.bleeding || answers.suddenConfusion) {
      setSeverity('URGENT');
    } else {
      setSeverity('MONITOR');
    }
    setState('GUIDANCE');
  };

  const generateClinicianSummary = async () => {
    if (!patient) return;
    setLoading(true);
    
    const todayLogs = doseLogs.filter(l => 
      l.patientId === patient.id && 
      new Date(l.timestamp).toDateString() === new Date().toDateString()
    );
    
    const recentSideEffects = sideEffectReports.filter(r => r.patientId === patient.id).slice(0, 3);
    
    const contextData = {
      patientName: patient.name,
      room: patient.room,
      allergies: patient.allergies || [],
      medsTakenToday: todayLogs.map(l => {
        const med = medications.find(m => m.id === l.medicationId);
        return `${med?.name} (${med?.dosage}) at ${format(new Date(l.timestamp), 'HH:mm')}`;
      }),
      triage: answers,
      recentObservations: recentSideEffects.map(r => r.symptom)
    };

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `
        ROLE: Senior Medical Systems Assistant.
        TASK: Generate a concice SITUATION SUMMARY for an arriving clinician.
        PATIENT DATA: ${JSON.stringify(contextData)}
        
        RULES:
        1. DO NOT DIAGNOSE.
        2. DO NOT SUGGEST TREATMENTS.
        3. Use bullet points.
        4. Focus on facts: Name, Room, Last meds administered, Current physical status from triage.
        5. Use clear, medical handover language.
        6. Keep it under 150 words.
        
        MANDATORY DISCLAIMER (Must be at bottom): "I am not a medical professional. This guidance supports caregivers until a clinician arrives."
      `;

      const result = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt
      });

      setSummary(result.text || 'Unable to generate summary at this time.');
      setState('SUMMARY');
    } catch (error) {
      console.error("AI Error:", error);
      setSummary("Error generating clinical summary. Please refer to manual logs.");
      setState('SUMMARY');
    } finally {
      setLoading(false);
    }
  };

  if (!currentPatientId || !patient) {
    return (
      <div className="p-24 text-center">
        <div className="bg-slate-100 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner">
          <ShieldAlert className="w-10 h-10 text-slate-300" />
        </div>
        <h2 className="text-3xl font-black text-slate-800 mb-3 tracking-tight">Support Context Required</h2>
        <p className="text-slate-500 text-lg font-medium max-w-md mx-auto leading-relaxed">Select a resident profile to activate emergency triage support and clinician briefing tools.</p>
      </div>
    );
  }

  return (
    <div className="p-8 lg:p-12 max-w-4xl mx-auto">
      <header className="mb-10 flex items-center justify-between border-b border-slate-200 pb-8">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight mb-2">Emergency Support</h1>
          <p className="text-lg text-slate-500 font-medium">Assistant active for <span className="text-slate-800 font-bold">{patient.name}</span></p>
        </div>
        <button 
          onClick={resetAssistant}
          className="bg-slate-100 hover:bg-slate-200 text-slate-600 px-6 py-2 rounded-xl font-bold text-sm transition-all uppercase tracking-widest border border-slate-200"
        >
          Reset Session
        </button>
      </header>

      {state === 'IDLE' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 animate-in fade-in duration-300">
          <button 
            onClick={() => setState('ASSESSING')}
            className="p-10 bg-white border border-rose-100 rounded-[2.5rem] shadow-xl shadow-rose-900/5 hover:border-rose-400 transition-all text-left group"
          >
            <div className="bg-rose-100 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <ShieldAlert className="w-8 h-8 text-rose-600" />
            </div>
            <h3 className="text-2xl font-black text-slate-800 mb-2">New Situation Triage</h3>
            <p className="text-slate-500 font-medium leading-relaxed mb-6">Start a structured assessment of the patient's current physical state to determine urgency.</p>
            <span className="flex items-center gap-2 text-rose-600 font-bold uppercase tracking-widest text-xs">
              Start Assessment <ChevronRight className="w-4 h-4" />
            </span>
          </button>

          <button 
            onClick={generateClinicianSummary}
            className="p-10 bg-white border border-cyan-100 rounded-[2.5rem] shadow-xl shadow-cyan-900/5 hover:border-cyan-400 transition-all text-left group"
          >
            <div className="bg-cyan-100 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <Clipboard className="w-8 h-8 text-cyan-600" />
            </div>
            <h3 className="text-2xl font-black text-slate-800 mb-2">Clinician Briefing</h3>
            <p className="text-slate-500 font-medium leading-relaxed mb-6">Generate an immediate summary of allergies, medications, and recent history for arriving clinicians.</p>
            <span className="flex items-center gap-2 text-cyan-600 font-bold uppercase tracking-widest text-xs">
              Generate Briefing <ChevronRight className="w-4 h-4" />
            </span>
          </button>
        </div>
      )}

      {state === 'ASSESSING' && (
        <div className="bg-white p-10 rounded-[2.5rem] shadow-sm border border-slate-200 animate-in slide-in-from-bottom-4 duration-300">
          <h2 className="text-2xl font-black text-slate-800 mb-8 flex items-center gap-3">
            <ShieldAlert className="text-rose-600 w-7 h-7" />
            Situation Triage
          </h2>
          
          <div className="space-y-6 mb-10">
            {[
              { id: 'conscious', label: 'Is the patient conscious?' },
              { id: 'breathing', label: 'Is the patient breathing normally?' },
              { id: 'severePain', label: 'Is the patient in severe pain?' },
              { id: 'bleeding', label: 'Is there active bleeding?' },
              { id: 'suddenConfusion', label: 'Sudden onset of confusion or paralysis?' },
            ].map(q => (
              <div key={q.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                <span className="font-bold text-slate-700">{q.label}</span>
                <div className="flex gap-2">
                  <button 
                    onClick={() => setAnswers({...answers, [q.id]: true})}
                    className={`px-6 py-2 rounded-xl font-bold transition-all ${answers[q.id as keyof typeof answers] ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-200' : 'bg-white text-slate-400 border border-slate-200'}`}
                  >
                    YES
                  </button>
                  <button 
                    onClick={() => setAnswers({...answers, [q.id]: false})}
                    className={`px-6 py-2 rounded-xl font-bold transition-all ${!answers[q.id as keyof typeof answers] ? 'bg-rose-600 text-white shadow-lg shadow-rose-200' : 'bg-white text-slate-400 border border-slate-200'}`}
                  >
                    NO
                  </button>
                </div>
              </div>
            ))}
          </div>

          <button 
            onClick={handleTriage}
            className="w-full bg-slate-900 text-white font-black py-5 rounded-2xl hover:bg-slate-800 transition-all uppercase tracking-[0.2em] shadow-xl"
          >
            Complete Triage
          </button>
        </div>
      )}

      {state === 'GUIDANCE' && (
        <div className="space-y-8 animate-in zoom-in-95 duration-300">
          <div className={`p-8 rounded-[2.5rem] border-4 ${
            severity === 'CRITICAL' ? 'bg-rose-50 border-rose-600' : 
            severity === 'URGENT' ? 'bg-amber-50 border-amber-500' : 
            'bg-cyan-50 border-cyan-500'
          }`}>
            <div className="flex items-start gap-6">
              <div className={`w-16 h-16 rounded-2xl flex items-center justify-center shrink-0 ${
                severity === 'CRITICAL' ? 'bg-rose-600' : 
                severity === 'URGENT' ? 'bg-amber-500' : 
                'bg-cyan-500'
              }`}>
                <ShieldAlert className="w-8 h-8 text-white" />
              </div>
              <div>
                <p className="text-[11px] font-black uppercase tracking-[0.3em] opacity-60 mb-1">Severity Classification</p>
                <h2 className="text-3xl font-black mb-4 uppercase tracking-tighter">
                  {severity === 'CRITICAL' ? 'Critical Exception' : 
                   severity === 'URGENT' ? 'Urgent Situation' : 
                   'Monitor Situation'}
                </h2>
                
                <div className="space-y-3">
                  {severity === 'CRITICAL' && (
                    <p className="bg-rose-600 text-white px-4 py-2 rounded-xl font-black text-sm uppercase tracking-widest animate-pulse inline-block">
                      Call 911 / Code Blue Immediately
                    </p>
                  )}
                  {severity === 'URGENT' && (
                    <p className="bg-amber-500 text-white px-4 py-2 rounded-xl font-black text-sm uppercase tracking-widest inline-block">
                      Notify Supervising Nurse / Shift Lead
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white p-10 rounded-[2.5rem] shadow-sm border border-slate-200">
            <h3 className="text-lg font-black text-slate-800 mb-6 uppercase tracking-widest flex items-center gap-2">
              <Info className="text-cyan-500 w-5 h-5" />
              Procedural Guidance
            </h3>
            <ul className="space-y-4">
              {[
                { cond: true, text: "Ensure patient is in a safe, flat position." },
                { cond: true, text: "Do NOT administer food, fluids, or oral medications." },
                { cond: true, text: "Stay with the patient until the clinician arrives." },
                { cond: severity === 'CRITICAL', text: "Prepare facility entrance for emergency services." },
                { cond: severity === 'URGENT', text: "Record current vitals if safe to do so." },
              ].filter(i => i.cond).map((item, idx) => (
                <li key={idx} className="flex gap-4 items-start bg-slate-50 p-4 rounded-2xl border border-slate-100">
                  <div className="w-6 h-6 rounded-full bg-cyan-100 text-cyan-700 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">{idx + 1}</div>
                  <p className="text-[15px] font-semibold text-slate-700 leading-relaxed">{item.text}</p>
                </li>
              ))}
            </ul>

            <div className="mt-10 flex flex-col md:flex-row gap-4">
              <button 
                onClick={generateClinicianSummary}
                className="flex-1 bg-cyan-600 text-white font-black py-5 rounded-2xl hover:bg-cyan-700 transition-all uppercase tracking-widest shadow-xl shadow-cyan-100 flex items-center justify-center gap-2"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <FileText className="w-5 h-5" />}
                Generate Situation Briefing
              </button>
              
              <div className="flex-1">
                {patient.emergencyContacts.length > 0 ? (
                  <a 
                    href={`tel:${patient.emergencyContacts[0].phoneNumber}`}
                    className="w-full bg-rose-600 text-white font-black py-5 rounded-2xl hover:bg-rose-700 transition-all uppercase tracking-widest shadow-xl shadow-rose-100 flex items-center justify-center gap-2"
                  >
                    <Phone className="w-5 h-5" />
                    Call Contact: {patient.emergencyContacts[0].name}
                  </a>
                ) : (
                  <div className="bg-slate-100 text-slate-400 font-bold py-5 rounded-2xl border border-slate-200 text-center uppercase tracking-widest text-xs">
                    No Contacts Registered
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="p-6 bg-slate-900 text-slate-400 rounded-3xl text-center">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] leading-relaxed">
              I am not a medical professional. This guidance supports caregivers until a clinician arrives.
            </p>
          </div>
        </div>
      )}

      {state === 'SUMMARY' && (
        <div className="bg-white p-10 rounded-[2.5rem] shadow-sm border border-slate-200 animate-in slide-in-from-bottom-4 duration-300">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-black text-slate-800 flex items-center gap-3">
              <FileText className="text-cyan-600 w-7 h-7" />
              Clinician Handover Summary
            </h2>
            <button 
              onClick={() => {
                const text = summary;
                navigator.clipboard.writeText(text);
              }}
              className="text-cyan-600 font-bold text-xs uppercase tracking-widest hover:text-cyan-700"
            >
              Copy to Clipboard
            </button>
          </div>

          <div className="bg-slate-50 p-8 rounded-[2rem] border border-slate-200 mb-8 whitespace-pre-wrap leading-relaxed text-slate-700 font-medium">
            {summary}
          </div>

          <div className="flex flex-col gap-4">
            <button 
              onClick={resetAssistant}
              className="w-full bg-slate-900 text-white font-black py-5 rounded-2xl hover:bg-slate-800 transition-all uppercase tracking-widest shadow-xl"
            >
              Finish Assistance
            </button>
            <p className="text-[10px] text-center text-slate-400 font-bold uppercase tracking-widest">
              Generated at {format(new Date(), 'HH:mm')} for institutional record.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmergencyAssistant;
