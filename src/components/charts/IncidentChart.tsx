import React from 'react';
import { Incident } from '../../lib/supabase';
import { TrendingUp } from 'lucide-react';

interface Props {
  incidents: Incident[];
}

export default function IncidentChart({ incidents }: Props) {
  const last6Months = Array.from({ length: 6 }, (_, i) => {
    const date = new Date();
    date.setMonth(date.getMonth() - (5 - i));
    return {
      month: date.toLocaleDateString('es-ES', { month: 'short' }),
      key: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
    };
  });

  const incidentsByMonth = last6Months.map(({ month, key }) => {
    const count = incidents.filter(incident => {
      const incidentDate = new Date(incident.date);
      const incidentKey = `${incidentDate.getFullYear()}-${String(incidentDate.getMonth() + 1).padStart(2, '0')}`;
      return incidentKey === key && (incident.type === 'accident' || incident.type === 'incident');
    }).length;
    return { month, count };
  });

  const nearMissesByMonth = last6Months.map(({ month, key }) => {
    const count = incidents.filter(incident => {
      const incidentDate = new Date(incident.date);
      const incidentKey = `${incidentDate.getFullYear()}-${String(incidentDate.getMonth() + 1).padStart(2, '0')}`;
      return incidentKey === key && incident.type === 'near_miss';
    }).length;
    return { month, count };
  });

  const maxValue = Math.max(
    ...incidentsByMonth.map(m => m.count),
    ...nearMissesByMonth.map(m => m.count),
    5
  );

  return (
    <div className="bg-slate-800 rounded-xl p-6 border border-slate-700 shadow-lg">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-white">Tendencia de Incidentes</h2>
        <TrendingUp className="w-5 h-5 text-amber-500" />
      </div>

      <div className="space-y-6">
        <div className="flex items-end justify-between gap-2 h-48">
          {incidentsByMonth.map((data, index) => (
            <div key={index} className="flex-1 flex flex-col items-center gap-2">
              <div className="w-full flex flex-col items-center gap-1">
                <div className="relative w-full flex flex-col justify-end h-40">
                  <div
                    className="w-full bg-gradient-to-t from-red-600 to-red-500 rounded-t-lg transition-all hover:from-red-500 hover:to-red-400 relative group"
                    style={{ height: `${(data.count / maxValue) * 100}%` }}
                  >
                    {data.count > 0 && (
                      <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-xs font-semibold text-white bg-red-600 px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                        {data.count}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <span className="text-xs text-slate-400 capitalize">{data.month}</span>
            </div>
          ))}
        </div>

        <div className="border-t border-slate-700 pt-4">
          <h3 className="text-sm font-medium text-slate-300 mb-3">Cuasi Accidentes (Últimos 6 meses)</h3>
          <div className="flex items-end justify-between gap-2 h-24">
            {nearMissesByMonth.map((data, index) => (
              <div key={index} className="flex-1 flex flex-col items-center gap-2">
                <div className="w-full flex flex-col justify-end h-20">
                  <div
                    className="w-full bg-gradient-to-t from-yellow-600 to-yellow-500 rounded-t-lg transition-all hover:from-yellow-500 hover:to-yellow-400 relative group"
                    style={{ height: `${(data.count / maxValue) * 100}%` }}
                  >
                    {data.count > 0 && (
                      <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-xs font-semibold text-white bg-yellow-600 px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                        {data.count}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-center gap-6 pt-2">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-gradient-to-br from-red-600 to-red-500 rounded"></div>
            <span className="text-xs text-slate-400">Incidentes</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-gradient-to-br from-yellow-600 to-yellow-500 rounded"></div>
            <span className="text-xs text-slate-400">Cuasi Accidentes</span>
          </div>
        </div>
      </div>
    </div>
  );
}
