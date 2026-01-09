
import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { 
  Patient, Medication, DoseLog, SideEffectReport, 
  ScheduledDose, DoseStatus, CaregiverNote, EmergencyContact, Caregiver, Notification
} from '../types';
import { MOCK_PATIENTS, MOCK_MEDICATIONS } from '../constants';
import { format, isBefore, isAfter, isEqual, parseISO, subMinutes } from 'date-fns';

interface CareContextType {
  patients: Patient[];
  medications: Medication[];
  doseLogs: DoseLog[];
  sideEffectReports: SideEffectReport[];
  caregiverNotes: CaregiverNote[];
  currentPatientId: string | null;
  setCurrentPatientId: (id: string | null) => void;
  // Caregiver Session
  caregiver: Caregiver | null;
  login: (c: Omit<Caregiver, 'id'>) => void;
  logout: () => void;
  // Voice & Visual Reminders
  voiceRemindersEnabled: boolean;
  setVoiceRemindersEnabled: (enabled: boolean) => void;
  notifications: Notification[];
  dismissNotification: (id: string) => void;
  // Actions
  addPatient: (patient: Omit<Patient, 'id'>) => void;
  updatePatient: (id: string, updates: Partial<Patient>) => void;
  addMedication: (med: Omit<Medication, 'id'>) => void;
  deleteMedication: (id: string) => void;
  updateMedicationStatus: (id: string, status: Medication['status']) => void;
  logDose: (medId: string, patientId: string, status: 'Administered' | 'Missed', scheduledTime: string, notes?: string) => void;
  reportSideEffect: (report: Omit<SideEffectReport, 'id' | 'caregiverId' | 'timestamp'>) => void;
  addCaregiverNote: (note: Omit<CaregiverNote, 'id' | 'caregiverId' | 'timestamp'>) => void;
  getDailySchedule: (date: Date) => ScheduledDose[];
}

const CareContext = createContext<CareContextType | undefined>(undefined);

