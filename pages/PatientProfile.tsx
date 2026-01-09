
import React, { useState } from 'react';
import { useCare } from '../context/CareContext';
import { User, Phone, Plus, Trash2, ShieldAlert, Heart, UserPlus, Info } from 'lucide-react';
import { AlertCircle } from 'lucide-react';

const PatientProfile: React.FC = () => {
  const { currentPatientId, patients, updatePatient } = useCare();
  const [showContactForm, setShowContactForm] = useState(false);
  const [newContact, setNewContact] = useState({ name: '', role: 'Doctor', phoneNumber: '' });

  const patient = patients.find(p => p.id === currentPatientId);

  if (!patient) {
    return (
      <div className="p-12 text-center text-slate-400">
        <User className="w-16 h-16 mx-auto mb-4 opacity-20" />
        <p>Please select a patient to view their profile and contacts.</p>
      </div>
    );
  }

  const handleAddContact = (e: React.FormEvent) => {
    e.preventDefault();
    const contact = { ...newContact, id: `ec_${Date.now()}` };
    updatePatient(patient.id, {
      emergencyContacts: [...patient.emergencyContacts, contact]
    });
    setNewContact({ name: '', role: 'Doctor', phoneNumber: '' });
    setShowContactForm(false);
  };

  const handleDeleteContact = (id: string) => {
    updatePatient(patient.id, {
      emergencyContacts: patient.emergencyContacts.filter(c => c.id !== id)
    });
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <header className="flex flex-col md:flex-row gap-6 items-center mb-8 bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
        <div className="w-24 h-24 rounded-2xl bg-slate-100 overflow-hidden ring-4 ring-slate-50">
          <img src={patient.photoUrl} alt={patient.name} className="w-full h-full object-cover" />
        </div>
        <div className="flex-1 text-center md:text-left">
          <h1 className="text-3xl font-extrabold text-slate-900 mb-1">{patient.name}</h1>
          <div className="flex flex-wrap justify-center md:justify-start gap-3">
            <span className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-sm font-bold border border-blue-100">
              Room {patient.room}
            </span>
            {patient.age && (
              <span className="bg-slate-50 text-slate-600 px-3 py-1 rounded-full text-sm font-bold border border-slate-100">
                {patient.age} Years Old
              </span>
            )}
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <section className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2 text-slate-800">
              <ShieldAlert className="text-red-500 w-5 h-5" />
              Critical Alerts & Allergies
            </h2>
            <div className="flex flex-wrap gap-2">
              {patient.allergies?.length ? patient.allergies.map(allergy => (
                <span key={allergy} className="bg-red-50 text-red-700 px-3 py-1 rounded-lg text-sm font-bold border border-red-100 uppercase tracking-wide">
                  {allergy}
                </span>
              )) : (
                <span className="text-slate-400 text-sm italic">No known allergies reported.</span>
              )}
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2 text-slate-800">
              <Heart className="text-pink-500 w-5 h-5" />
              Medical Conditions
            </h2>
            <div className="flex flex-wrap gap-2">
              {patient.medicalConditions.map(condition => (
                <span key={condition} className="bg-slate-100 text-slate-700 px-3 py-1 rounded-lg text-sm font-medium">
                  {condition}
                </span>
              ))}
            </div>
          </div>
        </section>

        <section className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-bold flex items-center gap-2 text-slate-800">
                <Phone className="text-blue-500 w-5 h-5" />
                Emergency Contacts
              </h2>
              <button onClick={() => setShowContactForm(true)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-full transition-colors">
                <Plus className="w-5 h-5" />
              </button>
            </div>

            {showContactForm && (
              <form onSubmit={handleAddContact} className="mb-6 p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                <input required placeholder="Contact Name" className="w-full p-2 border rounded-lg text-sm" value={newContact.name} onChange={e => setNewContact({...newContact, name: e.target.value})} />
                <select className="w-full p-2 border rounded-lg text-sm" value={newContact.role} onChange={e => setNewContact({...newContact, role: e.target.value})}>
                  <option value="Doctor">Primary Doctor</option>
                  <option value="Supervisor">Facility Supervisor</option>
                  <option value="Family">Family Member</option>
                </select>
                <input required placeholder="Phone Number" className="w-full p-2 border rounded-lg text-sm" value={newContact.phoneNumber} onChange={e => setNewContact({...newContact, phoneNumber: e.target.value})} />
                <div className="flex gap-2">
                  <button type="submit" className="flex-1 bg-blue-600 text-white py-2 rounded-lg text-sm font-bold">Save</button>
                  <button type="button" onClick={() => setShowContactForm(false)} className="flex-1 bg-slate-200 text-slate-700 py-2 rounded-lg text-sm font-bold">Cancel</button>
                </div>
              </form>
            )}

            <div className="space-y-3">
              {patient.emergencyContacts.length === 0 ? (
                <p className="text-slate-400 text-sm italic py-4 text-center">No emergency contacts registered.</p>
              ) : (
                patient.emergencyContacts.map(contact => (
                  <div key={contact.id} className="flex items-center justify-between p-3 border border-slate-100 rounded-xl hover:bg-slate-50 transition-colors">
                    <div className="min-w-0">
                      <p className="font-bold text-slate-900 truncate">{contact.name}</p>
                      <p className="text-[10px] font-bold text-blue-600 uppercase tracking-wider">{contact.role}</p>
                      <p className="text-sm text-slate-500 font-medium">{contact.phoneNumber}</p>
                    </div>
                    <div className="flex gap-1">
                      <a href={`tel:${contact.phoneNumber}`} className="p-2 text-green-600 hover:bg-green-100 rounded-full transition-colors">
                        <Phone className="w-4 h-4" />
                      </a>
                      <button onClick={() => handleDeleteContact(contact.id)} className="p-2 text-red-400 hover:text-red-600 rounded-full transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="bg-amber-50 p-4 rounded-xl border border-amber-200 flex gap-3 text-amber-800">
            <Info className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <p className="text-xs leading-relaxed">
              <strong>Institutional Protocol:</strong> Emergency contacts are used for escalation by shift leads. Individual caregivers should refer to the internal emergency code system for urgent medical events.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
};

export default PatientProfile;
