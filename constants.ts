
import { Patient, Medication } from './types';

export const MOCK_PATIENTS: Patient[] = [
  {
    id: 'p_001',
    name: 'Robert Miller',
    room: '204-A',
    dateOfBirth: '1945-05-12',
    medicalConditions: ['Hypertension', 'Type 2 Diabetes'],
    allergies: ['Penicillin'],
    photoUrl: 'https://picsum.photos/seed/robert/200/200',
    emergencyContacts: [
      { id: 'ec_1', name: 'Dr. Gregory House', role: 'Doctor', phoneNumber: '555-0199' },
      { id: 'ec_2', name: 'Martha Miller', role: 'Supervisor', phoneNumber: '555-0123' }
    ]
  },
  {
    id: 'p_002',
    name: 'Alice Thompson',
    room: '102-B',
    dateOfBirth: '1938-11-20',
    medicalConditions: ['Arthritis', 'Mild Cognitive Impairment'],
    photoUrl: 'https://picsum.photos/seed/alice/200/200',
    emergencyContacts: [
      { id: 'ec_3', name: 'Facility Emergency Line', role: 'Facility Emergency', phoneNumber: '911-FAC' }
    ]
  },
  {
    id: 'p_003',
    name: 'James Wilson',
    room: '305-C',
    dateOfBirth: '1952-02-28',
    medicalConditions: ['Post-Op Recovery', 'Atrial Fibrillation'],
    allergies: ['Peanuts'],
    photoUrl: 'https://picsum.photos/seed/james/200/200',
    emergencyContacts: []
  }
];

export const MOCK_MEDICATIONS: Medication[] = [
  {
    id: 'm_001',
    patientId: 'p_001',
    name: 'Lisinopril',
    dosage: '10mg',
    frequency: 'Daily',
    timings: ['08:00'],
    foodInstruction: 'Empty Stomach',
    startDate: '2024-01-01',
    status: 'Active'
  },
  {
    id: 'm_002',
    patientId: 'p_001',
    name: 'Metformin',
    dosage: '500mg',
    frequency: 'Twice Daily',
    timings: ['08:00', '18:00'],
    foodInstruction: 'With Food',
    startDate: '2024-01-01',
    status: 'Active'
  },
  {
    id: 'm_003',
    patientId: 'p_002',
    name: 'Aricept',
    dosage: '5mg',
    frequency: 'Daily',
    timings: ['20:00'],
    foodInstruction: 'None',
    startDate: '2024-02-15',
    status: 'Active'
  }
];

export const SIDE_EFFECT_TRIAGE_INFO = {
  Mild: {
    label: 'Mild (Normal)',
    action: 'Note in chart and continue observation.',
    description: 'Minor variations that do not affect daily functioning significantly.'
  },
  Monitor: {
    label: 'Monitor (New)',
    action: 'Increase frequency of checks every 4 hours.',
    description: 'A new symptom or a persistent mild symptom that warrants closer attention.'
  },
  Concerning: {
    label: 'Concerning (Notify)',
    action: 'Notify the supervising physician within 2 hours.',
    description: 'Symptom interfering with daily activities or causing moderate distress.'
  },
  Urgent: {
    label: 'Urgent (Action)',
    action: 'IMMEDIATE medical escalation required. Call 911 or internal emergency code.',
    description: 'Severe symptoms: Difficulty breathing, sudden confusion, chest pain, or severe allergic reaction.'
  }
};