export const CareProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [patients, setPatients] = useState<Patient[]>(() => {
    const saved = localStorage.getItem('medicare_patients');
    return saved ? JSON.parse(saved) : MOCK_PATIENTS;
  });
  const [medications, setMedications] = useState<Medication[]>(() => {
    const saved = localStorage.getItem('medicare_medications');
    return saved ? JSON.parse(saved) : MOCK_MEDICATIONS;
  });
  const [doseLogs, setDoseLogs] = useState<DoseLog[]>(() => {
    const saved = localStorage.getItem('medicare_doseLogs');
    return saved ? JSON.parse(saved) : [];
  });
  const [sideEffectReports, setSideEffectReports] = useState<SideEffectReport[]>(() => {
    const saved = localStorage.getItem('medicare_sideEffects');
    return saved ? JSON.parse(saved) : [];
  });
  const [caregiverNotes, setCaregiverNotes] = useState<CaregiverNote[]>(() => {
    const saved = localStorage.getItem('medicare_caregiverNotes');
    return saved ? JSON.parse(saved) : [];
  });
  const [caregiver, setCaregiver] = useState<Caregiver | null>(() => {
    const saved = localStorage.getItem('medicare_session');
    return saved ? JSON.parse(saved) : null;
  });
  const [currentPatientId, setCurrentPatientId] = useState<string | null>(null);
  
  // Notification States
  const [voiceRemindersEnabled, setVoiceRemindersEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem('medicare_voice_enabled');
    return saved !== null ? JSON.parse(saved) : true;
  });
  const [spokenDoseIds, setSpokenDoseIds] = useState<string[]>(() => {
    const saved = localStorage.getItem('medicare_spoken_ids');
    return saved ? JSON.parse(saved) : [];
  });
  const [notifications, setNotifications] = useState<Notification[]>([]);

  // Persistence
  useEffect(() => {
    localStorage.setItem('medicare_patients', JSON.stringify(patients));
  }, [patients]);
  useEffect(() => {
    localStorage.setItem('medicare_medications', JSON.stringify(medications));
  }, [medications]);
  useEffect(() => {
    localStorage.setItem('medicare_doseLogs', JSON.stringify(doseLogs));
  }, [doseLogs]);
  useEffect(() => {
    localStorage.setItem('medicare_sideEffects', JSON.stringify(sideEffectReports));
  }, [sideEffectReports]);
  useEffect(() => {
    localStorage.setItem('medicare_caregiverNotes', JSON.stringify(caregiverNotes));
  }, [caregiverNotes]);
  useEffect(() => {
    localStorage.setItem('medicare_voice_enabled', JSON.stringify(voiceRemindersEnabled));
  }, [voiceRemindersEnabled]);
  useEffect(() => {
    localStorage.setItem('medicare_spoken_ids', JSON.stringify(spokenDoseIds));
  }, [spokenDoseIds]);
  useEffect(() => {
    if (caregiver) {
      localStorage.setItem('medicare_session', JSON.stringify(caregiver));
    } else {
      localStorage.removeItem('medicare_session');
    }
  }, [caregiver]);

  const speakReminder = useCallback((text: string) => {
    if (!('speechSynthesis' in window)) return;
    if (window.speechSynthesis.speaking) return;
    
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.95;
    utterance.pitch = 1.0;
    window.speechSynthesis.speak(utterance);
  }, []);

  const dismissNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const getDailySchedule = useCallback((date: Date): ScheduledDose[] => {
    const schedule: ScheduledDose[] = [];
    medications.forEach(med => {
      if (med.status !== 'Active') return;
      
      med.timings.forEach(time => {
        const [hours, minutes] = time.split(':');
        const scheduledTimeDate = new Date(date);
        scheduledTimeDate.setHours(parseInt(hours), parseInt(minutes), 0, 0);
        const isoTime = scheduledTimeDate.toISOString();

        const log = doseLogs.find(l => 
          l.medicationId === med.id && 
          l.scheduledTime === isoTime
        );

        schedule.push({
          id: `${med.id}_${time}_${format(date, 'yyyy-MM-dd')}`,
          medicationId: med.id,
          patientId: med.patientId,
          scheduledTime: isoTime,
          status: (log?.status as DoseStatus) || 'Pending'
        });
      });
    });
    return schedule.sort((a, b) => a.scheduledTime.localeCompare(b.scheduledTime));
  }, [medications, doseLogs]);

  // Updated Medication Monitor Effect (Grouping Logic + Time Window Fix)
  useEffect(() => {
    if (!caregiver) return;

    const checkDoses = () => {
      const now = new Date();
      const fiveMinutesAgo = subMinutes(now, 5); // Define window
      const schedule = getDailySchedule(now);
      
      // 1. Find all doses that are due NOW or were due in the LAST 5 MINUTES
      // This prevents notifications for medications that were due hours ago from popping up on login
      const dueNewDoses = schedule.filter(dose => {
        const doseTime = parseISO(dose.scheduledTime);
        const isTimeMatch = (isBefore(doseTime, now) || isEqual(doseTime, now)) && isAfter(doseTime, fiveMinutesAgo);
        
        return dose.status === 'Pending' && 
               isTimeMatch &&
               !spokenDoseIds.includes(dose.id);
      });

      if (dueNewDoses.length === 0) return;

      // 2. Group these doses by patient name
      const uniqueDuePatientNames = Array.from(new Set(
        dueNewDoses.map(d => patients.find(p => p.id === d.patientId)?.name).filter(Boolean)
      )) as string[];

      if (uniqueDuePatientNames.length > 0) {
        // Create formatted names list: "X, Y and Z"
        let namesString = '';
        if (uniqueDuePatientNames.length === 1) {
          namesString = uniqueDuePatientNames[0];
        } else if (uniqueDuePatientNames.length === 2) {
          namesString = `${uniqueDuePatientNames[0]} and ${uniqueDuePatientNames[1]}`;
        } else {
          const allButLast = uniqueDuePatientNames.slice(0, -1).join(', ');
          const last = uniqueDuePatientNames[uniqueDuePatientNames.length - 1];
          namesString = `${allButLast} and ${last}`;
        }
        
        const message = `It's time for medication for ${namesString}.`;

        // 3. Trigger Voice
        if (voiceRemindersEnabled) {
          speakReminder(message);
        }

        // 4. Trigger Visual Pop-up (Single batch notification)
        const batchId = `batch_${Date.now()}`;
        const newNotification: Notification = {
          id: batchId,
          type: 'DoseReminder',
          title: 'Administration Time',
          message: message,
          patientName: uniqueDuePatientNames.length === 1 ? uniqueDuePatientNames[0] : 'Multiple Residents',
          room: 'Various',
          timestamp: new Date().toISOString()
        };
        
        setNotifications(prev => [newNotification, ...prev]);

        // 5. Mark all these dose IDs as spoken
        setSpokenDoseIds(prev => [...prev, ...dueNewDoses.map(d => d.id)]);
      }
    };

    const interval = setInterval(checkDoses, 10000); // Check every 10s
    checkDoses();

    return () => clearInterval(interval);
  }, [voiceRemindersEnabled, caregiver, getDailySchedule, spokenDoseIds, medications, patients, speakReminder]);

  const login = (c: Omit<Caregiver, 'id'>) => {
    setCaregiver({ ...c, id: `cg_${Date.now()}` });
  };

  const logout = () => {
    setCaregiver(null);
    setCurrentPatientId(null);
    setNotifications([]);
  };

  const addPatient = (patient: Omit<Patient, 'id'>) => {
    const id = `p_${Date.now()}`;
    const newPatient: Patient = { ...patient, id };
    setPatients(prev => [...prev, newPatient]);
    setCurrentPatientId(id);
  };

  const updatePatient = (id: string, updates: Partial<Patient>) => {
    setPatients(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
  };

  const addMedication = (med: Omit<Medication, 'id'>) => {
    const newMed: Medication = { ...med, id: `m_${Date.now()}` };
    setMedications(prev => [...prev, newMed]);
  };

  const deleteMedication = (id: string) => {
    setMedications(prev => prev.filter(m => m.id !== id));
  };

  const updateMedicationStatus = (id: string, status: Medication['status']) => {
    setMedications(prev => prev.map(m => m.id === id ? { ...m, status } : m));
  };

  const logDose = (medicationId: string, patientId: string, status: 'Administered' | 'Missed', scheduledTime: string, notes?: string) => {
    if (!caregiver) return;
    const log: DoseLog = {
      id: `log_${Date.now()}`,
      medicationId,
      patientId,
      caregiverId: caregiver.name,
      status,
      timestamp: new Date().toISOString(),
      scheduledTime,
      notes
    };
    setDoseLogs(prev => [...prev, log]);
  };

  const reportSideEffect = (report: Omit<SideEffectReport, 'id' | 'caregiverId' | 'timestamp'>) => {
    if (!caregiver) return;
    const newReport: SideEffectReport = {
      ...report,
      id: `se_${Date.now()}`,
      caregiverId: caregiver.name,
      timestamp: new Date().toISOString()
    };
    setSideEffectReports(prev => [...prev, newReport]);
  };

  const addCaregiverNote = (note: Omit<CaregiverNote, 'id' | 'caregiverId' | 'timestamp'>) => {
    if (!caregiver) return;
    const newNote: CaregiverNote = {
      ...note,
      id: `note_${Date.now()}`,
      caregiverId: caregiver.name,
      timestamp: new Date().toISOString()
    };
    setCaregiverNotes(prev => [...prev, newNote]);
  };

  const value = {
    patients,
    medications,
    doseLogs,
    sideEffectReports,
    caregiverNotes,
    currentPatientId,
    setCurrentPatientId,
    caregiver,
    login,
    logout,
    voiceRemindersEnabled,
    setVoiceRemindersEnabled,
    notifications,
    dismissNotification,
    addPatient,
    updatePatient,
    addMedication,
    deleteMedication,
    updateMedicationStatus,
    logDose,
    reportSideEffect,
    addCaregiverNote,
    getDailySchedule
  };

  return <CareContext.Provider value={value}>{children}</CareContext.Provider>;
};

export const useCare = () => {
  const context = useContext(CareContext);
  if (!context) throw new Error('useCare must be used within a CareProvider');
  return context;
};
