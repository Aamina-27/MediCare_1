
import React from 'react';
import { useCare } from '../context/CareContext';
import { Pill, X, Clock, User, Home, Bell } from 'lucide-react';
import { format } from 'date-fns';

const NotificationStack: React.FC = () => {
  const { notifications, dismissNotification } = useCare();

  if (notifications.length === 0) return null;

  return (
    <div className="fixed top-24 right-6 z-[100] flex flex-col gap-4 w-full max-w-sm pointer-events-none">
      {notifications.map((n) => (
        <div 
          key={n.id} 
          className="bg-white border-2 border-cyan-500 rounded-[2rem] shadow-2xl shadow-cyan-900/20 p-6 pointer-events-auto animate-in slide-in-from-right-10 fade-in duration-300 relative group"
        >
          <div className="flex items-start gap-4">
            <div className="bg-cyan-600 w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-lg shadow-cyan-200">
              <Pill className="text-white w-6 h-6" />
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-black uppercase tracking-[0.2em] text-cyan-600 flex items-center gap-1.5">
                  <Bell className="w-3 h-3 animate-bounce" />
                  Scheduled Round
                </span>
                <span className="text-[10px] font-bold text-slate-400">
                  {format(new Date(n.timestamp), 'HH:mm')}
                </span>
              </div>
              
              <h4 className="text-lg font-black text-slate-900 leading-tight mb-2">
                {n.message}
              </h4>
              
              {/* Only show badges if not a "Multiple" summary message to keep it clean */}
              {!n.message.includes(' and ') && !n.message.includes(',') && (
                <div className="grid grid-cols-2 gap-2 mt-3">
                  <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-100">
                    <User className="w-3 h-3 text-slate-400" />
                    <span className="text-[11px] font-bold text-slate-600 truncate">{n.patientName}</span>
                  </div>
                  <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-100">
                    <Home className="w-3 h-3 text-slate-400" />
                    <span className="text-[11px] font-bold text-slate-600 truncate">Rm {n.room}</span>
                  </div>
                </div>
              )}
            </div>

            <button 
              onClick={() => dismissNotification(n.id)}
              className="absolute -top-2 -right-2 bg-[#0f172a] text-white p-1.5 rounded-full shadow-xl hover:scale-110 transition-transform"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          
          <div className="absolute bottom-0 left-0 h-1 bg-cyan-600 rounded-b-[2rem] animate-[shrink_30s_linear_forwards]" style={{ width: '100%' }}></div>
        </div>
      ))}
      <style>{`
        @keyframes shrink {
          from { width: 100%; }
          to { width: 0%; }
        }
      `}</style>
    </div>
  );
};

export default NotificationStack;
