
import React, { useMemo } from 'react';
import { useCare } from '../context/CareContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { TrendingUp, CheckCircle, AlertCircle, Calendar } from 'lucide-react';

const Analytics: React.FC = () => {
  const { doseLogs, currentPatientId, patients } = useCare();

  const activePatient = patients.find(p => p.id === currentPatientId);

  const stats = useMemo(() => {
    // Filter logs by patient if a patient is selected
    const logs = currentPatientId ? doseLogs.filter(l => l.patientId === currentPatientId) : doseLogs;
    
    const administered = logs.filter(l => l.status === 'Administered').length;
    const missed = logs.filter(l => l.status === 'Missed').length;
    const totalCount = logs.length;
    
    // Adherence is calculated as (Administered / (Administered + Missed))
    const totalResolved = administered + missed;
    const adherenceRate = totalResolved > 0 ? Math.round((administered / totalResolved) * 100) : 100;

    return { administered, missed, adherenceRate, total: totalCount };
  }, [doseLogs, currentPatientId]);

  const chartData = [
    { name: 'Administered', value: stats.administered, color: '#10b981' },
    { name: 'Missed', value: stats.missed, color: '#ef4444' },
  ];

  const StatCard = ({ label, value, icon: Icon, color }: any) => (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex items-center gap-4">
      <div className={`w-12 h-12 rounded-full flex items-center justify-center ${color}`}>
        <Icon className="w-6 h-6" />
      </div>
      <div>
        <p className="text-sm font-semibold text-slate-500">{label}</p>
        <p className="text-2xl font-bold text-slate-900">{value}</p>
      </div>
    </div>
  );

  return (
    <div className="p-6">
      <header className="mb-8">
        <h1 className="text-2xl font-extrabold text-slate-900 mb-2">Performance Analytics</h1>
        <p className="text-slate-500">Adherence monitoring for {activePatient?.name || 'All Patients'}</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard 
          label="Adherence Rate" 
          value={`${stats.adherenceRate}%`} 
          icon={TrendingUp} 
          color="bg-blue-100 text-blue-600" 
        />
        <StatCard 
          label="Total Logs" 
          value={stats.total} 
          icon={Calendar} 
          color="bg-slate-100 text-slate-600" 
        />
        <StatCard 
          label="Completed" 
          value={stats.administered} 
          icon={CheckCircle} 
          color="bg-green-100 text-green-600" 
        />
        <StatCard 
          label="Missed" 
          value={stats.missed} 
          icon={AlertCircle} 
          color="bg-red-100 text-red-600" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-8 rounded-2xl shadow-sm border border-slate-200">
          <h2 className="text-lg font-bold mb-6">Historical Dose Resolution</h2>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontWeight: 600}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b'}} />
                <Tooltip 
                  cursor={{fill: '#f8fafc'}}
                  contentStyle={{borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
                />
                <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-slate-900 text-white p-8 rounded-2xl shadow-xl flex flex-col justify-between">
          <div>
            <h2 className="text-xl font-bold mb-4">Quality Goal</h2>
            <p className="text-slate-400 text-sm mb-6">Target threshold is 95% adherence within a 30-minute window of the scheduled time.</p>
            
            <div className="relative pt-1">
              <div className="flex mb-2 items-center justify-between">
                <div>
                  <span className="text-xs font-bold inline-block py-1 px-2 uppercase rounded-full bg-blue-600 text-white">
                    Adherence
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold inline-block text-blue-400">
                    {stats.adherenceRate}%
                  </span>
                </div>
              </div>
              <div className="overflow-hidden h-2 mb-4 text-xs flex rounded bg-slate-800">
                <div 
                  style={{ width: `${stats.adherenceRate}%` }} 
                  className={`shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center ${stats.adherenceRate > 90 ? 'bg-green-500' : 'bg-blue-500'}`}
                ></div>
              </div>
            </div>
          </div>

          <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700">
            <p className="text-xs font-bold uppercase text-slate-500 mb-2">Institutional Safety</p>
            <p className="text-[10px] leading-relaxed text-slate-400">
              Audit trails are stored locally and are immutable within the session context. Report persistent deviations to the facility administrator.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
