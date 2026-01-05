import React from 'react';
import { Control } from '../../lib/supabase';
import { CheckCircle, Clock, PlayCircle, XCircle } from 'lucide-react';

interface Props {
  controls: Control[];
}

export default function ControlStatus({ controls }: Props) {
  const statusConfig = [
    { status: 'completed', label: 'Completados', icon: CheckCircle, color: 'green' },
    { status: 'in_progress', label: 'En Progreso', icon: PlayCircle, color: 'blue' },
    { status: 'pending', label: 'Pendientes', icon: Clock, color: 'yellow' },
  ];

  const statusCounts = statusConfig.map(({ status, label, icon: Icon, color }) => {
    const count = controls.filter(c => c.status === status).length;
    const percentage = controls.length > 0 ? (count / controls.length) * 100 : 0;
    return { status, label, Icon, color, count, percentage };
  });

  const overdue = controls.filter(c =>
    c.status !== 'completed' && new Date(c.due_date) < new Date()
  ).length;

  return (
    <div className="bg-slate-800 rounded-xl p-6 border border-slate-700 shadow-lg">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-white">Estado de Controles y Acciones</h2>
        <CheckCircle className="w-5 h-5 text-amber-500" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        {statusCounts.map(({ label, Icon, color, count, percentage }) => (
          <div key={label} className="bg-slate-700/50 rounded-lg p-4">
            <div className="flex items-center gap-3 mb-2">
              <Icon className={`w-5 h-5 text-${color}-400`} />
              <span className="text-sm text-slate-400">{label}</span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold text-white">{count}</span>
              <span className="text-sm text-slate-500">({percentage.toFixed(0)}%)</span>
            </div>
          </div>
        ))}

        <div className="bg-red-900/20 border border-red-700 rounded-lg p-4">
          <div className="flex items-center gap-3 mb-2">
            <XCircle className="w-5 h-5 text-red-400" />
            <span className="text-sm text-red-300">Vencidos</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-white">{overdue}</span>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="text-sm font-medium text-slate-300">Progreso General</h3>
        <div className="relative w-full bg-slate-700 rounded-full h-4 overflow-hidden">
          {statusCounts.map(({ status, color, percentage }, index) => {
            const previousPercentages = statusCounts
              .slice(0, index)
              .reduce((sum, item) => sum + item.percentage, 0);

            return (
              <div
                key={status}
                className={`absolute h-full bg-${color}-600 transition-all duration-500`}
                style={{
                  left: `${previousPercentages}%`,
                  width: `${percentage}%`
                }}
              ></div>
            );
          })}
        </div>
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>0%</span>
          <span>50%</span>
          <span>100%</span>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-3 gap-3">
        {statusCounts.slice(0, 3).map(({ label, color }) => (
          <div key={label} className="flex items-center gap-2">
            <div className={`w-3 h-3 bg-${color}-600 rounded-sm`}></div>
            <span className="text-xs text-slate-400">{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
