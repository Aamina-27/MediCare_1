
export type Severity = 'Mild' | 'Monitor' | 'Concerning' | 'Urgent';

export type DoseStatus = 'Administered' | 'Missed' | 'Pending';

export type ShiftType = 'Morning' | 'Evening' | 'Night';

export interface Notification {
  id: string;
  type: 'DoseReminder';
  title: string;
  message: string;
  patientName: string;
  room: string;
  timestamp: string;
}

export interface EmergencyContact {
  id: string;
  name: string;
  role: string; // Doctor / Supervisor / Facility Emergency
  phoneNumber: string;
}

export interface Patient {
  id: string;
  name: string;
  room: string;
  dateOfBirth: string;
  age?: number;
  allergies?: string[];
  medicalConditions: string[];
  photoUrl: string;
  emergencyContacts: EmergencyContact[];
}

export interface Medication {
  id: string;
  patientId: string;
  name: string;
  dosage: string;
  frequency: 'Daily' | 'Twice Daily' | 'Three Times Daily' | 'Weekly';
  timings: string[]; // e.g., ["08:00", "20:00"]
  foodInstruction: 'With Food' | 'Empty Stomach' | 'Before Food' | 'After Food' | 'None';
  startDate: string;
  endDate?: string;
  status: 'Active' | 'Paused' | 'Discontinued';
}

export interface ScheduledDose {
  id: string; // generated as medicationId_time_date
  medicationId: string;
  patientId: string;
  scheduledTime: string; // ISO string
  status: DoseStatus; // Derived from DoseLog
}

export interface DoseLog {
  id: string;
  medicationId: string;
  patientId: string;
  caregiverId: string;
  status: 'Administered' | 'Missed';
  timestamp: string; // ISO string
  notes?: string;
  scheduledTime: string; // To match exactly with a scheduled slot
}

export interface SideEffectReport {
  id: string;
  patientId: string;
  caregiverId: string;
  symptom: string;
  severity: Severity;
  timestamp: string;
  caregiverNotes: string;
}

export interface CaregiverNote {
  id: string;
  patientId: string;
  caregiverId: string;
  text: string;
  timestamp: string;
  linkedEventId?: string; // Optional link to a dose or side-effect
}

export interface Caregiver {
  id: string;
  name: string;
  role: 'Nurse' | 'Senior Caregiver' | 'Caregiver';
  shift: ShiftType;
}
